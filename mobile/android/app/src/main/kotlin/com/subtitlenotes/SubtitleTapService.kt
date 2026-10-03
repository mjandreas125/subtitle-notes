package com.subtitlenotes

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.GestureDescription
import android.annotation.SuppressLint
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.SharedPreferences
import android.content.pm.ApplicationInfo
import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.Path
import android.graphics.PixelFormat
import android.graphics.PointF
import android.graphics.Rect
import android.graphics.RectF
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.AudioPlaybackConfiguration
import android.media.session.MediaController
import android.media.session.MediaSessionManager
import android.media.session.PlaybackState
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.provider.Settings
import android.view.Display
import android.view.Gravity
import android.view.HapticFeedbackConstants
import android.view.KeyEvent
import android.view.MotionEvent
import android.view.Surface
import android.view.View
import android.view.ViewConfiguration
import android.view.ViewGroup
import android.view.WindowManager
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import android.widget.FrameLayout
import android.widget.Toast
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.Text
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import java.util.Locale
import java.util.concurrent.Executors

/**
 * Translation in somebody else's player.
 *
 * While a film plays in landscape, a strip along the left edge of the screen
 * listens. Holding it takes a picture of the screen, lays that picture over
 * the player, then pauses that player's media session behind the picture.
 * Its controls stay covered while the other hand runs
 * over the subtitle; words are read off the picture on the phone itself and the
 * card is the same one the browser extension shows. Letting go of the edge
 * takes the picture away and the film carries on.
 *
 * The player is never read, only looked at: nothing here needs the player's
 * cooperation, which is what makes it work in any of them - and also why it
 * cannot work in the ones that forbid screenshots (Netflix and the like).
 */
