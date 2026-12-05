import { NextRequest, NextResponse } from "next/server";
import {
  getSupabaseAdminClient,
  getSupabaseAnonServerClient,
  getUserIdFromAuthHeader,
} from "@/lib/supabase/server";
import type { CaseEventType } from "@/types/bolsafe";

const VALID_TYPES = new Set<CaseEventType>([
  "transcript",
  "whisper",
  "analysis",
  "note",
  "alert",
]);

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      type?: CaseEventType;
      payload?: Record<string, unknown>;
      ts?: string;
    };

    if (!body.type || !VALID_TYPES.has(body.type)) {
      return NextResponse.json(
        {
          error:
            "Invalid event type. Must be transcript, whisper, analysis, note, or alert.",
        },
        { status: 400 }
      );
    }

    const authHeader = req.headers.get("authorization");
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : undefined;
    const userId = await getUserIdFromAuthHeader(authHeader);
    const anon = getSupabaseAnonServerClient(token);
    const admin = getSupabaseAdminClient();

    // Android clients without user JWT can use admin client if configured
    const db = userId && anon ? anon : admin;
    if (!db) {
      return NextResponse.json(
        { error: "Supabase not configured." },
        { status: 503 }
      );
    }

    const { data, error } = await db
      .from("case_events")
      .insert({
        case_id: id,
        type: body.type,
        payload: body.payload || {},
        ts: body.ts || new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ event: data }, { status: 201 });
  } catch (err) {
    console.error("POST /api/cases/[id]/events error:", err);
    return NextResponse.json(
      { error: "Failed to record event." },
      { status: 500 }
    );
  }
}
