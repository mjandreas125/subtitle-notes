package com.subtitlenotes

import android.app.AppOpsManager
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Intent
import android.content.pm.PackageInstaller
import android.os.Build
import android.net.Uri
import android.os.Bundle
import android.os.PowerManager
import android.provider.Settings
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
    private val channelName = "com.subtitlenotes/selection"
    private val companionChannelName = "com.subtitlenotes/companion"
    private var pendingText: String? = null
    private var pendingPairCode: String? = null
    private var channel: MethodChannel? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        pendingText = textFrom(intent)
        pendingPairCode = pairCodeFrom(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        textFrom(intent)?.let { text ->
            pendingText = text
            channel?.invokeMethod("incomingText", text)
        }
        pairCodeFrom(intent)?.let { code ->
            pendingPairCode = code
            channel?.invokeMethod("incomingPairCode", code)
        }
    }

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        channel = MethodChannel(flutterEngine.dartExecutor.binaryMessenger, channelName)
        channel?.setMethodCallHandler { call, result ->
            when (call.method) {
                "takeInitialText" -> {
                    result.success(pendingText)
                    pendingText = null
                }
                "takeInitialPairCode" -> {
                    result.success(pendingPairCode)
                    pendingPairCode = null
                }
                else -> result.notImplemented()
            }
        }
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, companionChannelName)
            .setMethodCallHandler { call, result ->
                try {
                    when (call.method) {
                        "syncCompanionContent" -> {
                            // Writing the companion file and refreshing every
                            // home-screen widget takes long enough to be seen
                            // as a stutter if it runs on the main thread — and
                            // it always ran right as a card was animating away.
                            val cards = call.argument<List<Any>>("cards") ?: emptyList()
                            Thread {
                                try {
                                    CompanionStore.save(this, cards)
                                    SubtitleNotesWidgetProvider.updateAll(this)
                                } catch (_: Exception) {
                                    // The widget is a nicety; never let it
                                    // surface as an error in the app.
                                }
                            }.start()
                            result.success(true)
                        }
                        "pinWidget" -> result.success(requestPinWidget())
                        "tapServiceEnabled" -> result.success(SubtitleTapService.isEnabled(this))
                        "openTapServiceSettings" -> result.success(openTapServiceSettings())
                        "openAppInfo" -> result.success(openAppInfo())
                        "openAppsList" -> result.success(openAppsList())
                        "installedFromPlay" -> result.success(installedFromPlay())
                        "restrictedSettings" -> result.success(restrictedSettings())
                        "systemLabels" -> result.success(systemLabels())
                        "batteryExempt" -> result.success(
                            getSystemService(PowerManager::class.java)
                                ?.isIgnoringBatteryOptimizations(packageName) == true,
                        )
                        "requestBatteryExempt" -> result.success(requestBatteryExempt())
                        "mediaAccess" -> result.success(MediaAccessService.isEnabled(this))
                        "openMediaAccess" -> result.success(openMediaAccess())
                        // The phone's own caption style: YouTube and every
                        // player built on Android's caption support size
                        // their subtitles from it. No app may change it.
                        "openCaptionSettings" -> result.success(
                            try {
                                startActivity(Intent(Settings.ACTION_CAPTIONING_SETTINGS))
                                true
                            } catch (_: Exception) {
                                false
                            },
                        )
                        else -> result.notImplemented()
                    }
                } catch (error: Exception) {
                    result.error("native_action_failed", error.message, null)
                }
            }
    }

    /**
     * Asks the launcher to place the widget. Returns false when the launcher
     * does not support pinning, so the UI can fall back to written
     * instructions instead of claiming something happened.
     */
    private fun requestPinWidget(): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return false
        val manager = getSystemService(AppWidgetManager::class.java) ?: return false
        if (!manager.isRequestPinAppWidgetSupported) return false
        val provider = ComponentName(this, SubtitleNotesWidgetProvider::class.java)
        return manager.requestPinAppWidget(provider, null, null)
    }

    /** The public Android entry point for accessibility services.
     * ACCESSIBILITY_DETAILS_SETTINGS is a protected SystemApi on AOSP and
     * cannot be relied on by this app; Settings owns the final service switch.
     * The fragment-args extras ask Settings to scroll to and highlight this
     * service in the list; builds that do not know them simply ignore them.
     */
    private fun openTapServiceSettings(): Boolean {
        val key = ComponentName(this, SubtitleTapService::class.java).flattenToString()
        return try {
            startActivity(
                Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
                    .putExtra(":settings:fragment_args_key", key)
                    .putExtra(
                        ":settings:show_fragment_args",
                        Bundle().apply { putString(":settings:fragment_args_key", key) },
                    ),
            )
            true
        } catch (_: Exception) {
            false
        }
    }

    /**
     * Where this install stands with Android's restricted settings, which lock
     * the Accessibility and notification-access switches of an APK installed
     * from a file or a browser download (Android 13+):
     *
     * - "open": nothing is locked (Play install, older Android, or unlocked);
     * - "guarded": locked, and Android has not yet shown its warning, so the
     *   "Allow restricted settings" item does not exist in App info yet;
     * - "acknowledged": the warning was shown; App info now offers the item.
     *
     * The state lives in the app op `android:access_restricted_settings`
     * (see android.app.ecm.EnhancedConfirmationManager): ERRORED is guarded,
     * IGNORED is guarded-and-acknowledged, ALLOWED is not guarded, and on
     * Android 15+ DEFAULT means "decide from the install source". An app may
     * read its own op without any permission.
     */
    private fun restrictedSettings(): String {
        if (Build.VERSION.SDK_INT < 33) return "open"
        val source = try {
            packageManager.getInstallSourceInfo(packageName).packageSource
        } catch (_: Exception) {
            PackageInstaller.PACKAGE_SOURCE_UNSPECIFIED
        }
        val sideloaded = source == PackageInstaller.PACKAGE_SOURCE_LOCAL_FILE ||
            source == PackageInstaller.PACKAGE_SOURCE_DOWNLOADED_FILE
        val mode = try {
            getSystemService(AppOpsManager::class.java).unsafeCheckOpNoThrow(
                "android:access_restricted_settings",
                applicationInfo.uid,
                packageName,
            )
        } catch (_: Exception) {
            null
        }
        return when (mode) {
            AppOpsManager.MODE_IGNORED -> "acknowledged"
            AppOpsManager.MODE_ERRORED -> "guarded"
            AppOpsManager.MODE_ALLOWED -> "open"
            else -> if (sideloaded) "guarded" else "open"
        }
    }

    /**
     * The words Android's own Settings will show, read from the Settings app
     * itself, so the instructions quote this phone's wording in its language
     * (Samsung included). Missing entries fall back to Flutter's AOSP copy.
     */
    private fun systemLabels(): Map<String, String> {
        val labels = mutableMapOf<String, String>()
        val service = try {
            packageManager.getServiceInfo(
                ComponentName(this, SubtitleTapService::class.java), 0,
            ).loadLabel(packageManager).toString()
        } catch (_: Exception) {
            getString(R.string.tap_service_label)
        }
        labels["service"] = service
        labels["ok"] = getString(android.R.string.ok)
        val settings = try {
            packageManager.getResourcesForApplication("com.android.settings")
        } catch (_: Exception) {
            null
        } ?: return labels
        fun read(name: String, vararg args: Any): String? {
            val id = settings.getIdentifier(name, "string", "com.android.settings")
            if (id == 0) return null
            return try {
                settings.getString(id, *args).trim().takeIf { it.isNotEmpty() }
            } catch (_: Exception) {
                null
            }
        }
        read("app_restricted_settings_lockscreen_title")?.let { labels["allowRestricted"] = it }
        read("blocked_by_restricted_settings_title")?.let { labels["restricted"] = it }
        read("accessibility_service_primary_switch_title", service)?.let { labels["use"] = it }
        read("notification_access_detail_switch")?.let { labels["notification"] = it }
        read("accessibility_settings")?.let { labels["accessibility"] = it }
        read("allow")?.let { labels["allow"] = it }
        return labels
    }

    /** Android, not the app, owns the restricted-settings switch. */
    private fun openAppInfo(): Boolean = try {
        startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS)
            .setData(Uri.parse("package:$packageName")))
        true
    } catch (_: Exception) {
        false
    }

    /** Start from Android's Apps list instead of deep-linking to App info.
     * Some Samsung builds omit the overflow menu on a deep-linked details page.
     */
    private fun openAppsList(): Boolean = try {
        startActivity(Intent(Settings.ACTION_APPLICATION_SETTINGS))
        true
    } catch (_: Exception) {
        false
    }

    @Suppress("DEPRECATION")
    private fun installedFromPlay(): Boolean = try {
        val installer = if (Build.VERSION.SDK_INT >= 30) {
            packageManager.getInstallSourceInfo(packageName).installingPackageName
        } else {
            packageManager.getInstallerPackageName(packageName)
        }
        installer == "com.android.vending"
    } catch (_: Exception) {
        false
    }

    /**
     * Samsung freezes a background app within seconds, accessibility service
     * or not, and a frozen app cannot hear the edge being held. The system's
     * own one-tap question is the way out; the list is the fallback.
     */
    private fun requestBatteryExempt(): Boolean {
        val ask = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS)
            .setData(Uri.parse("package:$packageName"))
        val list = Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)
        for (intent in listOf(ask, list)) {
            try {
                startActivity(intent)
                return true
            } catch (_: Exception) {
            }
        }
        return false
    }

    /** This app's own notification-access switch, or the list as a fallback. */
    private fun openMediaAccess(): Boolean {
        val direct = Intent(Settings.ACTION_NOTIFICATION_LISTENER_DETAIL_SETTINGS)
            .putExtra(
                Settings.EXTRA_NOTIFICATION_LISTENER_COMPONENT_NAME,
                MediaAccessService.component(this).flattenToString(),
            )
        val list = Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)
        for (intent in listOf(direct, list)) {
            try {
                startActivity(intent)
                return true
            } catch (_: Exception) {
            }
        }
        return false
    }

    /**
     * Reads the pairing code out of a scanned `subtitlenotes://pair?code=…`
     * link. Anything that is not a plausible code is ignored rather than
     * handed to the UI.
     */
    private fun pairCodeFrom(intent: Intent?): String? {
        if (intent?.action != Intent.ACTION_VIEW) return null
        val code = intent.data?.getQueryParameter("code")?.trim()?.uppercase()
        return code?.takeIf { Regex("^[A-Z0-9]{6,12}$").matches(it) }
    }

    private fun textFrom(intent: Intent?): String? {
        if (intent == null) return null
        val text = when (intent.action) {
            Intent.ACTION_PROCESS_TEXT -> intent.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT)
            Intent.ACTION_SEND -> intent.getCharSequenceExtra(Intent.EXTRA_TEXT)
            else -> null
        }?.toString()?.trim()
        return text?.takeIf { it.isNotEmpty() }
    }
}
