import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  FolderOpen,
  Lock,
  MessageSquareWarning,
  SearchCheck,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";

const FEATURES = [
  {
    href: "/analyse",
    title: "Scam Analyser",
    description:
      "Paste any SMS, WhatsApp, email, or upload a screenshot. AI spots manipulation tactics and inspects risky links in parallel.",
    icon: MessageSquareWarning,
    glow: "from-blue-500/20 to-cyan-500/10 text-blue-400 ring-blue-500/30",
  },
  {
    href: "/intelligence",
    title: "Scam Intelligence",
    description:
      "5-layer verification across reported numbers/UPIs, pgvector script similarity, technical signals, and official RBI/PIB advisories.",
    icon: SearchCheck,
    glow: "from-amber-500/20 to-orange-500/10 text-amber-400 ring-amber-500/30",
  },
  {
    href: "/cases",
    title: "My Case File",
    description:
      "Collect screenshots, live call events, and AI incident summaries in one private workspace and export a PDF report.",
    icon: FolderOpen,
    glow: "from-emerald-500/20 to-teal-500/10 text-emerald-400 ring-emerald-500/30",
  },
  {
    href: "/trusted",
    title: "Trusted Contact",
    description:
      "Notify a family member in one tap via WhatsApp or SMS with an expiring, permission-scoped read-only case link.",
    icon: UserCheck,
    glow: "from-indigo-500/20 to-purple-500/10 text-indigo-400 ring-indigo-500/30",
  },
  {
    href: "/playbook",
    title: "Scam Playbook",
    description:
      "Step-by-step Before, During, and After guides for Digital Arrest, KYC, Fake Jobs, Courier, and AI Voice-Clone scams.",
    icon: BookOpenCheck,
    glow: "from-rose-500/20 to-pink-500/10 text-rose-400 ring-rose-500/30",
  },
];

export default function LandingPage() {
  return (
    <div className="space-y-16 pb-8">
      {/* Hero Section */}
      <section className="relative grid grid-cols-1 items-center gap-8 pt-2 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI-Powered Scam Defense • Zero Login Required</span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            BOLSAFE:{" "}
            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-400 bg-clip-text text-transparent">
              Pause, Verify &amp; Outsmart Scammers.
            </span>
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Built for everyday smartphone users, seniors, students, and job
            seekers. Instantly inspect suspicious messages, verify caller claims
            against official advisories, and alert someone you trust before
            acting under pressure.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/analyse"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:brightness-110"
            >
              Check a Message
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/intelligence"
              className="glass-card inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
            >
              Verify a Number or Link
            </Link>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              5-Layer Verification
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Multimodal Screenshot AI
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-emerald-400" />
              Private Anonymous Sessions
            </span>
          </div>
        </div>

        {/* Visual Glass Preview Card */}
        <div className="lg:col-span-5">
          <div className="glass-panel relative overflow-hidden rounded-2xl p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-rose-400" />
                <span className="text-xs font-semibold text-slate-200">
                  Live Threat Inspection
                </span>
              </div>
              <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300 ring-1 ring-rose-500/30">
                HIGH RISK
              </span>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="rounded-xl bg-white/5 p-3 text-slate-300 ring-1 ring-white/10">
                &ldquo;Mumbai Crime Branch: Your Aadhaar parcel was seized. Stay
                on video call for digital arrest and transfer Rs 50,000.&rdquo;
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
                  <p className="text-[11px] text-slate-400">Detected Tactic</p>
                  <p className="mt-0.5 font-semibold text-white">
                    Authority + Isolation
                  </p>
                </div>
                <div className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
                  <p className="text-[11px] text-slate-400">Official Fact</p>
                  <p className="mt-0.5 font-semibold text-amber-300">
                    No Digital Arrest Exists
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-emerald-500/10 px-3 py-2.5 text-emerald-200 ring-1 ring-emerald-500/25">
                <span>Recommended: Hang up &amp; alert trusted contact</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features Section */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-white sm:text-2xl">
              5 Integrated Protection Tools
            </h2>
            <p className="text-xs text-slate-400 sm:text-sm">
              Every tool is accessible directly from the navigation bar above.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <Link
                key={feat.href}
                href={feat.href}
                className="glass-card group flex flex-col justify-between rounded-2xl p-5 transition duration-200 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.07]"
              >
                <div>
                  <div
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ring-1 ${feat.glow}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-white group-hover:text-blue-300">
                    {feat.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400 sm:text-sm">
                    {feat.description}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-400">
                  Open tool
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* About & Safety Principles */}
      <section className="glass-card rounded-2xl p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="space-y-2 md:col-span-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-400">
              <ShieldCheck className="h-4 w-4" />
              <span>About BOLSAFE</span>
            </div>
            <h2 className="text-xl font-bold text-white">
              Designed for calm clarity under pressure.
            </h2>
            <p className="text-xs leading-relaxed text-slate-400 sm:text-sm">
              Scammers rely on panic and isolation. BOLSAFE slows down the
              moment, explains tactics in plain English, and connects you to
              someone you trust.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:col-span-2">
            {[
              {
                title: "Never Gives False 'Safe' Labels",
                desc: "Even when no red flags appear, BOLSAFE reminds users to verify via official channels.",
              },
              {
                title: "Prompt-Injection Hardened",
                desc: "All pasted messages are isolated as untrusted data inside strict delimiters.",
              },
              {
                title: "Consent-First Evidence",
                desc: "Transcripts, audio, and community reports are only stored with explicit consent.",
              },
              {
                title: "Graceful Fallbacks",
                desc: "Every external AI or lookup call has a strict timeout and reliable local fallback.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/10"
              >
                <h3 className="text-sm font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
