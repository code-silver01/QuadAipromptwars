package com.bolsafe.liveshield.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Call
import androidx.compose.material.icons.filled.CallEnd
import androidx.compose.material.icons.filled.OpenInNew
import androidx.compose.material.icons.filled.Send
import androidx.compose.material.icons.filled.Security
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.bolsafe.liveshield.data.stt.SpeakerRole
import com.bolsafe.liveshield.domain.WhisperRisk

@Composable
fun BolsafeLiveShieldApp(
    state: CallUiState,
    onUpdateServerUrl: (String) -> Unit,
    onToggleOffline: (Boolean) -> Unit,
    onSimulateIncoming: () -> Unit,
    onAnswerTap: () -> Unit,
    onDeclineTap: () -> Unit,
    onConfirmConsent: () -> Unit,
    onDismissConsent: () -> Unit,
    onSendSuggestedReply: () -> Unit,
    onAlertTrusted: () -> Unit,
    onEndCall: () -> Unit,
    onOpenCaseFile: (String?) -> Unit,
    onBackHome: () -> Unit,
) {
    Surface(
        modifier = Modifier.fillMaxSize(),
        color = Color(0xFF060913),
        contentColor = Color(0xFFF8FAFC),
    ) {
        when (state.stage) {
            CallScreenStage.WAITING -> WaitingScreen(
                serverUrl = state.serverUrl,
                onUpdateServerUrl = onUpdateServerUrl,
                offlineToggle = state.useOfflineScriptedToggle,
                onToggleOffline = onToggleOffline,
                onSimulateIncoming = onSimulateIncoming,
            )

            CallScreenStage.INCOMING -> IncomingCallScreen(
                callerNumber = state.callerNumber,
                onAnswerTap = onAnswerTap,
                onDeclineTap = onDeclineTap,
            )

            CallScreenStage.IN_CALL -> InCallScreen(
                state = state,
                onSendSuggestedReply = onSendSuggestedReply,
                onAlertTrusted = onAlertTrusted,
                onEndCall = onEndCall,
            )

            CallScreenStage.ENDED -> CallEndedScreen(
                state = state,
                onOpenCaseFile = { onOpenCaseFile(state.caseId) },
                onBackHome = onBackHome,
            )
        }

        if (state.showConsentDialog) {
            AlertDialog(
                onDismissRequest = onDismissConsent,
                title = {
                    Text(
                        text = "Call Transcription Consent",
                        fontSize = 22.sp,
                        fontWeight = FontWeight.Bold,
                    )
                },
                text = {
                    Text(
                        text = "BOLSAFE will transcribe this call to protect you. You control what is shared.",
                        fontSize = 18.sp,
                        lineHeight = 26.sp,
                    )
                },
                confirmButton = {
                    Button(onClick = onConfirmConsent) {
                        Text("Allow & Answer", fontSize = 17.sp)
                    }
                },
                dismissButton = {
                    TextButton(onClick = onDismissConsent) {
                        Text("Cancel", fontSize = 17.sp)
                    }
                },
            )
        }
    }
}

