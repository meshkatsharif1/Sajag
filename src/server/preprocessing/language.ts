import type { LanguageCategory, ScriptDistribution } from "./types";

const BANGLISH_VOCAB_REGEX =
  /\b(?:apnar|taka|bondho|ekhoni|korun|koren|korte|din|paben|vai|bhai|hoyeche|hobe|na|ei|amar|tomar|bkash|nagad)\b/gi;

export function analyzeScriptDistribution(text: string): ScriptDistribution {
  const bengaliChars = (text.match(/[\u0980-\u09E5\u09F0-\u09FF]/g) ?? [])
    .length;
  const bengaliDigits = (text.match(/[\u09E6-\u09EF]/g) ?? []).length;
  const latinChars = (text.match(/[A-Za-z]/g) ?? []).length;
  const asciiDigits = (text.match(/[0-9]/g) ?? []).length;

  const totalAlpha = bengaliChars + latinChars;
  const otherChars = Math.max(
    0,
    text.length - bengaliChars - bengaliDigits - latinChars - asciiDigits,
  );

  return {
    bengaliChars,
    latinChars,
    asciiDigits,
    bengaliDigits,
    otherChars,
    bengaliRatio:
      totalAlpha > 0 ? Number((bengaliChars / totalAlpha).toFixed(3)) : 0,
    latinRatio:
      totalAlpha > 0 ? Number((latinChars / totalAlpha).toFixed(3)) : 0,
  };
}

/**
 * Lightweight deterministic language & script identifier.
 * Distinguishes Bangla, English, Banglish, Mixed, and Uncertain without treating
 * informal Banglish spelling as a scam indicator.
 */
export function identifyLanguageAndScript(text: string): {
  language: LanguageCategory;
  scriptDistribution: ScriptDistribution;
} {
  const dist = analyzeScriptDistribution(text);
  const totalAlpha = dist.bengaliChars + dist.latinChars;

  if (totalAlpha < 4) {
    return { language: "uncertain", scriptDistribution: dist };
  }

  const banglishHits = (text.match(BANGLISH_VOCAB_REGEX) ?? []).length;

  if (dist.bengaliRatio >= 0.75) {
    return { language: "bangla", scriptDistribution: dist };
  }

  if (dist.latinRatio >= 0.75) {
    return {
      language: banglishHits >= 2 ? "banglish" : "english",
      scriptDistribution: dist,
    };
  }

  return { language: "mixed", scriptDistribution: dist };
}
