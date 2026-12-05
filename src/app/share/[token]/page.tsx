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
      <div className="rounded-2xl border border-slate-300 bg-white p-6">
        <h1 className="text-2xl font-bold">Shared Case Unavailable</h1>
        <p className="mt-2 text-lg text-slate-700">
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
      <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-6">
        <h1 className="text-2xl font-bold text-slate-950">
          This share link has expired
        </h1>
        <p className="mt-2 text-lg text-slate-800">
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
    <div className="space-y-6">
      <div className="rounded-2xl border border-blue-300 bg-blue-50 p-4 text-base font-semibold text-blue-950">
        Read-only Trusted Contact View • Access level:{" "}
        <span className="uppercase">{shareLevel}</span> • Expires{" "}
        {new Date(share.expires_at).toLocaleString()}
      </div>

      <section className="space-y-3 rounded-2xl border-2 border-slate-300 bg-white p-6">
        <h1 className="text-3xl font-extrabold text-slate-950">
          {caseRow.title}
        </h1>
        <p className="text-lg text-slate-800">
          Category: <strong>{caseRow.scam_category}</strong> • Risk:{" "}
          <strong className="uppercase">{caseRow.risk_level}</strong>
        </p>
        {caseRow.summary && (
          <div className="rounded-xl bg-slate-100 p-4 text-lg text-slate-900">
            {caseRow.summary}
          </div>
        )}
      </section>

      {allowTranscript && (
        <section className="space-y-3 rounded-2xl border-2 border-slate-300 bg-white p-6">
          <h2 className="text-2xl font-bold text-slate-950">
            Timeline & Transcripts
          </h2>
          {events.length === 0 ? (
            <p className="text-base text-slate-600">No events recorded.</p>
          ) : (
            events.map((ev) => (
              <div
                key={ev.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3"
              >
                <p className="text-sm font-bold uppercase text-slate-600">
                  {ev.type} • {new Date(ev.ts).toLocaleString()}
                </p>
                <p className="mt-1 text-base text-slate-900">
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
        <section className="space-y-3 rounded-2xl border-2 border-slate-300 bg-white p-6">
          <h2 className="text-2xl font-bold text-slate-950">
            Saved Evidence References
          </h2>
          {evidence.length === 0 ? (
            <p className="text-base text-slate-600">No evidence items saved.</p>
          ) : (
            evidence.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 p-3 text-base"
              >
                <strong className="uppercase">[{item.kind}]</strong>{" "}
                {item.text_content || "Uploaded file"}
              </div>
            ))
          )}
        </section>
      )}
    </div>
  );
}
