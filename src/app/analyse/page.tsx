"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  FolderPlus,
  ImagePlus,
  Loader2,
  SearchCheck,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import type { ScamAnalysisResult } from "@/types/bolsafe";
import { ensureAnonymousSession } from "@/lib/supabase/client";

const SAMPLE_SCAMS = [
  {
    label: "1. Fake KYC",
    text: "URGENT: Your SBI YONO account will be blocked tonight at 9 PM due to pending PAN KYC. Click https://sbi-kyc-update-alert.example.com and enter your netbanking password and OTP immediately.",
    url: "https://sbi-kyc-update-alert.example.com",
  },
  {
    label: "2. Digital Arrest",
    text: "This is Mumbai Crime Branch CBI. A FedEx parcel with your Aadhaar and illegal drugs was seized. You are under Digital Arrest. Stay on WhatsApp video call, do not tell your family, and transfer Rs 50,000 to RBI verification account cbiverify.demo@okaxis.",
    url: "",
  },
  {
    label: "3. Courier / Customs",
    text: "India Post: Your parcel could not be delivered due to incomplete address. Update address within 24 hours at https://indiapost-track-fee.example.com and pay Rs 25 redelivery fee by debit card.",
    url: "https://indiapost-track-fee.example.com",
  },
  {
    label: "4. Fake Job Fee",
    text: "Congratulations! Shortlisted for Tata work-from-home role (Rs 45,000/month). Pay Rs 1,999 refundable laptop security deposit to UPI jobportal.demo@oksbi today to receive your offer letter.",
    url: "",
  },
  {
    label: "5. AI-Voice Family Emergency",
    text: "Papa please help, I met with a car accident and police are holding me. My phone is broken so I am calling from a friend's number +447700900103. Please send Rs 40,000 urgently to emergencyhelp.demo@ibl and do not call my old number.",
    url: "",
  },
];

const RISK_STYLES = {
  high: {
    box: "border-rose-500/40 bg-rose-950/30",
    badge: "bg-rose-600 text-white",
    label: "HIGH RISK — LIKELY SCAM",
  },
  medium: {
    box: "border-amber-500/40 bg-amber-950/30",
    badge: "bg-amber-600 text-white",
    label: "MEDIUM RISK — BE CAREFUL",
  },
  low: {
    box: "border-slate-500/40 bg-slate-900/60",
    badge: "bg-slate-700 text-white",
    label: "LOW RISK — NO RED FLAGS DETECTED",
  },
};

