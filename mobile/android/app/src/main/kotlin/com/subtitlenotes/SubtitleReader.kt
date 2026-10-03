package com.subtitlenotes

import android.content.Context
import android.content.SharedPreferences
import android.os.Handler
import android.os.Looper
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.security.MessageDigest
import java.util.concurrent.Executors

/**
 * The same three requests the browser extension makes, with the session the
 * app already holds: `/quick` for an immediate selected-text answer,
 * `/reading` for the careful answer in the line's context, `/captures` to
 * keep the word. Only one translation route runs per gesture.
 *
 * The session is read out of the Flutter app's own preferences rather than
 * handed over, so signing in or out in the app is seen here immediately.
 */
class SubtitleReader(private val context: Context) {

    data class Reading(val translation: String, val detail: String?)

    enum class Outcome { OK, SIGNED_OUT, OFFLINE, FAILED }
    enum class Mode { QUICK, CAREFUL }

    private class SignedOut : Exception()
    private class Refused(val code: Int) : Exception()

    private val pool = Executors.newFixedThreadPool(4)
    private val main = Handler(Looper.getMainLooper())

    /** Rewinding and selecting the same word again should cost nothing. */
    private val answers = object : LinkedHashMap<String, Reading>(64, .75f, true) {
        override fun removeEldestEntry(eldest: MutableMap.MutableEntry<String, Reading>?) =
            size > 120
    }

    @Volatile private var warmedAt = 0L

    fun signedIn() = token() != null

    /**
     * Opens the connections the coming translation will use while the other
     * finger is still on its way to the words. A TLS handshake is the better
     * part of a second on a phone; done here it is gone before it is needed.
     * Connections stay pooled (nothing calls disconnect()), so later readings
     * in the same film start on an open socket.
     */
    fun warmUp() {
        val now = android.os.SystemClock.uptimeMillis()
        if (now - warmedAt < WARM_EVERY_MS) return
        warmedAt = now
        for (address in listOf(GOOGLE_HOST + "/", base().removeSuffix("/v1") + "/desktop/latest")) {
            pool.execute {
                try {
                    val connection = URL(address).openConnection() as HttpURLConnection
                    connection.requestMethod = "HEAD"
                    connection.connectTimeout = 4000
                    connection.readTimeout = 4000
                    connection.responseCode
                    (connection.errorStream ?: connection.inputStream)?.close()
                } catch (_: Exception) {
                }
            }
        }
    }

    /**
     * Translates [text] for the card.
     *
     * The first answer comes from Google straight from the phone, the way the
     * desktop overlay has always done it - the phone's own address, not the
     * Worker's shared Cloudflare one, which Google rate-limits so often that
     * `/quick` routinely fell through to slower providers. The Worker's
     * `/quick` joins the race if Google has not answered in [GOOGLE_HEAD_START_MS].
     *
     * Careful mode shows nothing until the model's reading of the line lands:
     * a dictionary answer for one word of a sentence is so often the wrong
     * sense ("cane" - трость) that showing it first teaches the wrong thing.
     * The fast answer is still fetched alongside, and used only if the
     * reading fails.
     */
    fun read(
        text: String,
        line: String,
        mode: Mode,
        onReading: (Reading) -> Unit,
        onFailure: (Outcome) -> Unit,
    ) {
        val key = "${mode.name}|${flat(text)}|${flat(line)}"
        synchronized(answers) { answers[key] }?.let {
            onReading(it)
            return
        }
        val lock = Any()
        var settled = false
        var preview: Reading? = null
        var quickOver = false
        var readingFailed: Outcome? = null
        var quickFailed: Outcome? = null

        fun settle(reading: Reading) {
            synchronized(answers) { answers[key] = reading }
            main.post { onReading(reading) }
        }

        quick(text) { translation, outcome ->
            synchronized(lock) {
                if (settled) return@quick
                quickOver = true
                if (translation != null) {
                    val reading = Reading(translation, null)
                    if (mode == Mode.QUICK || readingFailed != null) {
                        settled = true
                        settle(reading)
                    } else {
                        // Held back: the fallback if the reading fails.
                        preview = reading
                    }
                } else {
                    quickFailed = outcome
                    if (mode == Mode.QUICK || readingFailed != null) {
                        settled = true
                        val failure = readingFailed ?: outcome
                        main.post { onFailure(failure) }
                    }
                }
            }
        }
        if (mode == Mode.QUICK) return

        pool.execute {
            val reading = try {
                val body = post("/reading", JSONObject().put("text", text).put("context", line))
                val translation = str(body, "translation")
                if (translation.isEmpty()) null else {
                    val focus = str(body, "focus_translation")
                    // For a phrase of several words a one-word "meaning" is
                    // the model's compressed headword, and synonyms are that
                    // one word's; neither describes what was chosen.
                    val phrase = text.trim().contains(' ')
                    val detail = when {
                        focus.isNotEmpty() && !focus.equals(translation, ignoreCase = true) &&
                            !(phrase && !focus.contains(' ')) -> focus
                        phrase -> null
                        else -> synonyms(body.opt("synonyms"), translation)
                    }
                    Reading(translation, detail)
                }
            } catch (error: Exception) {
                synchronized(lock) { readingFailed = outcomeOf(error) }
                null
            }
            synchronized(lock) {
                if (settled) return@execute
                if (reading != null) {
                    settled = true
                    settle(reading)
                    return@execute
                }
                if (readingFailed == null) readingFailed = Outcome.FAILED
                val standing = preview
                when {
                    standing != null -> {
                        settled = true
                        settle(standing)
                    }
                    quickOver -> {
                        settled = true
                        val failure = readingFailed ?: quickFailed ?: Outcome.FAILED
                        main.post { onFailure(failure) }
                    }
                    // Otherwise the quick route is still running and will
                    // settle with whatever it gets.
                }
            }
        }
    }

