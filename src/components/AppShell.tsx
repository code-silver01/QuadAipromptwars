"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, PhoneCall, Radio, ShieldCheck, X } from "lucide-react";
import { ensureAnonymousSession } from "@/lib/supabase/client";

const NAV_FEATURES = [
  { href: "/analyse", label: "Scam Analyser" },
  { href: "/intelligence", label: "Intelligence" },
  { href: "/cases", label: "Case File" },
  { href: "/trusted", label: "Trusted Contact" },
  { href: "/playbook", label: "Playbook" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    void ensureAnonymousSession();
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#060913] text-slate-100">
      {/* Ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-blue-600/15 blur-[120px]" />
        <div className="absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-indigo-500/15 blur-[120px]" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-cyan-500/10 blur-[120px]" />
      </div>

      {/* Slim urgent call banner */}
      <Link
        href="/playbook#on-call-now"
        className="block border-b border-red-500/30 bg-gradient-to-r from-red-950/90 via-red-900/90 to-rose-950/90 px-4 py-1.5 text-red-100 transition hover:brightness-110"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium">
            <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-red-400" />
            <PhoneCall className="h-3.5 w-3.5 shrink-0 text-red-300" />
            <span>
              On a suspicious call right now? Tap here for immediate steps.
            </span>
          </div>
          <span className="shrink-0 rounded-md bg-red-500/25 px-2 py-0.5 text-[11px] font-semibold text-red-200 ring-1 ring-red-400/40">
            Urgent Help →
          </span>
        </div>
      </Link>

      {/* Sticky Glass Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060913]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-base font-bold tracking-tight text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span>BOLSAFE</span>
          </Link>

          {/* 5 Core Features in Nav */}
          <nav className="hidden items-center gap-1 md:flex">
            {NAV_FEATURES.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-white/10 text-white shadow-inner ring-1 ring-white/15"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/caller-console"
              className="hidden items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10 sm:inline-flex"
            >
              <Radio className="h-3.5 w-3.5 text-rose-400" />
              Live Demo
            </Link>

            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex items-center justify-center rounded-lg border border-white/15 bg-white/5 p-1.5 text-slate-200 hover:bg-white/10 md:hidden"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileOpen && (
          <nav className="border-t border-white/10 bg-[#090d1a] px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              {NAV_FEATURES.map((item) => {
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-lg px-3 py-2 text-xs font-medium ${
                      active
                        ? "bg-white/10 text-white"
                        : "text-slate-300 hover:bg-white/5"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/caller-console"
                className="rounded-lg px-3 py-2 text-xs font-medium text-rose-300 hover:bg-white/5"
              >
                Live Caller Console
              </Link>
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        {children}
      </main>

      {/* Sleek Glass Footer */}
      <footer className="border-t border-white/10 bg-[#050710]/90 px-4 py-6 text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 text-xs sm:flex-row sm:items-center">
          <div className="max-w-xl space-y-1">
            <p className="font-semibold text-slate-200">
              BOLSAFE — AI Scam Protection Platform
            </p>
            <p>
              AI assessments are guidance only and are not legal proof of fraud
              or a guarantee of safety. Always verify directly through official
              channels.
            </p>
          </div>
          <div className="shrink-0 space-y-1 text-left sm:text-right">
            <p className="font-semibold text-slate-200">
              India Cyber Helpline:{" "}
              <span className="text-rose-400">1930</span>
            </p>
            <p className="space-x-2">
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noreferrer"
                className="text-blue-400 hover:underline"
              >
                cybercrime.gov.in
              </a>
              <span>•</span>
              <a
                href="https://sancharsaathi.gov.in"
                target="_blank"
                rel="noreferrer"
                className="text-blue-400 hover:underline"
              >
                sancharsaathi.gov.in
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
