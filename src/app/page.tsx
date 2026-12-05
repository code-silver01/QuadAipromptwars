import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  FolderOpen,
  Lock,
  MessageSquareWarning,
  Radio,
  SearchCheck,
  ShieldCheck,
  UserCheck,
} from "lucide-react";

const FEATURES = [
  {
    href: "/analyse",
    title: "Scam Analyser",
    description:
      "Inspect suspicious WhatsApp, SMS, emails, or screenshots with AI tactic detection and URL checks.",
    icon: MessageSquareWarning,
    color: "bg-blue-50 text-blue-700",
  },
  {
    href: "/intelligence",
    title: "Scam Intelligence",
    description:
      "Verify phone numbers, UPI IDs, links, and caller claims across 5 layered verification checks.",
    icon: SearchCheck,
    color: "bg-amber-50 text-amber-700",
  },
  {
    href: "/cases",
    title: "My Case File",
    description:
      "Save screenshots and call timelines in one private workspace and export a PDF report.",
    icon: FolderOpen,
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    href: "/trusted",
    title: "Trusted Contact",
    description:
      "Alert a chosen family member in one tap with an expiring, permission-controlled case link.",
    icon: UserCheck,
    color: "bg-indigo-50 text-indigo-700",
  },
  {
    href: "/playbook",
    title: "Scam Playbook",
    description:
      "Clear before, during, and after action guides for digital arrest, KYC, jobs, and UPI scams.",
    icon: BookOpenCheck,
    color: "bg-purple-50 text-purple-700",
  },
  {
    href: "/caller-console",
    title: "Caller Console",
    description:
      "LiveKit-powered call simulation and real-time Whisper risk detection for companion devices.",
    icon: Radio,
    color: "bg-rose-50 text-rose-700",
  },
];

export default function LandingPage() {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white px-6 py-10 shadow-sm sm:px-10 sm:py-14">
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
            <ShieldCheck className="h-4 w-4" />
            <span>No login or signup required • Anonymous & Private</span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
            Pause, verify, and stay ahead of phone &amp; message scams.
          </h1>

          <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
            BOLSAFE helps you check suspicious messages, verify caller claims
            and links against official advisories, document evidence, and alert
            a trusted family member in seconds.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/analyse"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 sm:text-base"
            >
              Check a Message
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/intelligence"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 sm:text-base"
            >
              Verify a Number or Link
            </Link>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 pt-3 text-xs font-medium text-slate-500 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              5-Layer Verification Engine
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Screenshot &amp; URL Inspection
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-4 w-4 text-emerald-600" />
              Zero Account Friction
            </span>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-slate-950 sm:text-2xl">
              How BOLSAFE protects you
            </h2>
            <p className="text-sm text-slate-600">
              Built for clarity under pressure — three simple steps.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Share what they sent",
              desc: "Paste an SMS, WhatsApp text, phone number, UPI ID, URL, or upload a screenshot.",
            },
            {
              step: "02",
              title: "See clear warning signs",
              desc: "Gemini AI, technical URL checks, and official RBI/PIB/Cybercrime facts highlight manipulation tactics.",
            },
            {
              step: "03",
              title: "Save evidence & alert family",
              desc: "Export a PDF case report or notify your trusted contact in one tap via WhatsApp or SMS.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <span className="text-xs font-bold tracking-wider text-blue-700">
                STEP {item.step}
              </span>
              <h3 className="mt-1.5 text-base font-bold text-slate-950">
                {item.title}
              </h3>
              <p className="mt-1 text-sm text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-950 sm:text-2xl">
            Protection Tools
          </h2>
          <p className="text-sm text-slate-600">
            Every tool is also available anytime from the top navigation bar.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <Link
                key={feat.href}
                href={feat.href}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-blue-300 hover:shadow-md"
              >
                <div>
                  <div
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${feat.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-950 group-hover:text-blue-700">
                    {feat.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {feat.description}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                  Open tool
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
