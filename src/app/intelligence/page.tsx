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
    border: "border-red-600 bg-red-50",
    badge: "bg-red-700 text-white",
    label: "RED — Exact match reported",
  },
  orange: {
    border: "border-orange-500 bg-orange-50",
    badge: "bg-orange-600 text-white",
    label: "ORANGE — Strong pattern match",
  },
  yellow: {
    border: "border-amber-500 bg-amber-50",
    badge: "bg-amber-600 text-white",
    label: "YELLOW — Suspicious signals",
  },
  grey: {
    border: "border-slate-400 bg-slate-100",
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

  // Report modal/inline state
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportType, setReportType] = useState<IdentifierType>("phone");
  const [reportRaw, setReportRaw] = useState("");
  const [reportCategory, setReportCategory] = useState("Digital Arrest / Fake Police-CBI");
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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Scam Intelligence Lookup
        </h1>
        <p className="mt-1 text-sm text-slate-600 sm:text-base">
          Enter a phone number, UPI ID, website link, organization name, or
          caller script to check against known scam patterns and official facts.
        </p>
      </div>

      {/* Quick Test Chips */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            const sample = "+919800001001 Mumbai Crime Branch CBI video call";
            setQuery(sample);
            void runLookup(sample);
          }}
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base font-semibold hover:bg-slate-100"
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
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base font-semibold hover:bg-slate-100"
        >
          Try demo UPI (cbiverify.demo@okaxis)
        </button>
      </div>

      {/* Search Box */}
      <section className="space-y-4 rounded-2xl border-2 border-slate-300 bg-white p-5">
        <label
          htmlFor="intel-query"
          className="block text-lg font-bold text-slate-950"
        >
          What do you want to verify?
        </label>
        <textarea
          id="intel-query"
          rows={3}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. +919800001001, name@okaxis, https://..., or what the caller said"
          className="w-full rounded-xl border-2 border-slate-300 p-3.5 text-lg text-slate-950 focus:border-blue-600 focus:outline-none"
        />

        {error && (
          <div className="rounded-xl border border-red-400 bg-red-50 p-3 text-base font-semibold text-red-800">
            {error}
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={() => void runLookup()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-6 py-4 text-xl font-extrabold text-white hover:bg-amber-700 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-6 w-6 animate-spin" />
              Checking all layers...
            </>
          ) : (
            <>
              <SearchCheck className="h-6 w-6" />
              Verify Now
            </>
          )}
        </button>
      </section>

      {/* Results */}
      {data && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold text-slate-950">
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
              className="inline-flex items-center gap-2 rounded-xl border-2 border-red-700 bg-white px-4 py-2.5 text-base font-bold text-red-700 hover:bg-red-50"
            >
              <Flag className="h-5 w-5" />
              Report this
            </button>
          </div>

          {reportStatus && (
            <div className="rounded-xl border border-emerald-400 bg-emerald-50 p-4 text-base font-bold text-emerald-900">
              {reportStatus}
            </div>
          )}

          {showReportForm && (
            <form
              onSubmit={(e) => void submitCommunityReport(e)}
              className="space-y-4 rounded-2xl border-2 border-red-300 bg-white p-5"
            >
              <h3 className="text-xl font-bold text-slate-950">
                Report Suspicious Identifier
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-base font-bold">Type</label>
                  <select
                    value={reportType}
                    onChange={(e) =>
                      setReportType(e.target.value as IdentifierType)
                    }
                    className="mt-1 w-full rounded-xl border-2 border-slate-300 p-3 text-base"
                  >
                    <option value="phone">Phone Number</option>
                    <option value="upi">UPI ID</option>
                    <option value="url">Website Link</option>
                    <option value="org">Claimed Organization</option>
                  </select>
                </div>
                <div>
                  <label className="block text-base font-bold">
                    Number / UPI / Link
                  </label>
                  <input
                    type="text"
                    value={reportRaw}
                    onChange={(e) => setReportRaw(e.target.value)}
                    required
                    className="mt-1 w-full rounded-xl border-2 border-slate-300 p-3 text-base"
                  />
                </div>
              </div>
              <div>
                <label className="block text-base font-bold">
                  Scam Category
                </label>
                <input
                  type="text"
                  value={reportCategory}
                  onChange={(e) => setReportCategory(e.target.value)}
                  className="mt-1 w-full rounded-xl border-2 border-slate-300 p-3 text-base"
                />
              </div>
              <div>
                <label className="block text-base font-bold">
                  What happened?
                </label>
                <textarea
                  rows={2}
                  value={reportExcerpt}
                  onChange={(e) => setReportExcerpt(e.target.value)}
                  required
                  className="mt-1 w-full rounded-xl border-2 border-slate-300 p-3 text-base"
                />
              </div>
              <label className="flex items-start gap-3 text-base text-slate-800">
                <input
                  type="checkbox"
                  checked={reportConsent}
                  onChange={(e) => setReportConsent(e.target.checked)}
                  className="mt-1 h-5 w-5"
                />
                <span>
                  I consent to BOLSAFE storing a hashed and masked version of
                  this identifier (never my personal details) to warn other
                  users.
                </span>
              </label>
              <button
                type="submit"
                className="rounded-xl bg-red-700 px-5 py-3 text-base font-bold text-white hover:bg-red-800"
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
                className={`rounded-2xl border-2 p-5 shadow-sm ${style.border}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-lg px-3 py-1 text-sm font-extrabold ${style.badge}`}
                  >
                    {style.label}
                  </span>
                  <div className="flex items-center gap-2">
                    {card.is_demo_data && (
                      <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-bold text-white">
                        Demo data
                      </span>
                    )}
                    <span className="text-sm font-semibold text-slate-700">
                      {card.match_type}
                    </span>
                  </div>
                </div>

                <h3 className="mt-3 flex items-center gap-2 text-xl font-bold text-slate-950">
                  <AlertOctagon className="h-5 w-5 shrink-0" />
                  {card.title}
                </h3>
                <p className="mt-2 text-lg text-slate-900">{card.description}</p>

                <div className="mt-3 flex flex-wrap items-center gap-4 text-sm font-semibold text-slate-700">
                  <span>Source: {card.source_name}</span>
                  <span>Date: {card.source_date}</span>
                  {card.source_url && (
                    <a
                      href={card.source_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-blue-800 underline"
                    >
                      View source <ExternalLink className="h-4 w-4" />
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
    <Suspense fallback={<p className="text-lg">Loading Scam Intelligence...</p>}>
      <IntelligenceContent />
    </Suspense>
  );
}
