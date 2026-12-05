import { NextRequest, NextResponse } from "next/server";
import {
  getSupabaseAdminClient,
  getSupabaseAnonServerClient,
  getUserIdFromAuthHeader,
} from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : undefined;

  const client = getSupabaseAnonServerClient(token);
  if (!client) {
    return NextResponse.json({ cases: [], configured: false });
  }

  const userId = await getUserIdFromAuthHeader(authHeader);
  if (!userId) {
    return NextResponse.json({ cases: [], configured: true });
  }

  const { data, error } = await client
    .from("cases")
    .select("*")
    .eq("owner", userId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ cases: data || [], configured: true });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      title?: string;
      scam_category?: string;
      risk_level?: "low" | "medium" | "high";
      summary?: string;
      tactics?: unknown[];
      owner_id?: string;
      initial_event?: {
        type: "transcript" | "whisper" | "analysis" | "note" | "alert";
        payload: Record<string, unknown>;
      };
    };

    const authHeader = req.headers.get("authorization");
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : undefined;

    const userId = await getUserIdFromAuthHeader(authHeader);
    const admin = getSupabaseAdminClient();
    const anonClient = getSupabaseAnonServerClient(token);

    // If neither Supabase client is configured, return graceful error
    if (!admin && !anonClient) {
      return NextResponse.json(
        {
          error:
            "Supabase is not configured. Add SUPABASE_URL and SUPABASE_ANON_KEY to save cases.",
        },
        { status: 503 }
      );
    }

    const owner = userId || body.owner_id?.trim();
    if (!owner) {
      return NextResponse.json(
        { error: "Missing anonymous session or owner_id." },
        { status: 401 }
      );
    }

    const db = userId && anonClient ? anonClient : admin!;
    const { data: created, error } = await db
      .from("cases")
      .insert({
        owner,
        title: (body.title || "Suspicious Incident").trim().slice(0, 140),
        scam_category: (body.scam_category || "Unknown").trim(),
        risk_level: body.risk_level || "medium",
        summary: body.summary || null,
        tactics: Array.isArray(body.tactics) ? body.tactics : [],
      })
      .select()
      .single();

    if (error || !created) {
      return NextResponse.json(
        { error: error?.message || "Failed to create case." },
        { status: 500 }
      );
    }

    if (body.initial_event) {
      await db.from("case_events").insert({
        case_id: created.id,
        type: body.initial_event.type,
        payload: body.initial_event.payload,
      });
    }

    return NextResponse.json({ case: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/cases error:", err);
    return NextResponse.json(
      { error: "Failed to create case." },
      { status: 500 }
    );
  }
}
