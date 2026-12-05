import { NextRequest, NextResponse } from "next/server";
import { getElevenLabsApiKey } from "@/lib/env";

const ELEVENLABS_TOKEN_URL =
  "https://api.elevenlabs.io/v1/single-use-token/realtime_scribe";

export async function POST(req: NextRequest) {
  try {
    const apiKey = getElevenLabsApiKey();
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "ELEVENLABS_API_KEY is not configured on the server. Falling back to offline scripted mode.",
          configured: false,
        },
        { status: 503 }
      );
    }

    let maxDurationSeconds: number | undefined;
    try {
      const body = (await req.json()) as { max_session_duration_seconds?: number };
      if (
        typeof body.max_session_duration_seconds === "number" &&
        body.max_session_duration_seconds > 0
      ) {
        maxDurationSeconds = Math.floor(body.max_session_duration_seconds);
      }
    } catch {
      // empty body is fine
    }

    const url = maxDurationSeconds
      ? `${ELEVENLABS_TOKEN_URL}?max_session_duration_seconds=${maxDurationSeconds}`
      : ELEVENLABS_TOKEN_URL;

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return NextResponse.json(
        {
          error: "Failed to mint ElevenLabs single-use Scribe token.",
          detail: errText.slice(0, 200),
        },
        { status: res.status >= 500 ? 502 : res.status }
      );
    }

    const data = (await res.json()) as { token?: string };
    if (!data.token) {
      return NextResponse.json(
        { error: "ElevenLabs did not return a token." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      token: data.token,
      websocket_url:
        "wss://api.elevenlabs.io/v1/speech-to-text/realtime?model_id=scribe_v2_realtime&audio_format=pcm_16000",
      expires_in_seconds: 900,
    });
  } catch (err) {
    console.error("POST /api/elevenlabs/scribe-token error:", err);
    return NextResponse.json(
      { error: "Timed out or failed while requesting ElevenLabs Scribe token." },
      { status: 504 }
    );
  }
}
