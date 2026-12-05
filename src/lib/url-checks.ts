import { getSafeBrowsingKey } from "@/lib/env";
import { isSafeHttpUrl } from "@/lib/validation";
import type { UrlCheckSignal } from "@/types/bolsafe";

const OFFICIAL_DOMAINS = new Set([
  "sbi.co.in",
  "onlinesbi.sbi",
  "hdfcbank.com",
  "icicibank.com",
  "axisbank.com",
  "kotak.com",
  "rbi.org.in",
  "npci.org.in",
  "uidai.gov.in",
  "indiapost.gov.in",
  "cybercrime.gov.in",
  "sancharsaathi.gov.in",
  "incometax.gov.in",
  "epfindia.gov.in",
  "parivahan.gov.in",
  "pib.gov.in",
  "paytm.com",
  "phonepe.com",
]);

const BRAND_LOOKALIKE_KEYWORDS: Array<{ keyword: string; target: string }> = [
  { keyword: "sbi", target: "State Bank of India (sbi.co.in)" },
  { keyword: "onlinesbi", target: "State Bank of India (onlinesbi.sbi)" },
  { keyword: "hdfc", target: "HDFC Bank (hdfcbank.com)" },
  { keyword: "icici", target: "ICICI Bank (icicibank.com)" },
  { keyword: "axisbank", target: "Axis Bank (axisbank.com)" },
  { keyword: "kotak", target: "Kotak Bank (kotak.com)" },
  { keyword: "rbi", target: "Reserve Bank of India (rbi.org.in)" },
  { keyword: "uidai", target: "UIDAI / Aadhaar (uidai.gov.in)" },
  { keyword: "aadhaar", target: "UIDAI / Aadhaar (uidai.gov.in)" },
  { keyword: "indiapost", target: "India Post (indiapost.gov.in)" },
  { keyword: "epfo", target: "EPFO (epfindia.gov.in)" },
  { keyword: "incometax", target: "Income Tax Dept (incometax.gov.in)" },
  { keyword: "parivahan", target: "Parivahan (parivahan.gov.in)" },
  { keyword: "cybercrime", target: "National Cyber Crime Portal (cybercrime.gov.in)" },
  { keyword: "paytm", target: "Paytm (paytm.com)" },
  { keyword: "phonepe", target: "PhonePe (phonepe.com)" },
];

const GOV_CLAIM_KEYWORDS =
  /\b(gov|government|police|cbi|customs|trai|rbi|aadhaar|uidai|court|ministry|epfo|challan|parivahan|incometax)\b/i;

