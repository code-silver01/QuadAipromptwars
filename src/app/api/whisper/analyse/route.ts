import { NextRequest, NextResponse } from "next/server";
import { analyseWhisperWindow } from "@/lib/gemini";
import { evaluateWhisperRules, maxRisk } from "@/lib/whisper";
import type { RiskLevel, WhisperAnalysisResponse } from "@/types/bolsafe";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      transcript_window?: string;
      previous_risk?: RiskLevel;
    };

    const transcriptWindow = (body.transcript_window || "").trim();
    if (!transcriptWindow) {
      return NextResponse.json(
        { error: "transcript_window is required." },
        { status: 400 }
      );
    }

    const previousRisk: RiskLevel = body.previous_risk || "low";

    // Run rule-based engine and Gemini pass in parallel
    const ruleResult = evaluateWhisperRules(transcriptWindow);
    const geminiResult = await analyseWhisperWindow(transcriptWindow);

    const combinedRisk = maxRisk(
      previousRisk,
      maxRisk(ruleResult.risk_level, geminiResult?.risk_level || "low")
    );

    const topRule = ruleResult.matched[0];
    const response: WhisperAnalysisResponse = {
      risk_level: combinedRisk,
      detected_pattern:
        geminiResult?.detected_pattern ||
        topRule?.id ||
        "no_clear_scam_pattern",
      tactic:
        geminiResult?.tactic ||
        topRule?.tactic ||
        "Stay cautious — verify caller identity",
      explanation:
        geminiResult?.explanation ||
        topRule?.explanation ||
        "No obvious scam keywords in this snippet. Still verify independently before sharing details.",
      suggested_reply:
        geminiResult?.suggested_reply ||
        topRule?.suggestedReply ||
        "I will verify this through the official number and call back.",
      rule_score: ruleResult.rule_score,
      fallback_used: !geminiResult,
    };

    return NextResponse.json(response);
  } catch (err) {
    console.error("POST /api/whisper/analyse error:", err);
    return NextResponse.json(
      { error: "Failed to analyse transcript window." },
      { status: 500 }
    );
  }
}
