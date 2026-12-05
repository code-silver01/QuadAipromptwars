"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { jsPDF } from "jspdf";
import {
  FileDown,
  Loader2,
  Plus,
  Radio,
  Sparkles,
  Upload,
  UserCheck,
} from "lucide-react";
import {
  ensureAnonymousSession,
  getSupabaseBrowserClient,
} from "@/lib/supabase/client";
import type {
  CaseEventRecord,
  CaseRecord,
  EvidenceKind,
  EvidenceRecord,
} from "@/types/bolsafe";

export default function CaseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [caseData, setCaseData] = useState<CaseRecord | null>(null);
  const [events, setEvents] = useState<CaseEventRecord[]>([]);
  const [evidence, setEvidence] = useState<EvidenceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [summarising, setSummarising] = useState(false);

  const [evKind, setEvKind] = useState<EvidenceKind>("screenshot");
  const [evText, setEvText] = useState("");
  const [evFile, setEvFile] = useState<File | null>(null);
  const [uploadingEv, setUploadingEv] = useState(false);
  const [noteText, setNoteText] = useState("");

  async function loadCase() {
    setLoading(true);
    try {
      const session = await ensureAnonymousSession();
      const headers: Record<string, string> = {};
      if (session?.accessToken) {
        headers.Authorization = `Bearer ${session.accessToken}`;
      }
      const res = await fetch(`/api/cases/${id}`, { headers });
      if (res.ok) {
        const json = await res.json();
        setCaseData(json.case);
        setEvents(json.events || []);
        setEvidence(json.evidence || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadCase();

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const channel = supabase
      .channel(`case-events-${id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "case_events",
          filter: `case_id=eq.${id}`,
        },
        (payload) => {
          const newEvent = payload.new as CaseEventRecord;
          setEvents((prev) => {
            if (prev.some((e) => e.id === newEvent.id)) return prev;
            return [...prev, newEvent];
          });
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleGenerateSummary() {
    setSummarising(true);
    try {
      const session = await ensureAnonymousSession();
      const headers: Record<string, string> = {};
      if (session?.accessToken) {
        headers.Authorization = `Bearer ${session.accessToken}`;
      }
      const res = await fetch(`/api/cases/${id}/summary`, {
        method: "POST",
        headers,
      });
      if (res.ok) {
        const json = await res.json();
        setCaseData((prev) =>
          prev
            ? { ...prev, summary: json.summary, tactics: json.tactics || [] }
            : prev
        );
      }
    } finally {
      setSummarising(false);
    }
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteText.trim()) return;
    const session = await ensureAnonymousSession();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (session?.accessToken) {
      headers.Authorization = `Bearer ${session.accessToken}`;
    }

    const res = await fetch(`/api/cases/${id}/events`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        type: "note",
        payload: { text: noteText.trim() },
      }),
    });
    if (res.ok) {
      const json = await res.json();
      setEvents((prev) => [...prev, json.event]);
      setNoteText("");
    }
  }

  async function handleUploadEvidence(e: React.FormEvent) {
    e.preventDefault();
    if (!evText.trim() && !evFile) return;
    setUploadingEv(true);
    try {
      const session = await ensureAnonymousSession();
      const headers: Record<string, string> = {};
      if (session?.accessToken) {
        headers.Authorization = `Bearer ${session.accessToken}`;
      }

      const form = new FormData();
      form.append("kind", evKind);
      if (evText.trim()) form.append("text_content", evText.trim());
      if (evFile) form.append("file", evFile);

      const res = await fetch(`/api/cases/${id}/evidence`, {
        method: "POST",
        headers,
        body: form,
      });
      if (res.ok) {
        const json = await res.json();
        setEvidence((prev) => [json.evidence, ...prev]);
        setEvText("");
        setEvFile(null);
      }
    } finally {
      setUploadingEv(false);
    }
  }

  function handleExportPdf() {
    if (!caseData) return;
    const doc = new jsPDF();
    let y = 16;

    doc.setFontSize(18);
    doc.text("BOLSAFE Incident Case Report", 14, y);
    y += 10;

    doc.setFontSize(11);
    doc.text(`Case ID: ${caseData.id}`, 14, y);
    y += 6;
    doc.text(`Title: ${caseData.title}`, 14, y);
    y += 6;
    doc.text(`Category: ${caseData.scam_category}`, 14, y);
    y += 6;
    doc.text(`Risk Level: ${caseData.risk_level.toUpperCase()}`, 14, y);
    y += 6;
    doc.text(
      `Created: ${new Date(caseData.created_at).toLocaleString()}`,
      14,
      y
    );
    y += 10;

    if (caseData.summary) {
      doc.setFontSize(13);
      doc.text("AI Incident Summary", 14, y);
      y += 6;
      doc.setFontSize(10);
      const lines = doc.splitTextToSize(caseData.summary, 180);
      doc.text(lines, 14, y);
      y += lines.length * 5 + 6;
    }

    doc.setFontSize(13);
    doc.text(`Timeline Events (${events.length})`, 14, y);
    y += 7;
    doc.setFontSize(10);
    for (const ev of events) {
      if (y > 270) {
        doc.addPage();
        y = 16;
      }
      const line = `[${new Date(ev.ts).toLocaleString()}] (${ev.type.toUpperCase()}) ${JSON.stringify(ev.payload).slice(0, 140)}`;
      const wrapped = doc.splitTextToSize(line, 180);
      doc.text(wrapped, 14, y);
      y += wrapped.length * 5 + 3;
    }

    if (evidence.length > 0) {
      y += 4;
      if (y > 265) {
        doc.addPage();
        y = 16;
      }
      doc.setFontSize(13);
      doc.text(`Evidence References (${evidence.length})`, 14, y);
      y += 7;
      doc.setFontSize(10);
      for (const item of evidence) {
        const desc = `- [${item.kind}] ${item.text_content || item.storage_path || "Attached file"}`;
        const wrapped = doc.splitTextToSize(desc, 180);
        doc.text(wrapped, 14, y);
        y += wrapped.length * 5 + 2;
      }
    }

    doc.save(`bolsafe-case-${caseData.id.slice(0, 8)}.pdf`);
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-slate-300">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading case file...
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="glass-card mx-auto max-w-2xl rounded-2xl p-6">
        <p className="text-base font-bold text-white">Case not found.</p>
        <Link
          href="/cases"
          className="mt-2 inline-block text-sm font-semibold text-blue-400 hover:underline"
        >
          Back to My Cases
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
            <Radio className="h-3 w-3" />
            Live updates enabled
          </span>
          <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            {caseData.title}
          </h1>
          <p className="text-sm text-slate-400">
            {caseData.scam_category} • Risk:{" "}
            <strong className="uppercase text-slate-200">
              {caseData.risk_level}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={summarising}
            onClick={() => void handleGenerateSummary()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {summarising ? "Summarising..." : "Generate AI summary"}
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-slate-200"
          >
            <FileDown className="h-3.5 w-3.5" />
            Export PDF
          </button>
          <Link
            href={`/trusted?caseId=${caseData.id}&category=${encodeURIComponent(caseData.scam_category)}&risk=${caseData.risk_level}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
          >
            <UserCheck className="h-3.5 w-3.5" />
            Alert Trusted Contact
          </Link>
        </div>
      </div>

      {caseData.summary && (
        <section className="rounded-2xl border border-blue-500/30 bg-blue-950/30 p-5">
          <h2 className="text-sm font-bold text-blue-300">AI Summary</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
            {caseData.summary}
          </p>
        </section>
      )}

      <section className="glass-card space-y-4 rounded-2xl p-5">
        <h2 className="text-base font-bold text-white">
          Incident Timeline ({events.length})
        </h2>

        {events.length === 0 ? (
          <p className="text-xs text-slate-400">
            No events yet. Add a note below or connect from the Android app.
          </p>
        ) : (
          <div className="space-y-2.5">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="rounded-xl bg-white/5 p-3.5 ring-1 ring-white/10"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-400">
                  <span className="uppercase">{ev.type}</span>
                  <span>{new Date(ev.ts).toLocaleString()}</span>
                </div>
                <pre className="mt-1.5 whitespace-pre-wrap font-sans text-xs text-slate-200 sm:text-sm">
                  {typeof ev.payload?.text === "string"
                    ? ev.payload.text
                    : JSON.stringify(ev.payload, null, 2)}
                </pre>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={(e) => void handleAddNote(e)} className="flex gap-2 pt-1">
          <input
            type="text"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Add a note to timeline..."
            className="flex-1 rounded-xl border border-white/10 bg-slate-900/70 p-2.5 text-sm text-white placeholder-slate-500"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/15 hover:bg-white/15"
          >
            <Plus className="h-4 w-4" />
            Add Note
          </button>
        </form>
      </section>

      <section className="glass-card space-y-4 rounded-2xl p-5">
        <h2 className="text-base font-bold text-white">
          Saved Evidence ({evidence.length})
        </h2>

        <form
          onSubmit={(e) => void handleUploadEvidence(e)}
          className="space-y-3 rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/10"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              value={evKind}
              onChange={(e) => setEvKind(e.target.value as EvidenceKind)}
              className="rounded-xl border border-white/10 bg-slate-900/70 p-2.5 text-sm text-white"
            >
              <option value="screenshot">Screenshot</option>
              <option value="url">Suspicious URL</option>
              <option value="chat">Chat / SMS Text</option>
              <option value="receipt">Payment Receipt</option>
              <option value="audio">Audio Recording</option>
            </select>
            <input
              type="file"
              onChange={(e) => setEvFile(e.target.files?.[0] || null)}
              className="rounded-xl border border-white/10 bg-slate-900/70 p-2 text-xs text-slate-300"
            />
          </div>
          <input
            type="text"
            value={evText}
            onChange={(e) => setEvText(e.target.value)}
            placeholder="Paste URL, chat text, or description..."
            className="w-full rounded-xl border border-white/10 bg-slate-900/70 p-2.5 text-sm text-white placeholder-slate-500"
          />
          <button
            type="submit"
            disabled={uploadingEv}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <Upload className="h-3.5 w-3.5" />
            {uploadingEv ? "Saving..." : "Save Evidence"}
          </button>
        </form>

        <div className="space-y-2">
          {evidence.map((item) => (
            <div
              key={item.id}
              className="rounded-xl bg-white/5 p-3 text-xs text-slate-200 ring-1 ring-white/10"
            >
              <strong className="uppercase text-slate-400">
                [{item.kind}]
              </strong>{" "}
              <span>{item.text_content || item.storage_path}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
