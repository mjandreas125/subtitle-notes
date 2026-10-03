package com.subtitlenotes

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.SystemClock
import android.widget.RemoteViews
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

internal data class CompanionCard(val word: String, val translation: String, val source: String)

internal object CompanionStore {
    private const val fileName = "subtitle_notes_companion.json"

    fun save(context: Context, values: List<Any>) {
        val cards = JSONArray()
        values.forEach { value ->
            val map = value as? Map<*, *> ?: return@forEach
            val word = map["word"]?.toString()?.trim().orEmpty()
            val translation = map["translation"]?.toString()?.trim().orEmpty()
            if (word.isNotEmpty() && translation.isNotEmpty()) {
                cards.put(JSONObject().apply {
                    put("word", word)
                    put("translation", translation)
                    put("source", map["source"]?.toString().orEmpty())
                })
            }
        }
        File(context.filesDir, fileName).writeText(JSONObject().put("cards", cards).toString())
    }

    fun random(context: Context): CompanionCard? {
        val file = File(context.filesDir, fileName)
        if (!file.exists()) return null
        val cards = JSONObject(file.readText()).optJSONArray("cards") ?: return null
        if (cards.length() == 0) return null
        val card = cards.optJSONObject((0 until cards.length()).random()) ?: return null
        return CompanionCard(card.optString("word"), card.optString("translation"), card.optString("source"))
    }
}
class SubtitleNotesWidgetProvider : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        ids.forEach { update(context, manager, it) }
    }

    override fun onEnabled(context: Context) = updateAll(context)

    companion object {
        fun updateAll(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val component = ComponentName(context, SubtitleNotesWidgetProvider::class.java)
            val ids = manager.getAppWidgetIds(component)
            ids.forEach { update(context, manager, it) }
            WidgetRefreshSchedule.schedule(context, enabled = ids.isNotEmpty())
        }

        private fun update(context: Context, manager: AppWidgetManager, id: Int) {
            val card = CompanionStore.random(context)
            val view = RemoteViews(context.packageName, R.layout.subtitle_notes_widget)
            view.setTextViewText(R.id.widget_word, card?.word ?: "Your next phrase")
            view.setTextViewText(R.id.widget_translation, card?.translation ?: "Open Subtitle Notes to begin")
            view.setTextViewText(R.id.widget_source, card?.source?.takeIf { it.isNotBlank() } ?: "PERSONAL STUDY")
            val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)
            val pending = PendingIntent.getActivity(context, 31, launch, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            view.setOnClickPendingIntent(R.id.widget_root, pending)
            manager.updateAppWidget(id, view)
        }
    }
}
class WidgetRefreshReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val pending = goAsync()
        Thread {
            try {
                SubtitleNotesWidgetProvider.updateAll(context)
            } finally {
                pending.finish()
            }
        }.start()
    }
}

internal object WidgetRefreshSchedule {
    private const val action = "com.subtitlenotes.REFRESH_WIDGET"
    private const val intervalMs = 5 * 60 * 1000L

    fun schedule(context: Context, enabled: Boolean) {
        val alarm = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(context, WidgetRefreshReceiver::class.java).setAction(action)
        val pending = PendingIntent.getBroadcast(
            context,
            942,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        if (!enabled) {
            alarm.cancel(pending)
            return
        }
        alarm.setAndAllowWhileIdle(
            AlarmManager.ELAPSED_REALTIME_WAKEUP,
            SystemClock.elapsedRealtime() + intervalMs,
            pending,
        )
    }
}
