import { NextResponse } from "next/server";
import { getGeminiConfig, getLiveKitConfig, getSupabaseConfig } from "@/lib/env";

export async function GET() {
  const gemini = getGeminiConfig();
  const supabase = getSupabaseConfig();
  const livekit = getLiveKitConfig();

  return NextResponse.json({
    ok: true,
    service: "bolsafe",
    timestamp: new Date().toISOString(),
    integrations: {
      gemini_configured: Boolean(gemini.apiKey && gemini.model),
      embeddings_configured: Boolean(gemini.apiKey && gemini.embedModel),
      supabase_configured: Boolean(supabase.url && supabase.anonKey),
      livekit_configured: Boolean(
        livekit.url && livekit.apiKey && livekit.apiSecret
      ),
    },
  });
}
