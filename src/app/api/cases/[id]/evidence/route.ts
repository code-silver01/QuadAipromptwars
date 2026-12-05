import { NextRequest, NextResponse } from "next/server";
import {
  getSupabaseAdminClient,
  getSupabaseAnonServerClient,
  getUserIdFromAuthHeader,
} from "@/lib/supabase/server";
import type { EvidenceKind } from "@/types/bolsafe";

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

    const contentType = req.headers.get("content-type") || "";
    let kind: EvidenceKind = "chat";
    let textContent: string | null = null;
    let storagePath: string | null = null;

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      kind = (String(form.get("kind") || "screenshot") as EvidenceKind) || "screenshot";
      const file = form.get("file") as File | null;
      const note = form.get("text_content");
      textContent = note ? String(note) : null;

      if (file && file.size > 0) {
        const ext = file.name.split(".").pop() || "bin";
        const path = `${id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const bytes = await file.arrayBuffer();
        const { error: uploadErr } = await db.storage
          .from("case-evidence")
          .upload(path, bytes, { contentType: file.type || "application/octet-stream" });

        if (!uploadErr) {
          storagePath = path;
        }
      }
    } else {
      const body = (await req.json()) as {
        kind?: EvidenceKind;
        text_content?: string;
      };
      kind = body.kind || "url";
      textContent = body.text_content?.trim() || null;
    }

    const { data, error } = await db
      .from("evidence")
      .insert({
        case_id: id,
        kind,
        storage_path: storagePath,
        text_content: textContent,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ evidence: data }, { status: 201 });
  } catch (err) {
    console.error("POST /api/cases/[id]/evidence error:", err);
    return NextResponse.json(
      { error: "Failed to save evidence." },
      { status: 500 }
    );
  }
}
