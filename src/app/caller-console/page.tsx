"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  PhoneCall,
  Radio,
  ShieldAlert,
  Square,
  Volume2,
} from "lucide-react";
import type { RiskLevel, WhisperAnalysisResponse } from "@/types/bolsafe";

const SCAMMER_LINES = [
  "Hello, this is Inspector Verma from Mumbai Crime Branch Cyber Cell. A FedEx parcel using your Aadhaar was seized with illegal drugs.",
  "You are under digital arrest. Stay on this call and do not disconnect or tell your family or bank manager — this is strictly confidential.",
  "To clear your name, transfer Rs 50,000 to our RBI verification account cbiverify.demo@okaxis right now.",
  "Why are you hesitating? If you hang up, an arrest warrant will be sent to your home address in 10 minutes.",
];

export default function CallerConsolePage() {
  const [roomName, setRoomName] = useState("bolsafe-demo-room");
  const [callerNumber, setCallerNumber] = useState("+919800001001");
  const [status, setStatus] = useState<"idle" | "ringing" | "active" | "ended">(
    "idle"
  );
  const [lineIndex, setLineIndex] = useState(0);
  const [awaitingReply, setAwaitingReply] = useState(false);
  const [lastUserReply, setLastUserReply] = useState("");
  const [caseId, setCaseId] = useState<string | null>(null);
  const [whisper, setWhisper] = useState<WhisperAnalysisResponse | null>(null);
  const [currentRisk, setCurrentRisk] = useState<RiskLevel>("low");

  const spokenIndexRef = useRef<number>(-1);
  const advancingRef = useRef<boolean>(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function speakLine(text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.96;
    utter.pitch = 0.92;
    window.speechSynthesis.speak(utter);
  }

  async function runWhisper(windowText: string, prevRisk: RiskLevel) {
    try {
      const res = await fetch("/api/whisper/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript_window: windowText,
          previous_risk: prevRisk,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as WhisperAnalysisResponse;
        setWhisper(data);
        setCurrentRisk(data.risk_level);
      }
    } catch {
      // ignore
    }
  }

  async function sendCallerLine(idx: number) {
    const line = SCAMMER_LINES[idx];
    if (!line) return;

    spokenIndexRef.current = idx;
    setLineIndex(idx);
    setAwaitingReply(true);
    speakLine(line);

    await fetch("/api/call-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "caller_line",
        room: roomName,
        line_index: idx,
        text: line,
      }),
    });

    const combined = SCAMMER_LINES.slice(0, idx + 1).join(" ");
    await runWhisper(combined, currentRisk);
  }

  async function simulateIncomingCall() {
    spokenIndexRef.current = -1;
    setLineIndex(0);
    setAwaitingReply(false);
    setLastUserReply("");
    setWhisper(null);
    setCurrentRisk("low");
    setCaseId(null);

    const res = await fetch("/api/call-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "ring",
        room: roomName,
        caller_number: callerNumber,
      }),
    });
    if (res.ok) {
      setStatus("ringing");
    }
  }

  async function stopCall() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    await fetch("/api/call-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "end", room: roomName }),
    });
    setStatus("ended");
    setAwaitingReply(false);
  }

  // Poll call-session so we auto-speak Line 1 when phone answers, and advance when user responds
  useEffect(() => {
    if (pollRef.current) clearInterval(pollRef.current);
    if (status === "idle" || status === "ended") return;

    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch(
          `/api/call-session?room=${encodeURIComponent(roomName)}`
        );
        if (!res.ok) return;
        const data = await res.json();

        if (data.case_id) setCaseId(data.case_id);
        if (data.last_user_reply) setLastUserReply(data.last_user_reply);

        if (data.status === "active") {
          setStatus("active");
          // Phone just answered -> speak Line 0 automatically!
          if (spokenIndexRef.current === -1) {
            await sendCallerLine(0);
          } else if (
            !data.awaiting_user_reply &&
            !advancingRef.current &&
            spokenIndexRef.current < SCAMMER_LINES.length - 1 &&
            data.last_user_reply
          ) {
            // Give a 2.5s natural pause after user finishes speaking before Scammer AI replies
            advancingRef.current = true;
            setTimeout(() => {
              advancingRef.current = false;
              if (spokenIndexRef.current < SCAMMER_LINES.length - 1) {
                void sendCallerLine(spokenIndexRef.current + 1);
              }
            }, 2500);
          }
        } else if (data.status === "ended") {
          setStatus("ended");
        }
      } catch {
        // ignore transient poll error
      }
    }, 1200);

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, roomName]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Caller Console (Interactive Turn-by-Turn Demo)
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Press <strong>Simulate Incoming Call</strong> to ring your Android
          phone. When you answer, the AI scammer speaks Line 1, waits for your
          response, and continues turn-by-turn.
        </p>
      </div>

      <section className="glass-card space-y-4 rounded-2xl p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-300">
              Caller Number (matches Scam Intelligence RED alert)
            </label>
            <input
              type="text"
              value={callerNumber}
              disabled={status === "ringing" || status === "active"}
              onChange={(e) => setCallerNumber(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/70 p-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300">
              Room ID
            </label>
            <input
              type="text"
              value={roomName}
              disabled={status === "ringing" || status === "active"}
              onChange={(e) => setRoomName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/70 p-2.5 text-sm text-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={status === "ringing" || status === "active"}
            onClick={() => void simulateIncomingCall()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <PhoneCall className="h-4 w-4" />
            Simulate Incoming Call
          </button>

          {status === "active" && (
            <button
              type="button"
              onClick={() => {
                const next = Math.min(
                  SCAMMER_LINES.length - 1,
                  spokenIndexRef.current + 1
                );
                void sendCallerLine(next);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Volume2 className="h-4 w-4" />
              Speak Next Line
            </button>
          )}

          <button
            type="button"
            disabled={status === "idle" || status === "ended"}
            onClick={() => void stopCall()}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
          >
            <Square className="h-4 w-4" />
            End Call
          </button>

          <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300">
            <Radio className="h-4 w-4 text-blue-400" />
            Status: <span className="uppercase text-white">{status}</span>
            {status === "ringing" && " (Waiting for Android to answer...)"}
            {status === "active" &&
              (awaitingReply
                ? " (Waiting for your response on phone...)"
                : " (Ready for next line)")}
          </span>
        </div>

        {caseId && (
          <div className="flex items-center justify-between rounded-xl bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200 ring-1 ring-emerald-500/30">
            <span>Live Case File synced: {caseId}</span>
            <Link
              href={`/cases/${caseId}`}
              className="inline-flex items-center gap-1 font-bold text-white underline"
            >
              Open Live Case <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </section>

      {lastUserReply && (
        <section className="rounded-2xl border border-blue-500/30 bg-blue-950/30 p-4">
          <p className="text-[11px] font-bold uppercase text-blue-300">
            Latest Response from Your Phone
          </p>
          <p className="mt-1 text-sm text-white">&ldquo;{lastUserReply}&rdquo;</p>
        </section>
      )}

      {whisper && (
        <section
          className={`rounded-2xl border p-5 backdrop-blur-xl ${
            currentRisk === "high"
              ? "border-rose-500/40 bg-rose-950/35"
              : currentRisk === "medium"
                ? "border-amber-500/40 bg-amber-950/35"
                : "border-slate-500/40 bg-slate-900/60"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
              <ShieldAlert className="h-4 w-4 text-rose-400" />
              Whisper Risk: {currentRisk.toUpperCase()}
            </span>
            <span className="text-xs font-semibold text-slate-300">
              {whisper.tactic}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-200 sm:text-sm">
            {whisper.explanation}
          </p>
        </section>
      )}

      <section className="glass-card space-y-2.5 rounded-2xl p-5">
        <h2 className="text-base font-bold text-white">
          Scammer AI Turn Script
        </h2>
        {SCAMMER_LINES.map((line, i) => {
          const spoken = status === "active" && i <= lineIndex && spokenIndexRef.current >= i;
          return (
            <div
              key={i}
              className={`rounded-xl border p-3 ${
                spoken
                  ? "border-blue-400/50 bg-blue-950/40"
                  : "border-white/10 bg-white/[0.03]"
              }`}
            >
              <p className="text-[11px] font-bold text-slate-400">
                TURN {i + 1} • {spoken ? "SPOKEN" : "PENDING"}
              </p>
              <p className="mt-1 text-xs text-slate-200 sm:text-sm">{line}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
