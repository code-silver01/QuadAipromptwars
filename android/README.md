# BOLSAFE Live Shield (Android App)

Standalone single-module Kotlin + Jetpack Compose + Material 3 companion app for real-time scam call protection.

## Architecture
- **UI**: 4 elderly-friendly, high-contrast screens (`Waiting`, `Incoming Call + Consent Dialog`, `In-Call + Whisper Panel`, `Call Ended`).
- **Calling**: LiveKit Android SDK (`io.livekit:livekit-android`) fetching room tokens from `POST {BASE_URL}/api/livekit/token`.
- **Dual-Track Transcription**:
  - `ElevenLabsScribeProvider`: Fetches single-use tokens from `POST {BASE_URL}/api/elevenlabs/scribe-token` and opens two WebSocket sessions (`Caller` remote track + `You` local mic 16kHz PCM track) to `wss://api.elevenlabs.io/v1/speech-to-text/realtime`.
  - `ScriptedTranscriptProvider`: Automatic offline fallback (plus manual debug toggle on the Waiting screen) so demos never fail if STT or network drops.
- **Whisper & Case Sync**: Instant on-device `LocalWhisperEngine` merged monotonically with `POST {BASE_URL}/api/whisper/analyse`, syncing transcripts and alerts live to `POST /api/cases` and `POST /api/cases/{id}/events`.

## Build & Run Steps
1. Open the `android/` folder in **Android Studio** (Ladybug or newer, JDK 17, Android SDK 35).
2. Set `BOLSAFE_BASE_URL` in `gradle.properties` (or pass `-PBOLSAFE_BASE_URL=https://your-vercel-app.vercel.app`):
   ```bash
   ./gradlew assembleDebug -PBOLSAFE_BASE_URL=https://your-vercel-app.vercel.app
   ```
   *(For Android Emulator talking to local Next.js on port 3000, the default `http://10.0.2.2:3000` works out of the box.)*
3. Install the generated debug APK at `app/build/outputs/apk/debug/app-debug.apk`.

## 30-Second Demo Script
1. Open the web **Caller Console** (`/caller-console`) on your laptop and **BOLSAFE Live Shield** on Android.
2. On Android, tap **Simulate Incoming Call** → tap **Answer** → accept the **Call Transcription Consent** dialog.
3. On Laptop, click **Start Scammer Call**.
4. Watch **Caller** vs **You** transcripts stream live, the Whisper risk chip escalate (`Low → Medium → High → Critical`), and the **READ THIS ALOUD** suggested response appear.
5. Tap **Alert my trusted contact**, then **End Call** → **Open in My Case File** to see all synced events live on the web.
