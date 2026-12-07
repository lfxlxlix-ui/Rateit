package app.rateit.checker

import android.app.Activity
import android.os.Bundle
import android.view.Gravity
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import java.util.concurrent.TimeUnit

class MainActivity : Activity() {
    private val prefs by lazy { getSharedPreferences("checker_local", MODE_PRIVATE) }
    private lateinit var list: TextView
    private lateinit var status: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        scheduleWeeklyWorker()
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(24, 32, 24, 24)
        }
        root.addView(TextView(this).apply {
            text = "RATEIT CHECKER"
            textSize = 25f
            gravity = Gravity.CENTER
        })
        root.addView(TextView(this).apply {
            text = "Локальный прототип • интервал 7 дней"
            textSize = 14f
            setPadding(0, 12, 0, 20)
        })
        val uidInput = EditText(this).apply {
            hint = "Standoff 2 UID"
            singleLine = true
        }
        root.addView(uidInput)
        root.addView(Button(this).apply {
            text = "Добавить UID"
            setOnClickListener {
                val uid = uidInput.text.toString().trim()
                if (uid.isNotEmpty() && uid.length <= 64) {
                    val current = prefs.getStringSet("uids", mutableSetOf())?.toMutableSet() ?: mutableSetOf()
                    current.add(uid)
                    prefs.edit().putStringSet("uids", current).apply()
                    uidInput.text.clear()
                    refreshList()
                    status.text = "UID сохранён на устройстве."
                } else {
                    status.text = "Введи корректный UID."
                }
            }
        })
        list = TextView(this).apply { textSize = 15f; setPadding(0, 20, 0, 12) }
        root.addView(list)
        status = TextView(this).apply {
            textSize = 13f
            text = "Источник игровых данных пока не подключён."
            setPadding(0, 12, 0, 12)
        }
        root.addView(status)
        root.addView(Button(this).apply {
            text = "Обновить список"
            setOnClickListener { refreshList() }
        })
        root.addView(TextView(this).apply {
            text = "Сейчас приложение только хранит UID и планирует недельную задачу. Оно ещё не открывает игру, не считывает часы и не определяет бан."
            textSize = 12f
            setPadding(0, 24, 0, 0)
        })
        setContentView(root)
        refreshList()
    }

    private fun refreshList() {
        val uids = prefs.getStringSet("uids", mutableSetOf())?.toList()?.sorted().orEmpty()
        list.text = if (uids.isEmpty()) "Очередь UID пуста." else "UID в очереди:\n" + uids.joinToString("\n")
    }

    private fun scheduleWeeklyWorker() {
        val request = PeriodicWorkRequestBuilder<WeeklyCheckWorker>(7, TimeUnit.DAYS).build()
        WorkManager.getInstance(this).enqueueUniquePeriodicWork(
            WeeklyCheckWorker.WORK_NAME,
            ExistingPeriodicWorkPolicy.KEEP,
            request
        )
    }
}
