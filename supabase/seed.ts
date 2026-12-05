import { createClient } from "@supabase/supabase-js";
import { GoogleGenAI } from "@google/genai";
import {
  SEED_OFFICIAL_CLAIMS,
  SEED_REPORTS,
  SEED_SCAM_SCRIPTS,
} from "../src/data/seed-data";
import { hashIdentifier } from "../src/lib/identifiers";

async function main() {
  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!supabaseUrl || !serviceKey) {
    console.error(
      "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Set them in .env.local before running seed."
    );
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const embedModel = process.env.GEMINI_EMBED_MODEL?.trim();
  const ai = geminiKey ? new GoogleGenAI({ apiKey: geminiKey }) : null;

  console.log(`Seeding ${SEED_SCAM_SCRIPTS.length} scam_scripts...`);
  for (const script of SEED_SCAM_SCRIPTS) {
    let embedding: number[] | null = null;
    if (ai && embedModel) {
      try {
        const res = await ai.models.embedContent({
          model: embedModel,
          contents: script.script_text,
        });
        embedding = res.embeddings?.[0]?.values || null;
      } catch {
        embedding = null;
      }
    }

    const { error } = await supabase.from("scam_scripts").insert({
      category: script.category,
      script_text: script.script_text,
      embedding,
      source_name: script.source_name,
      source_url: script.source_url,
      source_date: script.source_date,
    });
    if (error) console.error("Error inserting script:", script.id, error.message);
  }

  console.log(`Seeding ${SEED_OFFICIAL_CLAIMS.length} official_claims...`);
  const { error: claimsError } = await supabase.from("official_claims").insert(
    SEED_OFFICIAL_CLAIMS.map((c) => ({
      org: c.org,
      claim_pattern: c.claim_pattern,
      fact_statement: c.fact_statement,
      source_name: c.source_name,
      source_url: c.source_url,
      source_date: c.source_date,
    }))
  );
  if (claimsError) console.error("Error inserting official_claims:", claimsError.message);

  console.log(`Seeding ${SEED_REPORTS.length} reports...`);
  const { error: reportsError } = await supabase.from("reports").insert(
    SEED_REPORTS.map((r) => ({
      identifier_type: r.identifier_type,
      identifier_hash: hashIdentifier(r.identifier_type, r.raw_identifier),
      identifier_masked: r.identifier_masked,
      scam_category: r.scam_category,
      script_excerpt: r.script_excerpt,
      source: "seed",
    }))
  );
  if (reportsError) console.error("Error inserting reports:", reportsError.message);

  console.log("Seeding complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
