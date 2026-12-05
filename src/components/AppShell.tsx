"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, PhoneCall, ShieldCheck, X } from "lucide-react";
import { ensureAnonymousSession } from "@/lib/supabase/client";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/analyse", label: "Analyser" },
  { href: "/intelligence", label: "Intelligence" },
  { href: "/cases", label: "Cases" },
  { href: "/trusted", label: "Trusted Contact" },
  { href: "/playbook", label: "Playbook" },
  { href: "/caller-console", label: "Caller Console" },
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
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* Slim urgent call banner */}
      <Link
        href="/playbook#on-call-now"
        className="block bg-red-700 px-4 py-2 text-white transition hover:bg-red-800"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium sm:text-sm">
            <PhoneCall className="h-4 w-4 shrink-0" />
            <span>
              On a suspicious call right now? Get immediate step-by-step help.
            </span>
          </div>
          <span className="shrink-0 rounded-md bg-white/95 px-2.5 py-0.5 text-xs font-bold text-red-700">
            Immediate Help
          </span>
        </div>
      </Link>

      {/* Sticky Professional Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-950"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-700 text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span>BOLSAFE</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    active
                      ? "bg-blue-50 text-blue-700 font-semibold"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileOpen && (
          <nav className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-lg px-3 py-2 text-sm font-medium ${
                      active
                        ? "bg-blue-50 text-blue-700 font-semibold"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
        {children}
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-slate-200 bg-white px-4 py-6 text-slate-600">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 text-xs sm:flex-row sm:items-center sm:text-sm">
          <div className="max-w-2xl space-y-1">
            <p className="font-semibold text-slate-900">
              BOLSAFE — AI Scam Protection Platform
            </p>
            <p>
              AI assessments are guidance only and are not legal proof of fraud
              or a guarantee of safety. Always verify through official bank or
              government channels.
            </p>
          </div>
          <div className="shrink-0 space-y-1 text-left sm:text-right">
            <p className="font-semibold text-slate-900">
              India Cyber Helpline:{" "}
              <span className="text-red-700">1930</span>
            </p>
            <p>
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noreferrer"
                className="text-blue-700 hover:underline"
              >
                cybercrime.gov.in
              </a>{" "}
              •{" "}
              <a
                href="https://sancharsaathi.gov.in"
                target="_blank"
                rel="noreferrer"
                className="text-blue-700 hover:underline"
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
