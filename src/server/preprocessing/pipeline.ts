import "server-only";

import {
  extractCandidateEntities,
  extractStructuralFeatures,
} from "./features-and-entities";
import { identifyLanguageAndScript } from "./language";
import { detectAndRedactSensitiveInfo } from "./sensitive-data";
import { PREPROCESSING_VERSION, type PreprocessedMessage } from "./types";
import { normaliseUnicodePreserveSignals } from "./unicode";

/**
 * Orchestrates SAJAG's deterministic text preprocessing pipeline.
 * Preserves original input in caller memory only; returns structured,
 * redacted, analysis-ready metadata without assigning a scam verdict.
 */
export function preprocessMessage(rawInput: string): PreprocessedMessage {
  const start = performance.now();

  const { normalisedText, anomalies } =
    normaliseUnicodePreserveSignals(rawInput);
  const { language, scriptDistribution } =
    identifyLanguageAndScript(normalisedText);
  const { redactedText, redactedCount, categories } =
    detectAndRedactSensitiveInfo(normalisedText);
  const structuralFeatures = extractStructuralFeatures(
    normalisedText,
    anomalies,
  );
  const entities = extractCandidateEntities(normalisedText);

  const warnings: string[] = [];
  if (redactedCount > 0) {
    warnings.push("SENSITIVE_TOKENS_REDACTED");
  }
  if (anomalies.zeroWidthSpaceCount > 0) {
    warnings.push("ZERO_WIDTH_CHARACTERS_DETECTED");
  }
  if (entities.urls.some((u) => u.wasObfuscated)) {
    warnings.push("OBFUSCATED_URL_SYNTAX_DETECTED");
  }

  return {
    version: PREPROCESSING_VERSION,
    normalisedText,
    redactedText,
    language,
    scriptDistribution,
    sensitiveCategories: categories,
    redactedCount,
    structuralFeatures,
    entities,
    warnings,
    processingTimeMs: Number((performance.now() - start).toFixed(2)),
  };
}
