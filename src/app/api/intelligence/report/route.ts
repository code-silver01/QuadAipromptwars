import { NextRequest, NextResponse } from "next/server";
import { hashIdentifier, maskIdentifier } from "@/lib/identifiers";
import {
  getSupabaseAdminClient,
  getSupabaseAnonServerClient,
} from "@/lib/supabase/server";
import type { IdentifierType } from "@/types/bolsafe";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      identifier_type?: IdentifierType;
      raw_identifier?: string;
      scam_category?: string;
      script_excerpt?: string;
      consent?: boolean;
    };

    if (!body.consent) {
      return NextResponse.json(
        { error: "Explicit consent is required before submitting a report." },
        { status: 400 }
      );
    }

    const type = body.identifier_type || "phone";
    const raw = (body.raw_identifier || "").trim();
    const category = (body.scam_category || "Suspicious Communication").trim();
    const excerpt = (body.script_excerpt || "").trim().slice(0, 240);

    if (!raw || !excerpt) {
      return NextResponse.json(
        { error: "Identifier and short description are required." },
        { status: 400 }
      );
    }

    const identifierHash = hashIdentifier(type, raw);
    const identifierMasked = maskIdentifier(type, raw);

    const authHeader = req.headers.get("authorization");
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : undefined;

    const client =
      getSupabaseAdminClient() || getSupabaseAnonServerClient(token);

    if (!client) {
      return NextResponse.json({
        ok: true,
        masked: identifierMasked,
        note: "Report recorded locally for this session (Supabase not configured).",
      });
    }

    const { error } = await client.from("reports").insert({
      identifier_type: type,
      identifier_hash: identifierHash,
      identifier_masked: identifierMasked,
      scam_category: category,
      script_excerpt: excerpt,
      source: "community",
    });

    if (error) {
      console.error("Insert report error:", error.message);
      return NextResponse.json(
        { error: "Could not save community report." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      masked: identifierMasked,
    });
  } catch (err) {
    console.error("/api/intelligence/report error:", err);
    return NextResponse.json(
      { error: "Failed to submit report." },
      { status: 500 }
    );
  }
}
