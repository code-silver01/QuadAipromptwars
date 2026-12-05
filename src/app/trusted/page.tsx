"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  MessageCircle,
  Phone,
  Save,
  ShieldCheck,
} from "lucide-react";
import { ensureAnonymousSession } from "@/lib/supabase/client";
import type { ShareLevel } from "@/types/bolsafe";

function TrustedContent() {
  const searchParams = useSearchParams();
  const caseId = searchParams.get("caseId") || "";
  const category = searchParams.get("category") || "Suspicious Activity";
  const risk = searchParams.get("risk") || "high";

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [relationship, setRelationship] = useState("Son / Daughter");
  const [shareLevel, setShareLevel] = useState<ShareLevel>("summary");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [alertResult, setAlertResult] = useState<{
    message: string;
    whatsappUrl: string;
    smsUrl: string;
    shareUrl: string;
  } | null>(null);

  useEffect(() => {
    async function load() {
      const session = await ensureAnonymousSession();
      const headers: Record<string, string> = {};
      if (session?.accessToken) {
        headers.Authorization = `Bearer ${session.accessToken}`;
      }
      const res = await fetch("/api/trusted", { headers });
      if (res.ok) {
        const data = await res.json();
        if (data.contact) {
          setName(data.contact.name);
          setPhone(data.contact.phone);
          setRelationship(data.contact.relationship);
          setShareLevel(data.contact.share_level);
        }
      }
    }
    void load();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(null);
    try {
      const session = await ensureAnonymousSession();
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (session?.accessToken) {
        headers.Authorization = `Bearer ${session.accessToken}`;
      }
      const res = await fetch("/api/trusted", {
        method: "PUT",
        headers,
        body: JSON.stringify({
          name,
          phone,
          relationship,
          share_level: shareLevel,
        }),
      });
      if (res.ok) {
        setSavedNotice("Trusted contact saved.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleAlert() {
    const session = await ensureAnonymousSession();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (session?.accessToken) {
      headers.Authorization = `Bearer ${session.accessToken}`;
    }

    const res = await fetch("/api/trusted/alert", {
      method: "POST",
      headers,
      body: JSON.stringify({
        contact_name: name,
        contact_phone: phone,
        share_level: shareLevel,
        case_id: caseId || undefined,
        scam_category: category,
        risk_summary: `Risk level: ${risk.toUpperCase()}. Please check with me before I share any OTP or send money.`,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      setAlertResult(data);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Trusted Contact
        </h1>
        <p className="mt-1 text-sm text-slate-600 sm:text-base">
          Pick one family member or friend you trust. You control exactly how
          much they can see.
        </p>
      </div>

      <form
        onSubmit={(e) => void handleSave(e)}
        className="space-y-4 rounded-2xl border-2 border-slate-300 bg-white p-5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-base font-bold text-slate-900">
              Contact Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rahul Sharma"
              className="mt-1 w-full rounded-xl border-2 border-slate-300 p-3 text-base"
            />
          </div>
          <div>
            <label className="block text-base font-bold text-slate-900">
              Phone Number (with country code or 10 digits)
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+919876543210"
              className="mt-1 w-full rounded-xl border-2 border-slate-300 p-3 text-base"
            />
          </div>
        </div>

        <div>
          <label className="block text-base font-bold text-slate-900">
            Relationship
          </label>
          <input
            type="text"
            value={relationship}
            onChange={(e) => setRelationship(e.target.value)}
            className="mt-1 w-full rounded-xl border-2 border-slate-300 p-3 text-base"
          />
        </div>

        <div>
          <p className="text-base font-bold text-slate-900">
            What can they see if you send an alert?
          </p>
          <div className="mt-2 space-y-2">
            {(
              [
                {
                  val: "summary",
                  title: "Summary only (Recommended)",
                  desc: "Shows only the scam type, risk level, and short summary.",
                },
                {
                  val: "transcript",
                  title: "Summary + Call Transcript",
                  desc: "Also shares written call/chat notes.",
                },
                {
                  val: "recording",
                  title: "Full Case (Summary + Transcript + Evidence)",
                  desc: "Shares all saved evidence and audio references.",
                },
              ] as const
            ).map((opt) => (
              <label
                key={opt.val}
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-300 p-3 hover:bg-slate-50"
              >
                <input
                  type="radio"
                  name="share_level"
                  checked={shareLevel === opt.val}
                  onChange={() => setShareLevel(opt.val)}
                  className="mt-1 h-5 w-5"
                />
                <div>
                  <p className="text-base font-bold text-slate-950">
                    {opt.title}
                  </p>
                  <p className="text-sm text-slate-700">{opt.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {savedNotice && (
          <p className="flex items-center gap-2 rounded-xl bg-emerald-100 p-3 text-base font-bold text-emerald-900">
            <CheckCircle2 className="h-5 w-5" />
            {savedNotice}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-lg font-bold text-white hover:bg-slate-800"
        >
          <Save className="h-5 w-5" />
          {saving ? "Saving..." : "Save Trusted Contact"}
        </button>
      </form>

      {/* One-tap Alert */}
      <section className="space-y-4 rounded-2xl border-2 border-red-400 bg-red-50 p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-red-700" />
          <h2 className="text-xl font-bold text-slate-950">
            One-Tap Family Alert
          </h2>
        </div>
        <p className="text-base text-slate-800">
          Send a pre-written WhatsApp or SMS message to{" "}
          <strong>{name || "your trusted contact"}</strong> so they can help
          you pause and verify.
        </p>
        <button
          type="button"
          disabled={!phone.trim()}
          onClick={() => void handleAlert()}
          className="w-full rounded-xl bg-red-700 px-6 py-4 text-xl font-extrabold text-white hover:bg-red-800 disabled:opacity-50"
        >
          Alert my contact now
        </button>

        {alertResult && (
          <div className="space-y-3 rounded-xl border border-slate-300 bg-white p-4">
            <p className="whitespace-pre-wrap text-base text-slate-900">
              {alertResult.message}
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={alertResult.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-base font-bold text-white hover:bg-emerald-800"
              >
                <MessageCircle className="h-5 w-5" />
                Open in WhatsApp
              </a>
              <a
                href={alertResult.smsUrl}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-900 px-5 py-3 text-base font-bold text-slate-950 hover:bg-slate-100"
              >
                <Phone className="h-5 w-5" />
                Send via SMS
              </a>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default function TrustedPage() {
  return (
    <Suspense fallback={<p className="text-lg">Loading Trusted Contact...</p>}>
      <TrustedContent />
    </Suspense>
  );
}