class SubtitleTapService : AccessibilityService(),
    SharedPreferences.OnSharedPreferenceChangeListener {

    private val main = Handler(Looper.getMainLooper())
    private val worker = Executors.newSingleThreadExecutor()
    private val recognizer by lazy {
        TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
    }

    private lateinit var windows: WindowManager
    private lateinit var audio: AudioManager
    private lateinit var prefs: SharedPreferences
    private lateinit var reader: SubtitleReader

    private var strip: EdgeStrip? = null
    private var stripTop = false
    private var focusHeld: AudioFocusRequest? = null
    private var pinned = false
    private var pausedByTap: PointF? = null
    private var freeze: FreezeView? = null
    private var holding = false
    private var hold = 0
    private var heldPlayer: String? = null
    private var pausedController: MediaController? = null
    private var finishing = false
    private var resumeCheck: Runnable? = null
    private var pauseRequest: Runnable? = null
    private var holdConfirm: Runnable? = null
    private var controlsToken = 0
    private var stage: FrameLayout? = null
    private var stageParams: WindowManager.LayoutParams? = null
    private var lastPlayingAt = 0L
    private var lastLogAt = 0L
    private var downAt = 0L
    private var lastTapAt = 0L
    private var rewinding = false
    private var foreground: String? = null
    private var debugHook: BroadcastReceiver? = null

    private val playback = object : AudioManager.AudioPlaybackCallback() {
        override fun onPlaybackConfigChanged(configs: MutableList<AudioPlaybackConfiguration>) {
            refresh()
        }
    }

    // The playback callback does not say when a player stops being heard, and
    // the strip stays for a while after it does, so it is also looked at once
    // a second. Cheaper than anything that could be seen on screen.
    private val tick = object : Runnable {
        override fun run() {
            refresh()
            main.postDelayed(this, 1000)
        }
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
        windows = getSystemService(WindowManager::class.java)
        audio = getSystemService(AudioManager::class.java)
        prefs = getSharedPreferences("FlutterSharedPreferences", MODE_PRIVATE)
        prefs.registerOnSharedPreferenceChangeListener(this)
        reader = SubtitleReader(this)
        audio.registerAudioPlaybackCallback(playback, main)
        main.post(tick)
        if (packageName.endsWith(".dev")) registerDebugHook()
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (!::prefs.isInitialized || !prefs.getBoolean(KEY_DISCLOSURE, false)) return
        if (event?.eventType != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) return
        val name = event.packageName?.toString() ?: return
        // The system's own panels (volume, notification shade) come and go
        // over the player without the player going anywhere.
        if (name == "com.android.systemui") return
        // Our own overlays - the edge, the frozen frame, the card, a toast -
        // report themselves as windows of this package. Counting them made
        // the service believe Subtitle Notes had been opened, hide the edge
        // after the first hold and leave the player's long-press (2x speed)
        // to take the next one. Only the app's real screen means "ours".
        if (name == packageName && event.className?.toString()?.endsWith(".MainActivity") != true) return
        // Android does not always send ACTION_CANCEL to an accessibility
        // overlay when a video app is closed. Without this, an old screenshot
        // can stay over the next video. Drop the old gesture as soon as the
        // foreground player changes.
        if ((holding || finishing) && heldPlayer != null && name != heldPlayer) {
            endHold(resume = false)
        }
        if (foreground != name) lastPlayingAt = 0L
        foreground = name
        refresh()
    }

    override fun onInterrupt() = Unit

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        // A turned phone is a different screen: the picture no longer lines up.
        if (holding || finishing) endHold(resume = false)
        removeStrip()
        refresh()
    }

    override fun onSharedPreferenceChanged(prefs: SharedPreferences?, key: String?) {
        if (key == KEY_ZONE || key == KEY_DISCLOSURE || key == KEY_TOP_ZONE) {
            removeStrip()
            refresh()
        }
    }

    override fun onDestroy() {
        main.removeCallbacksAndMessages(null)
        if (::audio.isInitialized) audio.unregisterAudioPlaybackCallback(playback)
        if (::prefs.isInitialized) prefs.unregisterOnSharedPreferenceChangeListener(this)
        debugHook?.let { unregisterReceiver(it) }
        endHold(resume = false)
        removeStrip()
        worker.shutdown()
        super.onDestroy()
    }

    // --- The edge -----------------------------------------------------------

    private fun refresh() {
        if (!::audio.isInitialized) return
        // Older installs may still have Android's Accessibility switch on.
        // Do not inspect the active window or show the edge until they accept
        // the updated in-app disclosure on the ordinary Library path.
        if (!prefs.getBoolean(KEY_DISCLOSURE, false)) {
            removeStrip()
            return
        }
        val now = SystemClock.uptimeMillis()
        val landscape = resources.configuration.orientation == Configuration.ORIENTATION_LANDSCAPE
        // A film paused by hand is still a film being watched; the strip
        // stays a minute after the sound stops so the subtitle on screen can
        // still be read.
        // The focused window is the one a person is using; overlays like ours
        // never take focus, so this cannot be fooled the way events can.
        val active = try {
            rootInActiveWindow?.packageName?.toString()
        } catch (_: Exception) {
            null
        }
        if (active != null && active != "com.android.systemui") {
            if (foreground != active) lastPlayingAt = 0L
            foreground = active
        }
        val sessionPlays = activeController(foreground)?.playbackState?.state == PlaybackState.STATE_PLAYING
        if (somethingPlays() || sessionPlays) lastPlayingAt = now
        val watching = lastPlayingAt > 0 && now - lastPlayingAt < LINGER_MS
        val ours = foreground == packageName
        if (packageName.endsWith(".dev") && now - lastLogAt > 4000) {
            lastLogAt = now
            val configs = audio.activePlaybackConfigurations.joinToString(" | ") { config ->
                val state = try {
                    AudioPlaybackConfiguration::class.java.getMethod("getPlayerState").invoke(config)
                } catch (error: Exception) {
                    error.javaClass.simpleName
                }
                "usage=${config.audioAttributes.usage} state=$state text=$config"
            }
            android.util.Log.d(
                "SNTap",
                "music=${audio.isMusicActive} land=$landscape watching=$watching fg=$foreground strip=${strip != null} configs=[$configs]",
            )
        }
        // Upright, the zone moves to the middle of the top edge, by the camera,
        // and works in any app, playing or not: hold it, pick the words, read
        // them - a translator without copying anything anywhere. Not over
        // games, the home screen or this app.
        val upright = !landscape && prefs.getBoolean(KEY_TOP_ZONE, true) &&
            !ours && foreground != null && !isGame(foreground!!) && foreground !in launchers
        when {
            holding || finishing -> showStrip(top = stripTop)
            landscape && watching && !ours -> showStrip(top = false)
            upright -> showStrip(top = true)
            else -> removeStrip()
        }
    }

    private val games = HashMap<String, Boolean>()

    private fun isGame(pkg: String): Boolean = games.getOrPut(pkg) {
        try {
            val info = packageManager.getApplicationInfo(pkg, 0)
            @Suppress("DEPRECATION")
            info.category == ApplicationInfo.CATEGORY_GAME ||
                (info.flags and ApplicationInfo.FLAG_IS_GAME) != 0
        } catch (_: Exception) {
            false
        }
    }

    /** Home screens: a zone there would only get in the way of the shade. */
    private val launchers by lazy {
        try {
            packageManager.queryIntentActivities(
                Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME), 0,
            ).map { it.activityInfo.packageName }.toSet()
        } catch (_: Exception) {
            emptySet()
        }
    }

    private fun zoneWidthPx(): Int {
        val dp = when (prefs.getString(KEY_ZONE, "normal")) {
            "narrow" -> 48
            "wide" -> 150
            // Keep navigation taps outside the gesture strip. A wider strip
            // can intercept a video's play button as YouTube opens.
            else -> 72
        }
        return (dp * resources.displayMetrics.density).toInt()
    }

    private fun showStrip(top: Boolean = false) {
        if (strip != null && stripTop == top) return
        if (strip != null) removeStrip()
        val view = EdgeStrip(this, ::onEdge, top)
        val density = resources.displayMetrics.density
        val params = if (top) {
            // Over the status bar and the camera cut-out, narrow enough that
            // the notification shade still pulls down on either side of it.
            overlayParams((TOP_ZONE_WIDTH_DP * density).toInt(), (TOP_ZONE_HEIGHT_DP * density).toInt()).apply {
                gravity = Gravity.TOP or Gravity.CENTER_HORIZONTAL
            }
        } else {
            overlayParams(zoneWidthPx(), WindowManager.LayoutParams.MATCH_PARENT)
        }.apply {
            flags = flags or WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL
            title = "SubtitleNotesEdge"
        }
        stripTop = top
        try {
            windows.addView(view, params)
            strip = view
            // The mark that shows where the strip is belongs to the left edge,
            // which appears when a video opens. The top zone is up in every
            // app and is re-added on every unlock, so its mark was a stray
            // line by the camera each time the phone woke.
            if (!top) view.hint()
            // Above the strip, letting touches through to it until a hold.
            attachStage()
        } catch (_: Exception) {
            // Refused while the service is still starting; the next tick retries.
        }
    }

    private fun removeStrip() {
        val view = strip ?: return
        holdConfirm?.let(main::removeCallbacks)
        holdConfirm = null
        strip = null
        if (holding || finishing) endHold(resume = false)
        detachStage()
        try {
            windows.removeViewImmediate(view)
        } catch (_: Exception) {
        }
    }

    private fun overlayParams(width: Int, height: Int) = WindowManager.LayoutParams(
        width,
        height,
        WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
            WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
            WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS or
            // The finger on the edge and the finger on the words land in two
            // different windows; without this the second one is refused.
            WindowManager.LayoutParams.FLAG_SPLIT_TOUCH or
            WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED,
        PixelFormat.TRANSLUCENT,
    ).apply {
        gravity = Gravity.LEFT or Gravity.TOP
        layoutInDisplayCutoutMode =
            WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
        setFitInsetsTypes(0)
        windowAnimations = 0
    }

    // --- Holding ------------------------------------------------------------

    /**
     * One finger on the edge. Held, it stops the film; tapped twice, it
     * rewinds - for the line that was gone before the hand got there.
     *
     * A tap must not pause anything, so the pause waits [TAP_MS]: a finger
     * that lifts before then was tapping, and the player never hears of it.
     */
    private fun onEdge(down: Boolean) {
        val now = SystemClock.uptimeMillis()
        if (down) traceZero = now
        trace(if (down) "edge down" else "edge up")
        // A pinned frame (see [tapToPause]) stays until the zone is touched
        // again; lifting the finger, or the cancel our own tap causes, is not
        // the end of it.
        if (pinned) {
            if (down) unpin()
            return
        }
        if (down && stripTop && foreground in tapToPause && activeController(foreground) == null) {
            downAt = now
            reader.warmUp()
            pinned = true
            beginHold()
            return
        }
        if (down) {
            if (now - lastTapAt < DOUBLE_TAP_MS) {
                lastTapAt = 0L
                rewinding = true
                rewind()
                return
            }
            downAt = now
            reader.warmUp()
            // The picture goes up the moment Android hands it over, a few
            // milliseconds after the touch. Waiting first to tell a tap from
            // a hold let the film run on for a fifth of a second and then
            // jump back to the frozen frame. Until it is a hold the cover
            // lets touches through, so a second tap still reaches this strip
            // (not YouTube's own double-tap rewind), and nothing is paused.
            beginHold()
            val confirm = Runnable {
                holdConfirm = null
                if (!MediaAccessService.isEnabled(this)) notice(R.string.tap_rewind_access)
                else if (holding) setStageTouchable(true)
            }
            holdConfirm = confirm
            main.postDelayed(confirm, TAP_MS)
        } else {
            holdConfirm?.let(main::removeCallbacks)
            holdConfirm = null
            if (rewinding) {
                rewinding = false
                return
            }
            val tap = now - downAt < TAP_MS
            endHold(resume = !tap)
            lastTapAt = if (tap) now else 0L
        }
    }

    /**
     * Players with no media session at all, which pause and play on a tap on
     * the video - and the spot to tap, as fractions of the screen: the middle
     * of the picture, clear of the side buttons and the caption below.
     * Pausing them takes a real tap, and Android cancels every touch in
     * progress when a tap is dispatched - the finger on the zone included. So
     * there the zone works as a switch: a touch freezes and pauses, the frame
     * stays when the finger lifts, and a second touch plays on. Not every
     * feed means "pause" by a tap (in Reels it is "mute"), hence a list.
     */
    private val tapToPause = mapOf(
        "com.zhiliaoapp.musically" to PointF(.5f, .45f),
        "com.ss.android.ugc.trill" to PointF(.5f, .45f),
    )

    /**
     * Whether the feed in front is already paused. Its audio track keeps
     * running while paused, so the sound cannot say; a paused feed shows a
     * seek bar, which a playing one does not.
     */
    // The seek bar is marked "not important for accessibility"; the service
    // sees it because its config includes such views
    // (flagIncludeNotImportantViews in subtitle_tap_service.xml).
    private fun feedPaused(): Boolean = try {
        val root = rootInActiveWindow
        val stack = ArrayDeque<AccessibilityNodeInfo>().apply { root?.let(::add) }
        var visited = 0
        var paused = false
        while (stack.isNotEmpty() && visited < 1500 && !paused) {
            val node = stack.removeLast()
            visited++
            // The service only hears about whole windows, so cached nodes are
            // not told when a view inside one appears; ask this one afresh.
            if (node.className?.toString() == "android.widget.SeekBar" && node.refresh() && node.isVisibleToUser) {
                paused = true
            }
            for (i in node.childCount - 1 downTo 0) node.getChild(i)?.let { stack.add(it) }
        }
        trace("feed paused=$paused (looked at $visited views)")
        paused
    } catch (_: Exception) {
        false
    }

    private fun pauseByTap(id: Int) {
        val spot = tapToPause[heldPlayer] ?: return
        if (feedPaused()) {
            // Paused by hand already: a tap would start it. The picture is enough.
            trace("feed already paused")
            setStageTouchable(true)
            return
        }
        tapPlayer(spot) {
            if (id != hold || !pinned) return@tapPlayer
            pausedByTap = spot
            trace("paused by tap")
            setStageTouchable(true)
        }
    }

    /** Back to the film: tap it to play again, then take the picture away. */
    private fun unpin() {
        val view = freeze
        val spot = pausedByTap
        pinned = false
        pausedByTap = null
        view?.clearCardOnRelease()
        if (view == null || spot == null) {
            endHold(resume = false)
            return
        }
        tapPlayer(spot) {
            // The player draws again in a few frames; then the cover goes.
            main.postDelayed({ endHold(resume = false) }, UNPIN_SETTLE_MS)
        }
    }

    /** One tap on the player through the cover; [done] once it has landed. */
    private fun tapPlayer(spot: PointF, attempt: Int = 0, done: () -> Unit) {
        setStageTouchable(false)
        main.postDelayed({
            val bounds = windows.currentWindowMetrics.bounds
            val path = Path().apply { moveTo(bounds.width() * spot.x, bounds.height() * spot.y) }
            freeze?.swallowTap(within = 250L) {
                trace("tap landed on the cover")
                if (attempt < 3) tapPlayer(spot, attempt + 1, done)
            }
            val sent = try {
                dispatchGesture(
                    GestureDescription.Builder()
                        .addStroke(GestureDescription.StrokeDescription(path, 0L, 40L))
                        .build(),
                    object : GestureResultCallback() {
                        override fun onCompleted(gestureDescription: GestureDescription?) = done()
                        override fun onCancelled(gestureDescription: GestureDescription?) = done()
                    },
                    main,
                )
            } catch (_: Exception) {
                false
            }
            if (!sent) done()
        }, TAP_SETTLE_MS)
    }

    private fun rewind() {
        val seconds = rewindSeconds()
        val controller = activeController()
        if (controller == null) {
            notice(R.string.tap_rewind_access)
            return
        }
        val state = controller.playbackState ?: return
        var position = state.position
        if (state.state == PlaybackState.STATE_PLAYING && state.lastPositionUpdateTime > 0) {
            position += ((SystemClock.elapsedRealtime() - state.lastPositionUpdateTime) *
                state.playbackSpeed).toLong()
        }
        controller.transportControls.seekTo(maxOf(0L, position - seconds * 1000L))
        strip?.rewound(seconds)
    }

    /** The controllable session belonging to the player in front. */
    private fun activeController(targetPackage: String? = foreground): MediaController? {
        if (!MediaAccessService.isEnabled(this)) return null
        val sessions = try {
            getSystemService(MediaSessionManager::class.java)
                .getActiveSessions(MediaAccessService.component(this))
        } catch (_: SecurityException) {
            return null
        }
        return if (targetPackage != null) {
            sessions.firstOrNull { it.packageName == targetPackage }
        } else {
            sessions.firstOrNull { it.playbackState?.state == PlaybackState.STATE_PLAYING }
                ?: sessions.firstOrNull()
        }
    }

    private fun rewindSeconds(): Long {
        // Flutter can persist a small Dart int as either Integer or Long.
        // Reading only one representation left the player on YouTube's own
        // 10-second double-tap instead of the selected Subtitle Notes value.
        val raw = prefs.all[KEY_REWIND]
        val seconds = when (raw) {
            is Number -> raw.toLong()
            is String -> raw.toLongOrNull()
            else -> null
        } ?: 1L
        return seconds.coerceIn(1L, 60L)
    }

    private fun beginHold() {
        if (holding || finishing) return
        // A media-button fallback opens the controls in YouTube. Without a
        // controller there is no honest way to promise an invisible pause.
        // A pinned frame pauses by a tap and needs no session.
        if (!pinned && !MediaAccessService.isEnabled(this)) return
        holding = true
        heldPlayer = foreground
        val id = ++hold
        trace("begin hold")
        capture(id, attempt = 0)
    }

    // --- The stage ----------------------------------------------------------

    /**
     * A full-screen overlay window that exists for as long as the edge does,
     * empty and letting every touch through until a hold needs it. Adding a
     * window costs about 90 ms before its first frame reaches the screen; a
     * view added to a window that is already there is drawn in the next
     * frame. That difference is the film visibly running on after the thumb
     * lands and then jumping back to the frozen picture.
     */
    private fun attachStage() {
        if (stage != null) return
        val bounds = windows.currentWindowMetrics.bounds
        val view = FrameLayout(this)
        val params = overlayParams(bounds.width(), bounds.height()).apply {
            flags = flags or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
            title = "SubtitleNotesFreeze"
        }
        try {
            windows.addView(view, params)
            stage = view
            stageParams = params
        } catch (_: Exception) {
        }
    }

    private fun detachStage() {
        val view = stage ?: return
        stage = null
        stageParams = null
        try {
            windows.removeViewImmediate(view)
        } catch (_: Exception) {
        }
    }

    /** Touchable only while a hold is on: the other finger picks words on it. */
    private fun setStageTouchable(touchable: Boolean) {
        val view = stage ?: return
        val params = stageParams ?: return
        val flags = if (touchable) {
            params.flags and WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE.inv()
        } else {
            params.flags or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
        }
        if (flags == params.flags) return
        params.flags = flags
        try {
            windows.updateViewLayout(view, params)
        } catch (_: Exception) {
        }
    }

    // --- The player's own controls ------------------------------------------

    /**
     * Some players show their controls for as long as they are paused and
     * keep them up for seconds after playing again, when the play command
     * arrives through the media session rather than as a key in their own
     * window. While the frozen picture still covers the paused player, one
     * tap on an empty part of the video puts them away - the tap a person
     * would make - and only then does it play. YouTube's controls view has
     * no accessibility click action, so it has to be a real tap.
     *
     * [tapX]/[tapY] are fractions of the screen: right of the centre buttons,
     * below the top bar, above the seek bar - nothing there but the video.
     */
    private class PlayerControls(val viewId: String, val tapX: Float, val tapY: Float)

    private val playerControls = mapOf(
        "com.google.android.youtube" to PlayerControls(
            "com.google.android.youtube:id/controls_layout",
            tapX = .76f,
            tapY = .33f,
        ),
    )

    /**
     * Nothing a tap could press at [x],[y]: no visible clickable element
     * smaller than the player itself (an ad's button, a card) covers it.
     */
    private fun spotIsClear(x: Float, y: Float): Boolean = try {
        val root = rootInActiveWindow ?: return false
        val screen = windows.currentWindowMetrics.bounds
        val big = screen.width().toLong() * screen.height() * 4 / 10
        val box = Rect()
        val stack = ArrayDeque<AccessibilityNodeInfo>().apply { add(root) }
        var clear = true
        var visited = 0
        while (stack.isNotEmpty() && visited < 800 && clear) {
            val node = stack.removeLast()
            visited++
            node.getBoundsInScreen(box)
            if (!box.contains(x.toInt(), y.toInt())) continue
            if (node.isVisibleToUser && node.isClickable && box.width().toLong() * box.height() < big) {
                clear = false
            }
            for (i in node.childCount - 1 downTo 0) node.getChild(i)?.let { stack.add(it) }
        }
        clear
    } catch (_: Exception) {
        false
    }

    private fun controlsVisible(id: String): Boolean = try {
        rootInActiveWindow?.findAccessibilityNodeInfosByViewId(id)?.any { it.isVisibleToUser } == true
    } catch (_: Exception) {
        false
    }

    /**
     * One tap on an empty part of the paused player, through the cover.
     *
     * Only ever sent once the thumb has lifted: Android cancels every touch
     * in progress when a gesture is dispatched. The cover is made
     * non-touchable first, which the window manager applies a few frames
     * later; should the tap still land on the cover, the cover swallows it
     * and it is sent again.
     */
    private fun tapControlsAway(player: PlayerControls, token: Int, attempt: Int = 0) {
        val tap = Runnable {
            if (token != controlsToken) return@Runnable
            freeze?.swallowTap(within = 250L) {
                trace("tap landed on the cover")
                if (attempt < 3) tapControlsAway(player, token, attempt + 1)
            }
            val bounds = windows.currentWindowMetrics.bounds
            val spot = Path().apply { moveTo(bounds.width() * player.tapX, bounds.height() * player.tapY) }
            val sent = try {
                dispatchGesture(
                    GestureDescription.Builder()
                        .addStroke(GestureDescription.StrokeDescription(spot, 0L, 40L))
                        .build(),
                    null,
                    null,
                )
            } catch (_: Exception) {
                false
            }
            trace("player controls tap sent=$sent")
        }
        main.postDelayed(tap, if (attempt == 0) TAP_SETTLE_MS else 32L)
    }

    private fun useFrame(frame: Bitmap, id: Int) {
        if (id != hold || !holding) {
            frame.recycle()
            return
        }
        showFreeze(frame, id)
        read(frame, id)
    }

    private fun capture(id: Int, attempt: Int) {
        // Capture before pausing. The player may display its controls on
        // pause, so the screenshot must be covering it first.
        takeScreenshot(Display.DEFAULT_DISPLAY, mainExecutor, object : TakeScreenshotCallback {
            override fun onSuccess(result: ScreenshotResult) {
                val buffer = result.hardwareBuffer
                val shot = Bitmap.wrapHardwareBuffer(buffer, result.colorSpace)
                buffer.close()
                if (shot == null) return
                if (id != hold || !holding) {
                    shot.recycle()
                    return
                }
                trace("capture shot ready")
                useFrame(upright(shot), id)
            }

            override fun onFailure(errorCode: Int) {
                if (id != hold || !holding) return
                when (errorCode) {
                    ERROR_TAKE_SCREENSHOT_SECURE_WINDOW -> notice(R.string.tap_secure)
                    // Screenshots are rationed to about three a second.
                    ERROR_TAKE_SCREENSHOT_INTERVAL_TIME_SHORT -> if (attempt < 3) {
                        main.postDelayed({
                            if (id == hold && holding) capture(id, attempt + 1)
                        }, 180)
                    }
                    else -> Unit
                }
            }
        })
    }

    /** The screenshot comes in the display's natural orientation on some builds. */
    private fun upright(shot: Bitmap): Bitmap {
        val bounds = windows.currentWindowMetrics.bounds
        val shotWide = shot.width > shot.height
        val screenWide = bounds.width() > bounds.height()
        if (shotWide == screenWide) return shot
        @Suppress("DEPRECATION")
        val degrees = when (windows.defaultDisplay.rotation) {
            Surface.ROTATION_90 -> -90f
            Surface.ROTATION_270 -> 90f
            Surface.ROTATION_180 -> 180f
            else -> 0f
        }
        val soft = shot.copy(Bitmap.Config.ARGB_8888, false)
        shot.recycle()
        val turned = Bitmap.createBitmap(
            soft, 0, 0, soft.width, soft.height,
            Matrix().apply { postRotate(degrees) }, true,
        )
        if (turned != soft) soft.recycle()
        return turned
    }

    private fun showFreeze(frame: Bitmap, id: Int) {
        if (stage == null) attachStage()
        val host = stage
        if (host == null) {
            frame.recycle()
            if (id == hold) endHold(resume = false)
            return
        }
        trace("freeze building")
        val view = FreezeView(localized(), frame, reader, appLabel(foreground))
        if (tracing) view.probe = ::trace
        // "Whole line" reads a subtitle; with nothing playing (a chat, a page)
        // there is none, and the finger chooses.
        view.subtitlesExpected = !stripTop || pinned || somethingPlays() ||
            activeController(heldPlayer)?.playbackState?.state == PlaybackState.STATE_PLAYING
        view.afterFirstFrame {
            trace("freeze drawn")
            schedulePause(id)
        }
        trace("freeze adding")
        host.addView(view, FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT,
        ))
        freeze = view
        if (pinned) {
            // The way back is where the finger went: the zone by the camera.
            val density = resources.displayMetrics.density
            val bounds = windows.currentWindowMetrics.bounds
            val width = TOP_ZONE_WIDTH_DP * density
            view.setResumeZone(
                RectF((bounds.width() - width) / 2f, 0f, (bounds.width() + width) / 2f, TOP_ZONE_HEIGHT_DP * density),
            ) { unpin() }
        } else if (holdConfirm == null) {
            // A retried screenshot can arrive after the hold was already decided.
            setStageTouchable(true)
        }
    }

    private fun read(frame: Bitmap, id: Int) {
        // YouTube paints captions into the video; walking its accessibility
        // tree only delays OCR. Other players may expose exact text there.
        var page: List<RawLine>? = if (heldPlayer == "com.google.android.youtube") emptyList() else null
        var picture: List<RawLine>? = null
        fun deliver() {
            val readyPage = page ?: return
            val readyPicture = picture ?: return
            val words = arrange(readyPage, readyPicture)
            trace("words ready: ${words.size} (page ${readyPage.size} lines, picture ${readyPicture.size})")
            if (id == hold) freeze?.setWords(words)
        }
        worker.execute {
            val soft = try {
                if (frame.config == Bitmap.Config.HARDWARE) {
                    frame.copy(Bitmap.Config.ARGB_8888, false)
                } else {
                    frame
                }
            } catch (_: Exception) {
                null
            }
            if (soft == null) {
                main.post { picture = emptyList(); deliver() }
            } else {
                recognizer.process(InputImage.fromBitmap(soft, 0))
                    .addOnSuccessListener(mainExecutor) { text ->
                        if (soft != frame) soft.recycle()
                        picture = ocrLines(text)
                        deliver()
                    }
                    .addOnFailureListener(mainExecutor) {
                        if (soft != frame) soft.recycle()
                        picture = emptyList()
                        deliver()
                    }
            }
            if (page == null) {
                val lines = try { pageLines() } catch (_: Exception) { emptyList() }
                main.post { page = lines; deliver() }
            }
        }
    }

    private fun schedulePause(id: Int) {
        pauseRequest?.let(main::removeCallbacks)
        val request = Runnable {
            pauseRequest = null
            if (id != hold || !holding || freeze == null || foreground != heldPlayer) return@Runnable
            if (pinned) {
                pauseByTap(id)
                return@Runnable
            }
            val controller = activeController(heldPlayer)
            if (controller == null) {
                // No media session to ask - TikTok, Reels and most feeds play
                // straight to an AudioTrack. Players pause when another app
                // takes audio focus for a moment, and carry on when it is
                // handed back, so the hold borrows the focus.
                if (somethingPlays() && pauseByFocus()) {
                    trace("paused by audio focus")
                } else if (!somethingPlays()) {
                    // Already silent: the frozen picture is all a pause is.
                } else {
                    notice(R.string.tap_rewind_access)
                    endHold(resume = false)
                }
                return@Runnable
            }
            if (controller.playbackState?.state != PlaybackState.STATE_PLAYING) return@Runnable
            traceStates(controller)
            trace("pause sent")
            try {
                controller.transportControls.pause()
                pausedController = controller
            } catch (_: Exception) {
                pausedController = null
            }
        }
        pauseRequest = request
        main.postDelayed(request, maxOf(0L, TAP_MS - (SystemClock.uptimeMillis() - downAt)))
    }

    private fun pauseByFocus(): Boolean {
        val request = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
            .setAudioAttributes(
                AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                    .build(),
            )
            .setOnAudioFocusChangeListener({ }, main)
            .build()
        return try {
            if (audio.requestAudioFocus(request) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED) {
                focusHeld = request
                true
            } else {
                false
            }
        } catch (_: Exception) {
            false
        }
    }

    /** Hands the focus back; the player that had it plays on. */
    private fun resumeByFocus(): Boolean {
        val request = focusHeld ?: return false
        focusHeld = null
        try {
            audio.abandonAudioFocusRequest(request)
        } catch (_: Exception) {
        }
        trace("audio focus returned")
        return true
    }

    /** Try a media key first so the host player can handle a normal headset
     * command. Different players may still choose to display their controls.
     */
    private fun sendMediaKey(controller: MediaController, keyCode: Int): Boolean = try {
        val at = SystemClock.uptimeMillis()
        val down = KeyEvent(at, at, KeyEvent.ACTION_DOWN, keyCode, 0)
        val up = KeyEvent(at, at, KeyEvent.ACTION_UP, keyCode, 0)
        val downSent = controller.dispatchMediaButtonEvent(down)
        val upSent = controller.dispatchMediaButtonEvent(up)
        downSent && upSent
    } catch (_: Exception) {
        false
    }

    private fun resumePlayer(): MediaController? {
        val controller = pausedController ?: return null
        pausedController = null
        val current = activeController(heldPlayer)
        if (foreground == heldPlayer && current?.sessionToken == controller.sessionToken) {
            trace("play sent")
            try {
                // A quick release can outrun the PAUSED state notification.
                // The command was sent by us, so always pair it with play.
                current.transportControls.play()
            } catch (_: Exception) {
            }
            return current
        }
        return null
    }

    private fun endHold(resume: Boolean = true) {
        if (!holding && !finishing && freeze == null) return
        if (finishing && resume) return
        holding = false
        pinned = false
        pausedByTap = null
        holdConfirm?.let(main::removeCallbacks)
        holdConfirm = null
        pauseRequest?.let(main::removeCallbacks)
        pauseRequest = null
        resumeCheck?.let(main::removeCallbacks)
        resumeCheck = null
        hold++
        val view = freeze
        if (!resume || view == null) {
            controlsToken++
            // Whatever ends the hold, a borrowed focus goes back.
            resumeByFocus()
            if (resume) resumePlayer() else {
                pausedController = null
            }
            heldPlayer = null
            finishing = false
            // A tap, or the player went away: no fade, the live film is
            // already the picture underneath.
            if (view != null) removeFreezeImmediately(view)
            return
        }
        finishing = true
        // The card belongs to the hold, not to the pending network reply.
        view.clearCardOnRelease()
        if (resumeByFocus()) {
            // The player resumes on getting its focus back; give it the few
            // frames it needs to draw again before the picture comes off.
            val request = Runnable {
                resumeCheck = null
                if (!finishing || freeze !== view) return@Runnable
                heldPlayer = null
                finishing = false
                removeFreezeImmediately(view)
            }
            resumeCheck = request
            main.postDelayed(request, FOCUS_RESUME_MS)
            main.post { refresh() }
            return
        }
        // The frozen picture stays until the player is clean and playing.
        // A paused YouTube shows its controls; a tap puts them away, but only
        // once YouTube has waited out a possible double tap. Play is sent
        // into that wait so the film starts as the controls go, and the
        // cover comes off when both are true.
        val player = playerControls[heldPlayer]
        val bounds = windows.currentWindowMetrics.bounds
        // The tap spot is for the full-screen landscape player only.
        val hiding = !stripTop && pausedController != null && player != null &&
            controlsVisible(player.viewId) &&
            spotIsClear(bounds.width() * player.tapX, bounds.height() * player.tapY)
        val token = ++controlsToken
        if (hiding) {
            setStageTouchable(false)
            tapControlsAway(player!!, token)
        }
        val started = SystemClock.uptimeMillis()
        val resumeNow = Runnable {
            if (!finishing || freeze !== view) return@Runnable
            val controller = resumePlayer()
            if (controller == null) {
                heldPlayer = null
                finishing = false
                removeFreezeImmediately(view)
                return@Runnable
            }
            val watch = object : Runnable {
                override fun run() {
                    if (!finishing || freeze !== view) return
                    val playing = controller.playbackState?.state == PlaybackState.STATE_PLAYING
                    val clean = !hiding || !controlsVisible(player!!.viewId)
                    if ((playing && clean) || SystemClock.uptimeMillis() - started >= RELEASE_LIMIT_MS) {
                        trace("release done playing=$playing clean=$clean")
                        resumeCheck = null
                        heldPlayer = null
                        finishing = false
                        removeFreezeImmediately(view)
                    } else {
                        main.postDelayed(this, 16L)
                    }
                }
            }
            resumeCheck = watch
            main.post(watch)
        }
        resumeCheck = resumeNow
        main.postDelayed(resumeNow, if (hiding) PLAY_AFTER_TAP_MS else 0L)
        main.post { refresh() }
    }

    private fun removeFreezeImmediately(view: FreezeView) {
        trace("freeze removed")
        traceControls()
        if (freeze === view) freeze = null
        (view.parent as? ViewGroup)?.removeView(view)
        if (freeze == null) setStageTouchable(false)
        main.post { refresh() }
    }

    /**
     * Whether a film is being heard. isMusicActive alone misses Chrome,
     * which plays through AAudio and never shows up as the music stream, so
     * the players' own reports are asked as well.
     */
    private fun somethingPlays(): Boolean {
        if (audio.isMusicActive) return true
        return audio.activePlaybackConfigurations.any { config ->
            config.audioAttributes.usage == AudioAttributes.USAGE_MEDIA && started(config)
        }
    }

    private fun started(config: AudioPlaybackConfiguration): Boolean = try {
        AudioPlaybackConfiguration::class.java.getMethod("getPlayerState").invoke(config) == 2
    } catch (_: Exception) {
        // The state is not public API; its printed form is stable.
        config.toString().contains("state:started")
    }

    // --- Reading the picture ------------------------------------------------

    /** A row of words as seen on screen, from the page or from the picture. */
    private class RawLine(
        val block: Int,
        val box: RectF,
        val words: List<Pair<String, RectF>>,
        val context: String? = null,
    )

    private fun ocrLines(text: Text): List<RawLine> {
        val lines = mutableListOf<RawLine>()
        text.textBlocks.forEachIndexed { b, block ->
            for (line in block.lines) {
                val box = line.boundingBox ?: continue
                val words = line.elements.mapNotNull { element ->
                    val r = element.boundingBox ?: return@mapNotNull null
                    element.text to RectF(r)
                }.sortedBy { it.second.left }
                if (words.isNotEmpty()) lines += RawLine(b, RectF(box), words)
            }
        }
        return lines
    }

    /**
     * The text the app itself puts on screen - in a browser, the page's own
     * subtitle, exactly as the extension reads it on a computer. Exact words
     * in any alphabet, with each word's own box, which no picture can match.
     * Players that draw their subtitles into the picture have nothing here,
     * and the picture covers them.
     */
    private fun pageLines(): List<RawLine> {
        val root = rootInActiveWindow ?: return emptyList()
        val screen = windows.currentWindowMetrics.bounds
        val out = mutableListOf<RawLine>()
        val stack = ArrayDeque<AccessibilityNodeInfo>().apply { add(root) }
        var visited = 0
        var block = PAGE_BLOCKS
        while (stack.isNotEmpty() && visited < 4000) {
            val node = stack.removeLast()
            visited++
            if (!node.isVisibleToUser) continue
            val text = node.text?.toString()
            if (!text.isNullOrBlank() && text.length <= 600 && node.packageName != packageName) {
                val box = Rect().also { node.getBoundsInScreen(it) }
                if (!box.isEmpty && Rect.intersects(box, screen)) {
                    val words = wordBoxes(node, text, box, screen)
                    if (words.isNotEmpty()) {
                        out += rowsOf(words, block++, text.replace(Regex("\\s+"), " ").trim())
                        // Chrome repeats a text's words in the inline pieces
                        // beneath it; the whole is enough.
                        continue
                    }
                }
            }
            for (i in node.childCount - 1 downTo 0) node.getChild(i)?.let { stack.add(it) }
        }
        return out
    }

    private fun wordBoxes(
        node: AccessibilityNodeInfo,
        text: String,
        box: Rect,
        screen: Rect,
    ): List<Pair<String, RectF>> {
        val pieces = Regex("\\S+").findAll(text).toList()
        if (pieces.isEmpty()) return emptyList()
        val key = AccessibilityNodeInfo.EXTRA_DATA_TEXT_CHARACTER_LOCATION_KEY
        val chars: Array<out Any?>? = if (key in node.availableExtraData) {
            val args = Bundle().apply {
                putInt(AccessibilityNodeInfo.EXTRA_DATA_TEXT_CHARACTER_LOCATION_ARG_START_INDEX, 0)
                putInt(AccessibilityNodeInfo.EXTRA_DATA_TEXT_CHARACTER_LOCATION_ARG_LENGTH, text.length)
            }
            if (node.refreshWithExtraData(key, args)) {
                if (Build.VERSION.SDK_INT >= 33) node.extras.getParcelableArray(key, RectF::class.java)
                else @Suppress("DEPRECATION") node.extras.getParcelableArray(key)
            } else {
                null
            }
        } else {
            null
        }
        val screenF = RectF(screen)
        return pieces.mapNotNull { piece ->
            val found: RectF? = if (chars != null) {
                var union: RectF? = null
                for (i in piece.range) {
                    val r = chars.getOrNull(i) as? RectF ?: continue
                    if (r.isEmpty) continue
                    union = union?.apply { union(r) } ?: RectF(r)
                }
                union
            } else {
                // Without per-letter boxes a word's place would be a guess,
                // and a guessed highlight is worse than the picture's.
                null
            }
            found?.takeIf { RectF.intersects(it, screenF) }?.let { piece.value to it }
        }
    }

    /** A text that wraps is several rows to the eye. */
    private fun rowsOf(words: List<Pair<String, RectF>>, block: Int, context: String): List<RawLine> {
        val rows = mutableListOf<MutableList<Pair<String, RectF>>>()
        for (word in words) {
            val last = rows.lastOrNull()?.last()?.second
            if (last != null && word.second.centerY() < last.bottom && word.second.centerY() > last.top) {
                rows.last() += word
            } else {
                rows += mutableListOf(word)
            }
        }
        return rows.map { row ->
            val box = RectF(row.first().second).apply { row.forEach { union(it.second) } }
            RawLine(block, box, row.sortedBy { it.second.left }, context)
        }
    }

    /**
     * The picture decides where a word is: it is the only one of the two that
     * sees the letters, while an app's own boxes are line boxes - taller and
     * wider than the word, which put the highlight above it. The page decides
     * what the word is where it has it: exact spelling, any alphabet.
     */
    private fun arrange(page: List<RawLine>, picture: List<RawLine>): List<FreezeView.Word> {
        val seen = picture.flatMap { it.words }
        val used = HashSet<Int>()
        val placed = page.map { line ->
            val words = line.words.map { (text, box) ->
                val near = RectF(box).apply { inset(-box.height() / 2, -box.height() / 2) }
                val twin = seen.indices.firstOrNull { i ->
                    i !in used && sameWord(seen[i].first, text) && RectF.intersects(seen[i].second, near)
                }
                if (twin == null) {
                    text to box
                } else {
                    used += twin
                    text to RectF(seen[twin].second)
                }
            }
            val box = RectF(words.first().second).apply { words.forEach { union(it.second) } }
            RawLine(line.block, box, words, line.context)
        }
        val taken = placed.flatMap { line -> line.words.map { RectF(it.second).apply { inset(-4f, -4f) } } }
        val rest = picture.mapNotNull { line ->
            val left = line.words.filterNot { (_, r) -> taken.any { it.contains(r.centerX(), r.centerY()) } }
            if (left.isEmpty()) null else RawLine(line.block, line.box, left)
        }
        val lines = placed + rest
        if (lines.isEmpty()) return emptyList()
        // Reading order: top to bottom, and left to right within a row. Two
        // blocks side by side on one row are one row to a reader.
        val row = (lines.map { it.box.height() }.sorted()[lines.size / 2] / 2f).coerceAtLeast(1f)
        val ordered = lines.sortedWith(
            compareBy<RawLine>({ (it.box.centerY() / row).toInt() }, { it.box.left }),
        )
        // OCR often puts the two visible subtitle rows in separate text
        // blocks. Group neighbouring rows near the video bottom so selecting
        // one word sends the whole currently visible subtitle as context.
        // The selected word(s) still remain the only text translated/saved.
        val screen = windows.currentWindowMetrics.bounds
        val subtitleRows = ordered.filter {
            it.context == null && it.box.centerY() > screen.height() * .45f
        }.sortedBy { it.box.top }
        val ocrContexts = HashMap<RawLine, String>()
        var cluster = mutableListOf<RawLine>()
        fun finishCluster() {
            if (cluster.isEmpty()) return
            val fullLine = cluster.joinToString(" ") { part ->
                part.words.joinToString(" ") { it.first }
            }.take(300)
            cluster.forEach { ocrContexts[it] = fullLine }
            cluster = mutableListOf()
        }
        for (part in subtitleRows) {
            val previous = cluster.lastOrNull()
            if (previous != null) {
                val gap = part.box.top - previous.box.bottom
                val near = gap < maxOf(part.box.height(), previous.box.height()) * 2.4f &&
                    kotlin.math.abs(part.box.centerX() - previous.box.centerX()) < screen.width() * .35f
                if (!near || cluster.size >= 3) finishCluster()
            }
            cluster += part
        }
        finishCluster()
        val blockText = ordered.groupBy { it.block }.mapValues { (_, group) ->
            group.first().context
                ?: group.joinToString(" ") { line -> line.words.joinToString(" ") { it.first } }
        }
        val words = mutableListOf<FreezeView.Word>()
        ordered.forEachIndexed { index, line ->
            for ((word, box) in line.words) {
                words += FreezeView.Word(
                    word, selectionBox(box), index,
                    line.context ?: ocrContexts[line] ?: blockText[line.block] ?: word,
                )
            }
        }
        return words
    }

    // OCR and character-location APIs often trim the left bearing of a
    // capital glyph. The modest, height-relative allowance makes the first
    // letter selectable from its actual visual beginning.
    private fun selectionBox(box: RectF): RectF = RectF(box).apply {
        left -= minOf(height() * .24f, resources.displayMetrics.density * 10f)
        right += minOf(height() * .06f, resources.displayMetrics.density * 3f)
    }

    private fun sameWord(a: String, b: String): Boolean {
        val flat = { value: String -> value.filter { it.isLetterOrDigit() }.lowercase() }
        return flat(a).isNotEmpty() && flat(a) == flat(b)
    }

    // --- Timing trace (debuggable builds only) -------------------------------

    private var traceZero = 0L
    private val tracing by lazy {
        (applicationInfo.flags and android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0
    }

    /** `adb logcat -s SNTime`: milliseconds since the edge was touched. */
    private fun trace(what: String) {
        if (tracing) android.util.Log.d("SNTime", "+${SystemClock.uptimeMillis() - traceZero} $what")
    }

    private fun traceStates(controller: MediaController) {
        if (!tracing) return
        controller.registerCallback(object : MediaController.Callback() {
            override fun onPlaybackStateChanged(state: PlaybackState?) {
                trace("session state ${state?.state}")
                if (SystemClock.uptimeMillis() - traceZero > 8000) controller.unregisterCallback(this)
            }
        }, main)
    }

    /** Whether YouTube's controls are on screen, a few times after release. */
    private fun traceControls() {
        if (!tracing) return
        for (delay in longArrayOf(0, 150, 400, 800, 1500, 2500)) {
            main.postDelayed({
                val visible = try {
                    rootInActiveWindow
                        ?.findAccessibilityNodeInfosByViewId("com.google.android.youtube:id/controls_layout")
                        ?.any { it.isVisibleToUser } == true
                } catch (_: Exception) {
                    false
                }
                trace("youtube controls visible=$visible")
            }, delay)
        }
    }

    // --- Small things -------------------------------------------------------

    /** The card speaks the app's language, which may not be the phone's. */
    private fun localized(): Context {
        val code = prefs.getString("flutter.interface_language", "auto") ?: "auto"
        if (code == "auto") return this
        val config = Configuration(resources.configuration).apply { setLocale(Locale(code)) }
        return createConfigurationContext(config)
    }

    private fun appLabel(pkg: String?): String {
        if (pkg == null) return "Video"
        return try {
            packageManager.getApplicationLabel(packageManager.getApplicationInfo(pkg, 0)).toString()
        } catch (_: Exception) {
            "Video"
        }
    }

    private fun notice(message: Int) {
        Toast.makeText(localized(), message, Toast.LENGTH_SHORT).show()
    }

    /**
     * Development builds only: lets `adb` hold the edge, since a cable cannot
     * put two fingers on the screen at once.
     *
     *   adb shell am broadcast -a com.subtitlenotes.dev.HOLD --ez down true
     */
    @SuppressLint("UnspecifiedRegisterReceiverFlag")
    private fun registerDebugHook() {
        val receiver = object : BroadcastReceiver() {
            override fun onReceive(context: Context?, intent: Intent?) {
                if (intent?.action == "$packageName.DUMP") {
                    // Where the app's settings really live, names and sizes only.
                    for (dir in listOf(java.io.File(dataDir, "shared_prefs"), java.io.File(filesDir, "datastore"))) {
                        val files = dir.listFiles()?.joinToString { "${it.name}:${it.length()}" }
                        android.util.Log.d("SNTap", "dump ${dir.path} -> $files")
                    }
                    val keys = getSharedPreferences("FlutterSharedPreferences", MODE_PRIVATE).all.keys.sorted()
                    android.util.Log.d("SNTap", "dump keys=$keys")
                    return
                }
                if (intent?.action == "$packageName.READ") {
                    // Times a translation exactly as the card would ask for it.
                    val text = intent.getStringExtra("text") ?: return
                    val line = intent.getStringExtra("line") ?: text
                    val mode = if (intent.getBooleanExtra("careful", false)) SubtitleReader.Mode.CAREFUL else SubtitleReader.Mode.QUICK
                    if (intent.getBooleanExtra("warm", false)) reader.warmUp()
                    val asked = SystemClock.uptimeMillis()
                    reader.read(
                        text, line, mode,
                        onReading = { android.util.Log.d("SNTime", "read answer +${SystemClock.uptimeMillis() - asked} ${it.translation}") },
                        onFailure = { android.util.Log.d("SNTime", "read failed +${SystemClock.uptimeMillis() - asked} $it") },
                    )
                    return
                }
                if (intent?.getBooleanExtra("down", false) == true) beginHold() else endHold()
            }
        }
        val filter = IntentFilter("$packageName.HOLD").apply {
            addAction("$packageName.DUMP")
            addAction("$packageName.READ")
        }
        registerReceiver(receiver, filter, RECEIVER_EXPORTED)
        debugHook = receiver
    }

    companion object {
        private const val KEY_DISCLOSURE = "flutter.tap_disclosure_accepted_v3"
        const val KEY_ZONE = "flutter.tap_zone"
        const val KEY_REWIND = "flutter.rewind_seconds"
        const val KEY_TOP_ZONE = "flutter.tap_top_zone"
        private const val TOP_ZONE_WIDTH_DP = 120
        private const val TOP_ZONE_HEIGHT_DP = 56
        // Android's normal tap threshold is enough to distinguish a tap from
        // a hold; the previous 180 ms forced an avoidable extra video frame.
        private val TAP_MS = ViewConfiguration.getTapTimeout().toLong()
        private const val DOUBLE_TAP_MS = 320L
        // The window manager applies a touchability change within ~30-50 ms.
        private const val TAP_SETTLE_MS = 48L
        // YouTube acts on a single tap ~270 ms after it, having waited for a
        // second; play takes ~80 ms to start. Sending play this long after
        // release lands both together.
        private const val PLAY_AFTER_TAP_MS = 230L
        private const val RELEASE_LIMIT_MS = 900L
        private const val FOCUS_RESUME_MS = 140L
        private const val UNPIN_SETTLE_MS = 250L
        private const val LINGER_MS = 60_000L
        private const val PAGE_BLOCKS = 100_000

        fun isEnabled(context: Context): Boolean {
            val enabled = Settings.Secure.getString(
                context.contentResolver,
                Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES,
            ) ?: return false
            val me = ComponentName(context, SubtitleTapService::class.java)
            return enabled.split(':').any {
                ComponentName.unflattenFromString(it) == me
            }
        }
    }
}