@Composable
private fun WaitingScreen(
    serverUrl: String,
    onUpdateServerUrl: (String) -> Unit,
    offlineToggle: Boolean,
    onToggleOffline: (Boolean) -> Unit,
    onSimulateIncoming: () -> Unit,
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        verticalArrangement = Arrangement.SpaceBetween,
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Spacer(modifier = Modifier.height(16.dp))

        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Icon(
                imageVector = Icons.Default.Security,
                contentDescription = null,
                tint = Color(0xFF60A5FA),
                modifier = Modifier.size(68.dp),
            )
            Spacer(modifier = Modifier.height(16.dp))
            Text(
                text = "Waiting for BOLSAFE call",
                fontSize = 26.sp,
                fontWeight = FontWeight.ExtraBold,
                textAlign = TextAlign.Center,
            )
            Spacer(modifier = Modifier.height(10.dp))
            Text(
                text = "Press Simulate Incoming Call on your laptop Caller Console — this phone will ring automatically.",
                fontSize = 16.sp,
                color = Color(0xFFCBD5E1),
                textAlign = TextAlign.Center,
                lineHeight = 24.sp,
            )
        }

        Column(
            modifier = Modifier.fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            OutlinedTextField(
                value = serverUrl,
                onValueChange = onUpdateServerUrl,
                label = { Text("Web Server URL") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
            )

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color(0xFF1E293B), RoundedCornerShape(16.dp))
                    .padding(horizontal = 16.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Text(
                    text = "Offline Scripted STT",
                    fontSize = 15.sp,
                    fontWeight = FontWeight.SemiBold,
                )
                Switch(checked = offlineToggle, onCheckedChange = onToggleOffline)
            }

            OutlinedButton(
                onClick = onSimulateIncoming,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp),
                shape = RoundedCornerShape(16.dp),
            ) {
                Text("Or Test Locally Now", fontSize = 16.sp, fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
private fun IncomingCallScreen(
    callerNumber: String,
    onAnswerTap: () -> Unit,
    onDeclineTap: () -> Unit,
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        verticalArrangement = Arrangement.SpaceBetween,
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Spacer(modifier = Modifier.height(32.dp))

        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                text = "INCOMING CALL",
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF93C5FD),
            )
            Spacer(modifier = Modifier.height(12.dp))
            Text(
                text = callerNumber,
                fontSize = 30.sp,
                fontWeight = FontWeight.ExtraBold,
            )
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = "BOLSAFE Live Shield Ready",
                fontSize = 18.sp,
                color = Color(0xFF94A3B8),
            )
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            Button(
                onClick = onDeclineTap,
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFDC2626)),
                modifier = Modifier
                    .weight(1f)
                    .height(68.dp),
                shape = RoundedCornerShape(18.dp),
            ) {
                Icon(Icons.Default.CallEnd, contentDescription = null)
                Spacer(Modifier.size(8.dp))
                Text("Decline", fontSize = 20.sp, fontWeight = FontWeight.Bold)
            }

            Button(
                onClick = onAnswerTap,
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF16A34A)),
                modifier = Modifier
                    .weight(1f)
                    .height(68.dp),
                shape = RoundedCornerShape(18.dp),
            ) {
                Icon(Icons.Default.Call, contentDescription = null)
                Spacer(Modifier.size(8.dp))
                Text("Answer", fontSize = 20.sp, fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
private fun InCallScreen(
    state: CallUiState,
    onSendSuggestedReply: () -> Unit,
    onAlertTrusted: () -> Unit,
    onEndCall: () -> Unit,
) {
    val riskColor = when (state.whisper.risk) {
        WhisperRisk.CRITICAL, WhisperRisk.HIGH -> Color(0xFFDC2626)
        WhisperRisk.MEDIUM -> Color(0xFFD97706)
        WhisperRisk.LOW -> Color(0xFF334155)
    }

    val mins = state.callSeconds / 60
    val secs = state.callSeconds % 60
    val timerText = "%02d:%02d".format(mins, secs)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column {
                Text(
                    text = "${state.callerNumber} • $timerText",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold,
                )
                if (state.isOfflineMode) {
                    Text(
                        text = "offline mode (scripted STT)",
                        fontSize = 12.sp,
                        color = Color(0xFFFBBF24),
                    )
                }
            }

            Button(
                onClick = onEndCall,
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF475569)),
            ) {
                Text("End Call", fontSize = 15.sp, fontWeight = FontWeight.Bold)
            }
        }

        // Live Transcript Feed (Caller vs You)
        LazyColumn(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .background(Color(0xFF0F172A), RoundedCornerShape(16.dp))
                .padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            items(state.transcripts) { ev ->
                val isCaller = ev.speaker == SpeakerRole.CALLER
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(
                            if (isCaller) Color(0xFF1E293B) else Color(0xFF172554),
                            RoundedCornerShape(12.dp),
                        )
                        .padding(10.dp),
                ) {
                    Text(
                        text = ev.speaker.label.uppercase(),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = if (isCaller) Color(0xFFFCA5A5) else Color(0xFF93C5FD),
                    )
                    Text(text = ev.text, fontSize = 16.sp, lineHeight = 22.sp)
                }
            }

            if (state.partialYou.isNotBlank()) {
                item {
                    Text(
                        text = "You (listening...): ${state.partialYou}",
                        fontSize = 14.sp,
                        color = Color(0xFF93C5FD),
                    )
                }
            }
        }

        // WHISPER PANEL
        Card(
            colors = CardDefaults.cardColors(containerColor = Color(0xFF1E293B)),
            shape = RoundedCornerShape(18.dp),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column(
                modifier = Modifier.padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Box(
                        modifier = Modifier
                            .background(riskColor, RoundedCornerShape(8.dp))
                            .padding(horizontal = 10.dp, vertical = 5.dp),
                    ) {
                        Text(
                            text = "RISK: ${state.whisper.risk.label.uppercase()}",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White,
                        )
                    }
                    Text(
                        text = state.whisper.detectedPattern,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFFFDE68A),
                    )
                }

                Text(
                    text = "${state.whisper.tactic}: ${state.whisper.explanation}",
                    fontSize = 15.sp,
                    color = Color(0xFFE2E8F0),
                )

                // SUGGESTED RESPONSE card + quick reply trigger
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Color(0xFF064E3B), RoundedCornerShape(14.dp))
                        .padding(12.dp),
                ) {
                    Text(
                        text = "READ THIS ALOUD:",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF6EE7B7),
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = "\"${state.whisper.suggestedReply}\"",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        lineHeight = 24.sp,
                        color = Color.White,
                    )
                    if (state.awaitingUserReply) {
                        Spacer(Modifier.height(8.dp))
                        Button(
                            onClick = onSendSuggestedReply,
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981)),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Icon(Icons.Default.Send, contentDescription = null)
                            Spacer(Modifier.size(6.dp))
                            Text(
                                "Send My Response & Continue",
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF060913),
                            )
                        }
                    }
                }
            }
        }

        Button(
            onClick = onAlertTrusted,
            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFDC2626)),
            modifier = Modifier
                .fillMaxWidth()
                .height(56.dp),
            shape = RoundedCornerShape(16.dp),
        ) {
            Icon(Icons.Default.Warning, contentDescription = null)
            Spacer(Modifier.size(8.dp))
            Text(
                text = if (state.trustedAlertSent) "Trusted Contact Alerted (Synced)" else "Alert my trusted contact",
                fontSize = 18.sp,
                fontWeight = FontWeight.ExtraBold,
            )
        }
    }
}

