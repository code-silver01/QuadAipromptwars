export type RiskLevel = "low" | "medium" | "high";

export type AskType =
  | "otp"
  | "pin"
  | "money"
  | "personal_info"
  | "app_install"
  | "link_click";

export interface DetectedTactic {
  name: string;
  evidence_quote: string;
  explanation: string;
}

export interface UrlCheckSignal {
  url: string;
  domain: string;
  safeBrowsingStatus: "flagged" | "clean" | "unchecked";
  safeBrowsingDetail?: string;
  domainAgeDays: number | null;
  isNewDomain: boolean;
  isPunycode: boolean;
  lookalikeTarget: string | null;
  claimsGovWithoutOfficialTld: boolean;
  warnings: string[];
}

export interface ScamAnalysisResult {
  risk: RiskLevel;
  category: string;
  tactics: DetectedTactic[];
  asks: AskType[];
  claimed_identity: string;
  next_steps: string[];
  confidence: number;
  url_signals?: UrlCheckSignal[];
  fallback_used?: boolean;
  notice?: string;
}

export type IdentifierType = "phone" | "upi" | "url" | "org";

export type EvidenceTier = "red" | "orange" | "yellow" | "grey";

export interface EvidenceCard {
  tier: EvidenceTier;
  title: string;
  description: string;
  source_name: string;
  source_url?: string;
  source_date: string;
  match_type: string;
  is_demo_data?: boolean;
  similarity_pct?: number;
}

export interface ExtractedIdentifiers {
  phones: string[];
  upis: string[];
  urls: string[];
  orgs: string[];
  demands: string[];
  script_excerpt: string;
}

export interface IntelligenceResponse {
  extracted: ExtractedIdentifiers;
  cards: EvidenceCard[];
  fallback_used?: boolean;
  notice?: string;
}

export type CaseEventType =
  | "transcript"
  | "whisper"
  | "analysis"
  | "note"
  | "alert";

export interface CaseRecord {
  id: string;
  owner: string;
  title: string;
  scam_category: string;
  risk_level: RiskLevel;
  summary: string | null;
  tactics: DetectedTactic[];
  created_at: string;
}

export interface CaseEventRecord {
  id: string;
  case_id: string;
  type: CaseEventType;
  payload: Record<string, unknown>;
  ts: string;
}

export type EvidenceKind =
  | "screenshot"
  | "url"
  | "chat"
  | "receipt"
  | "audio";

export interface EvidenceRecord {
  id: string;
  case_id: string;
  kind: EvidenceKind;
  storage_path: string | null;
  text_content: string | null;
  signed_url?: string | null;
  created_at: string;
}

export type ShareLevel = "summary" | "transcript" | "recording";

export interface TrustedContactRecord {
  id: string;
  owner: string;
  name: string;
  phone: string;
  relationship: string;
  share_level: ShareLevel;
  created_at?: string;
}

export interface WhisperAnalysisResponse {
  risk_level: RiskLevel;
  detected_pattern: string;
  tactic: string;
  explanation: string;
  suggested_reply: string;
  rule_score: number;
  fallback_used?: boolean;
}
