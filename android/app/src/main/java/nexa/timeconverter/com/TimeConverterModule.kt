package nexa.timeconverter.com

import android.annotation.SuppressLint
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.core.app.NotificationManagerCompat
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.UiThreadUtil
import com.facebook.react.uimanager.ViewManager
import com.google.android.play.core.review.ReviewManagerFactory
import java.util.Locale
import org.json.JSONTokener

class TimeConverterModule(private val context: ReactApplicationContext) :
    ReactContextBaseJavaModule(context) {

  override fun getName() = "TimeConverterNative"

  override fun getConstants(): Map<String, Any?> =
      mapOf("state" to Store.state(context), "locale" to Locale.getDefault().toLanguageTag())

  @ReactMethod
  fun save(state: String) {
    Store.saveState(context, state)
    ClockWidget.refresh(context)
  }

  /**
   * Versions up to 1.2 showed the website in a WebView, which kept the user's cities in
   * localStorage. An empty page with the same origin can read them without a network.
   */
  @SuppressLint("SetJavaScriptEnabled") // Runs only the script below.
  @ReactMethod
  fun readOldData(promise: Promise) {
    UiThreadUtil.runOnUiThread {
      val web = WebView(context)
      web.settings.javaScriptEnabled = true
      web.settings.domStorageEnabled = true
      web.webViewClient =
          object : WebViewClient() {
            private var asked = false

            override fun onPageFinished(view: WebView, url: String) {
              if (asked) return
              asked = true
              view.evaluateJavascript(
                  """
                  JSON.stringify({
                    store: localStorage.getItem('world-time-store'),
                    language: localStorage.getItem('language')
                  })
                  """) {
                    promise.resolve(JSONTokener(it).nextValue() as? String ?: "{}")
                    view.destroy()
                  }
            }
          }
      web.loadDataWithBaseURL(
          "https://time-converter-woad-iota.vercel.app/", "<html></html>", "text/html", null, null)
    }
  }

  @ReactMethod
  fun requestReview() {
    val manager = ReviewManagerFactory.create(context)
    manager.requestReviewFlow().addOnSuccessListener { info ->
      context.currentActivity?.let { manager.launchReviewFlow(it, info) }
    }
  }

  @ReactMethod
  fun scheduleReminder(at: Double, title: String, body: String, promise: Promise) {
    if (!NotificationManagerCompat.from(context).areNotificationsEnabled()) {
      promise.resolve(false)
      return
    }
    ReminderReceiver.add(context, Reminder(at.toLong(), title, body))
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S &&
        !ReminderReceiver.canBeExact(context) &&
        Store.firstExactAlarmRequest(context)) {
      context.currentActivity?.startActivity(
          Intent(
              Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:${context.packageName}")))
    }
    promise.resolve(true)
  }
}

class TimeConverterPackage : ReactPackage {
  override fun createNativeModules(context: ReactApplicationContext): List<NativeModule> =
      listOf(TimeConverterModule(context))

  override fun createViewManagers(context: ReactApplicationContext): List<ViewManager<*, *>> =
      emptyList()
}
