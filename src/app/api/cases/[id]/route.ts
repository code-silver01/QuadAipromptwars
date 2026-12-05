import { NextRequest, NextResponse } from "next/server";
import {
  getSupabaseAdminClient,
  getSupabaseAnonServerClient,
  getUserIdFromAuthHeader,
} from "@/lib/supabase/server";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const authHeader = req.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : undefined;

  const userId = await getUserIdFromAuthHeader(authHeader);
  const anon = getSupabaseAnonServerClient(token);
  const admin = getSupabaseAdminClient();
  const db = userId && anon ? anon : admin;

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
