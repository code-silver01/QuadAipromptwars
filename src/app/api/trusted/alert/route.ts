import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getSupabaseAdminClient,
  getSupabaseAnonServerClient,
  getUserIdFromAuthHeader,
} from "@/lib/supabase/server";
import type { ShareLevel } from "@/types/bolsafe";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      contact_name?: string;
      contact_phone?: string;
      share_level?: ShareLevel;
      case_id?: string;
      scam_category?: string;
      risk_summary?: string;
    };

    const phoneDigits = (body.contact_phone || "").replace(/\D/g, "");
    if (!phoneDigits) {
      return NextResponse.json(
        { error: "Trusted contact phone number is required." },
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
    const db = userId && anon ? anon : admin;

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL?.trim() ||
      req.nextUrl.origin ||
      "http://localhost:3000";

    let shareUrl = "";
    const shareLevel: ShareLevel = body.share_level || "summary";

    if (db && userId && body.case_id) {
      const shareToken = crypto.randomBytes(24).toString("hex");
      const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();

      const { error: shareErr } = await db.from("case_shares").insert({
        token: shareToken,
        case_id: body.case_id,
        owner: userId,
        share_level: shareLevel,
        expires_at: expiresAt,
      });

      if (!shareErr) {
        shareUrl = `${appUrl}/share/${shareToken}`;
      }

      // Log an 'alert' case_event
      await db.from("case_events").insert({
        case_id: body.case_id,
        type: "alert",
        payload: {
          text: `Alerted trusted contact (${body.contact_name || "Contact"}) with share level: ${shareLevel}`,
          share_url: shareUrl || null,
        },
      });
    }

    const category = body.scam_category || "Suspicious call or message";
    const summary =
      body.risk_summary ||
      "I received a suspicious message/call and need you to check it with me before I take any action.";

    const message = [
      `BOLSAFE Alert: I may be dealing with a scam (${category}).`,
      summary,
      shareUrl ? `View shared details (${shareLevel} only, expires in 48h): ${shareUrl}` : "",
      "Please call me when you see this.",
    ]
      .filter(Boolean)
      .join("\n\n");

    const waPhone =
      phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits;
    const whatsappUrl = `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;
    const smsUrl = `sms:${phoneDigits}?body=${encodeURIComponent(message)}`;

    return NextResponse.json({
      message,
      shareUrl,
      whatsappUrl,
      smsUrl,
    });
  } catch (err) {
    console.error("POST /api/trusted/alert error:", err);
    return NextResponse.json(
      { error: "Failed to prepare trusted contact alert." },
      { status: 500 }
    );
  }
}
