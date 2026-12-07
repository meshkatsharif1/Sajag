export interface RedactionResult {
  redactedText: string;
  redactedCount: number;
  detectedCategories: ("pin_otp" | "nid" | "card_or_account")[];
}

/**
 * Client-side non-blocking heuristic check for likely personal secrets.
 * Never claims 100% detection; authoritative scrubbing happens server-side.
 */
export function hasLikelySensitiveSecret(text: string): boolean {
  const lower = text.toLowerCase();
  const hasSecretKeyword =
    /(?:pin|otp|nid|পিন|ওটিপি|পাসওয়ার্ড|password|passcode)/i.test(lower) &&
    /[0-9০-৯]{4,17}/.test(text);
  const hasExplicitNid =
    /(?<![0-9০-৯])(?:[0-9০-৯]{10}|[0-9০-৯]{13}|[0-9০-৯]{17})(?![0-9০-৯])/.test(
      text,
    );
  return hasSecretKeyword || hasExplicitNid;
}

/**
 * Normalises Unicode (NFC) and trims outer whitespace while preserving
 * internal line breaks, punctuation, emojis, and embedded URLs.
 */
export function normaliseMessagePreserveSignals(raw: string): string {
  return raw.normalize("NFC").trim();
}

/**
 * Redacts obvious credential/NID digit patterns before secondary storage or review.
 */
export function redactSensitiveTokens(text: string): RedactionResult {
  let redacted = text;
  let count = 0;
  const categories = new Set<"pin_otp" | "nid" | "card_or_account">();

  redacted = redacted.replace(
    /(?<![0-9০-৯])([0-9০-৯]{17}|[0-9০-৯]{13}|[0-9০-৯]{10})(?![0-9০-৯])/g,
    () => {
      count += 1;
      categories.add("nid");
      return "[NID_REDACTED]";
    },
  );

  redacted = redacted.replace(
    /((?:pin|otp|পিন|ওটিপি|password|পাসওয়ার্ড)\s*[:=\-]?\s*)([0-9০-৯]{4,8})/gi,
    (_m, prefix: string) => {
      count += 1;
      categories.add("pin_otp");
      return `${prefix}[SECRET_REDACTED]`;
    },
  );

  return {
    redactedText: redacted,
    redactedCount: count,
    detectedCategories: Array.from(categories),
  };
}
