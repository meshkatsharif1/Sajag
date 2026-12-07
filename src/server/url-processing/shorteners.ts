export const SHORTENER_LIST_VERSION = "shorteners-2026-12-06";

/**
 * Configurable list of common URL shorteners.
 * Presence indicates further inspection is warranted—never proof of maliciousness.
 */
export const KNOWN_URL_SHORTENERS = new Set<string>([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "ow.ly",
  "is.gd",
  "buff.ly",
  "rb.gy",
  "cutt.ly",
  "shorturl.at",
]);

export function isKnownUrlShortener(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^www\./, "");
  return KNOWN_URL_SHORTENERS.has(host);
}
