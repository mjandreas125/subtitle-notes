package com.subtitlenotes

import android.animation.ValueAnimator
import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.SystemClock
import android.text.TextUtils
import android.util.TypedValue
import android.view.Gravity
import android.view.HapticFeedbackConstants
import android.view.MotionEvent
import android.view.View
import android.view.animation.DecelerateInterpolator
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import kotlin.math.exp
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sqrt

/**
 * The stopped frame. It is only a picture of the screen, laid exactly over
 * it, so to the eye the film has simply stopped. Words are chosen on it the
 * way text is chosen anywhere on Android - from the first word the finger
 * touched to the one under it now, whole words only - and the highlight
 * follows the finger rather than jumping after it.
 */
@SuppressLint("ViewConstructor")
class FreezeView(
    context: Context,
    private val frame: Bitmap,
    private val reader: SubtitleReader,
    private val source: String,
) : FrameLayout(context) {

    /** One word as read off the picture, in screen coordinates. */
    data class Word(val text: String, val box: RectF, val line: Int, val context: String)

    private val density = resources.displayMetrics.density
    private fun dp(value: Float) = value * density

    private var words: List<Word>? = null
    private var frameVisible = true
    private var firstFrameAction: (() -> Unit)? = null
    private val origin = IntArray(2)

    private var pointer = -1
    private var startX = 0f
    private var startY = 0f
    private var lastX = 0f
    private var lastY = 0f
    private var finishedEarly = false
    private var anchor = -1
    private var focus = -1

    private class Glow {
        val now = RectF()
        val target = RectF()
        var alpha = 0f
        var goal = 1f
    }

    private val glows = LinkedHashMap<Int, Glow>()
    private var lastFrameAt = 0L

    private val fill = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = GREEN }
    private val underline = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = GREEN }

    private var card: ReadingCard? = null
    private var generation = 0
    private var readingPending = false
    private var readingFinished: (() -> Unit)? = null

    init {
        setWillNotDraw(false)
        isHapticFeedbackEnabled = true
    }

    fun setWords(found: List<Word>) {
        words = found
        // Words may arrive twice - the page's first, then the picture's with
        // them - and an index into the old list means nothing in the new one.
        anchor = -1
        focus = -1
        if (pointer != -1 || finishedEarly) {
            // The finger got there before the reading did. Replay where it
            // started and where it is now, as if the words had been there.
            nearest(found, startX, startY)?.let { anchor = it }
            pick()
        }
        if (finishedEarly) {
            finishedEarly = false
            finish()
        }
        // "Whole line": the subtitle is chosen and read without a second
        // finger, once, as soon as there are words - unless a finger already
        // started choosing, which always wins.
        probe?.invoke("setWords ${found.size}: chosen=$lineChosen pointer=$pointer card=${card != null} line=${holdTranslatesLine()}")
        if (!lineChosen && pointer == -1 && card == null && subtitlesExpected && holdTranslatesLine()) {
            lineChosen = true
            chooseWholeLine(found)
        }
    }

    private var lineChosen = false

    /** Set by the service: a video is behind this picture, so a subtitle may be. */
    var subtitlesExpected = true

    private fun holdTranslatesLine() =
        context.getSharedPreferences("FlutterSharedPreferences", Context.MODE_PRIVATE)
            .getString("flutter.tap_hold_action", "select") == "line"

    /**
     * The subtitle, as a viewer would point at it: a run of text (words that
     * share one subtitle context) centred across the picture, the lowest such
     * run in its lower part. Subtitles are centred; the caption, username and
     * music line under a vertical video are not - and they sit lower, so
     * "lowest" alone picked them on TikTok. Without a centred run, the lowest
     * run of any kind.
     */
    private fun chooseWholeLine(list: List<Word>) {
        if (list.isEmpty()) {
            showMessage(R.string.tap_no_text)
            return
        }
        val width = resources.displayMetrics.widthPixels
        val height = resources.displayMetrics.heightPixels
        val low = list.indices.filter { list[it].box.centerY() > height * .45f }
        val all = low.ifEmpty { list.indices.toList() }.groupBy { list[it].context }.values
        // A subtitle is words set close together. A tab bar's labels are
        // spread across the width, and "8 +" on a feed's create button has
        // no letters at all; both sat lower and as centred as the line.
        fun subtitleLike(group: List<Int>): Boolean {
            if (group.sumOf { index -> list[index].text.count(Char::isLetter) } < 2) return false
            return group.groupBy { list[it].line }.values.all { row ->
                row.map { list[it].box }.sortedBy { it.left }.zipWithNext().all { (a, b) ->
                    b.left - a.right < 3f * max(a.height(), b.height())
                }
            }
        }
        val groups = all.filter(::subtitleLike).ifEmpty { all.toList() }
        val centred = groups.filter { group ->
            val left = group.minOf { list[it].box.left }
            val right = group.maxOf { list[it].box.right }
            kotlin.math.abs((left + right) / 2f - width / 2f) < width * .12f
        }
        val chosen = centred.ifEmpty { groups }
            .maxByOrNull { group -> group.maxOf { list[it].box.bottom } } ?: return
        probe?.invoke(
            "whole line: ${groups.size} runs, ${centred.size} centred, chose \"" +
                chosen.joinToString(" ") { list[it].text } + "\"",
        )
        anchor = chosen.min()
        focus = chosen.max()
        retarget(list)
        performHapticFeedback(HapticFeedbackConstants.CONFIRM)
        showCard(list)
    }

    fun dismiss(onGone: () -> Unit) {
        generation++
        readingFinished = null
        animate().alpha(0f).setDuration(160).setInterpolator(DecelerateInterpolator())
            .withEndAction(onGone).start()
    }

    fun waitForReading(done: () -> Unit): Boolean {
        if (!readingPending) return false
        readingFinished = done
        return true
    }

    fun hasCard(): Boolean = card != null

    fun afterFirstFrame(action: () -> Unit) {
        firstFrameAction = action
    }

    /** Timing probe for debuggable builds; null in normal use. */
    var probe: ((String) -> Unit)? = null

    override fun onAttachedToWindow() {
        super.onAttachedToWindow()
        probe?.invoke("freeze attached")
    }

    override fun onLayout(changed: Boolean, left: Int, top: Int, right: Int, bottom: Int) {
        super.onLayout(changed, left, top, right, bottom)
        if (firstFrameAction != null) probe?.invoke("freeze laid out")
    }

    /** The edge finger has lifted: the translation must go with it. */
    fun clearCardOnRelease() {
        generation++
        readingPending = false
        readingFinished = null
        card?.let { current ->
            current.stop()
            removeView(current)
        }
        card = null
        clearSelection()
    }

    /** Keep a late translation card, but let the live player be seen again. */
    fun unfreeze() {
        frameVisible = false
        clearSelection()
        invalidate()
    }

    private fun finishReading() {
        readingPending = false
        val callback = readingFinished
        readingFinished = null
        callback?.invoke()
    }

    // --- Touch --------------------------------------------------------------

    private var swallowUntil = 0L
    private var onSwallowed: (() -> Unit)? = null
    private var swallowing = false

    // A pinned frame (vertical feeds that pause on a tap): the place to touch
    // to play on, in screen coordinates, marked so it is never a guess.
    private var resumeZone: RectF? = null
    private var onResume: (() -> Unit)? = null
    private val chipFill = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = 0xE618262B.toInt() }
    private val chipText by lazy {
        Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = INK
            textSize = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, 14f, resources.displayMetrics)
            typeface = nunito(context, 800)
            textAlign = Paint.Align.CENTER
        }
    }

    fun setResumeZone(zone: RectF, onTap: () -> Unit) {
        resumeZone = zone
        onResume = onTap
        invalidate()
    }

    private fun drawResumeChip(canvas: Canvas, zone: RectF) {
        val label = "▶  " + context.getString(R.string.tap_resume)
        val height = dp(34f)
        val width = chipText.measureText(label) + dp(30f)
        val centreY = zone.bottom - height / 2f + dp(6f)
        val chip = RectF(zone.centerX() - width / 2, centreY - height / 2, zone.centerX() + width / 2, centreY + height / 2)
        canvas.drawRoundRect(chip, height / 2, height / 2, chipFill)
        canvas.drawText(label, chip.centerX(), chip.centerY() - (chipText.ascent() + chipText.descent()) / 2, chipText)
    }

    /**
     * The service is about to tap the player beneath, through this cover. If
     * the tap arrives here instead (the cover was not yet see-through to
     * touch), it is not a word being picked: swallow it and say so.
     */
    fun swallowTap(within: Long, onHit: () -> Unit) {
        swallowUntil = SystemClock.uptimeMillis() + within
        onSwallowed = onHit
    }

    @SuppressLint("ClickableViewAccessibility")
    override fun onTouchEvent(event: MotionEvent): Boolean {
        val zone = resumeZone
        if (zone != null && event.actionMasked == MotionEvent.ACTION_DOWN &&
            RectF(zone).apply { inset(-dp(16f), -dp(16f)) }.contains(event.rawX, event.rawY)
        ) {
            swallowing = true
            resumeZone = null
            onResume?.also { onResume = null }?.invoke()
            invalidate()
            return true
        }
        if (event.actionMasked == MotionEvent.ACTION_DOWN && SystemClock.uptimeMillis() < swallowUntil) {
            swallowUntil = 0L
            swallowing = true
            onSwallowed?.also { onSwallowed = null }?.invoke()
            return true
        }
        if (swallowing) {
            val action = event.actionMasked
            if (action == MotionEvent.ACTION_UP || action == MotionEvent.ACTION_CANCEL) swallowing = false
            return true
        }
        if (!frameVisible) return true
        when (event.actionMasked) {
            MotionEvent.ACTION_DOWN, MotionEvent.ACTION_POINTER_DOWN -> {
                if (pointer != -1) return true
                val index = event.actionIndex
                pointer = event.getPointerId(index)
                begin(event.getRawX(index), event.getRawY(index))
            }
            MotionEvent.ACTION_MOVE -> {
                val index = event.findPointerIndex(pointer)
                if (index >= 0) {
                    lastX = event.getRawX(index)
                    lastY = event.getRawY(index)
                    pick()
                }
            }
            MotionEvent.ACTION_POINTER_UP -> {
                if (event.getPointerId(event.actionIndex) == pointer) finish()
            }
            MotionEvent.ACTION_UP -> finish()
            MotionEvent.ACTION_CANCEL -> {
                pointer = -1
                clearSelection()
            }
        }
        return true
    }

    private fun begin(x: Float, y: Float) {
        generation++
        readingPending = false
        readingFinished = null
        card?.leave()
        card = null
        finishedEarly = false
        anchor = -1
        focus = -1
        startX = x
        startY = y
        lastX = x
        lastY = y
        pick()
    }

    private fun pick() {
        val list = words ?: return
        val hit = nearest(list, lastX, lastY) ?: return
        if (anchor < 0) anchor = hit
        if (hit == focus) return
        focus = hit
        retarget(list)
        performHapticFeedback(
            if (Build.VERSION.SDK_INT >= 34) HapticFeedbackConstants.SEGMENT_FREQUENT_TICK
            else HapticFeedbackConstants.TEXT_HANDLE_MOVE,
        )
    }

    private fun finish() {
        pointer = -1
        val list = words
        if (list == null) {
            // Lifted before the words were read; the card follows them.
            finishedEarly = true
            return
        }
        if (anchor < 0 || focus < 0) {
            clearSelection()
            if (list.isEmpty()) showMessage(R.string.tap_no_text)
            return
        }
        showCard(list)
    }

    /**
     * The word the finger means. A fingertip covers what it touches, so the
     * reach is generous, and a word already chosen is kept unless another is
     * clearly closer - otherwise the choice flickers between two neighbours.
     * Distance up and down counts for more than sideways: sliding along a
     * line should not fall into the one below it.
     */
    private fun nearest(list: List<Word>, x: Float, y: Float): Int? {
        val aimY = y - dp(4f)
        var best = -1
        var bestDistance = Float.MAX_VALUE
        list.forEachIndexed { index, word ->
            val d = distance(word.box, x, aimY)
            if (d < bestDistance) {
                bestDistance = d
                best = index
            }
        }
        if (best < 0 || bestDistance > dp(30f)) return null
        // The text the finger started in wins a close call: drifting a little
        // past the end of a paragraph must not jump into the next one.
        if (anchor in list.indices && list[best].context != list[anchor].context) {
            val home = homeLines(list)
            var homeBest = -1
            var homeDistance = Float.MAX_VALUE
            list.forEachIndexed { index, word ->
                if (word.line !in home) return@forEachIndexed
                val d = distance(word.box, x, aimY)
                if (d < homeDistance) {
                    homeDistance = d
                    homeBest = index
                }
            }
            if (homeBest >= 0 && homeDistance <= bestDistance + dp(14f)) {
                best = homeBest
                bestDistance = homeDistance
            }
        }
        // A row holds on to the finger: sliding along a line wobbles up and
        // down, and the row below must not take over on a near miss.
        if (focus in list.indices) {
            // Enough to ride out a wobble, small enough that a finger resting
            // on the next row of small text still moves there.
            val margin = if (list[best].line == list[focus].line) dp(6f) else dp(10f)
            if (distance(list[focus].box, x, aimY) <= bestDistance + margin) return focus
        }
        return best
    }

    private fun distance(box: RectF, x: Float, y: Float): Float {
        val dx = max(max(box.left - x, 0f), x - box.right)
        val dy = max(max(box.top - y, 0f), y - box.bottom) * 1.5f
        return sqrt(dx * dx + dy * dy)
    }

    // --- The highlight ------------------------------------------------------

    /**
     * The words between where the finger started and where it is now - but
     * only within the piece of text it started in. Reading order runs across
     * the whole screen, so a plain range swept up headings, menus and the next
     * column whenever the finger strayed: a phrase came back as half a web
     * page. How much of that one text to take is the reader's choice.
     */
    private fun selection(list: List<Word>): List<Int> {
        if (anchor !in list.indices || focus !in list.indices) return emptyList()
        val lo = min(anchor, focus)
        val hi = max(anchor, focus)
        val home = homeLines(list)
        return (lo..hi).filter { list[it].line in home }
    }

    /**
     * The rows that belong to the text the finger started in: every row of
     * its own block - and, over a video, the rows stacked right against them.
     * A browser draws each subtitle row as its own element, so by blocks
     * alone a two-row subtitle could not be selected across both rows.
     * Paragraphs, menus and the next column sit further apart and stay out.
     */
    private fun homeLines(list: List<Word>): Set<Int> {
        val home = list[anchor].context
        val joined = list.filter { it.context == home }.map { it.line }.toMutableSet()
        if (!subtitlesExpected) return joined
        val boxes = HashMap<Int, RectF>()
        list.forEach { word -> boxes.getOrPut(word.line) { RectF(word.box) }.union(word.box) }
        // Rows of one subtitle share a size and there are at most three of
        // them; the title and description under a browser's video do not.
        var added = 0
        var grew = true
        while (grew && added < 2) {
            grew = false
            for ((line, box) in boxes) {
                if (line in joined || added >= 2) continue
                val touches = joined.any { other ->
                    val near = boxes[other] ?: return@any false
                    val gap = max(box.top - near.bottom, near.top - box.bottom)
                    val ratio = box.height() / max(near.height(), 1f)
                    gap < 1.2f * max(box.height(), near.height()) &&
                        ratio in 0.7f..1.4f &&
                        box.left < near.right && near.left < box.right
                }
                if (touches) {
                    joined += line
                    added++
                    grew = true
                }
            }
        }
        return joined
    }

    private fun retarget(list: List<Word>) {
        val chosen = selection(list)
        val byLine = chosen.groupBy { list[it].line }
        for ((line, glow) in glows) if (line !in byLine) glow.goal = 0f
        for ((line, indices) in byLine) {
            val union = RectF(list[indices.first()].box)
            indices.forEach { union.union(list[it].box) }
            // Just clear of the letters: the highlight is meant to sit on the
            // word, not around the line it came from.
            union.inset(-dp(4f), -dp(2f))
            val glow = glows.getOrPut(line) {
                Glow().apply {
                    // A new line starts exactly on its first word.
                    now.set(list[indices.first()].box)
                    now.inset(-dp(4f), -dp(2f))
                }
            }
            glow.target.set(union)
            glow.goal = 1f
        }
        postInvalidateOnAnimation()
    }

    private fun clearSelection() {
        anchor = -1
        focus = -1
        glows.values.forEach { it.goal = 0f }
        postInvalidateOnAnimation()
    }

    override fun onDraw(canvas: Canvas) {
        if (!frameVisible) return
        getLocationOnScreen(origin)
        canvas.save()
        canvas.translate(-origin[0].toFloat(), -origin[1].toFloat())
        canvas.drawBitmap(frame, 0f, 0f, null)
        // addView() returns before SurfaceFlinger has ever seen this cover.
        // Ask the player to pause only after the frozen picture was drawn.
        firstFrameAction?.let { action ->
            firstFrameAction = null
            probe?.invoke("freeze onDraw")
            post { action() }
        }

        val now = SystemClock.uptimeMillis()
        val dt = if (lastFrameAt == 0L) 16f else min(now - lastFrameAt, 48L).toFloat()
        lastFrameAt = now
        // A short, damped follow: two or three frames to land on the next
        // word, so it reads as motion without ever trailing the finger.
        val k = 1f - exp(-dt / 22f)
        val ka = 1f - exp(-dt / 40f)
        var moving = false
        val gone = mutableListOf<Int>()
        for ((line, glow) in glows) {
            val r = glow.now
            val t = glow.target
            r.left += (t.left - r.left) * k
            r.top += (t.top - r.top) * k
            r.right += (t.right - r.right) * k
            r.bottom += (t.bottom - r.bottom) * k
            glow.alpha += (glow.goal - glow.alpha) * ka
            val settled = kotlin.math.abs(t.left - r.left) < .5f &&
                kotlin.math.abs(t.right - r.right) < .5f &&
                kotlin.math.abs(t.top - r.top) < .5f &&
                kotlin.math.abs(t.bottom - r.bottom) < .5f &&
                kotlin.math.abs(glow.goal - glow.alpha) < .01f
            if (!settled) moving = true
            if (glow.goal == 0f && glow.alpha < .02f) {
                gone += line
                continue
            }
            val radius = min(r.height() / 2.4f, dp(10f))
            fill.alpha = (glow.alpha * 0.34f * 255).toInt()
            canvas.drawRoundRect(r, radius, radius, fill)
            underline.alpha = (glow.alpha * 0.95f * 255).toInt()
            val bar = dp(2.5f)
            canvas.drawRoundRect(
                r.left + radius / 2, r.bottom - bar, r.right - radius / 2, r.bottom,
                bar, bar, underline,
            )
        }
        gone.forEach { glows.remove(it) }
        resumeZone?.let { zone -> drawResumeChip(canvas, zone) }
        canvas.restore()
        if (moving) postInvalidateOnAnimation() else lastFrameAt = 0L
    }

    // --- The card -----------------------------------------------------------

    private fun showCard(list: List<Word>) {
        val chosen = selection(list).map { list[it] }
        if (chosen.isEmpty()) return
        val text = chosen.joinToString(" ") { it.text }.trim { !it.isLetterOrDigit() }
        if (text.isEmpty()) return
        val line = chosen.map { it.context }.distinct().joinToString(" ")
        // The card keeps clear of the whole subtitle, not just the chosen
        // words - covering the line above them hides what they belong to.
        val lines = chosen.map { it.line }.toSet()
        val contexts = chosen.map { it.context }.toSet()
        val around = RectF(chosen.first().box).apply {
            list.filter { it.line in lines || it.context in contexts }.forEach { union(it.box) }
        }

        val gen = ++generation
        readingPending = true
        val automaticSave = saveSelectedSubtitles()
        val view = ReadingCard(context, text, minimalTranslation(), automaticSave)
        card = view
        addView(view, LayoutParams(LayoutParams.WRAP_CONTENT, LayoutParams.WRAP_CONTENT))
        view.anchorTo(around)

        if (!reader.signedIn()) {
            view.fail(SubtitleReader.Outcome.SIGNED_OUT)
            finishReading()
            return
        }
        val asked = SystemClock.uptimeMillis()
        reader.read(
            text,
            line,
            readingMode(),
            onReading = {
                probe?.invoke("card reading +${SystemClock.uptimeMillis() - asked} ms")
                if (gen == generation) {
                    view.reading(it)
                    finishReading()
                }
            },
            onFailure = {
                if (gen == generation) {
                    view.fail(it)
                    finishReading()
                }
            },
        )
        view.onSave = {
            reader.save(text, line, source) { outcome -> if (gen == generation) view.saved(outcome) }
        }
        // This is the same preference as "When you share text" in Flutter.
        // The edge reader is native, so it must read that preference itself
        // rather than merely showing a Save button that disagrees with the app.
        if (automaticSave) view.saveAutomatically()
    }

    private fun readingMode() = when (
        context.getSharedPreferences("FlutterSharedPreferences", Context.MODE_PRIVATE)
            .getString("flutter.tap_translation_mode", "careful")
    ) {
        "fast" -> SubtitleReader.Mode.QUICK
        else -> SubtitleReader.Mode.CAREFUL
    }

    private fun saveSelectedSubtitles() =
        context.getSharedPreferences("FlutterSharedPreferences", Context.MODE_PRIVATE)
            .getString("flutter.capture_mode", "instant") != "review"

    private fun minimalTranslation() =
        context.getSharedPreferences("FlutterSharedPreferences", Context.MODE_PRIVATE)
            .getString("flutter.tap_translation_layout", "card") == "minimal"

    private fun showMessage(message: Int) {
        val view = ReadingCard(context, null, false, false)
        card = view
        addView(view, LayoutParams(LayoutParams.WRAP_CONTENT, LayoutParams.WRAP_CONTENT))
        view.message(context.getString(message))
        view.anchorTo(RectF(lastX, lastY, lastX, lastY))
    }

    /**
     * The card the extension shows, drawn with the app's own colours and type:
     * the words chosen, their meaning, and a way to keep them.
     */
    @SuppressLint("ViewConstructor")
    private inner class ReadingCard(
        context: Context,
        selected: String?,
        private val minimal: Boolean,
        automaticSave: Boolean,
    ) : LinearLayout(context) {
        var onSave: (() -> Unit)? = null
        private var saving = false

        private val chosen = label(13.5f, INK2, 700).apply {
            maxLines = 2
            ellipsize = TextUtils.TruncateAt.END
            text = selected
            visibility = if (selected == null || minimal) GONE else VISIBLE
        }
        private val meaning = label(21f, INK, 800).apply { text = "···" }
        private val detail = label(14.5f, INK2, 600).apply { visibility = GONE }
        private val save = label(15f, 0xFFFFFFFF.toInt(), 800).apply {
            setText(R.string.tap_save)
            background = GradientDrawable().apply {
                cornerRadius = dp(12f)
                setColor(GREEN)
            }
            setPadding(dp(16f).toInt(), dp(8f).toInt(), dp(16f).toInt(), dp(9f).toInt())
            isClickable = true
            setOnClickListener {
                performHapticFeedback(HapticFeedbackConstants.CONFIRM)
                beginSave()
            }
            visibility = if (selected == null || (minimal && automaticSave)) GONE else VISIBLE
        }
        private var receivedReading = false
        private var anchor: RectF? = null
        private var placed = false
        private val pulse = ValueAnimator.ofFloat(.35f, 1f).apply {
            duration = 650
            repeatMode = ValueAnimator.REVERSE
            repeatCount = ValueAnimator.INFINITE
            addUpdateListener { meaning.alpha = it.animatedValue as Float }
            start()
        }

        init {
            orientation = VERTICAL
            isClickable = true
            background = GradientDrawable().apply {
                cornerRadius = dp(if (minimal) 14f else 18f)
                setColor(SURFACE)
                setStroke(dp(1f).toInt(), LINE)
            }
            elevation = dp(12f)
            setPadding(
                dp(if (minimal) 14f else 18f).toInt(),
                dp(if (minimal) 9f else 12f).toInt(),
                dp(if (minimal) 14f else 18f).toInt(),
                dp(if (minimal) 10f else 14f).toInt(),
            )
            addView(chosen)
            addView(meaning, spaced(4f))
            addView(detail, spaced(2f))
            addView(save, spaced(12f).apply { gravity = Gravity.START })
            alpha = 0f
            addOnLayoutChangeListener { _, l, t, r, b, ol, ot, orr, ob ->
                if (r - l != orr - ol || b - t != ob - ot) place()
            }
        }

        override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
            val parentWidth = (parent as? View)?.width ?: resources.displayMetrics.widthPixels
            val cap = min(dp(400f).toInt(), (parentWidth * .62f).toInt())
            super.onMeasure(MeasureSpec.makeMeasureSpec(cap, MeasureSpec.AT_MOST), heightMeasureSpec)
        }

        fun anchorTo(around: RectF) {
            anchor = around
        }

        fun reading(reading: SubtitleReader.Reading) {
            receivedReading = true
            show(reading.translation, reading.detail)
        }

        fun saveAutomatically() = beginSave()

        private fun beginSave() {
            if (saving) return
            saving = true
            save.isEnabled = false
            save.alpha = .6f
            onSave?.invoke()
        }

        fun fail(outcome: SubtitleReader.Outcome) {
            if (receivedReading) return
            // This request has no answer yet, so replace the loading pulse.
            if (meaning.text != "···") return
            val message = when (outcome) {
                SubtitleReader.Outcome.SIGNED_OUT -> R.string.tap_sign_in
                SubtitleReader.Outcome.OFFLINE -> R.string.tap_offline
                else -> R.string.tap_failed
            }
            message(context.getString(message))
            save.visibility = GONE
        }

        fun message(text: String) {
            pulse.cancel()
            meaning.alpha = 1f
            meaning.setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
            meaning.text = text
        }

        fun saved(outcome: SubtitleReader.Outcome) {
            if (outcome == SubtitleReader.Outcome.OK) {
                save.setText(R.string.tap_saved)
                save.setTextColor(GREEN)
                save.background = null
                save.setPadding(0, dp(8f).toInt(), 0, dp(9f).toInt())
                save.alpha = 1f
            } else {
                saving = false
                save.isEnabled = true
                save.alpha = 1f
                save.setText(
                    if (outcome == SubtitleReader.Outcome.SIGNED_OUT) R.string.tap_sign_in
                    else R.string.tap_save_again,
                )
            }
        }

        private fun show(translation: String, more: String?) {
            pulse.cancel()
            meaning.animate().cancel()
            meaning.alpha = 1f
            meaning.text = translation
            detail.text = more
            detail.visibility = if (minimal || more.isNullOrBlank()) GONE else VISIBLE
        }

        /** Above the words when there is room, below them when there is not. */
        private fun place() {
            val around = anchor ?: return
            val host = this@FreezeView
            if (width == 0 || host.width == 0) return
            host.getLocationOnScreen(origin)
            val margin = dp(12f)
            val gap = dp(14f)
            val left = (around.centerX() - origin[0] - width / 2f)
                .coerceIn(margin, max(margin, host.width - width - margin))
            var y = around.top - origin[1] - height - gap
            if (y < margin) y = around.bottom - origin[1] + gap
            y = y.coerceIn(margin, max(margin, host.height - height - margin))
            if (!placed) {
                placed = true
                translationX = left
                translationY = y + dp(8f)
                scaleX = .97f
                scaleY = .97f
                animate().alpha(1f).translationY(y).scaleX(1f).scaleY(1f)
                    .setDuration(190).setInterpolator(DecelerateInterpolator(1.6f)).start()
            } else {
                animate().translationX(left).translationY(y)
                    .setDuration(140).setInterpolator(DecelerateInterpolator()).start()
            }
        }

        fun leave() {
            pulse.cancel()
            animate().alpha(0f).translationYBy(dp(4f)).setDuration(110)
                .withEndAction { (parent as? FrameLayout)?.removeView(this) }.start()
        }

        fun stop() {
            pulse.cancel()
            animate().cancel()
        }

        private fun spaced(top: Float) = LayoutParams(
            LayoutParams.WRAP_CONTENT, LayoutParams.WRAP_CONTENT,
        ).apply { topMargin = dp(top).toInt() }

        private fun label(size: Float, color: Int, weight: Int) = TextView(context).apply {
            setTextSize(TypedValue.COMPLEX_UNIT_SP, size)
            setTextColor(color)
            typeface = nunito(context, weight)
            includeFontPadding = false
            setLineSpacing(0f, 1.12f)
        }
    }

    private companion object {
        // The app's dark palette (lib/design/tokens.dart): the card sits over
        // a film, which is dark whatever theme the phone is in.
        const val GREEN = 0xFF35BE58.toInt()
        const val SURFACE = 0xF218262B.toInt()
        const val LINE = 0xFF2C4149.toInt()
        const val INK = 0xFFEAF3F0.toInt()
        const val INK2 = 0xFF92A7AD.toInt()

        private val faces = HashMap<Int, Typeface>()

        /** Nunito, straight out of the Flutter assets, at any weight. */
        fun nunito(context: Context, weight: Int): Typeface = faces.getOrPut(weight) {
            try {
                Typeface.Builder(context.assets, "flutter_assets/assets/fonts/Nunito.ttf")
                    .setFontVariationSettings("'wght' $weight")
                    .build()
            } catch (_: Exception) {
                null
            } ?: Typeface.create(Typeface.DEFAULT, weight, false)
        }
    }
}
