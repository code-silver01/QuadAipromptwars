import { NextRequest, NextResponse } from "next/server";
import { resolveDbClient } from "@/lib/supabase/server";
import { isValidUuid } from "@/lib/validation";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid case ID." }, { status: 400 });
  }

  const { db } = await resolveDbClient(req);
  if (!db) {
    return NextResponse.json(
      { error: "Supabase not configured." },
      { status: 503 }
    );
  }

  const { data: caseRow, error } = await db
    .from("cases")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !caseRow) {
    return NextResponse.json({ error: "Case not found." }, { status: 404 });
  }

  const [{ data: events }, { data: evidence }] = await Promise.all([
    db
      .from("case_events")
      .select("*")
      .eq("case_id", id)
      .order("ts", { ascending: true }),
    db
      .from("evidence")
      .select("*")
      .eq("case_id", id)
      .order("created_at", { ascending: false }),
  ]);

  return NextResponse.json({
    case: caseRow,
    events: events || [],
    evidence: evidence || [],
  });
}
