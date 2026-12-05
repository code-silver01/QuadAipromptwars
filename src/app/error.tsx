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
    <div className="mx-auto max-w-xl rounded-2xl border-2 border-red-300 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3 text-red-700">
        <AlertTriangle className="h-8 w-8 shrink-0" />
        <h1 className="text-2xl font-bold">Something went wrong</h1>
      </div>
      <p className="mt-3 text-slate-800">
        Do not worry — your device is fine. Please try again or return to the
        home screen.
      </p>
      {error?.message && (
        <p className="mt-2 rounded-lg bg-slate-100 p-3 text-sm text-slate-700">
          {error.message}
        </p>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-lg font-semibold text-white hover:bg-slate-800"
        >
          <RotateCcw className="h-5 w-5" />
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex items-center rounded-xl border-2 border-slate-300 bg-white px-5 py-3 text-lg font-semibold text-slate-900 hover:bg-slate-100"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
