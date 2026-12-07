package app.rateit.checker

import android.content.Context
import android.util.Log
import androidx.work.Worker
import androidx.work.WorkerParameters

class WeeklyCheckWorker(appContext: Context, params: WorkerParameters) : Worker(appContext, params) {
    override fun doWork(): Result {
        // No game automation or ban inference until an approved data provider is connected.
        val count = applicationContext.getSharedPreferences("checker_local", Context.MODE_PRIVATE)
            .getStringSet("uids", mutableSetOf())?.size ?: 0
        Log.i(TAG, "Weekly task ran; queued UID count=$count; provider is not connected.")
        return Result.success()
    }
    companion object {
        const val WORK_NAME = "rateit-weekly-profile-check"
        private const val TAG = "RateitChecker"
    }
}
