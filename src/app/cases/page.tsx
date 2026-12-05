"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FolderOpen, Loader2, PlusCircle } from "lucide-react";
import { ensureAnonymousSession } from "@/lib/supabase/client";
import type { CaseRecord } from "@/types/bolsafe";

export default function CasesPage() {
  const [cases, setCases] = useState<CaseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Digital Arrest / Fake Police-CBI");
  const [creating, setCreating] = useState(false);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadCases() {
    setLoading(true);
    try {
      const session = await ensureAnonymousSession();
      const headers: Record<string, string> = {};
      if (session?.accessToken) {
        headers.Authorization = `Bearer ${session.accessToken}`;
      }
      const res = await fetch("/api/cases", { headers });
      const data = await res.json();
      setConfigured(data.configured !== false);
      setCases(data.cases || []);
    } catch {
      setError("Could not load cases right now.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadCases();
  }, []);

  async function handleCreateCase(e: React.FormEvent) {
    e.preventDefault();
    if (!consent) {
      setError("Please tick the consent box before creating a case.");
      return;
    }
    setCreating(true);
    setError(null);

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
          title: title.trim() || `${category} Incident`,
          scam_category: category,
          risk_level: "medium",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create case.");
      } else {
        setTitle("");
        await loadCases();
      }
    } catch {
      setError("Network error while creating case.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          My Case File
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Store screenshots, call notes, and live events in one place and
          export a PDF report anytime.
        </p>
      </div>

      {!configured && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-950/30 p-4 text-xs font-medium text-amber-200">
          Supabase is not configured yet in this environment. Add{" "}
          <code>SUPABASE_URL</code> and <code>SUPABASE_ANON_KEY</code> to save
          cases persistently.
        </div>
      )}

      <form
        onSubmit={(e) => void handleCreateCase(e)}
        className="glass-card space-y-4 rounded-2xl p-5"
      >
        <h2 className="text-base font-bold text-white">Start a New Case</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-300">
              Short Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Suspicious SBI KYC SMS"
              className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/70 p-2.5 text-sm text-white placeholder-slate-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300">
              Scam Type
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/70 p-2.5 text-sm text-white"
            >
              <option>Digital Arrest / Fake Police-CBI</option>
              <option>Bank & KYC</option>
              <option>Courier / Parcel</option>
              <option>Fake Jobs</option>
              <option>AI Voice-Clone Family Emergency</option>
              <option>Investment / Trading</option>
              <option>Phishing / Malicious Links / QR</option>
            </select>
          </div>
        </div>

        <label className="flex items-start gap-2.5 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4"
          />
          <span>
            I consent to storing my case notes, screenshots, and call
            transcripts privately in my anonymous BOLSAFE case file.
          </span>
        </label>

        {error && (
          <p className="rounded-xl bg-rose-950/50 p-3 text-xs font-medium text-rose-200 ring-1 ring-rose-500/30">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          <PlusCircle className="h-4 w-4" />
          {creating ? "Creating..." : "Create Case"}
        </button>
      </form>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white">Saved Cases</h2>
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading your cases...
          </div>
        ) : cases.length === 0 ? (
          <div className="glass-card rounded-2xl p-5 text-sm text-slate-400">
            No cases saved yet. Create one above or check a message on{" "}
            <Link href="/analyse" className="font-semibold text-blue-400 underline">
              Scam Analyser
            </Link>
            .
          </div>
        ) : (
          <div className="space-y-2.5">
            {cases.map((c) => (
              <Link
                key={c.id}
                href={`/cases/${c.id}`}
                className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 transition hover:border-blue-400/40 hover:bg-white/[0.06]"
              >
                <div className="flex items-center gap-3">
                  <FolderOpen className="h-5 w-5 text-emerald-400" />
                  <div>
                    <h3 className="text-sm font-bold text-white">{c.title}</h3>
                    <p className="text-xs text-slate-400">
                      {c.scam_category} •{" "}
                      {new Date(c.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <span className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white">
                  Open →
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
