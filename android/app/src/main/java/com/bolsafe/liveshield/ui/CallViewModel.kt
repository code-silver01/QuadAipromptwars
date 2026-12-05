package com.bolsafe.liveshield.ui

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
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
import org.json.JSONObject

enum class CallScreenStage {
    WAITING,
    INCOMING,
    IN_CALL,
    ENDED,
}

data class CallUiState(
    val stage: CallScreenStage = CallScreenStage.WAITING,
    val showConsentDialog: Boolean = false,
    val useOfflineScriptedToggle: Boolean = false,
    val isOfflineMode: Boolean = false,
    val callSeconds: Int = 0,
    val caseId: String? = null,
    val transcripts: List<TranscriptEvent> = emptyList(),
    val partialCaller: String = "",
    val partialYou: String = "",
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

class CallViewModel(app: Application) : AndroidViewModel(app) {

    private val apiClient = BolsafeApiClient()
    private val callManager = LiveKitCallManager(app)

    private var callerStt: TranscriptionProvider? = null
    private var userStt: TranscriptionProvider? = null
    private var timerJob: Job? = null

    private val _uiState = MutableStateFlow(CallUiState())
    val uiState: StateFlow<CallUiState> = _uiState.asStateFlow()

    fun toggleOfflineDebugMode(enabled: Boolean) {
        _uiState.update { it.copy(useOfflineScriptedToggle = enabled) }
    }

    fun triggerIncomingCall() {
        _uiState.update { it.copy(stage = CallScreenStage.INCOMING) }
    }

    fun declineCall() {
        _uiState.update { CallUiState(useOfflineScriptedToggle = it.useOfflineScriptedToggle) }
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

    fun startProtectedCall() {
        _uiState.update {
            it.copy(
                showConsentDialog = false,
                stage = CallScreenStage.IN_CALL,
                callSeconds = 0,
                transcripts = emptyList(),
                partialCaller = "",
                partialYou = "",
                trustedAlertSent = false,
                micPermissionDenied = false,
            )
        }

        // Start call timer
        timerJob?.cancel()
        timerJob = viewModelScope.launch {
            while (isActive) {
                delay(1000)
                _uiState.update { it.copy(callSeconds = it.callSeconds + 1) }
            }
        }

        // 1. Create backend Case
        viewModelScope.launch {
            val caseRes = apiClient.createCase(
                title = "BOLSAFE Live Call Shield",
                category = "Live Call Check",
            )
            caseRes.onSuccess { id ->
                _uiState.update { it.copy(caseId = id) }
            }
        }

        // 2. Connect LiveKit room (best effort; demo continues even if server offline)
        viewModelScope.launch {
            val lkRes = apiClient.fetchLiveKitToken()
            lkRes.onSuccess { lk ->
                runCatching {
                    callManager.connect(viewModelScope, lk.url, lk.token)
                }
            }
        }

        // 3. Start TWO independent STT sessions (Caller track + You/Mic track)
        val forceOffline = _uiState.value.useOfflineScriptedToggle
        val callerProvider: TranscriptionProvider =
            if (forceOffline) ScriptedTranscriptProvider() else ElevenLabsScribeProvider(apiClient)
        val userProvider: TranscriptionProvider =
            if (forceOffline) ScriptedTranscriptProvider() else ElevenLabsScribeProvider(apiClient)

        callerStt = callerProvider
        userStt = userProvider

        callerProvider.start(viewModelScope, SpeakerRole.CALLER, callManager.callerAudioFlow)
        userProvider.start(viewModelScope, SpeakerRole.YOU, callManager.localMicAudioFlow)

        observeStt(callerProvider)
        observeStt(userProvider)
    }

    private fun observeStt(provider: TranscriptionProvider) {
        viewModelScope.launch {
            provider.isOfflineMode.collect { offline ->
                if (offline) _uiState.update { it.copy(isOfflineMode = true) }
            }
        }
        viewModelScope.launch {
            provider.events.collect { ev ->
                if (!ev.isFinal) {
                    _uiState.update {
                        if (ev.speaker == SpeakerRole.CALLER) it.copy(partialCaller = ev.text)
                        else it.copy(partialYou = ev.text)
                    }
                } else {
                    _uiState.update {
                        val updated = it.transcripts + ev
                        if (ev.speaker == SpeakerRole.CALLER) {
                            it.copy(transcripts = updated, partialCaller = "")
                        } else {
                            it.copy(transcripts = updated, partialYou = "")
                        }
                    }
                    syncTranscriptAndRunWhisper(ev)
                }
            }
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
                        put("text", ev.text)
                    },
                )
            }
        }

        // Sliding window of last ~30s (last 6 final segments)
        val windowText = _uiState.value.transcripts
            .takeLast(6)
            .joinToString(" ") { "${it.speaker.label}: ${it.text}" }

        // Instant local keyword check
        val currentRisk = _uiState.value.whisper.risk
        val localSignal = LocalWhisperEngine.evaluate(windowText, currentRisk)
        _uiState.update { it.copy(whisper = localSignal) }

        // Merge with server Whisper analysis (monotonic escalation)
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
                            put("risk_level", merged.risk.label)
                            put("tactic", merged.tactic)
                            put("explanation", merged.explanation)
                        },
                    )
                }
            }
        }
    }

    fun alertTrustedContact() {
        _uiState.update { it.copy(trustedAlertSent = true) }
        val caseId = _uiState.value.caseId ?: return
        viewModelScope.launch {
            apiClient.postCaseEvent(
                caseId = caseId,
                type = "alert",
                payloadObj = JSONObject().apply {
                    put("text", "User tapped Alert Trusted Contact during live call.")
                },
            )
        }
    }

    fun endCall() {
        timerJob?.cancel()
        callerStt?.stop()
        userStt?.stop()
        callManager.disconnect()

        val caseId = _uiState.value.caseId
        val finalWhisper = _uiState.value.whisper
        if (caseId != null) {
            viewModelScope.launch {
                apiClient.postCaseEvent(
                    caseId = caseId,
                    type = "analysis",
                    payloadObj = JSONObject().apply {
                        put("text", "Call ended. Final risk: ${finalWhisper.risk.label}. Pattern: ${finalWhisper.detectedPattern}")
                    },
                )
            }
        }

        _uiState.update { it.copy(stage = CallScreenStage.ENDED) }
    }

    override fun onCleared() {
        super.onCleared()
        timerJob?.cancel()
        callerStt?.stop()
        userStt?.stop()
        callManager.disconnect()
    }
}
