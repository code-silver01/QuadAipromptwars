package com.bolsafe.liveshield

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.viewModels
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.core.content.ContextCompat
import com.bolsafe.liveshield.ui.BolsafeLiveShieldApp
import com.bolsafe.liveshield.ui.CallViewModel

class MainActivity : ComponentActivity() {

    private val viewModel: CallViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        setContent {
            MaterialTheme(colorScheme = darkColorScheme()) {
                val state by viewModel.uiState.collectAsState()

                val micPermissionLauncher = rememberLauncherForActivityResult(
                    contract = ActivityResultContracts.RequestPermission(),
                ) { granted ->
                    if (granted) {
                        viewModel.startProtectedCall()
                    } else {
                        viewModel.onMicPermissionDenied()
                    }
                }

                BolsafeLiveShieldApp(
                    state = state,
                    onUpdateServerUrl = viewModel::updateServerUrl,
                    onToggleOffline = viewModel::toggleOfflineDebugMode,
                    onSimulateIncoming = viewModel::triggerIncomingCall,
                    onAnswerTap = viewModel::requestAnswerWithConsent,
                    onDeclineTap = viewModel::declineCall,
                    onConfirmConsent = {
                        val hasMic = ContextCompat.checkSelfPermission(
                            this,
                            Manifest.permission.RECORD_AUDIO,
                        ) == PackageManager.PERMISSION_GRANTED
                        if (hasMic) {
                            viewModel.startProtectedCall()
                        } else {
                            micPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
                        }
                    },
                    onDismissConsent = viewModel::dismissConsent,
                    onSendSuggestedReply = {
                        viewModel.sendUserReply(state.whisper.suggestedReply)
                    },
                    onAlertTrusted = viewModel::alertTrustedContact,
                    onEndCall = viewModel::endCall,
                    onOpenCaseFile = { caseId ->
                        val base = state.serverUrl.trim().trimEnd('/')
                        val target = if (caseId != null) "$base/cases/$caseId" else "$base/cases"
                        startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(target)))
                    },
                    onBackHome = viewModel::declineCall,
                )
            }
        }
    }
}
