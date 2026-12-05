package com.bolsafe.liveshield.ui

import android.app.Application
import android.speech.tts.TextToSpeech
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.bolsafe.liveshield.BuildConfig
import com.bolsafe.liveshield.data.api.BolsafeApiClient
import com.bolsafe.liveshield.data.audio.LiveKitCallManager
import com.bolsafe.liveshield.data.stt.ElevenLabsScribeProvider
import com.bolsafe.liveshield.data.stt.ScriptedTranscriptProvider
import com.bolsafe.liveshield.data.stt.SpeakerRole
import com.bolsafe.liveshield.data.stt.TranscriptEvent
import com.bolsafe.liveshield.data.stt.TranscriptionProvider
import com.bolsafe.liveshield.domain.LocalWhisperEngine
import com.bolsafe.liveshield.domain.WhisperRisk
import com.bolsafe.liveshield.domain.WhisperSignal
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import java.util.Locale

enum class CallScreenStage {
    WAITING,
    INCOMING,
    IN_CALL,
    ENDED,
}

data class CallUiState(
    val stage: CallScreenStage = CallScreenStage.WAITING,
    val serverUrl: String = BuildConfig.BASE_URL,
    val callerNumber: String = "+919800001001",
    val showConsentDialog: Boolean = false,
    val useOfflineScriptedToggle: Boolean = false,
    val isOfflineMode: Boolean = false,
    val callSeconds: Int = 0,
    val caseId: String? = null,
    val transcripts: List<TranscriptEvent> = emptyList(),
    val partialYou: String = "",
    val awaitingUserReply: Boolean = false,
    val whisper: WhisperSignal = WhisperSignal(
        risk = WhisperRisk.LOW,
        detectedPattern = "Monitoring call",
        tactic = "Listening for scam tactics",
        explanation = "Stay calm. Do not share OTPs or transfer money.",
        suggestedReply = "I will verify this through official channels.",
    ),
    val trustedAlertSent: Boolean = false,
    val micPermissionDenied: Boolean = false,
)

class CallViewModel(app: Application) : AndroidViewModel(app), TextToSpeech.OnInitListener {

    private val apiClient = BolsafeApiClient()
    private val callManager = LiveKitCallManager(app)
    private var tts: TextToSpeech? = TextToSpeech(app, this)
    private var ttsReady = false

    private var userStt: TranscriptionProvider? = null
    private var timerJob: Job? = null
    private var sessionPollJob: Job? = null
    private var lastSeenCallerLineIndex = -1

    private val _uiState = MutableStateFlow(CallUiState())
    val uiState: StateFlow<CallUiState> = _uiState.asStateFlow()

