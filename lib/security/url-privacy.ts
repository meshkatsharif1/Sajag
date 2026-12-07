export const SENSITIVE_URL_PARAM_KEYS = new Set([
  "token",
  "auth",
  "access_token",
  "session",
  "sid",
  "otp",
  "pin",
  "password",
  "reset",
  "code",
  "key",
  "sig",
  "signature",
  "email",
  "phone",
  "uid",
]);

/**
 * Client-safe check for potentially sensitive query parameters in a submitted URL.
 * Never claims 100% detection; warns user before submission.
 */
export function detectSensitiveUrlParams(rawUrl: string): string[] {
  const trimmed = rawUrl.trim();
  if (!trimmed) return [];
  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    const flagged: string[] = [];
    for (const [key, val] of parsed.searchParams.entries()) {
      if (SENSITIVE_URL_PARAM_KEYS.has(key.toLowerCase()) || /@/.test(val)) {
        flagged.push(key);
      }
    }
    return flagged;
  } catch {
    return [];
  }
}
