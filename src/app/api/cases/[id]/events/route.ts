import { NextRequest, NextResponse } from "next/server";
import { resolveDbClient } from "@/lib/supabase/server";
import { isValidUuid } from "@/lib/validation";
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
    if (!isValidUuid(id)) {
      return NextResponse.json({ error: "Invalid case ID." }, { status: 400 });
    }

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

    const { db } = await resolveDbClient(req);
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
