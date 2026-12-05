import { NextRequest, NextResponse } from "next/server";
import {
  getSupabaseAnonServerClient,
  getUserIdFromAuthHeader,
} from "@/lib/supabase/server";
import type { ShareLevel } from "@/types/bolsafe";

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : undefined;

  const client = getSupabaseAnonServerClient(token);
  const userId = await getUserIdFromAuthHeader(authHeader);

  if (!client || !userId) {
    return NextResponse.json({ contact: null, configured: Boolean(client) });
  }

  const { data } = await client
    .from("trusted_contacts")
    .select("*")
    .eq("owner", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return NextResponse.json({ contact: data || null, configured: true });
}

export async function PUT(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      phone?: string;
      relationship?: string;
      share_level?: ShareLevel;
    };

    const name = (body.name || "").trim();
    const phone = (body.phone || "").trim();
    const relationship = (body.relationship || "Family").trim();
    const shareLevel: ShareLevel = body.share_level || "summary";

    if (!name || !phone) {
      return NextResponse.json(
        { error: "Name and phone number are required." },
        { status: 400 }
      );
    }

    const authHeader = req.headers.get("authorization");
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : undefined;

    const client = getSupabaseAnonServerClient(token);
    const userId = await getUserIdFromAuthHeader(authHeader);

    if (!client || !userId) {
      return NextResponse.json({
        contact: {
          id: "local-contact",
          owner: "local",
          name,
          phone,
          relationship,
          share_level: shareLevel,
        },
        local_only: true,
      });
    }

    const { data: existing } = await client
      .from("trusted_contacts")
      .select("id")
      .eq("owner", userId)
      .limit(1)
      .maybeSingle();

    if (existing?.id) {
      const { data, error } = await client
        .from("trusted_contacts")
        .update({ name, phone, relationship, share_level: shareLevel })
        .eq("id", existing.id)
        .select()
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ contact: data });
    }

    const { data, error } = await client
      .from("trusted_contacts")
      .insert({
        owner: userId,
        name,
        phone,
        relationship,
        share_level: shareLevel,
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ contact: data });
  } catch (err) {
    console.error("PUT /api/trusted error:", err);
    return NextResponse.json(
      { error: "Failed to save trusted contact." },
      { status: 500 }
    );
  }
}
