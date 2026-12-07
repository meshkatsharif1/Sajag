import { createHash } from "node:crypto";

const TRACKING_PARAMS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "fbclid",
  "gclid",
]);

/**
 * Deterministic static indicator normalisation.
 * Never performs outbound network requests or DNS resolution.
 */
export function normaliseDomain(rawDomain: string): string {
  return rawDomain.trim().toLowerCase().replace(/\.+$/, "");
}

export function normaliseIndicatorUrl(rawUrl: string): string {
  const parsed = new URL(rawUrl.trim());
  const next = new URL(
    `${parsed.protocol}//${parsed.hostname.toLowerCase()}${parsed.pathname}`,
  );
  for (const [k, v] of parsed.searchParams.entries()) {
    if (!TRACKING_PARAMS.has(k.toLowerCase())) {
      next.searchParams.append(k, v);
    }
  }
  return next.toString();
}

/**
 * Normalises a Bangladesh phone number into a masked display + SHA-256 hash
 * so raw personal phone numbers are never exposed publicly.
 */
export function normalisePhonePrivacyPreserving(rawPhone: string): {
  masked: string;
  hash: string;
} {
  const digits = rawPhone.replace(/\D/g, "");
  let canonical = digits;
  if (canonical.startsWith("880") && canonical.length === 13) {
    canonical = `0${canonical.slice(3)}`;
  }
  const masked =
    canonical.length >= 4
      ? `${canonical.slice(0, 3)}****${canonical.slice(-2)}`
      : "****";
  const hash = createHash("sha256").update(canonical).digest("hex");
  return { masked, hash };
}
