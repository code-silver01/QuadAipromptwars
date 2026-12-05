import { NextRequest, NextResponse } from "next/server";
import { summariseCase } from "@/lib/gemini";
import {
  getSupabaseAdminClient,
  getSupabaseAnonServerClient,
  getUserIdFromAuthHeader,
} from "@/lib/supabase/server";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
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

    const { data: caseRow } = await db
      .from("cases")
      .select("*")
      .eq("id", id)
      .single();

    if (!caseRow) {
      return NextResponse.json({ error: "Case not found." }, { status: 404 });
    }

    const [{ data: events }, { data: evidence }] = await Promise.all([
      db
        .from("case_events")
        .select("type, payload, ts")
        .eq("case_id", id)
        .order("ts", { ascending: true }),
      db
        .from("evidence")
        .select("text_content")
        .eq("case_id", id)
        .not("text_content", "is", null),
    ]);

    const result = await summariseCase({
      title: caseRow.title,
      category: caseRow.scam_category,
      events: events || [],
      evidenceTexts: (evidence || [])
        .map((e) => e.text_content)
        .filter((t): t is string => Boolean(t)),
    });

    const { error: updateErr } = await db
      .from("cases")
      .update({
        summary: result.summary,
        tactics: result.tactics,
      })
      .eq("id", id);

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 500 });
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("POST /api/cases/[id]/summary error:", err);
    return NextResponse.json(
      { error: "Failed to generate AI summary." },
      { status: 500 }
    );
  }
}
