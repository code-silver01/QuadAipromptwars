import { NextRequest, NextResponse } from "next/server";
import { resolveDbClient } from "@/lib/supabase/server";
import {
  clampText,
  isValidUuid,
  sanitizeFileExtension,
} from "@/lib/validation";
import type { EvidenceKind } from "@/types/bolsafe";

const MAX_EVIDENCE_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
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

    const contentType = req.headers.get("content-type") || "";
    let kind: EvidenceKind = "chat";
    let textContent: string | null = null;
    let storagePath: string | null = null;

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      kind =
        (String(form.get("kind") || "screenshot") as EvidenceKind) ||
        "screenshot";
      const file = form.get("file") as File | null;
      const note = form.get("text_content");
      textContent = note ? clampText(String(note), 4000) : null;

      if (file && file.size > 0) {
        if (file.size > MAX_EVIDENCE_FILE_BYTES) {
          return NextResponse.json(
            { error: "Uploaded file exceeds 5 MB limit." },
            { status: 413 }
          );
        }
        const ext = sanitizeFileExtension(file.name);
        const path = `${id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const bytes = await file.arrayBuffer();
        const { error: uploadErr } = await db.storage
          .from("case-evidence")
          .upload(path, bytes, {
            contentType: file.type || "application/octet-stream",
          });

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
      textContent = clampText(body.text_content, 4000) || null;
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
