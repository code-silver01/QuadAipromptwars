# BOLSAFE Android & Backend API Contract

All endpoints return JSON and degrade gracefully when optional external keys are absent.

## 1. LiveKit Token
- **POST** `/api/livekit/token`
- **Body**:
  ```json
  {
    "room": "bolsafe-demo-room",
    "identity": "android-listener-1",
    "role": "android"
  }
  ```
- **Response (`200`)**:
  ```json
  {
    "token": "<jwt>",
    "url": "wss://your-project.livekit.cloud",
    "room": "bolsafe-demo-room",
    "identity": "android-listener-1",
    "role": "android"
  }
  ```

## 2. Create Case from Android
- **POST** `/api/cases`
- **Headers**: `Content-Type: application/json` (optional `Authorization: Bearer <supabase-jwt>`)
- **Body**:
  ```json
  {
    "title": "Live Call Scam Check",
    "scam_category": "Digital Arrest / Fake Police-CBI",
    "risk_level": "medium",
    "owner_id": "<anonymous-auth-uid>"
  }
  ```
- **Response (`201`)**: `{ "case": { "id": "<uuid>", ... } }`

## 3. Post Live Call Event
- **POST** `/api/cases/:id/events`
- **Body**:
  ```json
  {
    "type": "transcript",
    "payload": {
      "text": "Caller: Stay on Skype video call and do not tell your family."
    },
    "ts": "2026-12-05T12:00:00Z"
  }
  ```
  `type` must be one of `transcript | whisper | analysis | note | alert`.
- **Response (`201`)**: `{ "event": { "id": "<uuid>", ... } }`
- Events inserted here appear **live** on `/cases/:id` via Supabase Realtime.

## 4. Real-Time Whisper Analysis
- **POST** `/api/whisper/analyse`
- **Body**:
  ```json
  {
    "transcript_window": "This is Mumbai Crime Branch. Do not disconnect or tell anyone. Transfer Rs 50,000 for verification.",
    "previous_risk": "low"
  }
  ```
- **Response (`200`)**:
  ```json
  {
    "risk_level": "high",
    "detected_pattern": "authority_impersonation",
    "tactic": "Authority Impersonation & Isolation",
    "explanation": "Caller claims to be police/CBI and is isolating you from family.",
    "suggested_reply": "I will verify this by calling the official local police station myself. Goodbye.",
    "rule_score": 9,
    "fallback_used": false
  }
  ```
- Risk escalates **monotonically** (`low -> medium -> high`) within a call using `max(previous_risk, rule_risk, gemini_risk)`.

## 5. ElevenLabs Realtime Scribe Single-Use Token
- **POST** `/api/elevenlabs/scribe-token`
- **Body** (optional):
  ```json
  {
    "max_session_duration_seconds": 600
  }
  ```
- **Response (`200`)**:
  ```json
  {
    "token": "sutkn_...",
    "websocket_url": "wss://api.elevenlabs.io/v1/speech-to-text/realtime?model_id=scribe_v2_realtime&audio_format=pcm_16000",
    "expires_in_seconds": 900
  }
  ```
- **Notes**:
  - Uses server-side `ELEVENLABS_API_KEY` to call `POST https://api.elevenlabs.io/v1/single-use-token/realtime_scribe`.
  - The raw API key is never returned to clients.
  - Each token is single-use: the Android app requests one token for the remote Caller track and one token for the local You/Mic track.
