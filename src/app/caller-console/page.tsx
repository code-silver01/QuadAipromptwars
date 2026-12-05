"use client";

import { useEffect, useRef, useState } from "react";
import { Room, LocalAudioTrack } from "livekit-client";
import { Play, Radio, ShieldAlert, Square } from "lucide-react";
import type { RiskLevel, WhisperAnalysisResponse } from "@/types/bolsafe";

interface ScriptLine {
  second: number;
  speaker: string;
  text: string;
}

const SCRIPTS: Record<
  string,
  { label: string; audioUrl: string; lines: ScriptLine[] }
> = {
  "digital-arrest": {
    label: "Digital Arrest (Fake Mumbai Crime Branch / CBI)",
    audioUrl: "/audio/digital-arrest-demo.wav",
    lines: [
      {
        second: 0,
        speaker: "Caller",
        text: "Hello, this is Inspector Verma from Mumbai Crime Branch Cyber Cell.",
      },
      {
        second: 3,
        speaker: "Caller",
        text: "A FedEx parcel using your Aadhaar was caught with illegal drugs. Stay on this video call — you are under digital arrest.",
      },
      {
        second: 6,
        speaker: "Caller",
        text: "Do not disconnect and do not tell your family or bank manager. This is confidential.",
      },
      {
        second: 9,
        speaker: "Caller",
        text: "Transfer Rs 50,000 to our RBI verification account right now to clear your name.",
      },
    ],
  },
  "fake-kyc": {
    label: "Fake Bank KYC & AnyDesk",
    audioUrl: "/audio/fake-kyc-demo.wav",
    lines: [
      {
        second: 0,
        speaker: "Caller",
        text: "Good morning, calling from SBI KYC department. Your account will be blocked tonight.",
      },
      {
        second: 4,
        speaker: "Caller",
        text: "To stop the block immediately, please install AnyDesk from Play Store and read the 9-digit code.",
      },
      {
        second: 8,
        speaker: "Caller",
        text: "Now tell me the 6-digit OTP that just arrived on your SMS.",
      },
    ],
  },
};

