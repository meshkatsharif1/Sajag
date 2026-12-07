import type { UnicodeAnomalies } from "./types";

export interface UnicodeNormalisationResult {
  normalisedText: string;
  anomalies: UnicodeAnomalies;
}

const BENGALI_TO_ASCII_DIGITS: Record<string, string> = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};

/**
 * Normalises Bengali numerals (০-৯) to ASCII digits (0-9) for downstream numeric matching.
 */
export function normaliseBengaliNumerals(input: string): string {
  return input.replace(/[০-৯]/g, (ch) => BENGALI_TO_ASCII_DIGITS[ch] ?? ch);
}

/**
 * Counts suspicious or invisible Unicode formatting anomalies and normalises
 * to NFC, stripping adversarial zero-width spaces/BOMs while preserving
 * meaningful Bangla joiners (ZWJ/ZWNJ), vowel signs, and repeated punctuation.
 */
export function normaliseUnicodePreserveSignals(
  raw: string,
): UnicodeNormalisationResult {
  const zeroWidthSpaceCount = (raw.match(/[\u200B\uFEFF\u2060]/g) ?? []).length;
  const zwjZwnjCount = (raw.match(/[\u200C\u200D]/g) ?? []).length;
  const nonBreakingSpaceCount = (raw.match(/\u00A0/g) ?? []).length;

  // Strip adversarial zero-width spaces/BOM after counting them, and replace NBSP
  // while preserving ZWJ/ZWNJ for Bangla conjunct integrity and NFC form.
  const normalisedText = raw
    .replace(/[\u200B\uFEFF\u2060]/g, "")
    .replace(/\u00A0/g, " ")
    .normalize("NFC")
    .trim();

  return {
    normalisedText,
    anomalies: {
      zeroWidthSpaceCount,
      zwjZwnjCount,
      nonBreakingSpaceCount,
    },
  };
}
