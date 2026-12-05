import Link from "next/link";
import {
  MessageSquareWarning,
  SearchCheck,
  FolderOpen,
  BookOpenCheck,
  Radio,
} from "lucide-react";

const HOME_CARDS = [
  {
    href: "/analyse",
    title: "Check a message",
    description:
      "Paste a suspicious SMS, WhatsApp, email, or upload a screenshot.",
    cta: "Check Now",
    icon: MessageSquareWarning,
    accent: "border-blue-600 bg-blue-50 hover:bg-blue-100",
    iconColor: "text-blue-700",
  },
  {
    href: "/intelligence",
    title: "Verify a number or link",
    description:
      "Look up a phone number, UPI ID, website link, or caller claim.",
    cta: "Verify Now",
    icon: SearchCheck,
    accent: "border-amber-600 bg-amber-50 hover:bg-amber-100",
    iconColor: "text-amber-700",
  },
  {
    href: "/cases",
    title: "My cases",
    description:
      "Save screenshots, timelines, AI summaries, and export a PDF report.",
    cta: "Open Case File",
    icon: FolderOpen,
    accent: "border-emerald-600 bg-emerald-50 hover:bg-emerald-100",
    iconColor: "text-emerald-700",
  },
  {
    href: "/playbook",
    title: "Scam playbook",
    description:
      "Step-by-step guides on what to do before, during, and after a scam.",
    cta: "Read Guides",
    icon: BookOpenCheck,
    accent: "border-purple-600 bg-purple-50 hover:bg-purple-100",
    iconColor: "text-purple-700",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          Not sure if a message or call is a scam?
        </h1>
        <p className="text-lg text-slate-700 sm:text-xl">
          Pick one option below. No account or login needed.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {HOME_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className={`flex flex-col justify-between rounded-2xl border-2 p-6 shadow-sm transition ${card.accent}`}
            >
              <div>
                <div className="flex items-center gap-3">
                  <Icon className={`h-9 w-9 shrink-0 ${card.iconColor}`} />
                  <h2 className="text-2xl font-bold text-slate-950">
                    {card.title}
                  </h2>
                </div>
                <p className="mt-3 text-lg text-slate-800">{card.description}</p>
              </div>
              <div className="mt-5">
                <span className="inline-block rounded-xl bg-slate-950 px-5 py-2.5 text-base font-bold text-white">
                  {card.cta} →
                </span>
              </div>
            </Link>
          );
        })}
      </section>

      <section className="rounded-2xl border border-slate-300 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Radio className="h-7 w-7 text-slate-700" />
            <div>
              <h2 className="text-lg font-bold text-slate-950">
                Live Call Demo Console
              </h2>
              <p className="text-base text-slate-700">
                Test live scammer audio streaming with the companion Android app.
              </p>
            </div>
          </div>
          <Link
            href="/caller-console"
            className="rounded-xl border-2 border-slate-900 px-4 py-2.5 text-base font-bold text-slate-950 hover:bg-slate-100"
          >
            Open Caller Console
          </Link>
        </div>
      </section>
    </div>
  );
}
