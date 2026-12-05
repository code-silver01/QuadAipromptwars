import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/env";

let cachedAdminClient: SupabaseClient | null = null;
let cachedAdminKey = "";

/** Returns a reused Supabase admin client (service role) when configured. */
export function getSupabaseAdminClient(): SupabaseClient | null {
  const { url, serviceRoleKey } = getSupabaseConfig();
  if (!url || !serviceRoleKey) return null;
  if (cachedAdminClient && cachedAdminKey === `${url}:${serviceRoleKey}`) {
    return cachedAdminClient;
  }
  cachedAdminKey = `${url}:${serviceRoleKey}`;
  cachedAdminClient = createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  return cachedAdminClient;
}

/** Creates a request-scoped Supabase anon client with optional user Bearer token. */
export function getSupabaseAnonServerClient(
  accessToken?: string
): SupabaseClient | null {
  const { url, anonKey } = getSupabaseConfig();
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, {
    global: accessToken
      ? { headers: { Authorization: `Bearer ${accessToken}` } }
      : undefined,
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/** Extracts the authenticated user ID from a Bearer token in an API request. */
export async function getUserIdFromAuthHeader(
  authHeader: string | null
): Promise<string | null> {
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const client = getSupabaseAnonServerClient(token);
  if (!client) return null;

  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) return null;
  return data.user.id;
}

/**
 * Resolves the appropriate Supabase client for an API route:
 * prefers the RLS-scoped anon client when a valid Bearer token is present,
 * otherwise falls back to the admin client for companion Android requests.
 */
export async function resolveDbClient(req: NextRequest): Promise<{
  db: SupabaseClient | null;
  userId: string | null;
}> {
  const authHeader = req.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : undefined;
  const userId = await getUserIdFromAuthHeader(authHeader);
  const anon = getSupabaseAnonServerClient(token);
  const admin = getSupabaseAdminClient();
  return {
    db: userId && anon ? anon : admin,
    userId,
  };
}
