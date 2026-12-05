const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PRIVATE_HOST_REGEX =
  /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.0\.0\.0|\[::1\])/i;

/** Validates standard UUID v4/v1 format before querying Postgres. */
export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value.trim());
}

/** Clamps untrusted string input to a safe maximum length. */
export function clampText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

/** Sanitizes an uploaded filename extension to alphanumeric characters only. */
export function sanitizeFileExtension(filename: string): string {
  const rawExt = filename.split(".").pop() || "";
  return /^[a-z0-9]{1,8}$/i.test(rawExt) ? rawExt.toLowerCase() : "bin";
}

/**
 * Ensures a URL uses http/https and does not point to localhost or private/link-local IP ranges.
 */
export function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }
    if (PRIVATE_HOST_REGEX.test(parsed.hostname)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}
