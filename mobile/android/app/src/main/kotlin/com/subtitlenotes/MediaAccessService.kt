package com.subtitlenotes

import android.app.NotificationManager
import android.content.ComponentName
import android.content.Context
import android.service.notification.NotificationListenerService

/**
 * Deliberately empty. Android hands an app the controls of other apps'
 * players - the only way to rewind a film by exactly one second - only when
 * it is a notification listener. Nothing here reads, keeps or sends a single
 * notification; the class exists so the permission has something to name.
 */
class MediaAccessService : NotificationListenerService() {
    companion object {
        fun component(context: Context) = ComponentName(context, MediaAccessService::class.java)

        /** Asked of the system itself; the raw setting is not always readable. */
        fun isEnabled(context: Context): Boolean = try {
            context.getSystemService(NotificationManager::class.java)
                ?.isNotificationListenerAccessGranted(component(context)) == true
        } catch (_: Exception) {
            false
        }
    }
}