export function extractUrlsFromText(text: string): string[] {
  const matches = text.match(/https?:\/\/[^\s<>"')\]]+|www\.[^\s<>"')\]]+/gi) || [];
  const normalized = new Set<string>();
  for (const m of matches) {
    const cleaned = m.replace(/[.,!?;:]+$/, "");
    const withProto = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
    normalized.add(withProto);
    if (normalized.size >= 5) break;
  }
  return Array.from(normalized);
}

function getRegistrableDomain(hostname: string): string {
  const parts = hostname.toLowerCase().split(".").filter(Boolean);
  if (parts.length <= 2) return parts.join(".");
  const lastTwo = parts.slice(-2).join(".");
  if (["co.in", "gov.in", "nic.in", "org.in", "ac.in", "org.uk", "co.uk"].includes(lastTwo)) {
    return parts.slice(-3).join(".");
  }
  return lastTwo;
}

async function checkSafeBrowsing(
  url: string
): Promise<{ status: "flagged" | "clean" | "unchecked"; detail?: string }> {
  const apiKey = getSafeBrowsingKey();
  if (!apiKey) return { status: "unchecked" };

  try {
    const res = await fetch(
      `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(4000),
        body: JSON.stringify({
          client: { clientId: "bolsafe", clientVersion: "1.0.0" },
          threatInfo: {
            threatTypes: [
              "MALWARE",
              "SOCIAL_ENGINEERING",
              "UNWANTED_SOFTWARE",
              "POTENTIALLY_HARMFUL_APPLICATION",
            ],
            platformTypes: ["ANY_PLATFORM"],
            threatEntryTypes: ["URL"],
            threatEntries: [{ url }],
          },
        }),
      }
    );

    if (!res.ok) return { status: "unchecked" };
    const data = (await res.json()) as { matches?: Array<{ threatType?: string }> };
    if (data.matches && data.matches.length > 0) {
      return {
        status: "flagged",
        detail: data.matches.map((m) => m.threatType).join(", "),
      };
    }
    return { status: "clean" };
  } catch {
    return { status: "unchecked" };
  }
}

async function checkRdapDomainAge(domain: string): Promise<number | null> {
  try {
    const res = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
      signal: AbortSignal.timeout(4000),
      headers: { Accept: "application/rdap+json, application/json" },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      events?: Array<{ eventAction?: string; eventDate?: string }>;
    };
    const regEvent = data.events?.find(
      (e) => e.eventAction === "registration" && e.eventDate
    );
    if (!regEvent?.eventDate) return null;
    const createdMs = Date.parse(regEvent.eventDate);
    if (Number.isNaN(createdMs)) return null;
    return Math.max(0, Math.floor((Date.now() - createdMs) / (1000 * 60 * 60 * 24)));
  } catch {
    return null;
  }
}

export async function inspectSingleUrl(
  rawUrl: string,
  contextText = ""
): Promise<UrlCheckSignal> {
  const withProto = /^https?:\/\//i.test(rawUrl.trim())
    ? rawUrl.trim()
    : `https://${rawUrl.trim()}`;

  let hostname = "";
  try {
    if (!isSafeHttpUrl(withProto)) {
      return {
        url: rawUrl,
        domain: rawUrl,
        safeBrowsingStatus: "unchecked",
        domainAgeDays: null,
        isNewDomain: false,
        isPunycode: false,
        lookalikeTarget: null,
        claimsGovWithoutOfficialTld: false,
        warnings: ["URL uses an unsupported scheme or points to a private/local address."],
      };
    }
    hostname = new URL(withProto).hostname.toLowerCase();
  } catch {
    return {
      url: rawUrl,
      domain: rawUrl,
      safeBrowsingStatus: "unchecked",
      domainAgeDays: null,
      isNewDomain: false,
      isPunycode: false,
      lookalikeTarget: null,
      claimsGovWithoutOfficialTld: false,
      warnings: ["Malformed URL format."],
    };
  }

  const registrable = getRegistrableDomain(hostname);
  const isOfficial =
    OFFICIAL_DOMAINS.has(registrable) ||
    registrable.endsWith(".gov.in") ||
    registrable.endsWith(".nic.in");

  const isPunycode = hostname.split(".").some((label) => label.startsWith("xn--"));

  let lookalikeTarget: string | null = null;
  if (!isOfficial) {
    for (const entry of BRAND_LOOKALIKE_KEYWORDS) {
      if (hostname.includes(entry.keyword)) {
        lookalikeTarget = entry.target;
        break;
      }
    }
  }

  const claimsGov =
    GOV_CLAIM_KEYWORDS.test(hostname) || GOV_CLAIM_KEYWORDS.test(contextText);
  const claimsGovWithoutOfficialTld =
    claimsGov && !hostname.endsWith(".gov.in") && !hostname.endsWith(".nic.in") && !OFFICIAL_DOMAINS.has(registrable);

  const [safeBrowsing, domainAgeDays] = await Promise.all([
    checkSafeBrowsing(withProto),
    checkRdapDomainAge(registrable),
  ]);

  const isNewDomain = domainAgeDays !== null && domainAgeDays < 90;
  const warnings: string[] = [];

  if (safeBrowsing.status === "flagged") {
    warnings.push(
      `Flagged by Google Safe Browsing (${safeBrowsing.detail || "harmful site"}).`
    );
  }
  if (isPunycode) {
    warnings.push("Uses Punycode (xn--) characters that can disguise lookalike letters.");
  }
  if (lookalikeTarget) {
    warnings.push(`Possible lookalike domain mimicking ${lookalikeTarget}.`);
  }
  if (claimsGovWithoutOfficialTld) {
    warnings.push(
      "Mentions government/authority services but is NOT on an official .gov.in or .nic.in domain."
    );
  }
  if (isNewDomain) {
    warnings.push(`Domain was registered only ${domainAgeDays} days ago.`);
  }

  return {
    url: withProto,
    domain: hostname,
    safeBrowsingStatus: safeBrowsing.status,
    safeBrowsingDetail: safeBrowsing.detail,
    domainAgeDays,
    isNewDomain,
    isPunycode,
    lookalikeTarget,
    claimsGovWithoutOfficialTld,
    warnings,
  };
}

export async function inspectUrlsInParallel(
  urls: string[],
  contextText = ""
): Promise<UrlCheckSignal[]> {
  const unique = Array.from(new Set(urls.map((u) => u.trim()).filter(Boolean))).slice(
    0,
    5
  );
  if (unique.length === 0) return [];
  return Promise.all(unique.map((u) => inspectSingleUrl(u, contextText)));
}
