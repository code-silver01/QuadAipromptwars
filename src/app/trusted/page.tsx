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
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Trusted Contact
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Pick one family member or friend you trust. You control exactly how
          much they can see.
        </p>
      </div>

      <form
        onSubmit={(e) => void handleSave(e)}
        className="glass-card space-y-4 rounded-2xl p-5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-300">
              Contact Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rahul Sharma"
              className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/70 p-2.5 text-sm text-white placeholder-slate-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300">
              Phone Number
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+919876543210"
              className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/70 p-2.5 text-sm text-white placeholder-slate-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300">
            Relationship
          </label>
          <input
            type="text"
            value={relationship}
            onChange={(e) => setRelationship(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/70 p-2.5 text-sm text-white"
          />
        </div>

        <div>
          <p className="text-xs font-semibold text-slate-300">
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
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 hover:bg-white/[0.06]"
              >
                <input
                  type="radio"
                  name="share_level"
                  checked={shareLevel === opt.val}
                  onChange={() => setShareLevel(opt.val)}
                  className="mt-0.5 h-4 w-4"
                />
                <div>
                  <p className="text-sm font-semibold text-white">
                    {opt.title}
                  </p>
                  <p className="text-xs text-slate-400">{opt.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {savedNotice && (
          <p className="flex items-center gap-2 rounded-xl bg-emerald-500/20 p-3 text-xs font-semibold text-emerald-200 ring-1 ring-emerald-500/30">
            <CheckCircle2 className="h-4 w-4" />
            {savedNotice}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-slate-200"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Trusted Contact"}
        </button>
      </form>

      <section className="space-y-3 rounded-2xl border border-rose-500/40 bg-rose-950/30 p-5 backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-rose-400" />
          <h2 className="text-base font-bold text-white">
            One-Tap Family Alert
          </h2>
        </div>
        <p className="text-xs text-slate-300 sm:text-sm">
          Send a pre-written WhatsApp or SMS message to{" "}
          <strong className="text-white">
            {name || "your trusted contact"}
          </strong>{" "}
          so they can help you pause and verify.
        </p>
        <button
          type="button"
          disabled={!phone.trim()}
          onClick={() => void handleAlert()}
          className="w-full rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
        >
          Alert my contact now
        </button>

        {alertResult && (
          <div className="space-y-3 rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
            <p className="whitespace-pre-wrap text-xs text-slate-200 sm:text-sm">
              {alertResult.message}
            </p>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={alertResult.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                Open in WhatsApp
              </a>
              <a
                href={alertResult.smsUrl}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                <Phone className="h-4 w-4" />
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
    <Suspense
      fallback={
        <p className="text-sm text-slate-400">Loading Trusted Contact...</p>
      }
    >
      <TrustedContent />
    </Suspense>
  );
}
