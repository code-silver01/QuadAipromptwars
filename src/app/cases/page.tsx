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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          My Case File
        </h1>
        <p className="mt-1 text-sm text-slate-600 sm:text-base">
          Keep all screenshots, call notes, and alerts in one place. Export a
          PDF anytime for bank or police reporting.
        </p>
      </div>

      {!configured && (
        <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 text-base font-semibold text-amber-950">
          Supabase is not configured yet in this environment. Add{" "}
          <code>SUPABASE_URL</code> and <code>SUPABASE_ANON_KEY</code> to save
          cases persistently.
        </div>
      )}

      {/* Create New Case */}
      <form
        onSubmit={(e) => void handleCreateCase(e)}
        className="space-y-4 rounded-2xl border-2 border-slate-300 bg-white p-5"
      >
        <h2 className="text-xl font-bold text-slate-950">Start a New Case</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-base font-bold text-slate-900">
              Short Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Suspicious SBI KYC SMS"
              className="mt-1 w-full rounded-xl border-2 border-slate-300 p-3 text-base"
            />
          </div>
          <div>
            <label className="block text-base font-bold text-slate-900">
              Scam Type
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-xl border-2 border-slate-300 p-3 text-base"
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

        <label className="flex items-start gap-3 text-base text-slate-800">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-1 h-5 w-5"
          />
          <span>
            I consent to storing my case notes, screenshots, and call
            transcripts privately in my anonymous BOLSAFE case file.
          </span>
        </label>

        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-base font-semibold text-red-800">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-lg font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          <PlusCircle className="h-5 w-5" />
          {creating ? "Creating..." : "Create Case"}
        </button>
      </form>

      {/* Case List */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-950">Saved Cases</h2>
        {loading ? (
          <div className="flex items-center gap-2 text-lg text-slate-700">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading your cases...
          </div>
        ) : cases.length === 0 ? (
          <div className="rounded-2xl border border-slate-300 bg-white p-6 text-lg text-slate-700">
            No cases saved yet. Create one above or check a message on{" "}
            <Link href="/analyse" className="font-bold text-blue-700 underline">
              Check a message
            </Link>
            .
          </div>
        ) : (
          <div className="space-y-3">
            {cases.map((c) => (
              <Link
                key={c.id}
                href={`/cases/${c.id}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-slate-300 bg-white p-5 hover:border-blue-600"
              >
                <div className="flex items-center gap-3">
                  <FolderOpen className="h-7 w-7 text-emerald-700" />
                  <div>
                    <h3 className="text-xl font-bold text-slate-950">
                      {c.title}
                    </h3>
                    <p className="text-base text-slate-700">
                      {c.scam_category} •{" "}
                      {new Date(c.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <span className="rounded-xl bg-slate-900 px-4 py-2 text-base font-bold text-white">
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
