"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (browserClient) return browserClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;

  browserClient = createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  });
  return browserClient;
}

/**
 * Silently ensures an anonymous Supabase session exists so users never see a login wall.
 * Returns the user ID and access token if available, or null if Supabase is not configured.
 */
export async function ensureAnonymousSession(): Promise<{
  userId: string;
  accessToken: string;
} | null> {
  const client = getSupabaseBrowserClient();
  if (!client) return null;

  const { data: existing } = await client.auth.getSession();
  if (existing.session?.user) {
    return {
      userId: existing.session.user.id,
      accessToken: existing.session.access_token,
    };
  }

  const { data, error } = await client.auth.signInAnonymously();
  if (error || !data.session?.user) {
    return null;
  }

  return {
    userId: data.session.user.id,
    accessToken: data.session.access_token,
  };
}
