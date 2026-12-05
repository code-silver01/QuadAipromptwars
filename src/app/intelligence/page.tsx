"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertOctagon,
  ExternalLink,
  Flag,
  Loader2,
  SearchCheck,
} from "lucide-react";
import type {
  EvidenceCard,
  EvidenceTier,
  IdentifierType,
  IntelligenceResponse,
} from "@/types/bolsafe";
import { ensureAnonymousSession } from "@/lib/supabase/client";

const TIER_STYLES: Record<
  EvidenceTier,
  { border: string; badge: string; label: string }
> = {
  red: {
    border: "border-rose-500/40 bg-rose-950/30",
    badge: "bg-rose-600 text-white",
    label: "RED — Exact match reported",
  },
  orange: {
    border: "border-orange-500/40 bg-orange-950/30",
    badge: "bg-orange-600 text-white",
    label: "ORANGE — Strong pattern match",
  },
  yellow: {
    border: "border-amber-500/40 bg-amber-950/30",
    badge: "bg-amber-600 text-white",
    label: "YELLOW — Suspicious signals",
  },
  grey: {
    border: "border-slate-500/40 bg-slate-900/60",
    badge: "bg-slate-700 text-white",
    label: "GREY — No public evidence found",
  },
};

function IntelligenceContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<IntelligenceResponse | null>(null);

  const [showReportForm, setShowReportForm] = useState(false);
  const [reportType, setReportType] = useState<IdentifierType>("phone");
  const [reportRaw, setReportRaw] = useState("");
  const [reportCategory, setReportCategory] = useState(
    "Digital Arrest / Fake Police-CBI"
  );
  const [reportExcerpt, setReportExcerpt] = useState("");
  const [reportConsent, setReportConsent] = useState(false);
  const [reportStatus, setReportStatus] = useState<string | null>(null);

  useEffect(() => {
    if (initialQuery && !data) {
      void runLookup(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  async function runLookup(overrideQuery?: string) {
    const q = (overrideQuery !== undefined ? overrideQuery : query).trim();
    if (!q) {
      setError("Please enter a phone number, UPI ID, link, or message.");
      return;
    }

    setLoading(true);
    setError(null);
    setReportStatus(null);

    try {
      const res = await fetch("/api/intelligence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Lookup failed.");
      } else {
        setData(json as IntelligenceResponse);
      }
    } catch {
      setError("Network error while verifying. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function submitCommunityReport(e: React.FormEvent) {
    e.preventDefault();
    if (!reportConsent) {
      setReportStatus("Please tick the consent box before reporting.");
      return;
    }

    const session = await ensureAnonymousSession();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (session?.accessToken) {
      headers.Authorization = `Bearer ${session.accessToken}`;
    }

    const res = await fetch("/api/intelligence/report", {
      method: "POST",
      headers,
      body: JSON.stringify({
        identifier_type: reportType,
        raw_identifier: reportRaw,
        scam_category: reportCategory,
        script_excerpt: reportExcerpt,
        consent: reportConsent,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setReportStatus(
        `Thank you! Reported as masked entry (${json.masked}) to help warn others.`
      );
      setShowReportForm(false);
    } else {
      setReportStatus(json.error || "Could not submit report.");
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Scam Intelligence Lookup
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Verify a phone number, UPI ID, link, claimed organization, or script
          across 5 parallel intelligence layers.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            const sample = "+919800001001 Mumbai Crime Branch CBI video call";
            setQuery(sample);
            void runLookup(sample);
          }}
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
        >
          Try demo phone (+919800001001)
        </button>
        <button
          type="button"
          onClick={() => {
            const sample = "cbiverify.demo@okaxis RBI verification deposit";
            setQuery(sample);
            void runLookup(sample);
          }}
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
        >
          Try demo UPI (cbiverify.demo@okaxis)
        </button>
      </div>

      <section className="glass-card space-y-4 rounded-2xl p-5">
        <label
          htmlFor="intel-query"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
        >
          Phone, UPI ID, URL, Organization, or Script
        </label>
        <textarea
          id="intel-query"
          rows={3}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. +919800001001, name@okaxis, https://..., or what the caller said"
          className="w-full rounded-xl border border-white/10 bg-slate-900/70 p-3 text-sm text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:outline-none"
        />

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs font-medium text-rose-200">
            {error}
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={() => void runLookup()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-amber-600/20 transition hover:brightness-110 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Running 5 verification layers...
            </>
          ) : (
            <>
              <SearchCheck className="h-4 w-4" />
              Verify Now
            </>
          )}
        </button>
      </section>

      {data && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-white">
              Evidence Found ({data.cards.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowReportForm((v) => !v);
                setReportRaw(
                  data.extracted.phones[0] ||
                    data.extracted.upis[0] ||
                    data.extracted.urls[0] ||
                    query.slice(0, 60)
                );
                setReportExcerpt(query.slice(0, 200));
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
            >
              <Flag className="h-3.5 w-3.5" />
              Report this
            </button>
          </div>

          {reportStatus && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-3 text-xs font-semibold text-emerald-200">
              {reportStatus}
            </div>
          )}

          {showReportForm && (
            <form
              onSubmit={(e) => void submitCommunityReport(e)}
              className="glass-card space-y-3 rounded-2xl border border-rose-500/30 p-5"
            >
              <h3 className="text-base font-bold text-white">
                Report Suspicious Identifier
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Type
                  </label>
                  <select
                    value={reportType}
                    onChange={(e) =>
                      setReportType(e.target.value as IdentifierType)
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900 p-2.5 text-sm text-white"
                  >
                    <option value="phone">Phone Number</option>
                    <option value="upi">UPI ID</option>
                    <option value="url">Website Link</option>
                    <option value="org">Claimed Organization</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Number / UPI / Link
                  </label>
                  <input
                    type="text"
                    value={reportRaw}
                    onChange={(e) => setReportRaw(e.target.value)}
                    required
                    className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900 p-2.5 text-sm text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  Scam Category
                </label>
                <input
                  type="text"
                  value={reportCategory}
                  onChange={(e) => setReportCategory(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900 p-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  What happened?
                </label>
                <textarea
                  rows={2}
                  value={reportExcerpt}
                  onChange={(e) => setReportExcerpt(e.target.value)}
                  required
                  className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900 p-2.5 text-sm text-white"
                />
              </div>
              <label className="flex items-start gap-2.5 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={reportConsent}
                  onChange={(e) => setReportConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4"
                />
                <span>
                  I consent to BOLSAFE storing a hashed and masked version of
                  this identifier (never my personal details) to warn other
                  users.
                </span>
              </label>
              <button
                type="submit"
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Submit Community Report
              </button>
            </form>
          )}

          {data.cards.map((card: EvidenceCard, idx: number) => {
            const style = TIER_STYLES[card.tier];
            return (
              <div
                key={idx}
                className={`rounded-2xl border p-4 backdrop-blur-xl ${style.border}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-lg px-2.5 py-0.5 text-[11px] font-bold ${style.badge}`}
                  >
                    {style.label}
                  </span>
                  <div className="flex items-center gap-2">
                    {card.is_demo_data && (
                      <span className="rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-slate-200">
                        Demo data
                      </span>
                    )}
                    <span className="text-xs text-slate-400">
                      {card.match_type}
                    </span>
                  </div>
                </div>

                <h3 className="mt-2.5 flex items-center gap-2 text-sm font-bold text-white">
                  <AlertOctagon className="h-4 w-4 shrink-0" />
                  {card.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                  {card.description}
                </p>

                <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                  <span>Source: {card.source_name}</span>
                  <span>Date: {card.source_date}</span>
                  {card.source_url && (
                    <a
                      href={card.source_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-blue-400 hover:underline"
                    >
                      View source <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}

export default function IntelligencePage() {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-slate-400">Loading Scam Intelligence...</p>
      }
    >
      <IntelligenceContent />
    </Suspense>
  );
}
