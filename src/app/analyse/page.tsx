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
    box: "border-red-600 bg-red-50",
    badge: "bg-red-700 text-white",
    label: "HIGH RISK — LIKELY SCAM",
  },
  medium: {
    box: "border-amber-500 bg-amber-50",
    badge: "bg-amber-600 text-white",
    label: "MEDIUM RISK — BE CAREFUL",
  },
  low: {
    box: "border-slate-400 bg-slate-50",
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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Scam Analyser
        </h1>
        <p className="mt-1 text-sm text-slate-600 sm:text-base">
          Paste any WhatsApp, SMS, email, or upload a screenshot. We will check
          for scam tactics and risky links.
        </p>
      </div>

      {/* 5 Sample Scam Buttons */}
      <section className="rounded-2xl border border-slate-300 bg-white p-4">
        <p className="text-base font-bold text-slate-900">
          Try a sample scam in one tap:
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {SAMPLE_SCAMS.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => {
                setText(sample.text);
                setUrlInput(sample.url);
                void runAnalysis(sample.text, sample.url);
              }}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-base font-semibold text-slate-900 hover:bg-blue-50 hover:border-blue-400"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </section>

      {/* Input Form */}
      <section className="space-y-4 rounded-2xl border-2 border-slate-300 bg-white p-5">
        <div>
          <label
            htmlFor="message-input"
            className="block text-lg font-bold text-slate-950"
          >
            1. Paste the message text
          </label>
          <textarea
            id="message-input"
            rows={5}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste the SMS, WhatsApp message, job offer, or call notes here..."
            className="mt-2 w-full rounded-xl border-2 border-slate-300 p-3.5 text-lg text-slate-950 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="url-input"
            className="block text-lg font-bold text-slate-950"
          >
            2. Website link (optional)
          </label>
          <input
            id="url-input"
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://example.com"
            className="mt-2 w-full rounded-xl border-2 border-slate-300 p-3.5 text-lg text-slate-950 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-lg font-bold text-slate-950">
            3. Upload a screenshot (optional)
          </label>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-dashed border-slate-400 bg-slate-50 px-4 py-3 text-base font-semibold text-slate-900 hover:bg-slate-100">
              <ImagePlus className="h-5 w-5" />
              <span>{imageName || "Choose screenshot image"}</span>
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
                className="text-base font-semibold text-red-700 underline"
              >
                Remove image
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-400 bg-red-50 p-4 text-base font-semibold text-red-800">
            {error}
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={() => void runAnalysis()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-4 text-xl font-extrabold text-white shadow-sm hover:bg-blue-800 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-6 w-6 animate-spin" />
              Checking message...
            </>
          ) : (
            <>
              <ShieldAlert className="h-6 w-6" />
              Check for Scam Signs
            </>
          )}
        </button>
      </section>

      {/* Results */}
      {result && riskStyle && (
        <section
          className={`space-y-5 rounded-2xl border-2 p-6 shadow-sm ${riskStyle.box}`}
        >
          <div className="rounded-xl border border-slate-300 bg-white p-3 text-sm font-semibold text-slate-800">
            AI assessment is guidance only and is NOT legal proof of fraud.
            {result.notice ? ` (${result.notice})` : ""}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span
              className={`rounded-xl px-4 py-2 text-lg font-extrabold ${riskStyle.badge}`}
            >
              {riskStyle.label}
            </span>
            <span className="text-base font-bold text-slate-800">
              Category: {result.category}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-xl bg-white p-4 sm:grid-cols-2">
            <div>
              <p className="text-sm font-bold uppercase text-slate-500">
                Who they claim to be
              </p>
              <p className="text-lg font-semibold text-slate-950">
                {result.claimed_identity || "Not specified"}
              </p>
            </div>
            <div>
              <p className="text-sm font-bold uppercase text-slate-500">
                What they are asking for
              </p>
              <p className="text-lg font-semibold text-slate-950">
                {result.asks.length > 0
                  ? result.asks.join(", ").replace(/_/g, " ")
                  : "No direct request detected"}
              </p>
            </div>
          </div>

          {result.tactics.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-xl font-bold text-slate-950">
                Warning Signs Found
              </h2>
              {result.tactics.map((t, i) => (
                <div
                  key={`${t.name}-${i}`}
                  className="rounded-xl border border-slate-300 bg-white p-4"
                >
                  <p className="flex items-center gap-2 text-lg font-bold text-red-800">
                    <AlertTriangle className="h-5 w-5 shrink-0" />
                    {t.name}
                  </p>
                  {t.evidence_quote && (
                    <p className="mt-1 rounded bg-slate-100 px-3 py-1.5 text-base italic text-slate-800">
                      &ldquo;{t.evidence_quote}&rdquo;
                    </p>
                  )}
                  <p className="mt-2 text-base text-slate-800">
                    {t.explanation}
                  </p>
                </div>
              ))}
            </div>
          )}

          {result.url_signals && result.url_signals.length > 0 && (
            <div className="space-y-2 rounded-xl border border-slate-300 bg-white p-4">
              <h3 className="text-lg font-bold text-slate-950">
                Link Technical Checks
              </h3>
              {result.url_signals.map((u) => (
                <div key={u.url} className="border-t border-slate-200 pt-2">
                  <p className="font-mono text-base font-bold text-slate-900">
                    {u.domain}
                  </p>
                  {u.warnings.length > 0 ? (
                    <ul className="mt-1 list-disc pl-5 text-base text-red-800">
                      {u.warnings.map((w, idx) => (
                        <li key={idx}>{w}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-base text-slate-700">
                      No technical link warnings found (still verify domain
                      spelling carefully).
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="rounded-xl border border-slate-300 bg-white p-4">
            <h2 className="text-xl font-bold text-slate-950">
              What You Should Do Next
            </h2>
            <ul className="mt-2 space-y-2">
              {result.next_steps.map((step, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-lg text-slate-900"
                >
                  <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-emerald-700" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          {savedMessage && (
            <div className="rounded-xl bg-emerald-100 p-3 text-base font-bold text-emerald-900">
              {savedMessage}
            </div>
          )}

          {/* Post-result action buttons */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={savingCase}
              onClick={() => void handleSaveToCase()}
              className="flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3.5 text-base font-bold text-white hover:bg-slate-800"
            >
              <FolderPlus className="h-5 w-5" />
              {savingCase ? "Saving..." : "Save to Case File"}
            </button>
            <Link
              href={`/trusted?category=${encodeURIComponent(result.category)}&risk=${encodeURIComponent(result.risk)}`}
              className="flex items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-4 py-3.5 text-base font-bold text-slate-950 hover:bg-slate-100"
            >
              <UserCheck className="h-5 w-5" />
              Alert my trusted contact
            </Link>
            <Link
              href={`/intelligence?q=${encodeURIComponent(text.slice(0, 300))}`}
              className="flex items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-4 py-3.5 text-base font-bold text-slate-950 hover:bg-slate-100"
            >
              <SearchCheck className="h-5 w-5" />
              Check in Scam Intelligence
            </Link>
            <Link
              href={`/playbook?category=${encodeURIComponent(result.category)}`}
              className="flex items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-4 py-3.5 text-base font-bold text-slate-950 hover:bg-slate-100"
            >
              <BookOpen className="h-5 w-5" />
              Open playbook for this scam
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
