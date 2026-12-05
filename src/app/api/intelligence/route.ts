import { NextRequest, NextResponse } from "next/server";
import {
  SEED_OFFICIAL_CLAIMS,
  SEED_REPORTS,
  SEED_SCAM_SCRIPTS,
} from "@/data/seed-data";
import {
  embedText,
  extractIdentifiersAndClaims,
  groundedAdvisorySearch,
} from "@/lib/gemini";
import {
  checkPhoneSignals,
  checkUpiSignals,
  hashIdentifier,
} from "@/lib/identifiers";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import { inspectUrlsInParallel } from "@/lib/url-checks";
import type { EvidenceCard, IdentifierType } from "@/types/bolsafe";

function tokenSimilarity(a: string, b: string): number {
  const wordsA = new Set(
    a
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2)
  );
  const wordsB = new Set(
    b
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2)
  );
  if (wordsA.size === 0 || wordsB.size === 0) return 0;
  let overlap = 0;
  for (const w of wordsA) {
    if (wordsB.has(w)) overlap++;
  }
  return overlap / Math.sqrt(wordsA.size * wordsB.size);
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { query?: string };
    const query = (body.query || "").trim();

    if (!query) {
      return NextResponse.json(
        { error: "Please enter a phone number, UPI ID, link, or message." },
        { status: 400 }
      );
    }

    // Step 1: Extract identifiers and claims
    const { extracted, fallbackUsed } = await extractIdentifiersAndClaims(query);
    const supabase = getSupabaseAdminClient();

    // Build candidate hashes for exact lookup
    const candidates: Array<{ type: IdentifierType; raw: string; hash: string }> =
      [];
    for (const p of extracted.phones) {
      candidates.push({
        type: "phone",
        raw: p,
        hash: hashIdentifier("phone", p),
      });
    }
    for (const u of extracted.upis) {
      candidates.push({
        type: "upi",
        raw: u,
        hash: hashIdentifier("upi", u),
      });
    }
    for (const url of extracted.urls) {
      candidates.push({
        type: "url",
        raw: url,
        hash: hashIdentifier("url", url),
      });
    }
    for (const org of extracted.orgs) {
      candidates.push({
        type: "org",
        raw: org,
        hash: hashIdentifier("org", org),
      });
    }

    // Step 2: Run layers A, B, C, D, E in parallel
    const layerA = async (): Promise<EvidenceCard[]> => {
      if (candidates.length === 0) return [];
      const hashes = candidates.map((c) => c.hash);
      const cards: EvidenceCard[] = [];

      if (supabase) {
        const { data } = await supabase
          .from("reports")
          .select(
            "identifier_type, identifier_masked, scam_category, script_excerpt, source, created_at"
          )
          .in("identifier_hash", hashes)
          .limit(5);

        if (data && data.length > 0) {
          for (const row of data) {
            cards.push({
              tier: "red",
              title: `Exact match reported (${row.identifier_type.toUpperCase()}: ${row.identifier_masked})`,
              description: `${row.scam_category} — ${row.script_excerpt}`,
              source_name:
                row.source === "seed"
                  ? "BOLSAFE Seed Database (Demo data)"
                  : "BOLSAFE Community Report",
              source_url: "https://cybercrime.gov.in",
              source_date: String(row.created_at).slice(0, 10),
              match_type: "Exact Identifier Match",
              is_demo_data: row.source === "seed",
            });
          }
          return cards;
        }
      }

      // Fallback to local seed reports if DB not configured/seeded
      const hashSet = new Set(hashes);
      for (const rep of SEED_REPORTS) {
        if (hashSet.has(hashIdentifier(rep.identifier_type, rep.raw_identifier))) {
          cards.push({
            tier: "red",
            title: `Exact match reported (${rep.identifier_type.toUpperCase()}: ${rep.identifier_masked})`,
            description: `${rep.scam_category} — ${rep.script_excerpt}`,
            source_name: rep.source_name,
            source_url: rep.source_url,
            source_date: rep.source_date,
            match_type: "Exact Identifier Match",
            is_demo_data: true,
          });
        }
      }
      return cards;
    };

    const layerB = async (): Promise<EvidenceCard[]> => {
      if (query.length < 18) return [];
      const cards: EvidenceCard[] = [];
      const embedding = await embedText(query);

      if (supabase && embedding) {
        const { data } = await supabase.rpc("match_scam_scripts", {
          query_embedding: embedding,
          match_count: 3,
        });
        if (Array.isArray(data) && data.length > 0) {
          for (const row of data) {
            const pct = Math.round(Number(row.similarity || 0) * 100);
            if (pct >= 55) {
              cards.push({
                tier: "orange",
                title: `Strong pattern match (${pct}% similar) — ${row.category}`,
                description: row.script_text,
                source_name: row.source_name,
                source_url: row.source_url,
                source_date: row.source_date,
                match_type: "Vector Script Similarity",
                similarity_pct: pct,
              });
            }
          }
          if (cards.length > 0) return cards;
        }
      }

      // Local lexical similarity fallback
      const scored = SEED_SCAM_SCRIPTS.map((s) => ({
        script: s,
        sim: tokenSimilarity(query, s.script_text),
      }))
        .filter((x) => x.sim >= 0.25)
        .sort((a, b) => b.sim - a.sim)
        .slice(0, 3);

      for (const item of scored) {
        const pct = Math.min(95, Math.round(item.sim * 100 + 25));
        cards.push({
          tier: "orange",
          title: `Strong pattern match (${pct}% similar) — ${item.script.category}`,
          description: item.script.script_text,
          source_name: item.script.source_name,
          source_url: item.script.source_url,
          source_date: item.script.source_date,
          match_type: "Pattern Similarity Match",
          similarity_pct: pct,
        });
      }
      return cards;
    };

    const layerC = async (): Promise<EvidenceCard[]> => {
      const cards: EvidenceCard[] = [];
      const urlSignals = await inspectUrlsInParallel(extracted.urls, query);
      for (const u of urlSignals) {
        if (u.warnings.length > 0) {
          cards.push({
            tier: "yellow",
            title: `Suspicious link signals: ${u.domain}`,
            description: u.warnings.join(" "),
            source_name: "BOLSAFE Technical URL Inspector",
            source_date: new Date().toISOString().slice(0, 10),
            match_type: "Technical URL Check",
          });
        }
      }
      for (const p of extracted.phones) {
        const sig = checkPhoneSignals(p, extracted.orgs);
        if (sig) {
          cards.push({
            tier: "yellow",
            title: `Suspicious phone number signals: ${p}`,
            description: sig.warnings.join(" "),
            source_name: "BOLSAFE Phone Format Check",
            source_date: new Date().toISOString().slice(0, 10),
            match_type: "Technical Phone Check",
          });
        }
      }
      for (const upi of extracted.upis) {
        const sig = checkUpiSignals(upi, extracted.orgs);
        if (sig) {
          cards.push({
            tier: "yellow",
            title: `Suspicious UPI signals: ${upi}`,
            description: sig.warnings.join(" "),
            source_name: "BOLSAFE UPI Handle Check",
            source_date: new Date().toISOString().slice(0, 10),
            match_type: "Technical UPI Check",
          });
        }
      }
      return cards;
    };

    const layerD = async (): Promise<EvidenceCard[]> => {
      const cards: EvidenceCard[] = [];
      let claims = SEED_OFFICIAL_CLAIMS;

      if (supabase) {
        const { data } = await supabase
          .from("official_claims")
          .select(
            "id, org, claim_pattern, fact_statement, source_name, source_url, source_date"
          );
        if (data && data.length > 0) {
          claims = data;
        }
      }

      const combinedText = `${query} ${extracted.orgs.join(" ")} ${extracted.demands.join(" ")}`.toLowerCase();
      for (const c of claims) {
        try {
          const regex = new RegExp(c.claim_pattern, "i");
          if (regex.test(combinedText)) {
            cards.push({
              tier: "orange",
              title: `Official Fact Check: ${c.org}`,
              description: c.fact_statement,
              source_name: c.source_name,
              source_url: c.source_url,
              source_date: c.source_date,
              match_type: "Official Claim Verification",
            });
          }
        } catch {
          // ignore malformed regex
        }
      }
      return cards.slice(0, 3);
    };

    const layerE = async (): Promise<EvidenceCard[]> => {
      const advisories = await groundedAdvisorySearch(query);
      return advisories.map((adv) => ({
        tier: "yellow" as const,
        title: `Public Advisory: ${adv.title}`,
        description: adv.summary,
        source_name: "Google Search Grounded Advisory",
        source_url: adv.source_url,
        source_date: adv.source_date,
        match_type: "Grounded Web Search",
      }));
    };

    const [cardsA, cardsB, cardsC, cardsD, cardsE] = await Promise.all([
      layerA(),
      layerB(),
      layerC(),
      layerD(),
      layerE(),
    ]);

    const cards: EvidenceCard[] = [
      ...cardsA,
      ...cardsB,
      ...cardsD,
      ...cardsC,
      ...cardsE,
    ];

    if (cards.length === 0) {
      cards.push({
        tier: "grey",
        title: "No public evidence found - this does NOT mean it is safe",
        description:
          "Scammers frequently change phone numbers, UPI IDs, and links. Always verify independently through an official website or helpline.",
        source_name: "BOLSAFE Verification Engine",
        source_date: new Date().toISOString().slice(0, 10),
        match_type: "No Match Found",
      });
    }

    return NextResponse.json({
      extracted,
      cards,
      fallback_used: fallbackUsed,
    });
  } catch (err) {
    console.error("/api/intelligence error:", err);
    return NextResponse.json(
      { error: "Intelligence check failed. Please try again." },
      { status: 500 }
    );
  }
}