@Composable
private fun CallEndedScreen(
    state: CallUiState,
    onOpenCaseFile: () -> Unit,
    onBackHome: () -> Unit,
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        verticalArrangement = Arrangement.SpaceBetween,
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(
                text = "Call Ended",
                fontSize = 28.sp,
                fontWeight = FontWeight.ExtraBold,
            )
            Text(
                text = "Highest Risk: ${state.whisper.risk.label}",
                fontSize = 19.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFFFCA5A5),
            )
            Text(
                text = "Pattern: ${state.whisper.detectedPattern}\n${state.whisper.explanation}",
                fontSize = 17.sp,
                color = Color(0xFFCBD5E1),
                lineHeight = 25.sp,
            )
        }

        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Button(
                onClick = onOpenCaseFile,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(58.dp),
                shape = RoundedCornerShape(16.dp),
            ) {
                Icon(Icons.Default.OpenInNew, contentDescription = null)
                Spacer(Modifier.size(8.dp))
                Text("Open in My Case File", fontSize = 18.sp, fontWeight = FontWeight.Bold)
            }

            OutlinedButton(
                onClick = onBackHome,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp),
                shape = RoundedCornerShape(16.dp),
            ) {
                Text("Back to Waiting Screen", fontSize = 16.sp)
            }
        }
    }
}
