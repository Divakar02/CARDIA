package com.example.simbridge

import android.Manifest
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.wifi.WifiManager
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.text.format.Formatter
import android.widget.Button
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat

class MainActivity : AppCompatActivity() {

    private val PERMISSION_REQUEST = 100

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        if (allPermissionsGranted()) {
            onPermissionsReady()
        } else {
            requestAllPermissions()
        }
    }

    private fun onPermissionsReady() {

        Handler(Looper.getMainLooper()).postDelayed({
            startSimForegroundService()
        }, 1500)

        val ip = getLocalIp()
        val baseUrl = "http://$ip:9090"

        // Show IP
        findViewById<TextView>(R.id.ip).text = "Base URL: $baseUrl"

        // Copy button
        findViewById<Button>(R.id.btnCopyIp).setOnClickListener {
            val clipboard =
                getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
            val clip = ClipData.newPlainText("SIM Bridge URL", baseUrl)
            clipboard.setPrimaryClip(clip)
            Toast.makeText(this, "Base URL copied", Toast.LENGTH_SHORT).show()
        }

        // Curl examples (JSON)
        findViewById<TextView>(R.id.sampleCurl).text = """
curl -X POST $baseUrl/send-sms \
-H "Content-Type: application/json" \
-d '{
  "number": "+91XXXXXXXXXX",
  "message": "Hello from SIM Bridge"
}'

curl -X POST $baseUrl/make-call \
-H "Content-Type: application/json" \
-d '{
  "number": "+91XXXXXXXXXX"
}'
""".trimIndent()
    }

    private fun allPermissionsGranted(): Boolean {
        val permissions = mutableListOf(
            Manifest.permission.SEND_SMS,
            Manifest.permission.CALL_PHONE,
            Manifest.permission.READ_PHONE_STATE,
            Manifest.permission.ACCESS_WIFI_STATE
        )

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            permissions.add(Manifest.permission.POST_NOTIFICATIONS)
        }

        return permissions.all {
            ContextCompat.checkSelfPermission(this, it) ==
                    PackageManager.PERMISSION_GRANTED
        }
    }

    private fun requestAllPermissions() {
        val permissions = mutableListOf(
            Manifest.permission.SEND_SMS,
            Manifest.permission.CALL_PHONE,
            Manifest.permission.READ_PHONE_STATE,
            Manifest.permission.ACCESS_WIFI_STATE
        )

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            permissions.add(Manifest.permission.POST_NOTIFICATIONS)
        }

        ActivityCompat.requestPermissions(
            this,
            permissions.toTypedArray(),
            PERMISSION_REQUEST
        )
    }

    private fun startSimForegroundService() {
        val intent = Intent(this, SimForegroundService::class.java)
        ContextCompat.startForegroundService(this, intent)
    }

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)

        if (requestCode == PERMISSION_REQUEST &&
            grantResults.all { it == PackageManager.PERMISSION_GRANTED }) {
            onPermissionsReady()
        }
    }

    private fun getLocalIp(): String {
        val wifiManager =
            applicationContext.getSystemService(Context.WIFI_SERVICE) as WifiManager
        val ip = wifiManager.connectionInfo.ipAddress
        return Formatter.formatIpAddress(ip)
    }
}
