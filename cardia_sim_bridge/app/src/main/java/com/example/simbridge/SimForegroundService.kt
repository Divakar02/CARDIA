package com.example.simbridge

import android.app.*
import android.content.Intent
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat

class SimForegroundService : Service() {

    private var server: SimHttpServer? = null
    private val CHANNEL_ID = "SIM_BRIDGE_CHANNEL"

    override fun onCreate() {
        super.onCreate()
        // DO NOT call startForeground here
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        startForegroundSafely()
        startServerSafely()
        return START_STICKY
    }

    private fun startForegroundSafely() {
        val manager = getSystemService(NotificationManager::class.java)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "SIM Bridge",
                NotificationManager.IMPORTANCE_LOW
            )
            manager.createNotificationChannel(channel)
        }

        val notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("SIM Bridge Running")
            .setContentText("Local SMS & Call API active")
            .setSmallIcon(android.R.drawable.stat_sys_phone_call)
            .setOngoing(true)
            .build()

        startForeground(1, notification)
    }

    private fun startServerSafely() {
        try {
            server = SimHttpServer(this, 9090)
            server?.start()
        } catch (e: Exception) {
            stopSelf()
        }
    }

    override fun onDestroy() {
        server?.stop()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
