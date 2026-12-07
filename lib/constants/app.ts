export const APP_NAME = "SAJAG";
export const APP_NAME_BN = "সজাগ";
export const APP_TAGLINE =
  "Before you send money or share a code, check it here.";

export const SUPPORTED_LANGUAGES = ["bn", "banglish", "en"] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

/**
 * Approved four-state verdict model. "Safe" must never be used.
 */
export const VERDICT_TYPES = [
  "likely_scam",
  "suspicious",
  "no_red_flags_found",
  "cant_tell",
] as const;

export type VerdictType = (typeof VERDICT_TYPES)[number];
