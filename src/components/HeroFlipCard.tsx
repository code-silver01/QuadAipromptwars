"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Building2,
  Package,
  PhoneIncoming,
  RotateCw,
  ShieldAlert,
  ShieldCheck,
  Siren,
} from "lucide-react";

interface CharacterScenario {
  id: string;
  role: string;
  badge: string;
  question: string;
  dialogue: string;
  tactic: string;
  realityCheck: string;
  accent: string;
  iconBg: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const SCENARIOS: CharacterScenario[] = [
  {
    id: "bank",
    role: "Fake Bank Officer",
    badge: "BANK KYC",
    question: "Asked for your OTP or PIN?",
    dialogue:
      "\"Sir, your SBI account will be blocked tonight. Share the 6-digit OTP to complete KYC.\"",
    tactic: "Urgency + Credential Theft",
    realityCheck:
      "Banks NEVER ask for OTP, PIN, or CVV over phone or SMS. Hang up and open your official bank app.",
    accent: "from-amber-500/20 to-orange-500/10 border-amber-400/30",
    iconBg: "bg-amber-500/20 text-amber-300 ring-amber-400/30",
    Icon: Building2,
  },
  {
    id: "police",
    role: "Fake Police / CBI",
    badge: "DIGITAL ARREST",
    question: "Told to stay on video call?",
    dialogue:
      "\"Your Aadhaar parcel had drugs. Stay on Skype video call and do not tell your family!\"",
    tactic: "Authority Fear + Isolation",
    realityCheck:
      "Indian police and courts NEVER conduct 'digital arrest' over video calls or ask for verification money.",
    accent: "from-rose-500/20 to-red-500/10 border-rose-400/30",
    iconBg: "bg-rose-500/20 text-rose-300 ring-rose-400/30",
    Icon: Siren,
  },
  {
    id: "courier",
    role: "Fake Courier Agent",
    badge: "PARCEL / CUSTOMS",
    question: "Asked to pay Rs 25 redelivery fee?",
    dialogue:
      "\"India Post: Address incomplete. Click this link and enter card details within 24 hours.\"",
    tactic: "Small Fee Phishing Trap",
    realityCheck:
      "Couriers do not ask for card details via random SMS links. Check tracking only on the official website.",
    accent: "from-cyan-500/20 to-blue-500/10 border-cyan-400/30",
    iconBg: "bg-cyan-500/20 text-cyan-300 ring-cyan-400/30",
    Icon: Package,
  },
  {
    id: "job",
    role: "Fake HR Recruiter",
    badge: "JOB DEPOSIT",
    question: "Asked for a refundable deposit?",
    dialogue:
      "\"You're shortlisted! Pay Rs 1,999 laptop security deposit on UPI to unlock your offer letter.\"",
    tactic: "Advance-Fee Job Trap",
    realityCheck:
      "Real employers pay you — they NEVER charge registration, training, or laptop deposits.",
    accent: "from-purple-500/20 to-indigo-500/10 border-purple-400/30",
    iconBg: "bg-purple-500/20 text-purple-300 ring-purple-400/30",
    Icon: Briefcase,
  },
  {
    id: "voice",
    role: "AI Voice Relative",
    badge: "VOICE CLONE",
    question: "Urgent accident call from new number?",
    dialogue:
      "\"Papa help, I met with an accident! My phone broke, send Rs 40,000 to this UPI right now!\"",
    tactic: "Panic + Cloned Voice",
    realityCheck:
      "Hang up immediately and call your family member directly on their real saved phone number.",
    accent: "from-emerald-500/20 to-teal-500/10 border-emerald-400/30",
    iconBg: "bg-emerald-500/20 text-emerald-300 ring-emerald-400/30",
    Icon: PhoneIncoming,
  },
];

export function HeroFlipCard() {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const current = SCENARIOS[index];
  const Icon = current.Icon;

  function selectScenario(nextIdx: number, e: React.MouseEvent) {
    e.stopPropagation();
    setFlipped(false);
    setIndex(nextIdx);
  }

  return (
    <div className="space-y-3">
      {/* Interactive 3D Flip Card */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
        className="perspective-1000 group cursor-pointer select-none focus:outline-none"
        aria-label="Interactive scam scenario card. Tap to flip and see the reality check."
      >
        <div
          className={`preserve-3d relative h-[270px] w-full transition-transform duration-500 ease-out active:scale-[0.98] ${
            flipped ? "rotate-y-180" : ""
          }`}
        >
          {/* FRONT: Character + Speech Bubble */}
          <div
            className={`backface-hidden glass-panel absolute inset-0 flex flex-col justify-between rounded-2xl bg-gradient-to-br p-5 shadow-2xl ${current.accent}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ${current.iconBg}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">{current.role}</p>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {current.badge}
                  </span>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-slate-200 ring-1 ring-white/15">
                <RotateCw className="h-3 w-3 transition group-hover:rotate-90" />
                Tap to flip
              </span>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-bold text-white">{current.question}</p>
              {/* Speech bubble */}
              <div className="relative rounded-2xl rounded-tl-sm bg-slate-950/75 p-3.5 text-xs leading-relaxed text-slate-200 ring-1 ring-white/10">
                {current.dialogue}
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Tap card to reveal BOLSAFE check</span>
              <span className="font-semibold text-rose-300">
                Red Flag Pattern
              </span>
            </div>
          </div>

          {/* BACK: BOLSAFE Reality Check */}
          <div className="backface-hidden rotate-y-180 glass-panel absolute inset-0 flex flex-col justify-between rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-950/60 via-slate-900/90 to-slate-950 p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  BOLSAFE Reality Check
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-slate-200 ring-1 ring-white/15">
                <RotateCw className="h-3 w-3" />
                Flip back
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/20 px-2.5 py-1 text-[11px] font-semibold text-rose-200 ring-1 ring-rose-500/30">
                <ShieldAlert className="h-3.5 w-3.5" />
                Tactic: {current.tactic}
              </div>
              <p className="text-sm font-medium leading-relaxed text-white">
                {current.realityCheck}
              </p>
            </div>

            <div className="flex items-center justify-between pt-1">
              <Link
                href="/analyse"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Test in Analyser
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <span className="text-[11px] text-slate-400">
                Helpline: <strong className="text-rose-300">1930</strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Character Switcher Pills */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {SCENARIOS.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={(e) => selectScenario(idx, e)}
            className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
              idx === index
                ? "bg-white/15 text-white ring-1 ring-white/25"
                : "bg-white/[0.03] text-slate-400 hover:bg-white/10 hover:text-slate-200"
            }`}
          >
            {s.badge}
          </button>
        ))}
      </div>
    </div>
  );
}
