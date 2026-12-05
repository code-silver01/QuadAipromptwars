import type { RiskLevel } from "@/types/bolsafe";

interface WeightedRule {
  id: string;
  tactic: string;
  weight: number;
  pattern: RegExp;
  explanation: string;
  suggestedReply: string;
}

const WHISPER_RULES: WeightedRule[] = [
  {
    id: "authority_impersonation",
    tactic: "Authority Impersonation",
    weight: 3,
    pattern:
      /\b(cbi|crime branch|mumbai police|delhi police|enforcement directorate|ed officer|narcotics|customs|trai|rbi|supreme court|warrant|digital arrest)\b/i,
    explanation:
      "Caller claims to be a police, CBI, or government officer to scare you.",
    suggestedReply:
      "I will verify this by calling the official local police station myself. Goodbye.",
  },
  {
    id: "isolation",
    tactic: "Isolation / Secrecy",
    weight: 3,
    pattern:
      /\b(don'?t tell|do not tell|don'?t inform|do not disconnect|stay on (?:the )?(?:call|video)|don'?t call anyone|confidential|secret investigation|lock the door)\b/i,
    explanation:
      "Caller is trying to stop you from talking to family or disconnecting.",
    suggestedReply:
      "I never stay on secret calls. I am hanging up to speak with my family.",
  },
  {
    id: "otp_pin",
    tactic: "OTP / PIN Request",
    weight: 4,
    pattern:
      /\b(otp|one time password|upi pin|atm pin|cvv|mpin|netbanking password|verification code)\b/i,
    explanation:
      "Caller is asking for a secret OTP or PIN. Real banks never ask for this.",
    suggestedReply:
      "I do not share OTPs or PINs with anyone on a phone call.",
  },
  {
    id: "remote_access",
    tactic: "Remote Access / App Install",
    weight: 4,
    pattern:
      /\b(anydesk|teamviewer|quicksupport|rustdesk|screen share|download apk|install (?:this|the) app)\b/i,
    explanation:
      "Caller wants you to install a screen-sharing app that lets them control your phone.",
    suggestedReply:
      "I will not install any app or share my screen. I will visit my bank branch.",
  },
  {
    id: "payment_demand",
    tactic: "Urgent Payment / Verification Deposit",
    weight: 3,
    pattern:
      /\b(transfer|send money|upi|verification account|safe account|security deposit|clearance fee|pay (?:the )?(?:fine|fee|penalty)|rs\.?\s*\d{3,})\b/i,
    explanation:
      "Caller is demanding money or a 'verification deposit'. Police and RBI never do this.",
    suggestedReply:
      "I will not send any money over a phone call.",
  },
  {
    id: "urgency",
    tactic: "Artificial Urgency",
    weight: 2,
    pattern:
      /\b(immediately|within \d+ (?:minutes|hours)|right now|account (?:will be )?blocked|sim (?:will be )?disconnected|arrested today)\b/i,
    explanation:
      "Caller is rushing you so you do not have time to think or check.",
    suggestedReply:
      "I do not make urgent decisions on phone calls. Goodbye.",
  },
];

const RISK_ORDER: Record<RiskLevel, number> = {
  low: 0,
  medium: 1,
  high: 2,
};

export function maxRisk(a: RiskLevel, b: RiskLevel): RiskLevel {
  return RISK_ORDER[a] >= RISK_ORDER[b] ? a : b;
}

export function evaluateWhisperRules(transcriptWindow: string): {
  risk_level: RiskLevel;
  rule_score: number;
  matched: WeightedRule[];
} {
  const matched = WHISPER_RULES.filter((r) => r.pattern.test(transcriptWindow));
  const rule_score = matched.reduce((sum, r) => sum + r.weight, 0);

  let risk_level: RiskLevel = "low";
  if (rule_score >= 5 || matched.some((m) => m.weight >= 4)) {
    risk_level = "high";
  } else if (rule_score >= 2) {
    risk_level = "medium";
  }

  return { risk_level, rule_score, matched };
}
