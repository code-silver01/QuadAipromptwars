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

  // Evidence form
  const [evKind, setEvKind] = useState<EvidenceKind>("screenshot");
  const [evText, setEvText] = useState("");
  const [evFile, setEvFile] = useState<File | null>(null);
  const [uploadingEv, setUploadingEv] = useState(false);

  // Note form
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
      <div className="flex items-center gap-2 text-lg">
        <Loader2 className="h-6 w-6 animate-spin" />
        Loading case file...
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="rounded-2xl border border-slate-300 bg-white p-6">
        <p className="text-xl font-bold">Case not found.</p>
        <Link
          href="/cases"
          className="mt-3 inline-block font-bold text-blue-700 underline"
        >
          Back to My Cases
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 px-3 py-1 text-sm font-bold text-emerald-900">
            <Radio className="h-4 w-4" />
            Live updates enabled
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-950">
            {caseData.title}
          </h1>
          <p className="text-lg text-slate-700">
            {caseData.scam_category} • Risk:{" "}
            <strong className="uppercase">{caseData.risk_level}</strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={summarising}
            onClick={() => void handleGenerateSummary()}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-base font-bold text-white hover:bg-blue-800"
          >
            <Sparkles className="h-5 w-5" />
            {summarising ? "Summarising..." : "Generate AI summary"}
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-base font-bold text-white hover:bg-slate-800"
          >
            <FileDown className="h-5 w-5" />
            Export PDF
          </button>
          <Link
            href={`/trusted?caseId=${caseData.id}&category=${encodeURIComponent(caseData.scam_category)}&risk=${caseData.risk_level}`}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-4 py-3 text-base font-bold text-slate-950 hover:bg-slate-100"
          >
            <UserCheck className="h-5 w-5" />
            Alert Trusted Contact
          </Link>
        </div>
      </div>

      {/* AI Summary */}
      {caseData.summary && (
        <section className="rounded-2xl border-2 border-blue-300 bg-blue-50 p-5">
          <h2 className="text-xl font-bold text-slate-950">AI Summary</h2>
          <p className="mt-2 text-lg text-slate-900">{caseData.summary}</p>
        </section>
      )}

      {/* Timeline */}
      <section className="space-y-4 rounded-2xl border-2 border-slate-300 bg-white p-5">
        <h2 className="text-2xl font-bold text-slate-950">
          Incident Timeline ({events.length})
        </h2>

        {events.length === 0 ? (
          <p className="text-base text-slate-600">
            No events yet. Add a note below or connect from the Android app.
          </p>
        ) : (
          <div className="space-y-3">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex items-center justify-between gap-2 text-sm font-bold text-slate-600">
                  <span className="uppercase">{ev.type}</span>
                  <span>{new Date(ev.ts).toLocaleString()}</span>
                </div>
                <pre className="mt-2 whitespace-pre-wrap font-sans text-base text-slate-900">
                  {typeof ev.payload?.text === "string"
                    ? ev.payload.text
                    : JSON.stringify(ev.payload, null, 2)}
                </pre>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={(e) => void handleAddNote(e)} className="flex gap-2 pt-2">
          <input
            type="text"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Add a note to timeline..."
            className="flex-1 rounded-xl border-2 border-slate-300 p-3 text-base"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-4 py-3 text-base font-bold text-white"
          >
            <Plus className="h-5 w-5" />
            Add Note
          </button>
        </form>
      </section>

      {/* Evidence Upload */}
      <section className="space-y-4 rounded-2xl border-2 border-slate-300 bg-white p-5">
        <h2 className="text-2xl font-bold text-slate-950">
          Saved Evidence ({evidence.length})
        </h2>

        <form
          onSubmit={(e) => void handleUploadEvidence(e)}
          className="space-y-3 rounded-xl bg-slate-50 p-4"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              value={evKind}
              onChange={(e) => setEvKind(e.target.value as EvidenceKind)}
              className="rounded-xl border-2 border-slate-300 bg-white p-3 text-base"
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
              className="rounded-xl border-2 border-slate-300 bg-white p-2.5 text-base"
            />
          </div>
          <input
            type="text"
            value={evText}
            onChange={(e) => setEvText(e.target.value)}
            placeholder="Paste URL, chat text, or description..."
            className="w-full rounded-xl border-2 border-slate-300 bg-white p-3 text-base"
          />
          <button
            type="submit"
            disabled={uploadingEv}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-base font-bold text-white hover:bg-emerald-800"
          >
            <Upload className="h-5 w-5" />
            {uploadingEv ? "Saving..." : "Save Evidence"}
          </button>
        </form>

        <div className="space-y-2">
          {evidence.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 p-3 text-base"
            >
              <span className="font-bold uppercase text-slate-700">
                [{item.kind}]
              </span>{" "}
              <span>{item.text_content || item.storage_path}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
