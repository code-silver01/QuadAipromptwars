import crypto from "crypto";
import type { IdentifierType } from "@/types/bolsafe";

export function normalizeIdentifier(type: IdentifierType, raw: string): string {
  const trimmed = raw.trim();
  if (type === "phone") {
    const digits = trimmed.replace(/\D/g, "");
    if (digits.length === 10) return `+91${digits}`;
    if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
    return `+${digits}`;
  }
  if (type === "upi") {
    return trimmed.toLowerCase();
  }
  if (type === "url") {
    try {
      const withProto = /^https?:\/\//i.test(trimmed)
        ? trimmed
        : `https://${trimmed}`;
      const parsed = new URL(withProto);
      return `${parsed.hostname.toLowerCase()}${parsed.pathname === "/" ? "" : parsed.pathname}`;
    } catch {
      return trimmed.toLowerCase();
    }
  }
  return trimmed.toLowerCase().replace(/\s+/g, " ");
}

export function hashIdentifier(type: IdentifierType, raw: string): string {
  const normalized = normalizeIdentifier(type, raw);
  return crypto.createHash("sha256").update(`${type}:${normalized}`).digest("hex");
}

export function maskIdentifier(type: IdentifierType, raw: string): string {
  const trimmed = raw.trim();
  if (type === "phone") {
    const digits = trimmed.replace(/\D/g, "");
    if (digits.length <= 4) return "****";
    return `${digits.slice(0, 2)}******${digits.slice(-2)}`;
  }
  if (type === "upi") {
    const [user, handle] = trimmed.split("@");
    if (!handle) return "***";
    const visible = user.slice(0, 2);
    return `${visible}***@${handle}`;
  }
  if (type === "url") {
    try {
      const withProto = /^https?:\/\//i.test(trimmed)
        ? trimmed
        : `https://${trimmed}`;
      const u = new URL(withProto);
      return u.hostname;
    } catch {
      return trimmed.slice(0, 24);
    }
  }
  return trimmed.slice(0, 40);
}

export interface TechnicalIdentifierSignal {
  identifier: string;
  type: "phone" | "upi";
  warnings: string[];
}

const KNOWN_UPI_HANDLES = new Set([
  "okaxis",
  "okhdfcbank",
  "okicici",
  "oksbi",
  "ybl",
  "ibl",
  "axl",
  "paytm",
  "ptyes",
  "ptaxis",
  "pthdfc",
  "ptsbi",
  "apl",
  "upi",
  "sbi",
  "icici",
  "hdfcbank",
  "axisbank",
  "kotak",
  "indus",
  "federal",
  "barodampay",
  "airtel",
  "jio",
]);

export function checkPhoneSignals(
  phone: string,
  claimedOrgs: string[]
): TechnicalIdentifierSignal | null {
  const warnings: string[] = [];
  const cleaned = phone.trim();
  const digits = cleaned.replace(/\D/g, "");

  const claimsIndianAuthority = claimedOrgs.some((org) =>
    /police|cbi|ed|trai|rbi|customs|income tax|aadhaar|uidai|sbi|hdfc|icici|india post|court/i.test(
      org
    )
  );

  if (cleaned.startsWith("+") && !cleaned.startsWith("+91")) {
    warnings.push(
      `International prefix (${cleaned.slice(0, 4)}) — Indian authorities and banks do not call from foreign numbers.${
        claimsIndianAuthority ? " Claimed Indian authority mismatch." : ""
      }`
    );
  } else if (digits.length < 10 || digits.length > 13) {
    warnings.push(
      `Unusual phone number length (${digits.length} digits) — possible VoIP or spoofed caller ID.`
    );
  }

  if (/^(\+?91)?[0-5]/.test(cleaned.replace(/\s+/g, "")) && digits.length === 10) {
    warnings.push(
      "Starts with digits 0-5 instead of standard Indian mobile prefixes (6-9); may be VoIP or virtual number."
    );
  }

  if (warnings.length === 0) return null;
  return { identifier: phone, type: "phone", warnings };
}

export function checkUpiSignals(
  upi: string,
  claimedOrgs: string[]
): TechnicalIdentifierSignal | null {
  const warnings: string[] = [];
  const lower = upi.trim().toLowerCase();
  const parts = lower.split("@");

  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    warnings.push("Malformed UPI ID format.");
  } else {
    const [user, handle] = parts;
    if (!KNOWN_UPI_HANDLES.has(handle)) {
      warnings.push(
        `Uncommon UPI handle "@${handle}" — verify carefully before sending money.`
      );
    }
    if (
      /police|cbi|rbi|customs|court|fine|penalty|kyc|verify|support|refund/i.test(
        user
      ) ||
      claimedOrgs.length > 0
    ) {
      warnings.push(
        "Government agencies, police, and banks NEVER collect fines, fees, or verification payments via personal UPI IDs."
      );
    }
  }

  if (warnings.length === 0) return null;
  return { identifier: upi, type: "upi", warnings };
}
