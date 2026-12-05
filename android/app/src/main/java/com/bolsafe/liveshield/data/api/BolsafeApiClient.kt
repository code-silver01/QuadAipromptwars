package com.bolsafe.liveshield.data.api

import com.bolsafe.liveshield.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.util.concurrent.TimeUnit

data class LiveKitTokenResult(
    val token: String,
    val url: String,
    val room: String,
)

data class ScribeTokenResult(
    val token: String,
    val websocketUrl: String,
)

data class WhisperServerResult(
    val riskLevel: String,
    val detectedPattern: String,
    val tactic: String,
    val explanation: String,
    val suggestedReply: String,
)

class BolsafeApiClient(
    private val baseUrl: String = BuildConfig.BASE_URL.trimEnd('/'),
) {
    val httpClient: OkHttpClient = OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .writeTimeout(15, TimeUnit.SECONDS)
        .build()

    private val jsonMedia = "application/json; charset=utf-8".toMediaType()

    suspend fun fetchLiveKitToken(
        room: String = "bolsafe-demo-room",
        identity: String = "android-live-shield",
    ): Result<LiveKitTokenResult> = withContext(Dispatchers.IO) {
        runCatching {
            val payload = JSONObject().apply {
                put("room", room)
                put("identity", identity)
                put("role", "android")
            }
            val req = Request.Builder()
                .url("$baseUrl/api/livekit/token")
                .post(payload.toString().toRequestBody(jsonMedia))
                .build()

            httpClient.newCall(req).execute().use { res ->
                val body = res.body?.string().orEmpty()
                if (!res.isSuccessful) error("LiveKit token HTTP ${res.code}: $body")
                val json = JSONObject(body)
                LiveKitTokenResult(
                    token = json.getString("token"),
                    url = json.getString("url"),
                    room = json.optString("room", room),
                )
            }
        }
    }

    suspend fun fetchScribeToken(): Result<ScribeTokenResult> = withContext(Dispatchers.IO) {
        runCatching {
            val payload = JSONObject().apply {
                put("max_session_duration_seconds", 600)
            }
            val req = Request.Builder()
                .url("$baseUrl/api/elevenlabs/scribe-token")
                .post(payload.toString().toRequestBody(jsonMedia))
                .build()

            httpClient.newCall(req).execute().use { res ->
                val body = res.body?.string().orEmpty()
                if (!res.isSuccessful) error("Scribe token HTTP ${res.code}: $body")
                val json = JSONObject(body)
                ScribeTokenResult(
                    token = json.getString("token"),
                    websocketUrl = json.optString(
                        "websocket_url",
                        "wss://api.elevenlabs.io/v1/speech-to-text/realtime?model_id=scribe_v2_realtime&audio_format=pcm_16000",
                    ),
                )
            }
        }
    }

    suspend fun createCase(
        title: String = "BOLSAFE Live Call Shield",
        category: String = "Live Call Check",
    ): Result<String> = withContext(Dispatchers.IO) {
        runCatching {
            val payload = JSONObject().apply {
                put("title", title)
                put("scam_category", category)
                put("risk_level", "low")
                put("owner_id", "00000000-0000-0000-0000-000000000000")
            }
            val req = Request.Builder()
                .url("$baseUrl/api/cases")
                .post(payload.toString().toRequestBody(jsonMedia))
                .build()

            httpClient.newCall(req).execute().use { res ->
                val body = res.body?.string().orEmpty()
                if (!res.isSuccessful) error("Create case HTTP ${res.code}: $body")
                val json = JSONObject(body)
                json.getJSONObject("case").getString("id")
            }
        }
    }

    suspend fun postCaseEvent(
        caseId: String,
        type: String,
        payloadObj: JSONObject,
    ): Result<Unit> = withContext(Dispatchers.IO) {
        runCatching {
            val payload = JSONObject().apply {
                put("type", type)
                put("payload", payloadObj)
            }
            val req = Request.Builder()
                .url("$baseUrl/api/cases/$caseId/events")
                .post(payload.toString().toRequestBody(jsonMedia))
                .build()

            httpClient.newCall(req).execute().use { res ->
                if (!res.isSuccessful) error("Post event HTTP ${res.code}")
            }
        }
    }

    suspend fun analyseWhisper(
        transcriptWindow: String,
        previousRisk: String,
    ): Result<WhisperServerResult> = withContext(Dispatchers.IO) {
        runCatching {
            val payload = JSONObject().apply {
                put("transcript_window", transcriptWindow)
                put("previous_risk", previousRisk.lowercase())
            }
            val req = Request.Builder()
                .url("$baseUrl/api/whisper/analyse")
                .post(payload.toString().toRequestBody(jsonMedia))
                .build()

            httpClient.newCall(req).execute().use { res ->
                val body = res.body?.string().orEmpty()
                if (!res.isSuccessful) error("Whisper HTTP ${res.code}: $body")
                val json = JSONObject(body)
                WhisperServerResult(
                    riskLevel = json.optString("risk_level", "low"),
                    detectedPattern = json.optString("detected_pattern", ""),
                    tactic = json.optString("tactic", ""),
                    explanation = json.optString("explanation", ""),
                    suggestedReply = json.optString("suggested_reply", ""),
                )
            }
        }
    }
}