    init {
        startSessionPolling()
    }

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            tts?.language = Locale("en", "IN")
            ttsReady = true
        }
    }

    fun updateServerUrl(url: String) {
        apiClient.baseUrl = url.trim().trimEnd('/')
        _uiState.update { it.copy(serverUrl = url) }
    }

    fun toggleOfflineDebugMode(enabled: Boolean) {
        _uiState.update { it.copy(useOfflineScriptedToggle = enabled) }
    }

    fun triggerIncomingCall() {
        _uiState.update { it.copy(stage = CallScreenStage.INCOMING) }
    }

    fun declineCall() {
        viewModelScope.launch {
            apiClient.postCallSessionAction("end")
        }
        _uiState.update {
            CallUiState(
                serverUrl = it.serverUrl,
                useOfflineScriptedToggle = it.useOfflineScriptedToggle,
            )
        }
    }

    fun requestAnswerWithConsent() {
        _uiState.update { it.copy(showConsentDialog = true) }
    }

    fun dismissConsent() {
        _uiState.update { it.copy(showConsentDialog = false) }
    }

    fun onMicPermissionDenied() {
        _uiState.update { it.copy(micPermissionDenied = true, showConsentDialog = false) }
    }

    private fun startSessionPolling() {
        sessionPollJob?.cancel()
        sessionPollJob = viewModelScope.launch {
            while (isActive) {
                val res = apiClient.fetchCallSession()
                res.onSuccess { snap ->
                    val stage = _uiState.value.stage
                    if (stage == CallScreenStage.WAITING && snap.status == "ringing") {
                        _uiState.update {
                            it.copy(
                                stage = CallScreenStage.INCOMING,
                                callerNumber = snap.callerNumber,
                            )
                        }
                    } else if (stage == CallScreenStage.IN_CALL) {
                        if (snap.status == "ended") {
                            endCall()
                        } else if (
                            snap.lastCallerLine.isNotBlank() &&
                            snap.lineIndex > lastSeenCallerLineIndex
                        ) {
                            lastSeenCallerLineIndex = snap.lineIndex
                            onCallerLineArrived(snap.lastCallerLine)
                        }
                        _uiState.update { it.copy(awaitingUserReply = snap.awaitingUserReply) }
                    }
                }
                delay(1200)
            }
        }
    }

    private fun onCallerLineArrived(line: String) {
        val ev = TranscriptEvent(SpeakerRole.CALLER, line, isFinal = true)
        _uiState.update { it.copy(transcripts = it.transcripts + ev, awaitingUserReply = true) }

        // Speak AI Scammer voice on phone speaker too
        if (ttsReady) {
            tts?.speak(line, TextToSpeech.QUEUE_FLUSH, null, "caller-line")
        }

        syncTranscriptAndRunWhisper(ev)
    }

    fun startProtectedCall() {
        lastSeenCallerLineIndex = -1
        _uiState.update {
            it.copy(
                showConsentDialog = false,
                stage = CallScreenStage.IN_CALL,
                callSeconds = 0,
                transcripts = emptyList(),
                partialYou = "",
                trustedAlertSent = false,
                micPermissionDenied = false,
            )
        }

        timerJob?.cancel()
        timerJob = viewModelScope.launch {
            while (isActive) {
                delay(1000)
                _uiState.update { it.copy(callSeconds = it.callSeconds + 1) }
            }
        }

        viewModelScope.launch {
            val caseRes = apiClient.createCase(
                title = "Call from ${_uiState.value.callerNumber}",
                category = "Digital Arrest / Fake Police-CBI",
            )
            val createdId = caseRes.getOrNull()
            if (createdId != null) {
                _uiState.update { it.copy(caseId = createdId) }
            }
            // Notify Laptop Caller Console that phone answered -> triggers AI Scammer Line 1!
            apiClient.postCallSessionAction(action = "answer", caseId = createdId)
        }

        viewModelScope.launch {
            val lkRes = apiClient.fetchLiveKitToken()
            lkRes.onSuccess { lk ->
                runCatching {
                    callManager.connect(viewModelScope, lk.url, lk.token)
                }
            }
        }

        // Start STT on local mic track for "You" responses
        val forceOffline = _uiState.value.useOfflineScriptedToggle
        val provider: TranscriptionProvider =
            if (forceOffline) ScriptedTranscriptProvider() else ElevenLabsScribeProvider(apiClient)
        userStt = provider
        provider.start(viewModelScope, SpeakerRole.YOU, callManager.localMicAudioFlow)

        viewModelScope.launch {
            provider.isOfflineMode.collect { offline ->
                if (offline) _uiState.update { it.copy(isOfflineMode = true) }
            }
        }
        viewModelScope.launch {
            provider.events.collect { ev ->
                if (!ev.isFinal) {
                    if (_uiState.value.awaitingUserReply) {
                        _uiState.update { it.copy(partialYou = ev.text) }
                    }
                } else if (ev.text.isNotBlank() && _uiState.value.awaitingUserReply && !provider.isOfflineMode.value) {
                    // Only auto-advance from live mic STT when it is the user's turn to speak
                    sendUserReply(ev.text)
                }
            }
        }
    }

    fun sendUserReply(replyText: String) {
        val clean = replyText.trim()
        if (clean.isEmpty()) return

        val ev = TranscriptEvent(SpeakerRole.YOU, clean, isFinal = true)
        _uiState.update {
            it.copy(
                transcripts = it.transcripts + ev,
                partialYou = "",
                awaitingUserReply = false,
            )
        }

        syncTranscriptAndRunWhisper(ev)

        // Tell Laptop Caller Console that user replied -> triggers Scammer AI's next line!
        viewModelScope.launch {
            apiClient.postCallSessionAction(action = "user_reply", text = clean)
        }
    }

    private fun syncTranscriptAndRunWhisper(ev: TranscriptEvent) {
        val currentCaseId = _uiState.value.caseId
        if (currentCaseId != null) {
            viewModelScope.launch {
                apiClient.postCaseEvent(
                    caseId = currentCaseId,
                    type = "transcript",
                    payloadObj = JSONObject().apply {
                        put("speaker", ev.speaker.label)
                        put("text", "${ev.speaker.label}: ${ev.text}")
                    },
                )
            }
        }

        val windowText = _uiState.value.transcripts
            .takeLast(6)
            .joinToString(" ") { "${it.speaker.label}: ${it.text}" }

        val currentRisk = _uiState.value.whisper.risk
        val localSignal = LocalWhisperEngine.evaluate(windowText, currentRisk)
        _uiState.update { it.copy(whisper = localSignal) }

        viewModelScope.launch {
            val serverRes = apiClient.analyseWhisper(windowText, currentRisk.label)
            serverRes.onSuccess { srv ->
                val srvRisk = WhisperRisk.fromString(srv.riskLevel)
                val mergedRisk = WhisperRisk.max(_uiState.value.whisper.risk, srvRisk)
                val merged = WhisperSignal(
                    risk = mergedRisk,
                    detectedPattern = srv.detectedPattern.ifBlank { localSignal.detectedPattern },
                    tactic = srv.tactic.ifBlank { localSignal.tactic },
                    explanation = srv.explanation.ifBlank { localSignal.explanation },
                    suggestedReply = srv.suggestedReply.ifBlank { localSignal.suggestedReply },
                )
                _uiState.update { it.copy(whisper = merged) }

                if (currentCaseId != null && mergedRisk.rank >= WhisperRisk.MEDIUM.rank) {
                    apiClient.postCaseEvent(
                        caseId = currentCaseId,
                        type = "whisper",
                        payloadObj = JSONObject().apply {
                            put("text", "Whisper [${merged.risk.label}]: ${merged.tactic} — ${merged.explanation}")
                            put("risk_level", merged.risk.label)
                            put("tactic", merged.tactic)
                        },
                    )
                }
            }
        }
    }

    fun alertTrustedContact() {
        _uiState.update { it.copy(trustedAlertSent = true) }
        val caseId = _uiState.value.caseId ?: return
        val scriptLines = JSONArray().apply {
            _uiState.value.transcripts.forEach {
                put("${it.speaker.label}: ${it.text}")
            }
        }
        val scriptText = _uiState.value.transcripts
            .joinToString("\n") { "${it.speaker.label}: ${it.text}" }

        viewModelScope.launch {
            apiClient.postCaseEvent(
                caseId = caseId,
                type = "alert",
                payloadObj = JSONObject().apply {
                    put(
                        "text",
                        "TRUSTED CONTACT ALERTED (Caller: ${_uiState.value.callerNumber})\n\nCall Script:\n$scriptText",
                    )
                    put("caller_number", _uiState.value.callerNumber)
                    put("script", scriptLines)
                },
            )
        }
    }

    fun endCall() {
        timerJob?.cancel()
        tts?.stop()
        userStt?.stop()
        callManager.disconnect()

        viewModelScope.launch {
            apiClient.postCallSessionAction("end")
        }

        val caseId = _uiState.value.caseId
        val finalWhisper = _uiState.value.whisper
        if (caseId != null) {
            viewModelScope.launch {
                apiClient.postCaseEvent(
                    caseId = caseId,
                    type = "analysis",
                    payloadObj = JSONObject().apply {
                        put(
                            "text",
                            "Call ended. Final risk: ${finalWhisper.risk.label}. Pattern: ${finalWhisper.detectedPattern}",
                        )
                    },
                )
            }
        }

        _uiState.update { it.copy(stage = CallScreenStage.ENDED) }
    }

    override fun onCleared() {
        super.onCleared()
        timerJob?.cancel()
        sessionPollJob?.cancel()
        tts?.shutdown()
        userStt?.stop()
        callManager.disconnect()
    }
}
