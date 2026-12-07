import { defangDisplayUrl } from "@/lib/security/sanitize";
import type {
  ExtractedEntities,
  ExtractedUrlCandidate,
  StructuralFeatures,
  UnicodeAnomalies,
} from "./types";

const URGENCY_REGEX =
  /(?:urgent|immediately|within\s+\d+\s+hours?|suspended|blocked|জরুরি|তাৎক্ষণিক|এখনই|বন্ধ|সাসপেন্ড|দ্রুত|ekhoni|bondho|ajkei)/i;

const CREDENTIAL_REGEX =
  /(?:otp|pin|password|nid|passcode|ওটিপি|পিন|পাসওয়ার্ড|কোড)/i;

const PAYMENT_REGEX =
  /(?:send\s+money|pay\s+fee|advance|deposit|tk\.?|bdt|টাকা|ফি|জামানত|পাঠান|pathan)/i;

const BRAND_PATTERNS: { name: string; regex: RegExp }[] = [
  { name: "bKash", regex: /(?:bkash|বিকাশ)/i },
  { name: "Nagad", regex: /(?:nagad|নগদ)/i },
  { name: "Rocket", regex: /(?:rocket|রকেট)/i },
  { name: "Upay", regex: /(?:upay|উপায়)/i },
  { name: "Government/Customs", regex: /(?:customs|gov\.bd|কাস্টমস|সরকারি)/i },
];

export function extractStructuralFeatures(
  normalisedText: string,
  anomalies: UnicodeAnomalies,
): StructuralFeatures {
  const words = normalisedText.trim().split(/\s+/).filter(Boolean);
  const sentences = normalisedText
    .split(/[.!?।]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const lines = normalisedText.split(/\r?\n/);

  const repeatedCharRuns = (normalisedText.match(/(.)\1{3,}/g) ?? []).length;
  const excessivePunctuationCount = (normalisedText.match(/[!?।]{2,}/g) ?? [])
    .length;

  const latinLetters = (normalisedText.match(/[A-Za-z]/g) ?? []).length;
  const upperLetters = (normalisedText.match(/[A-Z]/g) ?? []).length;

  return {
    charCount: normalisedText.length,
    wordCount: words.length,
    sentenceCount: sentences.length,
    lineCount: lines.length,
    repeatedCharRuns,
    excessivePunctuationCount,
    uppercaseRatio:
      latinLetters > 0 ? Number((upperLetters / latinLetters).toFixed(3)) : 0,
    unicodeAnomalies: anomalies,
    hasUrgencyCue: URGENCY_REGEX.test(normalisedText),
    hasCredentialCue: CREDENTIAL_REGEX.test(normalisedText),
    hasPaymentCue: PAYMENT_REGEX.test(normalisedText),
  };
}

/**
 * Extracts URLs (including obfuscated hxxp/[.] forms), phone-like counts,
 * email counts, currency mentions, and brand references WITHOUT fetching URLs.
 */
export function extractCandidateEntities(
  normalisedText: string,
): ExtractedEntities {
  const urls: ExtractedUrlCandidate[] = [];
  const seen = new Set<string>();

  const standardMatches =
    normalisedText.match(/https?:\/\/[^\s<>"{}|\\^`[\]]+/gi) ?? [];
  for (const m of standardMatches) {
    const defanged = defangDisplayUrl(m);
    if (!seen.has(defanged)) {
      seen.add(defanged);
      urls.push({ rawSampleDefanged: defanged, wasObfuscated: false });
    }
  }

  const obfuscatedMatches =
    normalisedText.match(
      /(?:hxxps?:\/\/[^\s]+|\b[a-z0-9-]+\[\.\][a-z]{2,}(?:\/[^\s]*)?)/gi,
    ) ?? [];
  for (const m of obfuscatedMatches) {
    if (!seen.has(m)) {
      seen.add(m);
      urls.push({ rawSampleDefanged: m, wasObfuscated: true });
    }
  }

  const phoneLikeCount = (
    normalisedText.match(/(?:\+?88\s?)?01[3-9][0-9]{8}\b/g) ?? []
  ).length;
  const emailCount = (
    normalisedText.match(
      /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    ) ?? []
  ).length;

  const currencyMentions =
    normalisedText.match(
      /(?:(?:tk|bdt|৳)\s*[0-9০-৯,]+|[0-9০-৯,]+\s*(?:টাকা|tk|bdt))/gi,
    ) ?? [];

  const brandReferences = BRAND_PATTERNS.filter((b) =>
    b.regex.test(normalisedText),
  ).map((b) => b.name);

  return {
    urls,
    phoneLikeCount,
    emailCount,
    currencyMentions,
    brandReferences,
  };
}
