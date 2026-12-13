package com.example.simbridge

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.telephony.SmsManager
import fi.iki.elonen.NanoHTTPD
import org.json.JSONObject

class SimHttpServer(
    private val context: Context,
    port: Int
) : NanoHTTPD(port) {

    override fun serve(session: IHTTPSession): Response {

        // ✅ Handle CORS preflight
        if (session.method == Method.OPTIONS) {
            return corsResponse(
                newFixedLengthResponse(Response.Status.OK, MIME_PLAINTEXT, "")
            )
        }

        if (session.method != Method.POST) {
            return corsResponse(
                newFixedLengthResponse(
                    Response.Status.METHOD_NOT_ALLOWED,
                    MIME_PLAINTEXT,
                    "Only POST allowed"
                )
            )
        }

        val files = HashMap<String, String>()
        session.parseBody(files)
        val body = files["postData"] ?: ""

        val response = when (session.uri) {
            "/send-sms" -> handleSendSms(body)
            "/make-call" -> handleMakeCall(body)
            else -> newFixedLengthResponse(
                Response.Status.NOT_FOUND,
                MIME_PLAINTEXT,
                "Invalid endpoint"
            )
        }

        return corsResponse(response)
    }

    // ========================
    // API HANDLERS
    // ========================

    private fun handleSendSms(jsonBody: String): Response {
        return try {
            val json = JSONObject(jsonBody)
            val number = json.optString("number")
            val message = json.optString("message")

            if (number.isEmpty() || message.isEmpty()) {
                newFixedLengthResponse(
                    Response.Status.BAD_REQUEST,
                    MIME_PLAINTEXT,
                    "Missing number or message"
                )
            } else {
                SmsManager.getDefault().sendTextMessage(
                    number,
                    null,
                    message,
                    null,
                    null
                )

                newFixedLengthResponse(
                    Response.Status.OK,
                    MIME_PLAINTEXT,
                    "SMS sent"
                )
            }
        } catch (e: Exception) {
            newFixedLengthResponse(
                Response.Status.BAD_REQUEST,
                MIME_PLAINTEXT,
                "Invalid JSON"
            )
        }
    }

    private fun handleMakeCall(jsonBody: String): Response {
        return try {
            val json = JSONObject(jsonBody)
            val number = json.optString("number")

            if (number.isEmpty()) {
                newFixedLengthResponse(
                    Response.Status.BAD_REQUEST,
                    MIME_PLAINTEXT,
                    "Missing number"
                )
            } else {
                val intent = Intent(Intent.ACTION_CALL).apply {
                    data = Uri.parse("tel:$number")
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK
                }
                context.startActivity(intent)

                newFixedLengthResponse(
                    Response.Status.OK,
                    MIME_PLAINTEXT,
                    "Calling $number"
                )
            }
        } catch (e: Exception) {
            newFixedLengthResponse(
                Response.Status.BAD_REQUEST,
                MIME_PLAINTEXT,
                "Invalid JSON"
            )
        }
    }

    // ========================
    // CORS HELPER
    // ========================

    private fun corsResponse(response: Response): Response {
        response.addHeader("Access-Control-Allow-Origin", "*")
        response.addHeader("Access-Control-Allow-Methods", "POST, OPTIONS")
        response.addHeader(
            "Access-Control-Allow-Headers",
            "Content-Type, Authorization"
        )
        return response
    }
}
