export const PREPROCESSING_VERSION = "preproc-1.0.0";

export type LanguageCategory =
  "bangla" | "english" | "banglish" | "mixed" | "uncertain";

export type SensitiveCategory =
  "otp" | "pin" | "password" | "nid" | "email" | "phone" | "card";

export interface ScriptDistribution {
  bengaliChars: number;
  latinChars: number;
  asciiDigits: number;
  bengaliDigits: number;
  otherChars: number;
  bengaliRatio: number;
  latinRatio: number;
}

export interface UnicodeAnomalies {
  zeroWidthSpaceCount: number;
  zwjZwnjCount: number;
  nonBreakingSpaceCount: number;
}

export interface StructuralFeatures {
  charCount: number;
  wordCount: number;
  sentenceCount: number;
  lineCount: number;
  repeatedCharRuns: number;
  excessivePunctuationCount: number;
  uppercaseRatio: number;
  unicodeAnomalies: UnicodeAnomalies;
  hasUrgencyCue: boolean;
  hasCredentialCue: boolean;
  hasPaymentCue: boolean;
}

export interface ExtractedUrlCandidate {
  rawSampleDefanged: string;
  wasObfuscated: boolean;
}

export interface ExtractedEntities {
  urls: ExtractedUrlCandidate[];
  phoneLikeCount: number;
  emailCount: number;
  currencyMentions: string[];
  brandReferences: string[];
}

export interface PreprocessedMessage {
  version: string;
  normalisedText: string;
  redactedText: string;
  language: LanguageCategory;
  scriptDistribution: ScriptDistribution;
  sensitiveCategories: SensitiveCategory[];
  redactedCount: number;
  structuralFeatures: StructuralFeatures;
  entities: ExtractedEntities;
  warnings: string[];
  processingTimeMs: number;
}
