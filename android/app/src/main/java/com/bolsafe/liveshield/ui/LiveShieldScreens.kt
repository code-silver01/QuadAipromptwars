package com.bolsafe.liveshield.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Chat
import androidx.compose.material.icons.filled.Call
import androidx.compose.material.icons.filled.CallEnd
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.OpenInNew
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Security
import androidx.compose.material.icons.filled.Send
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DrawerValue
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ModalDrawerSheet
import androidx.compose.material3.ModalNavigationDrawer
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberDrawerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.bolsafe.liveshield.data.stt.SpeakerRole
import com.bolsafe.liveshield.domain.WhisperRisk
import kotlinx.coroutines.launch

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
        color = Color(0xFF070B14),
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
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold,
                    )
                },
                text = {
                    Text(
                        text = "BOLSAFE will transcribe this call to protect you. You control what is shared.",
                        fontSize = 16.sp,
                        lineHeight = 23.sp,
                    )
                },
                confirmButton = {
                    Button(onClick = onConfirmConsent) {
                        Text("Allow & Answer", fontSize = 16.sp)
                    }
                },
                dismissButton = {
                    TextButton(onClick = onDismissConsent) {
                        Text("Cancel", fontSize = 16.sp)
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
                modifier = Modifier.size(64.dp),
            )
            Spacer(modifier = Modifier.height(16.dp))
            Text(
                text = "Waiting for BOLSAFE call",
                fontSize = 24.sp,
                fontWeight = FontWeight.Bold,
                textAlign = TextAlign.Center,
            )
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = "Tap Simulate Incoming Call on your laptop Caller Console to ring this phone.",
                fontSize = 15.sp,
                color = Color(0xFF94A3B8),
                textAlign = TextAlign.Center,
                lineHeight = 22.sp,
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
                    .background(Color(0xFF131B2E), RoundedCornerShape(14.dp))
                    .padding(horizontal = 16.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Text(
                    text = "Offline Scripted STT",
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Medium,
                )
                Switch(checked = offlineToggle, onCheckedChange = onToggleOffline)
            }

            OutlinedButton(
                onClick = onSimulateIncoming,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp),
                shape = RoundedCornerShape(14.dp),
            ) {
                Text("Test Locally Now", fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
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
            .padding(horizontal = 28.dp, vertical = 48.dp),
        verticalArrangement = Arrangement.SpaceBetween,
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                text = "INCOMING CALL",
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold,
                letterSpacing = 1.5.sp,
                color = Color(0xFF93C5FD),
            )
            Spacer(modifier = Modifier.height(24.dp))
            Box(
                modifier = Modifier
                    .size(96.dp)
                    .clip(CircleShape)
                    .background(Color(0xFF1E293B)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = Icons.Default.Person,
                    contentDescription = null,
                    tint = Color(0xFFCBD5E1),
                    modifier = Modifier.size(48.dp),
                )
            }
            Spacer(modifier = Modifier.height(20.dp))
            Text(
                text = callerNumber,
                fontSize = 28.sp,
                fontWeight = FontWeight.Bold,
            )
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = "BOLSAFE Live Shield Ready",
                fontSize = 15.sp,
                color = Color(0xFF94A3B8),
            )
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceEvenly,
        ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                IconButton(
                    onClick = onDeclineTap,
                    modifier = Modifier
                        .size(72.dp)
                        .clip(CircleShape)
                        .background(Color(0xFFDC2626)),
                ) {
                    Icon(
                        Icons.Default.CallEnd,
                        contentDescription = "Decline",
                        tint = Color.White,
                        modifier = Modifier.size(32.dp),
                    )
                }
                Spacer(Modifier.height(8.dp))
                Text("Decline", fontSize = 15.sp, color = Color(0xFFCBD5E1))
            }

            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                IconButton(
                    onClick = onAnswerTap,
                    modifier = Modifier
                        .size(72.dp)
                        .clip(CircleShape)
                        .background(Color(0xFF16A34A)),
                ) {
                    Icon(
                        Icons.Default.Call,
                        contentDescription = "Answer",
                        tint = Color.White,
                        modifier = Modifier.size(32.dp),
                    )
                }
                Spacer(Modifier.height(8.dp))
                Text("Answer", fontSize = 15.sp, color = Color(0xFFCBD5E1))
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
    val drawerState = rememberDrawerState(initialValue = DrawerValue.Closed)
    val scope = rememberCoroutineScope()

    val riskColor = when (state.whisper.risk) {
        WhisperRisk.CRITICAL, WhisperRisk.HIGH -> Color(0xFFDC2626)
        WhisperRisk.MEDIUM -> Color(0xFFD97706)
        WhisperRisk.LOW -> Color(0xFF334155)
    }

    val mins = state.callSeconds / 60
    val secs = state.callSeconds % 60
    val timerText = "%02d:%02d".format(mins, secs)

    ModalNavigationDrawer(
        drawerState = drawerState,
        drawerContent = {
            // Collapsible Sidebar: Live Transcript + Alert Trusted Contact
            ModalDrawerSheet(
                drawerContainerColor = Color(0xFF0D1322),
                drawerContentColor = Color(0xFFF8FAFC),
                modifier = Modifier.width(310.dp),
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxHeight()
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            text = "Live Transcript",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold,
                        )
                        IconButton(onClick = { scope.launch { drawerState.close() } }) {
                            Icon(Icons.Default.Close, contentDescription = "Close", tint = Color.White)
                        }
                    }

                    if (state.isOfflineMode) {
                        Text(
                            text = "Offline mode (scripted STT)",
                            fontSize = 12.sp,
                            color = Color(0xFFFBBF24),
                        )
                    }

                    LazyColumn(
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxWidth(),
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
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = if (isCaller) Color(0xFFFCA5A5) else Color(0xFF93C5FD),
                                )
                                Text(text = ev.text, fontSize = 14.sp, lineHeight = 20.sp)
                            }
                        }

                        if (state.partialYou.isNotBlank()) {
                            item {
                                Text(
                                    text = "You: ${state.partialYou}",
                                    fontSize = 13.sp,
                                    color = Color(0xFF93C5FD),
                                )
                            }
                        }
                    }

                    Button(
                        onClick = onAlertTrusted,
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFDC2626)),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(52.dp),
                        shape = RoundedCornerShape(14.dp),
                    ) {
                        Icon(Icons.Default.Warning, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.size(8.dp))
                        Text(
                            text = if (state.trustedAlertSent) "Trusted Contact Alerted" else "Alert Trusted Contact",
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold,
                        )
                    }
                }
            }
        },
    ) {
        // Minimal Android Caller Interface + Small Top Whisper Overlay
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 20.dp, vertical = 20.dp),
        ) {
            // 1. Small Top Overlay: Risk Pill + Suggested Response ("What to say")
            Column(
                modifier = Modifier
                    .align(Alignment.TopCenter)
                    .fillMaxWidth()
                    .background(Color(0xE6131C31), RoundedCornerShape(18.dp))
                    .border(1.dp, Color(0x33FFFFFF), RoundedCornerShape(18.dp))
                    .padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Box(
                        modifier = Modifier
                            .background(riskColor, RoundedCornerShape(6.dp))
                            .padding(horizontal = 8.dp, vertical = 3.dp),
                    ) {
                        Text(
                            text = "${state.whisper.risk.label.uppercase()} RISK",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White,
                        )
                    }
                    Text(
                        text = state.whisper.tactic,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFFFDE68A),
                    )
                }

                Text(
                    text = "Say: \"${state.whisper.suggestedReply}\"",
                    fontSize = 16.sp,
                    fontWeight = FontWeight.SemiBold,
                    lineHeight = 22.sp,
                    color = Color(0xFF6EE7B7),
                )

                if (state.awaitingUserReply) {
                    Button(
                        onClick = onSendSuggestedReply,
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981)),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.fillMaxWidth().height(40.dp),
                    ) {
                        Icon(Icons.Default.Send, contentDescription = null, modifier = Modifier.size(15.dp), tint = Color(0xFF060913))
                        Spacer(Modifier.size(6.dp))
                        Text(
                            "Send Reply & Next Turn",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF060913),
                        )
                    }
                }
            }

            // 2. Center Minimal Caller Avatar & Timer
            Column(
                modifier = Modifier.align(Alignment.Center),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Box(
                    modifier = Modifier
                        .size(104.dp)
                        .clip(CircleShape)
                        .background(Color(0xFF1E293B))
                        .border(2.dp, Color(0xFF334155), CircleShape),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.Default.Person,
                        contentDescription = null,
                        tint = Color(0xFFCBD5E1),
                        modifier = Modifier.size(52.dp),
                    )
                }
                Spacer(Modifier.height(16.dp))
                Text(
                    text = state.callerNumber,
                    fontSize = 26.sp,
                    fontWeight = FontWeight.Bold,
                )
                Spacer(Modifier.height(6.dp))
                Text(
                    text = timerText,
                    fontSize = 16.sp,
                    color = Color(0xFF94A3B8),
                )
            }

            // 3. Bottom Minimal Android Call Controls (Transcript Sidebar + End Call)
            Row(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .fillMaxWidth()
                    .padding(bottom = 16.dp),
                horizontalArrangement = Arrangement.SpaceEvenly,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    IconButton(
                        onClick = { scope.launch { drawerState.open() } },
                        modifier = Modifier
                            .size(58.dp)
                            .clip(CircleShape)
                            .background(Color(0xFF1E293B)),
                    ) {
                        Icon(
                            Icons.AutoMirrored.Filled.Chat,
                            contentDescription = "Transcript & Alert",
                            tint = Color.White,
                            modifier = Modifier.size(24.dp),
                        )
                    }
                    Spacer(Modifier.height(6.dp))
                    Text(
                        text = "Transcript (${state.transcripts.size})",
                        fontSize = 12.sp,
                        color = Color(0xFFCBD5E1),
                    )
                }

                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    IconButton(
                        onClick = onEndCall,
                        modifier = Modifier
                            .size(70.dp)
                            .clip(CircleShape)
                            .background(Color(0xFFDC2626)),
                    ) {
                        Icon(
                            Icons.Default.CallEnd,
                            contentDescription = "End Call",
                            tint = Color.White,
                            modifier = Modifier.size(30.dp),
                        )
                    }
                    Spacer(Modifier.height(6.dp))
                    Text("End", fontSize = 12.sp, color = Color(0xFFCBD5E1))
                }
            }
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
                fontSize = 26.sp,
                fontWeight = FontWeight.Bold,
            )
            Text(
                text = "Highest Risk: ${state.whisper.risk.label}",
                fontSize = 18.sp,
                fontWeight = FontWeight.SemiBold,
                color = Color(0xFFFCA5A5),
            )
            Text(
                text = "Pattern: ${state.whisper.detectedPattern}\n${state.whisper.explanation}",
                fontSize = 15.sp,
                color = Color(0xFFCBD5E1),
                lineHeight = 22.sp,
            )
        }

        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Button(
                onClick = onOpenCaseFile,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(54.dp),
                shape = RoundedCornerShape(14.dp),
            ) {
                Icon(Icons.Default.OpenInNew, contentDescription = null)
                Spacer(Modifier.size(8.dp))
                Text("Open in My Case File", fontSize = 16.sp, fontWeight = FontWeight.Bold)
            }

            OutlinedButton(
                onClick = onBackHome,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp),
                shape = RoundedCornerShape(14.dp),
            ) {
                Text("Back to Waiting Screen", fontSize = 15.sp)
            }
        }
    }
}
