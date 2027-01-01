package nexa.timeconverter.com

import android.annotation.SuppressLint
import android.app.AlarmManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationChannelCompat
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat

/**
 * Shows due reminders. Also runs when alarms must be set again: after a reboot, and when the user
 * allows exact ones.
 */
class ReminderReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val (due, later) = Store.reminders(context).partition { it.at <= System.currentTimeMillis() }
    due.forEach { show(context, it) }
    Store.saveReminders(context, later)
    later.forEach { schedule(context, it) }
  }

  companion object {
    private const val CHANNEL = "reminders"

    fun add(context: Context, reminder: Reminder) {
      Store.saveReminders(
          context, Store.reminders(context).filter { it.at != reminder.at } + reminder)
      schedule(context, reminder)
    }

    private fun idOf(reminder: Reminder) = (reminder.at / 60_000).toInt()

    /** Off by default since Android 14; the user can turn it on in system settings. */
    fun canBeExact(context: Context) =
        Build.VERSION.SDK_INT < Build.VERSION_CODES.S ||
            context.getSystemService(AlarmManager::class.java).canScheduleExactAlarms()

    private fun schedule(context: Context, reminder: Reminder) {
      val intent =
          PendingIntent.getBroadcast(
              context,
              idOf(reminder),
              Intent(context, ReminderReceiver::class.java),
              PendingIntent.FLAG_IMMUTABLE)
      val alarms = context.getSystemService(AlarmManager::class.java)
      if (canBeExact(context)) {
        alarms.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, reminder.at, intent)
      } else {
        // Ten minutes is the shortest window Android accepts; later if the phone is in Doze.
        alarms.setWindow(AlarmManager.RTC_WAKEUP, reminder.at, 10 * 60_000, intent)
      }
    }

    @SuppressLint("MissingPermission") // notify() is a no-op when the user said no.
    private fun show(context: Context, reminder: Reminder) {
      val manager = NotificationManagerCompat.from(context)
      manager.createNotificationChannel(
          NotificationChannelCompat.Builder(CHANNEL, NotificationManagerCompat.IMPORTANCE_HIGH)
              .setName(context.getString(R.string.reminders))
              .build())
      val open =
          PendingIntent.getActivity(
              context,
              0,
              Intent(context, MainActivity::class.java),
              PendingIntent.FLAG_IMMUTABLE)
      manager.notify(
          idOf(reminder),
          NotificationCompat.Builder(context, CHANNEL)
              .setSmallIcon(R.drawable.ic_clock)
              .setContentTitle(reminder.title)
              .setContentText(reminder.body)
              .setStyle(NotificationCompat.BigTextStyle().bigText(reminder.body))
              .setContentIntent(open)
              .setAutoCancel(true)
              .build())
    }
  }
}
