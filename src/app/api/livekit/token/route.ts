import { NextRequest, NextResponse } from "next/server";
import { AccessToken } from "livekit-server-sdk";
import { getLiveKitConfig } from "@/lib/env";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      room?: string;
      identity?: string;
      role?: "caller" | "listener" | "android";
    };

    const room = (body.room || "bolsafe-demo-room").trim();
    const identity = (
      body.identity || `user-${Math.random().toString(36).slice(2, 8)}`
    ).trim();
    const role = body.role || "caller";

    const { url, apiKey, apiSecret } = getLiveKitConfig();
    if (!url || !apiKey || !apiSecret) {
      return NextResponse.json(
        {
          error:
            "LiveKit is not configured. Set LIVEKIT_URL, LIVEKIT_API_KEY, and LIVEKIT_API_SECRET.",
          configured: false,
        },
        { status: 503 }
      );
    }

    const at = new AccessToken(apiKey, apiSecret, {
      identity,
      ttl: "2h",
      metadata: JSON.stringify({ role }),
    });

    at.addGrant({
      roomJoin: true,
      room,
      canPublish: role === "caller" || role === "android",
      canSubscribe: true,
      canPublishData: true,
    });

    const token = await at.toJwt();
    return NextResponse.json({ token, url, room, identity, role });
  } catch (err) {
    console.error("POST /api/livekit/token error:", err);
    return NextResponse.json(
      { error: "Failed to generate LiveKit token." },
      { status: 500 }
    );
  }
}
