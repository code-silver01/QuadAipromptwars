"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PhoneCall, ShieldAlert, Home, UserCheck } from "lucide-react";
import { ensureAnonymousSession } from "@/lib/supabase/client";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    void ensureAnonymousSession();
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      {/* Persistent red urgent call banner */}
      <Link
        href="/playbook#on-call-now"
        className="block bg-red-700 px-4 py-3 text-white shadow-sm transition hover:bg-red-800"
      >
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <PhoneCall className="h-6 w-6 shrink-0 animate-pulse" />
            <span className="text-base font-bold sm:text-lg">
              I&apos;m on a suspicious call right now — Tap for immediate steps
            </span>
          </div>
          <span className="shrink-0 rounded-lg bg-white px-3 py-1 text-sm font-extrabold text-red-700">
            GET HELP
          </span>
        </div>
      </Link>

      {/* Top Navigation */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link
            href="/"
            className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-950"
          >
            <ShieldAlert className="h-7 w-7 text-blue-700" />
            <span>BOLSAFE</span>
          </Link>

          <nav className="flex flex-wrap items-center gap-2 text-base font-semibold">
            {pathname !== "/" && (
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-slate-900 hover:bg-slate-100"
              >
                <Home className="h-4 w-4" />
                Home
              </Link>
            )}
            <Link
              href="/trusted"
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-blue-900 hover:bg-blue-100"
            >
              <UserCheck className="h-4 w-4" />
              Trusted Contact
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:py-8">
        {children}
      </main>

      {/* Persistent Footer Disclaimer */}
      <footer className="border-t border-slate-200 bg-slate-100 px-4 py-6 text-slate-700">
        <div className="mx-auto max-w-4xl space-y-2 text-sm sm:text-base">
          <p className="font-semibold text-slate-900">
            Important Safety Notice
          </p>
          <p>
            BOLSAFE helps you spot common scam warning signs. AI results are
            guidance only and are NOT legal proof of fraud or a guarantee of
            safety. Always verify directly using official bank numbers or
            government portals.
          </p>
          <p className="font-semibold text-slate-900">
            National Cyber Crime Helpline:{" "}
            <span className="text-red-700">1930</span> • Report online:{" "}
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              cybercrime.gov.in
            </a>{" "}
            • Suspicious calls/SMS:{" "}
            <a
              href="https://sancharsaathi.gov.in"
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              sancharsaathi.gov.in (Chakshu)
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
