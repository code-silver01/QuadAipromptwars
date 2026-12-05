"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="glass-card mx-auto max-w-xl rounded-2xl border border-rose-500/40 p-6">
      <div className="flex items-center gap-3 text-rose-400">
        <AlertTriangle className="h-6 w-6 shrink-0" />
        <h1 className="text-xl font-bold text-white">Something went wrong</h1>
      </div>
      <p className="mt-2 text-sm text-slate-300">
        Do not worry — your device is fine. Please try again or return to the
        home screen.
      </p>
      {error?.message && (
        <p className="mt-3 rounded-xl bg-white/5 p-3 text-xs text-slate-400 ring-1 ring-white/10">
          {error.message}
        </p>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-slate-200"
        >
          <RotateCcw className="h-4 w-4" />
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex items-center rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
