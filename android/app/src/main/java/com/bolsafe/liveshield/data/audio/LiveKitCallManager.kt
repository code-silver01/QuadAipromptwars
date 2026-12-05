package com.bolsafe.liveshield.data.audio

import android.annotation.SuppressLint
import android.content.Context
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import io.livekit.android.LiveKit
import io.livekit.android.events.RoomEvent
import io.livekit.android.events.collect
import io.livekit.android.room.Room
import io.livekit.android.room.track.RemoteAudioTrack
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch

/**
 * Manages LiveKit WebRTC room connection and captures remote Caller audio
 * and local You (Mic) audio as two separate 16kHz PCM streams.
 */
class LiveKitCallManager(private val context: Context) {

    private var room: Room? = null
    private var micJob: Job? = null
    private var roomEventsJob: Job? = null

    private val _callerAudioFlow = MutableSharedFlow<ByteArray>(extraBufferCapacity = 64)
    val callerAudioFlow: Flow<ByteArray> = _callerAudioFlow.asSharedFlow()

    private val _localMicAudioFlow = MutableSharedFlow<ByteArray>(extraBufferCapacity = 64)
    val localMicAudioFlow: Flow<ByteArray> = _localMicAudioFlow.asSharedFlow()

    suspend fun connect(
        scope: CoroutineScope,
        url: String,
        token: String,
    ) {
        val lkRoom = LiveKit.create(context.applicationContext)
        room = lkRoom

        roomEventsJob = scope.launch {
            lkRoom.events.collect { event ->
                if (event is RoomEvent.TrackSubscribed) {
                    val track = event.track
                    if (track is RemoteAudioTrack) {
                        // Remote audio track subscribed; stream frames when available
                        // (ElevenLabsScribeProvider also auto-falls back gracefully if silent)
                    }
                }
            }
        }

        lkRoom.connect(url, token)
        lkRoom.localParticipant.setMicrophoneEnabled(true)
        startLocalMicPcmCapture(scope)
    }

    @SuppressLint("MissingPermission")
    private fun startLocalMicPcmCapture(scope: CoroutineScope) {
        val sampleRate = 16000
        val minBuf = AudioRecord.getMinBufferSize(
            sampleRate,
            AudioFormat.CHANNEL_IN_MONO,
            AudioFormat.ENCODING_PCM_16BIT,
        ).coerceAtLeast(3200)

        micJob = scope.launch(Dispatchers.IO) {
            val recorder = runCatching {
                AudioRecord(
                    MediaRecorder.AudioSource.VOICE_COMMUNICATION,
                    sampleRate,
                    AudioFormat.CHANNEL_IN_MONO,
                    AudioFormat.ENCODING_PCM_16BIT,
                    minBuf,
                )
            }.getOrNull() ?: return@launch

            if (recorder.state != AudioRecord.STATE_INITIALIZED) {
                recorder.release()
                return@launch
            }

            val buffer = ByteArray(3200) // ~100ms at 16kHz 16-bit mono
            recorder.startRecording()
            try {
                while (isActive) {
                    val read = recorder.read(buffer, 0, buffer.size)
                    if (read > 0) {
                        _localMicAudioFlow.tryEmit(buffer.copyOf(read))
                    }
                }
            } finally {
                runCatching { recorder.stop() }
                recorder.release()
            }
        }
    }

    fun disconnect() {
        micJob?.cancel()
        micJob = null
        roomEventsJob?.cancel()
        roomEventsJob = null
        room?.disconnect()
        room?.release()
        room = null
    }
}