    /**
     * The fast answer: Google from the phone first, the Worker's `/quick`
     * alongside once Google is slow or refuses. [done] is called once, with
     * the first translation, or with null when every route failed.
     */
    private fun quick(text: String, done: (String?, Outcome) -> Unit) {
        val lock = Any()
        var finished = false
        var running = 0
        var workerStarted = false
        var lastFailure = Outcome.FAILED
        val target = targetLanguage()

        fun success(translation: String) = synchronized(lock) {
            if (finished) return@synchronized
            finished = true
            done(translation, Outcome.OK)
        }

        fun failure(outcome: Outcome) = synchronized(lock) {
            running--
            if (outcome != Outcome.FAILED || lastFailure == Outcome.FAILED) lastFailure = outcome
            if (!finished && running == 0 && workerStarted) {
                finished = true
                done(null, lastFailure)
            }
        }

        fun startWorker() {
            synchronized(lock) {
                if (workerStarted || finished) return
                workerStarted = true
                running++
            }
            pool.execute {
                try {
                    val translation = str(post("/quick", JSONObject().put("text", text)), "translation")
                    if (translation.isEmpty()) failure(Outcome.FAILED) else success(translation)
                } catch (error: Exception) {
                    failure(outcomeOf(error))
                }
            }
        }

        if (target == null) {
            startWorker()
            return
        }
        synchronized(lock) { running++ }
        pool.execute {
            val translation = try {
                google(text, target)
            } catch (_: Exception) {
                null
            }
            if (translation != null) {
                success(translation)
            } else {
                // Start the Worker before giving up on Google, so the count of
                // routes still running never touches zero in between.
                startWorker()
                failure(Outcome.FAILED)
            }
        }
        main.postDelayed({ startWorker() }, GOOGLE_HEAD_START_MS)
    }

    private fun google(text: String, target: String): String? {
        val query = "client=gtx&sl=auto&tl=${URLEncoder.encode(target, "UTF-8")}&dt=t&dj=1&q=" +
            URLEncoder.encode(text, "UTF-8")
        val connection = URL("$GOOGLE_HOST/translate_a/single?$query").openConnection() as HttpURLConnection
        connection.connectTimeout = 2500
        connection.readTimeout = 2500
        connection.setRequestProperty("User-Agent", "SubtitleNotes/Android")
        val code = connection.responseCode
        if (code !in 200..299) {
            connection.errorStream?.close()
            return null
        }
        val body = connection.inputStream.bufferedReader().use { it.readText() }
        val sentences = JSONObject(body).optJSONArray("sentences") ?: return null
        val out = StringBuilder()
        for (index in 0 until sentences.length()) {
            out.append(sentences.optJSONObject(index)?.optString("trans").orEmpty())
        }
        return out.toString().trim().ifEmpty { null }
    }

