export function getGeminiConfig() {
  return {
    apiKey: process.env.GEMINI_API_KEY?.trim() || "",
    model: process.env.GEMINI_MODEL?.trim() || "",
    embedModel: process.env.GEMINI_EMBED_MODEL?.trim() || "",
  };
}

export function getSupabaseConfig() {
  const url =
    process.env.SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    "";
  const anonKey =
    process.env.SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";

  return { url, anonKey, serviceRoleKey };
}

export function getLiveKitConfig() {
  return {
    url:
      process.env.LIVEKIT_URL?.trim() ||
      process.env.NEXT_PUBLIC_LIVEKIT_URL?.trim() ||
      "",
    apiKey: process.env.LIVEKIT_API_KEY?.trim() || "",
    apiSecret: process.env.LIVEKIT_API_SECRET?.trim() || "",
  };
}

export function getSafeBrowsingKey(): string {
  return process.env.SAFE_BROWSING_API_KEY?.trim() || "";
}

export function getElevenLabsApiKey(): string {
  return process.env.ELEVENLABS_API_KEY?.trim() || "";
}
