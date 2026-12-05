package com.bolsafe.liveshield.data.stt

import android.util.Base64
import com.bolsafe.liveshield.data.api.BolsafeApiClient
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import okhttp3.Request
import okhttp3.Response
import okhttp3.WebSocket
import okhttp3.WebSocketListener
import org.json.JSONObject
import kotlin.math.min

enum class SpeakerRole(val label: String) {
    CALLER("Caller"),
    YOU("You"),
}

data class TranscriptEvent(
    val speaker: SpeakerRole,
    val text: String,
    val isFinal: Boolean,
    val timestampMs: Long = System.currentTimeMillis(),
)

interface TranscriptionProvider {
    val events: Flow<TranscriptEvent>
    val isOfflineMode: StateFlow<Boolean>

    fun start(
        scope: CoroutineScope,
        speaker: SpeakerRole,
        pcm16kAudioFlow: Flow<ByteArray>,
    )

    fun stop()
}

/**
 * Streams 16kHz 16-bit mono PCM chunks to ElevenLabs Scribe v2 Realtime WebSocket
 * using a short-lived single-use token minted by POST /api/elevenlabs/scribe-token.
 * Automatically falls back to [ScriptedTranscriptProvider] if token minting or WebSocket fails.
 */
class ElevenLabsScribeProvider(
    private val apiClient: BolsafeApiClient,
    private val fallbackProvider: ScriptedTranscriptProvider = ScriptedTranscriptProvider(),
) : TranscriptionProvider {

    private val _events = MutableSharedFlow<TranscriptEvent>(extraBufferCapacity = 64)
    override val events: Flow<TranscriptEvent> = _events.asSharedFlow()

    private val _isOfflineMode = MutableStateFlow(false)
    override val isOfflineMode: StateFlow<Boolean> = _isOfflineMode.asStateFlow()

    private var webSocket: WebSocket? = null
    private var job: Job? = null
    private var active = false

    override fun start(
        scope: CoroutineScope,
        speaker: SpeakerRole,
        pcm16kAudioFlow: Flow<ByteArray>,
    ) {
        active = true
        _isOfflineMode.value = false

        job = scope.launch(Dispatchers.IO) {
            var attempt = 0
            while (isActive && active) {
                val tokenRes = apiClient.fetchScribeToken()
                if (tokenRes.isFailure) {
                    triggerFallback(scope, speaker, pcm16kAudioFlow)
                    return@launch
                }

                val tokenData = tokenRes.getOrThrow()
                val wsUrl = "${tokenData.websocketUrl}&token=${tokenData.token}"
                var connected = false

                val request = Request.Builder().url(wsUrl).build()
                val ws = apiClient.httpClient.newWebSocket(
                    request,
                    object : WebSocketListener() {
                        override fun onOpen(ws: WebSocket, response: Response) {
                            connected = true
                            attempt = 0
                        }

                        override fun onMessage(ws: WebSocket, text: String) {
                            runCatching {
                                val json = JSONObject(text)
                                val msgType = json.optString("message_type")
                                val transcript = json.optString("text").trim()
                                if (transcript.isNotEmpty()) {
                                    when (msgType) {
                                        "partial_transcript" -> _events.tryEmit(
                                            TranscriptEvent(speaker, transcript, isFinal = false)
                                        )
                                        "committed_transcript" -> _events.tryEmit(
                                            TranscriptEvent(speaker, transcript, isFinal = true)
                                        )
                                    }
                                }
                            }
                        }

                        override fun onFailure(ws: WebSocket, t: Throwable, response: Response?) {
                            connected = false
                        }
                    },
                )
                webSocket = ws

                val collector = launch {
                    pcm16kAudioFlow.collect { pcmBytes ->
                        if (connected && active) {
                            val b64 = Base64.encodeToString(pcmBytes, Base64.NO_WRAP)
                            val chunkJson = JSONObject().apply {
                                put("message_type", "input_audio_chunk")
                                put("audio_base_64", b64)
                            }
                            ws.send(chunkJson.toString())
                        }
                    }
                }

                // Wait briefly to see if handshake succeeds; otherwise exponential backoff + fallback
                delay(2500)
                if (!connected && active) {
                    collector.cancel()
                    ws.close(1000, "Reconnect")
                    attempt++
                    if (attempt >= 2) {
                        triggerFallback(scope, speaker, pcm16kAudioFlow)
                        return@launch
                    }
                    delay(min(4000L, 1000L * attempt))
                } else {
                    collector.join()
                }
            }
        }
    }

    private fun triggerFallback(
        scope: CoroutineScope,
        speaker: SpeakerRole,
        pcm16kAudioFlow: Flow<ByteArray>,
    ) {
        _isOfflineMode.value = true
        fallbackProvider.start(scope, speaker, pcm16kAudioFlow)
        scope.launch {
            fallbackProvider.events.collect { ev ->
                _events.emit(ev)
            }
        }
    }

    override fun stop() {
        active = false
        job?.cancel()
        webSocket?.close(1000, "Call ended")
        webSocket = null
        fallbackProvider.stop()
    }
}

/**
 * Deterministic offline fallback synchronized to the prerecorded Caller Console script.
 */
class ScriptedTranscriptProvider : TranscriptionProvider {
    private val _events = MutableSharedFlow<TranscriptEvent>(extraBufferCapacity = 32)
    override val events: Flow<TranscriptEvent> = _events.asSharedFlow()

    private val _isOfflineMode = MutableStateFlow(true)
    override val isOfflineMode: StateFlow<Boolean> = _isOfflineMode.asStateFlow()

    private var job: Job? = null

    private val callerLines = listOf(
        1000L to "Hello, this is Inspector Verma from Mumbai Crime Branch Cyber Cell.",
        3000L to "A FedEx parcel using your Aadhaar was caught with illegal drugs. Stay on this video call — you are under digital arrest.",
        3500L to "Do not disconnect and do not tell your family or bank manager. This is confidential.",
        3500L to "Transfer Rs 50,000 to our RBI verification account right now to clear your name.",
    )

    private val userLines = listOf(
        4500L to "Wait, why are you asking me not to tell my family?",
        6000L to "I will verify this by calling the official police station myself.",
    )

    override fun start(
        scope: CoroutineScope,
        speaker: SpeakerRole,
        pcm16kAudioFlow: Flow<ByteArray>,
    ) {
        val script = if (speaker == SpeakerRole.CALLER) callerLines else userLines
        job = scope.launch(Dispatchers.Default) {
            for ((waitMs, line) in script) {
                delay(waitMs)
                _events.emit(TranscriptEvent(speaker, line.take(24), isFinal = false))
                delay(400)
                _events.emit(TranscriptEvent(speaker, line, isFinal = true))
            }
        }
    }

    override fun stop() {
        job?.cancel()
        job = null
    }
}