    /**
     * The account's card language, which the app writes whenever it reads the
     * profile. Unknown before the first profile load: then only the Worker,
     * which knows the account, is asked.
     */
    private fun targetLanguage(): String? =
        prefs().getString("flutter.card_language", null)?.trim()?.takeIf { it.isNotEmpty() }

    fun save(text: String, line: String, source: String, done: (Outcome) -> Unit) {
        pool.execute {
            val outcome = try {
                post(
                    "/captures",
                    JSONObject()
                        .put("client_key", sha256(listOf(source, line, text).joinToString("|")))
                        .put("media_title", source)
                        .put("season", JSONObject.NULL)
                        .put("episode", JSONObject.NULL)
                        .put("timecode_ms", JSONObject.NULL)
                        .put("selected_text", text)
                        .put("context", if (line.isEmpty()) JSONObject.NULL else line),
                )
                Outcome.OK
            } catch (error: Exception) {
                outcomeOf(error)
            }
            main.post { done(outcome) }
        }
    }

    /**
     * One API call. The connection is not disconnected afterwards: reading
     * the reply to its end and closing the stream hands the socket back to
     * the pool, so the next request skips the TLS handshake.
     */
    private fun post(path: String, payload: JSONObject): JSONObject {
        val token = token() ?: throw SignedOut()
        val connection = URL(base() + path).openConnection() as HttpURLConnection
        connection.requestMethod = "POST"
        connection.connectTimeout = 8000
        connection.readTimeout = 25000
        connection.doOutput = true
        connection.setRequestProperty("Content-Type", "application/json")
        connection.setRequestProperty("Authorization", "Bearer $token")
        connection.outputStream.use { it.write(payload.toString().toByteArray()) }
        val code = connection.responseCode
        if (code !in 200..299) {
            connection.errorStream?.use { it.readBytes() }
            if (code == 401) throw SignedOut()
            throw Refused(code)
        }
        val text = connection.inputStream.bufferedReader().use { it.readText() }
        return JSONObject(text.ifBlank { "{}" })
    }

    /**
     * The Flutter app's own preferences. The service runs in the app's process,
     * so this is the very object the app writes its session into - never ask
     * for MODE_MULTI_PROCESS here: its reload can drop writes still in flight.
     */
    private fun prefs(): SharedPreferences =
        context.getSharedPreferences("FlutterSharedPreferences", Context.MODE_PRIVATE)

    private fun base(): String {
        val stored = prefs().getString("flutter.api_base", null)?.trim().orEmpty()
        val retired = RETIRED_HOSTS.any { stored.contains(it) }
        return (if (stored.isEmpty() || retired) DEFAULT_BASE else stored).trimEnd('/')
    }

    private fun token(): String? {
        val stored = prefs()
        val token = stored.getString("flutter.api_token", null)?.takeIf { it.isNotBlank() }
        if (token == null && context.packageName.endsWith(".dev")) {
            android.util.Log.d("SNTap", "no token; keys=${stored.all.keys.sorted()}")
        }
        return token
    }

    private fun outcomeOf(error: Exception) = when (error) {
        is SignedOut -> Outcome.SIGNED_OUT
        is IOException -> Outcome.OFFLINE
        else -> Outcome.FAILED
    }

    private fun str(json: JSONObject, key: String): String =
        if (json.isNull(key)) "" else json.optString(key).trim()

    private fun synonyms(value: Any?, translation: String): String? {
        val items = when (value) {
            is JSONArray -> (0 until value.length()).mapNotNull { index ->
                value.opt(index)?.takeUnless { it == JSONObject.NULL }?.toString()?.trim()
            }
            is String -> value.split(',').map { it.trim() }
            else -> emptyList()
        }.filter { it.isNotEmpty() && !it.equals(translation, ignoreCase = true) }
        return items.take(4).joinToString(", ").ifEmpty { null }
    }

    private fun flat(value: String) = value.replace(Regex("\\s+"), " ").trim().lowercase()

    private fun sha256(value: String): String =
        MessageDigest.getInstance("SHA-256").digest(value.toByteArray())
            .joinToString("") { "%02x".format(it) }

    private companion object {
        const val GOOGLE_HOST = "https://translate.googleapis.com"
        const val GOOGLE_HEAD_START_MS = 700L
        const val WARM_EVERY_MS = 60_000L
        const val DEFAULT_BASE = "https://subtitlenotes.com/v1"
        val RETIRED_HOSTS = listOf("andreas-sultseng228.workers.dev", "app.subtitlenotes.workers.dev")
    }
}
