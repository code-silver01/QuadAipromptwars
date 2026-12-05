import { notFound } from "next/navigation";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import type { ShareLevel } from "@/types/bolsafe";

export default async function SharedCasePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const admin = getSupabaseAdminClient();

  if (!admin) {
    return (
      <div className="glass-card mx-auto max-w-2xl rounded-2xl p-6">
        <h1 className="text-xl font-bold text-white">Shared Case Unavailable</h1>
        <p className="mt-2 text-sm text-slate-300">
          Supabase is not configured in this environment.
        </p>
      </div>
    );
  }

  const { data: share } = await admin
    .from("case_shares")
    .select("*")
    .eq("token", token)
    .maybeSingle();

  if (!share) {
    notFound();
  }

  if (new Date(share.expires_at).getTime() < Date.now()) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-amber-500/40 bg-amber-950/30 p-6">
        <h1 className="text-xl font-bold text-white">
          This share link has expired
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          For privacy, BOLSAFE trusted-contact links expire automatically after
          48 hours. Ask your family member to send a fresh alert if needed.
        </p>
      </div>
    );
  }

  const { data: caseRow } = await admin
    .from("cases")
    .select("*")
    .eq("id", share.case_id)
    .single();

  if (!caseRow) {
    notFound();
  }

  const shareLevel = share.share_level as ShareLevel;
  const allowTranscript =
    shareLevel === "transcript" || shareLevel === "recording";
  const allowRecording = shareLevel === "recording";

  const events = allowTranscript
    ? (
        await admin
          .from("case_events")
          .select("*")
          .eq("case_id", share.case_id)
          .order("ts", { ascending: true })
      ).data || []
    : [];

  const evidence = allowRecording
    ? (
        await admin
          .from("evidence")
          .select("id, kind, text_content, created_at")
          .eq("case_id", share.case_id)
      ).data || []
    : [];

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="rounded-2xl border border-blue-500/30 bg-blue-950/30 p-4 text-xs font-medium text-blue-200">
        Read-only Trusted Contact View • Access level:{" "}
        <span className="uppercase">{shareLevel}</span> • Expires{" "}
        {new Date(share.expires_at).toLocaleString()}
      </div>

      <section className="glass-card space-y-3 rounded-2xl p-6">
        <h1 className="text-2xl font-bold text-white">{caseRow.title}</h1>
        <p className="text-sm text-slate-300">
          Category: <strong className="text-white">{caseRow.scam_category}</strong>{" "}
          • Risk:{" "}
          <strong className="uppercase text-white">{caseRow.risk_level}</strong>
        </p>
        {caseRow.summary && (
          <div className="rounded-xl bg-white/5 p-4 text-sm text-slate-200 ring-1 ring-white/10">
            {caseRow.summary}
          </div>
        )}
      </section>

      {allowTranscript && (
        <section className="glass-card space-y-3 rounded-2xl p-6">
          <h2 className="text-base font-bold text-white">
            Timeline &amp; Transcripts
          </h2>
          {events.length === 0 ? (
            <p className="text-xs text-slate-400">No events recorded.</p>
          ) : (
            events.map((ev) => (
              <div
                key={ev.id}
                className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10"
              >
                <p className="text-[11px] font-semibold uppercase text-slate-400">
                  {ev.type} • {new Date(ev.ts).toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-slate-200 sm:text-sm">
                  {typeof ev.payload?.text === "string"
                    ? ev.payload.text
                    : JSON.stringify(ev.payload)}
                </p>
              </div>
            ))
          )}
        </section>
      )}

      {allowRecording && (
        <section className="glass-card space-y-3 rounded-2xl p-6">
          <h2 className="text-base font-bold text-white">
            Saved Evidence References
          </h2>
          {evidence.length === 0 ? (
            <p className="text-xs text-slate-400">No evidence items saved.</p>
          ) : (
            evidence.map((item) => (
              <div
                key={item.id}
                className="rounded-xl bg-white/5 p-3 text-xs text-slate-200 ring-1 ring-white/10"
              >
                <strong className="uppercase text-slate-400">
                  [{item.kind}]
                </strong>{" "}
                {item.text_content || "Uploaded file"}
              </div>
            ))
          )}
        </section>
      )}
    </div>
  );
}