/**
 * The strip the left hand rests on. Invisible, except for a short mark when
 * it first appears so there is a way to learn where it is, and a small
 * "−1 s" after a double tap so a rewind is never a guess.
 */
@SuppressLint("ViewConstructor")
class EdgeStrip(
    context: Context,
    private val onTouch: (Boolean) -> Unit,
    /** The portrait zone at the top centre, by the camera, not the left edge. */
    private val top: Boolean = false,
) : View(context) {
    private val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = 0xFFFFFFFF.toInt() }
    private val pill = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = 0xE018262B.toInt() }
    private val label = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = 0xFFEAF3F0.toInt()
        textAlign = Paint.Align.CENTER
        typeface = android.graphics.Typeface.DEFAULT_BOLD
    }
    private val density = resources.displayMetrics.density
    private var shownAt = 0L
    private var rewoundAt = 0L
    private var rewoundText = ""

    fun hint() {
        shownAt = SystemClock.uptimeMillis()
        postInvalidateOnAnimation()
    }

    fun rewound(seconds: Long) {
        rewoundAt = SystemClock.uptimeMillis()
        rewoundText = "−$seconds s"
        performHapticFeedback(HapticFeedbackConstants.CONFIRM)
        postInvalidateOnAnimation()
    }

    override fun onDraw(canvas: Canvas) {
        val now = SystemClock.uptimeMillis()
        var busy = false
        val age = now - shownAt
        if (age <= HINT_MS) {
            busy = true
            paint.alpha = (fade(age, HINT_MS) * 110).toInt()
            // A short bar along the edge it belongs to.
            val w = (if (top) 56 else 4) * density
            val h = (if (top) 4 else 56) * density
            val x = if (top) width / 2f - w / 2 else 6 * density
            val y = if (top) height - 10 * density else height / 2f - h / 2
            canvas.drawRoundRect(x, y, x + w, y + h, 2 * density, 2 * density, paint)
        }
        val since = now - rewoundAt
        if (since <= REWIND_MS) {
            busy = true
            val a = fade(since, REWIND_MS)
            label.textSize = 15 * resources.displayMetrics.scaledDensity
            val w = label.measureText(rewoundText) + 22 * density
            val h = 34 * density
            val x = if (top) width / 2f - w / 2 else 8 * density
            val y = if (top) height - h - 4 * density else height / 2f - h / 2
            pill.alpha = (a * 224).toInt()
            label.alpha = (a * 255).toInt()
            canvas.drawRoundRect(x, y, x + w, y + h, h / 2, h / 2, pill)
            canvas.drawText(rewoundText, x + w / 2, y + h / 2 - (label.ascent() + label.descent()) / 2, label)
        }
        if (busy) postInvalidateOnAnimation()
    }

    private fun fade(age: Long, total: Long) = when {
        age < 180 -> age / 180f
        age > total - 400 -> (total - age) / 400f
        else -> 1f
    }.coerceIn(0f, 1f)

    @SuppressLint("ClickableViewAccessibility")
    override fun onTouchEvent(event: MotionEvent): Boolean {
        when (event.actionMasked) {
            MotionEvent.ACTION_DOWN -> onTouch(true)
            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> onTouch(false)
        }
        return true
    }

    private companion object {
        const val HINT_MS = 1800L
        const val REWIND_MS = 900L
    }
}
