package nexa.timeconverter.com

import android.content.Context
import androidx.core.content.edit
import org.json.JSONArray
import org.json.JSONObject

data class Reminder(val at: Long, val title: String, val body: String)

/** What the app, the widget and the reminder receiver share. */
object Store {
  private fun prefs(context: Context) =
      context.getSharedPreferences("time-converter", Context.MODE_PRIVATE)

  fun state(context: Context): String? = prefs(context).getString("state", null)

  fun saveState(context: Context, state: String) = prefs(context).edit { putString("state", state) }

  /** True once: asking for exact alarms opens system settings, so never nag. */
  fun firstExactAlarmRequest(context: Context): Boolean {
    if (prefs(context).getBoolean("askedExactAlarm", false)) return false
    prefs(context).edit { putBoolean("askedExactAlarm", true) }
    return true
  }

  fun reminders(context: Context): List<Reminder> {
    val saved = JSONArray(prefs(context).getString("reminders", "[]"))
    return List(saved.length()) {
      val r = saved.getJSONObject(it)
      Reminder(r.getLong("at"), r.getString("title"), r.getString("body"))
    }
  }

  fun saveReminders(context: Context, reminders: List<Reminder>) {
    val json = JSONArray()
    reminders.forEach {
      json.put(JSONObject().put("at", it.at).put("title", it.title).put("body", it.body))
    }
    prefs(context).edit { putString("reminders", json.toString()) }
  }
}