export default function CallerConsolePage() {
  const [selectedKey, setSelectedKey] = useState<string>("digital-arrest");
  const [roomName, setRoomName] = useState("bolsafe-demo-room");
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState("Idle — ready to start demo call");
  const [elapsedSec, setElapsedSec] = useState(0);
  const [currentRisk, setCurrentRisk] = useState<RiskLevel>("low");
  const [whisper, setWhisper] = useState<WhisperAnalysisResponse | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const roomRef = useRef<InstanceType<typeof Room> | null>(null);
  const trackRef = useRef<InstanceType<typeof LocalAudioTrack> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const script = SCRIPTS[selectedKey];

  useEffect(() => {
    return () => {
      void stopDemo();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runWhisperCheck(windowText: string, prevRisk: RiskLevel) {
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
      // ignore transient errors in demo loop
    }
  }

  async function startDemo() {
    setRunning(true);
    setElapsedSec(0);
    setCurrentRisk("low");
    setWhisper(null);
    setStatus("Starting audio playback...");

    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      await audioRef.current.play().catch(() => undefined);
    }

    // Try LiveKit room publish if configured
    try {
      const tokenRes = await fetch("/api/livekit/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          room: roomName,
          identity: "bolsafe-caller-console",
          role: "caller",
        }),
      });

      if (tokenRes.ok) {
        const { token, url } = await tokenRes.json();
        const room = new Room();
        await room.connect(url, token);
        roomRef.current = room;

        // Publish audio element stream if supported by browser
        const el = audioRef.current as
          | (HTMLAudioElement & { captureStream?: () => MediaStream })
          | null;
        const stream = el?.captureStream?.();
        const mediaTrack = stream?.getAudioTracks()[0];
        if (mediaTrack) {
          const localTrack = new LocalAudioTrack(mediaTrack);
          await room.localParticipant.publishTrack(localTrack);
          trackRef.current = localTrack;
          setStatus(`Connected to LiveKit room "${roomName}" & streaming audio`);
        } else {
          setStatus(`Connected to LiveKit room "${roomName}" (local audio playing)`);
        }
      } else {
        setStatus(
          "Playing local scammer audio & scripted timeline (LiveKit keys not set)"
        );
      }
    } catch {
      setStatus("Playing local scammer audio & scripted timeline");
    }

    let sec = 0;
    let latestRisk: RiskLevel = "low";
    timerRef.current = setInterval(() => {
      sec += 1;
      setElapsedSec(sec);
      const activeLines = script.lines.filter((l) => l.second <= sec);
      const justTriggered = script.lines.find((l) => l.second === sec);
      if (justTriggered) {
        const windowText = activeLines.map((l) => l.text).join(" ");
        void runWhisperCheck(windowText, latestRisk).then(() => {
          latestRisk = currentRisk;
        });
      }
      if (sec >= 12) {
        void stopDemo();
      }
    }, 1000);

    // Trigger line at second 0 immediately
    if (script.lines[0]) {
      void runWhisperCheck(script.lines[0].text, "low");
    }
  }

  async function stopDemo() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    if (trackRef.current) {
      trackRef.current.stop();
      trackRef.current = null;
    }
    if (roomRef.current) {
      await roomRef.current.disconnect();
      roomRef.current = null;
    }
    setRunning(false);
    setStatus("Stopped");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Caller Console (Live Demo)
        </h1>
        <p className="mt-1 text-sm text-slate-600 sm:text-base">
          Simulates an incoming scam call in a LiveKit room and shows real-time
          Whisper risk escalation.
        </p>
      </div>

      <section className="space-y-4 rounded-2xl border-2 border-slate-300 bg-white p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-base font-bold text-slate-900">
              Scam Call Script
            </label>
            <select
              value={selectedKey}
              disabled={running}
              onChange={(e) => setSelectedKey(e.target.value)}
              className="mt-1 w-full rounded-xl border-2 border-slate-300 p-3 text-base"
            >
              {Object.entries(SCRIPTS).map(([key, val]) => (
                <option key={key} value={key}>
                  {val.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-base font-bold text-slate-900">
              LiveKit Room Name
            </label>
            <input
              type="text"
              value={roomName}
              disabled={running}
              onChange={(e) => setRoomName(e.target.value)}
              className="mt-1 w-full rounded-xl border-2 border-slate-300 p-3 text-base"
            />
          </div>
        </div>

        <audio ref={audioRef} src={script.audioUrl} preload="auto" />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={running}
            onClick={() => void startDemo()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-lg font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            <Play className="h-5 w-5" />
            Start Scammer Call
          </button>
          <button
            type="button"
            disabled={!running}
            onClick={() => void stopDemo()}
            className="inline-flex items-center gap-2 rounded-xl bg-red-700 px-5 py-3 text-lg font-bold text-white hover:bg-red-800 disabled:opacity-50"
          >
            <Square className="h-5 w-5" />
            Stop Call
          </button>
          <span className="inline-flex items-center gap-2 text-base font-semibold text-slate-700">
            <Radio className="h-5 w-5 text-blue-700" />
            {status} ({elapsedSec}s)
          </span>
        </div>
      </section>

      {/* Live Whisper Alert */}
      {whisper && (
        <section
          className={`rounded-2xl border-2 p-5 ${
            currentRisk === "high"
              ? "border-red-600 bg-red-50"
              : currentRisk === "medium"
                ? "border-amber-500 bg-amber-50"
                : "border-slate-400 bg-slate-50"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xl font-extrabold text-slate-950">
              <ShieldAlert className="h-6 w-6 text-red-700" />
              Live Whisper Risk: {currentRisk.toUpperCase()}
            </span>
            <span className="text-base font-bold text-slate-700">
              Tactic: {whisper.tactic}
            </span>
          </div>
          <p className="mt-2 text-lg text-slate-900">{whisper.explanation}</p>
          <div className="mt-3 rounded-xl bg-white p-3.5 text-base font-bold text-slate-950">
            Suggested reply: &ldquo;{whisper.suggested_reply}&rdquo;
          </div>
        </section>
      )}

      {/* Scripted Transcript Timeline */}
      <section className="space-y-3 rounded-2xl border-2 border-slate-300 bg-white p-5">
        <h2 className="text-xl font-bold text-slate-950">
          Scripted Transcript Timeline
        </h2>
        {script.lines.map((line, i) => {
          const active = running && elapsedSec >= line.second;
          return (
            <div
              key={i}
              className={`rounded-xl border p-3.5 ${
                active
                  ? "border-blue-600 bg-blue-50"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <p className="text-sm font-bold text-slate-600">
                00:{String(line.second).padStart(2, "0")} • {line.speaker}
              </p>
              <p className="mt-1 text-lg text-slate-950">{line.text}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
