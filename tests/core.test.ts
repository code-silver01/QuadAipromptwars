import test from "node:test";
import assert from "node:assert/strict";
import {
  checkPhoneSignals,
  checkUpiSignals,
  hashIdentifier,
  maskIdentifier,
} from "../src/lib/identifiers";
import { extractUrlsFromText } from "../src/lib/url-checks";
import {
  clampText,
  isSafeHttpUrl,
  isValidUuid,
  sanitizeFileExtension,
} from "../src/lib/validation";
import { evaluateWhisperRules, maxRisk } from "../src/lib/whisper";

test("identifier hashing and masking preserve privacy", () => {
  const hashA = hashIdentifier("phone", "9800001001");
  const hashB = hashIdentifier("phone", "+919800001001");
  assert.equal(hashA, hashB);
  assert.equal(maskIdentifier("phone", "+919800001001"), "91******01");
  assert.equal(maskIdentifier("upi", "cbiverify.demo@okaxis"), "cb***@okaxis");
});

test("phone and UPI technical checks flag suspicious patterns", () => {
  const phoneSig = checkPhoneSignals("+447700900103", ["Mumbai Police"]);
  assert.ok(phoneSig && phoneSig.warnings.length > 0);

  const upiSig = checkUpiSignals("cbifine@unknownhandle", ["CBI"]);
  assert.ok(upiSig && upiSig.warnings.length >= 2);
});

test("whisper rules detect tactics and escalate monotonically", () => {
  const res = evaluateWhisperRules(
    "This is Mumbai Crime Branch. Do not disconnect or tell anyone. Share OTP."
  );
  assert.equal(res.risk_level, "high");
  assert.equal(maxRisk("high", "low"), "high");
  assert.equal(maxRisk("low", "medium"), "medium");
});

test("validation helpers block SSRF/private URLs and invalid UUIDs", () => {
  assert.equal(isValidUuid("550e8400-e29b-41d4-a716-446655440000"), true);
  assert.equal(isValidUuid("not-a-uuid"), false);
  assert.equal(clampText("  hello world  ", 5), "hello");
  assert.equal(sanitizeFileExtension("photo.PNG"), "png");
  assert.equal(sanitizeFileExtension("../../etc/passwd"), "bin");

  assert.equal(isSafeHttpUrl("https://cybercrime.gov.in"), true);
  assert.equal(isSafeHttpUrl("http://127.0.0.1:8080"), false);
  assert.equal(isSafeHttpUrl("http://169.254.169.254/latest/meta-data"), false);
  assert.equal(isSafeHttpUrl("javascript:alert(1)"), false);
});

test("extractUrlsFromText extracts and deduplicates URLs", () => {
  const urls = extractUrlsFromText(
    "Check https://example.com and https://example.com or www.test.in."
  );
  assert.deepEqual(urls, ["https://example.com", "https://www.test.in"]);
});