export default function AnalysePage() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScamAnalysisResult | null>(null);
  const [savingCase, setSavingCase] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError("Please choose an image smaller than 4 MB.");
      return;
    }
    setImageName(file.name);
    setImageMimeType(file.type || "image/png");
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const base64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
      setImageBase64(base64);
    };
    reader.readAsDataURL(file);
  }

  async function runAnalysis(overrideText?: string, overrideUrl?: string) {
    const targetText = overrideText !== undefined ? overrideText : text;
    const targetUrl = overrideUrl !== undefined ? overrideUrl : urlInput;

    setLoading(true);
    setError(null);
    setSavedMessage(null);

    try {
      const res = await fetch("/api/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: targetText,
          urls: targetUrl.trim() ? [targetUrl.trim()] : [],
          imageBase64: imageBase64 || undefined,
          imageMimeType: imageMimeType || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not check this message.");
      } else {
        setResult(data as ScamAnalysisResult);
      }
    } catch {
      setError("Network error while checking. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveToCase() {
    if (!result) return;
    setSavingCase(true);
    try {
      const session = await ensureAnonymousSession();
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (session?.accessToken) {
        headers.Authorization = `Bearer ${session.accessToken}`;
      }

      const res = await fetch("/api/cases", {
        method: "POST",
        headers,
        body: JSON.stringify({
          title: `${result.category} Check`,
          scam_category: result.category,
          risk_level: result.risk,
          summary: result.next_steps.join(" "),
          tactics: result.tactics,
          initial_event: {
            type: "analysis",
            payload: {
              submitted_text: text.slice(0, 500),
              analysis: result,
            },
          },
        }),
      });

      const data = await res.json();
      if (res.ok && data.case?.id) {
        setSavedMessage("Saved to your Case File.");
        router.push(`/cases/${data.case.id}`);
      } else {
        setSavedMessage("Could not save to cloud; please try again.");
      }
    } catch {
      setSavedMessage("Could not save to Case File right now.");
    } finally {
      setSavingCase(false);
    }
  }

  const riskStyle = result ? RISK_STYLES[result.risk] : null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Scam Analyser
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Paste any WhatsApp, SMS, email, or upload a screenshot. We inspect
          manipulation tactics and suspicious links in parallel.
        </p>
      </div>

      {/* 5 Sample Scam Buttons */}
      <section className="glass-card rounded-2xl p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Try a sample scam in one click
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {SAMPLE_SCAMS.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => {
                setText(sample.text);
                setUrlInput(sample.url);
                void runAnalysis(sample.text, sample.url);
              }}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-blue-400/40 hover:bg-blue-500/15 hover:text-white"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </section>

      {/* Input Form */}
      <section className="glass-card space-y-4 rounded-2xl p-5">
        <div>
          <label
            htmlFor="message-input"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
          >
            1. Message text
          </label>
          <textarea
            id="message-input"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste the SMS, WhatsApp message, job offer, or call notes..."
            className="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-900/70 p-3 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="url-input"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
            >
              2. Website link (optional)
            </label>
            <input
              id="url-input"
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://example.com"
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-900/70 p-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              3. Screenshot (optional)
            </label>
            <div className="mt-1.5 flex items-center gap-3">
              <label className="inline-flex flex-1 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-white/20 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10">
                <ImagePlus className="h-4 w-4 text-blue-400" />
                <span className="truncate">
                  {imageName || "Choose screenshot image"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              {imageBase64 && (
                <button
                  type="button"
                  onClick={() => {
                    setImageBase64(null);
                    setImageMimeType(null);
                    setImageName("");
                  }}
                  className="text-xs font-semibold text-rose-400 hover:underline"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs font-medium text-rose-200">
            {error}
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={() => void runAnalysis()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:brightness-110 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analysing message &amp; links...
            </>
          ) : (
            <>
              <ShieldAlert className="h-4 w-4" />
              Check for Scam Signs
            </>
          )}
        </button>
      </section>

      {/* Results */}
      {result && riskStyle && (
        <section
          className={`space-y-4 rounded-2xl border p-5 backdrop-blur-xl ${riskStyle.box}`}
        >
          <div className="rounded-xl bg-white/5 px-3.5 py-2 text-xs text-slate-300 ring-1 ring-white/10">
            AI assessment is guidance only and is NOT legal proof of fraud.
            {result.notice ? ` (${result.notice})` : ""}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`rounded-lg px-3 py-1 text-xs font-bold ${riskStyle.badge}`}
            >
              {riskStyle.label}
            </span>
            <span className="text-xs font-semibold text-slate-300">
              Category: {result.category}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-xl bg-white/5 p-4 ring-1 ring-white/10 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Claimed Identity
              </p>
              <p className="mt-0.5 text-sm font-semibold text-white">
                {result.claimed_identity || "Not specified"}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                What They Are Asking For
              </p>
              <p className="mt-0.5 text-sm font-semibold text-white">
                {result.asks.length > 0
                  ? result.asks.join(", ").replace(/_/g, " ")
                  : "No direct request detected"}
              </p>
            </div>
          </div>

          {result.tactics.length > 0 && (
            <div className="space-y-2.5">
              <h2 className="text-sm font-bold text-white">
                Warning Signs Found
              </h2>
              {result.tactics.map((t, i) => (
                <div
                  key={`${t.name}-${i}`}
                  className="rounded-xl bg-white/5 p-3.5 ring-1 ring-white/10"
                >
                  <p className="flex items-center gap-2 text-sm font-semibold text-rose-300">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    {t.name}
                  </p>
                  {t.evidence_quote && (
                    <p className="mt-1.5 rounded-lg bg-slate-950/60 px-3 py-1.5 text-xs italic text-slate-300">
                      &ldquo;{t.evidence_quote}&rdquo;
                    </p>
                  )}
                  <p className="mt-1.5 text-xs text-slate-300">
                    {t.explanation}
                  </p>
                </div>
              ))}
            </div>
          )}

          {result.url_signals && result.url_signals.length > 0 && (
            <div className="space-y-2 rounded-xl bg-white/5 p-3.5 ring-1 ring-white/10">
              <h3 className="text-sm font-bold text-white">
                Link Technical Checks
              </h3>
              {result.url_signals.map((u) => (
                <div key={u.url} className="border-t border-white/10 pt-2">
                  <p className="font-mono text-xs font-semibold text-blue-300">
                    {u.domain}
                  </p>
                  {u.warnings.length > 0 ? (
                    <ul className="mt-1 list-disc pl-4 text-xs text-rose-300">
                      {u.warnings.map((w, idx) => (
                        <li key={idx}>{w}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-400">
                      No technical link warnings found (still verify domain
                      spelling carefully).
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
            <h2 className="text-sm font-bold text-white">
              What You Should Do Next
            </h2>
            <ul className="mt-2 space-y-1.5">
              {result.next_steps.map((step, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-xs text-slate-200 sm:text-sm"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          {savedMessage && (
            <div className="rounded-xl bg-emerald-500/20 p-3 text-xs font-semibold text-emerald-200 ring-1 ring-emerald-500/30">
              {savedMessage}
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              disabled={savingCase}
              onClick={() => void handleSaveToCase()}
              className="flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-slate-200"
            >
              <FolderPlus className="h-4 w-4" />
              {savingCase ? "Saving..." : "Save to Case File"}
            </button>
            <Link
              href={`/trusted?category=${encodeURIComponent(result.category)}&risk=${encodeURIComponent(result.risk)}`}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
            >
              <UserCheck className="h-4 w-4" />
              Alert my trusted contact
            </Link>
            <Link
              href={`/intelligence?q=${encodeURIComponent(text.slice(0, 300))}`}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
            >
              <SearchCheck className="h-4 w-4" />
              Check in Scam Intelligence
            </Link>
            <Link
              href={`/playbook?category=${encodeURIComponent(result.category)}`}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
            >
              <BookOpen className="h-4 w-4" />
              Open playbook for this scam
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
