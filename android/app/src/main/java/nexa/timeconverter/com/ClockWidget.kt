package nexa.timeconverter.com

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import android.text.format.DateFormat
import android.view.View
import java.util.Locale
import org.json.JSONObject

/** Every time is a TextClock, so the system keeps it right without waking the app. */
class ClockWidget : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    val root = RemoteViews(context.packageName, R.layout.clock_widget)
    root.removeAllViews(R.id.rows)

    val state = Store.state(context)?.let { JSONObject(it) }
    val zones = state?.optJSONArray("widget")
    val time = if (state?.optBoolean("h24", true) != false) "HH:mm" else "h:mm a"
    val date = DateFormat.getBestDateTimePattern(Locale.getDefault(), "EEEdMMM")

    // Before the first launch there are no cities yet: show the phone's own time.
    val home = zones?.optJSONObject(0)
    root.setTextViewText(R.id.home_city, home?.let(::nameOf) ?: context.getString(R.string.app_name))
    root.setClock(R.id.home_time, time, home?.getString("id"))
    root.setClock(R.id.home_date, date, home?.getString("id"))

    val count = minOf(zones?.length() ?: 0, MAX_CITIES)
    for (i in 1 until count) {
      val zone = zones!!.getJSONObject(i)
      val row = RemoteViews(context.packageName, R.layout.clock_widget_row)
      row.setTextViewText(R.id.city, nameOf(zone))
      row.setClock(R.id.time, time, zone.getString("id"))
      root.addView(R.id.rows, row)
    }
    root.setViewVisibility(R.id.line, if (count > 1) View.VISIBLE else View.GONE)

    root.setOnClickPendingIntent(
        R.id.root,
        PendingIntent.getActivity(
            context, 0, Intent(context, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE))
    manager.updateAppWidget(ids, root)
  }

  private fun nameOf(zone: JSONObject) = "${zone.getString("flag")} ${zone.getString("city")}"

  private fun RemoteViews.setClock(view: Int, pattern: String, zone: String?) {
    setString(view, "setTimeZone", zone)
    // Both, so the choice made in the app wins over the system setting.
    setCharSequence(view, "setFormat12Hour", pattern)
    setCharSequence(view, "setFormat24Hour", pattern)
  }

  companion object {
    private const val MAX_CITIES = 5

    fun refresh(context: Context) {
      val manager = AppWidgetManager.getInstance(context)
      val ids = manager.getAppWidgetIds(ComponentName(context, ClockWidget::class.java))
      if (ids.isNotEmpty()) ClockWidget().onUpdate(context, manager, ids)
    }
  }
}
