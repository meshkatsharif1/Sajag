import type { PreprocessedMessage } from "@/server/preprocessing/types";
import type { PreprocessedUrl } from "@/server/url-processing/types";

export const RULE_ENGINE_VERSION = "rules-1.0.0";
export const AGGREGATOR_VERSION = "agg-1.0.0";

export type ScamCategory =
  | "mfs_impersonation"
  | "bank_impersonation"
  | "phishing_url"
  | "job_recruitment"
  | "prize_reward"
  | "government_impersonation"
  | "delivery_marketplace"
  | "investment_financial"
  | "social_engineering";

export type SeverityLevel =
  "informational" | "low" | "moderate" | "high" | "critical";

export type ReliabilityLevel = "low" | "moderate" | "high";

export type SupportedLanguage =
  "bangla" | "banglish" | "english" | "mixed" | "any";

export type DetectionInputType = "message" | "url";

export interface RiskSignalDefinition {
  id: string;
  name: string;
  description: string;
  category: ScamCategory;
  supportedInputTypes: DetectionInputType[];
  supportedLanguages: SupportedLanguage[];
  severity: SeverityLevel;
  reliability: ReliabilityLevel;
  evidenceRequirements: string;
  associatedRuleIds: string[];
  version: string;
  active: boolean;
}

export interface EvidenceItem {
  evidenceId: string;
  ruleId: string;
  signalId: string;
  evidenceCategory: ScamCategory;
  explanationBn: string;
  explanationEn: string;
  whyItMattersBn: string;
  whyItMattersEn: string;
  limitationBn: string;
  limitationEn: string;
  matchedPatternCategory: string;
  nonSensitiveContext: string;
  severity: SeverityLevel;
  reliability: ReliabilityLevel;
  sourceComponent: "rule_engine";
  ruleVersion: string;
}

export type RuleContext =
  | { inputType: "message"; preprocessed: PreprocessedMessage }
  | { inputType: "url"; preprocessed: PreprocessedUrl };

export interface RuleEvaluationMatch {
  signalId: string;
  matchedPatternCategory: string;
  nonSensitiveContext: string;
  dedupKey: string;
  explanationBn: string;
  explanationEn: string;
  whyItMattersBn: string;
  whyItMattersEn: string;
  limitationBn: string;
  limitationEn: string;
  contradictsSignalIds?: string[];
}

export interface DetectionRule {
  id: string;
  name: string;
  description: string;
  category: ScamCategory;
  inputType: DetectionInputType;
  languages: SupportedLanguage[];
  requiredFeatures: string[];
  severity: SeverityLevel;
  reliability: ReliabilityLevel;
  version: string;
  active: boolean;
  reviewed: boolean;
  activatedAt: string | null;
  falsePositiveConsiderations: string;
  evaluate: (ctx: RuleContext) => RuleEvaluationMatch | null;
}

export interface TriggeredRuleSummary {
  ruleId: string;
  signalId: string;
  category: ScamCategory;
  severity: SeverityLevel;
  reliability: ReliabilityLevel;
  version: string;
}

export interface SignalContradiction {
  signalA: string;
  signalB: string;
  reason: string;
}

export interface AggregatedDetectionOutput {
  engineVersion: string;
  aggregatorVersion: string;
  inputType: DetectionInputType;
  evaluatedRuleCount: number;
  activeRuleCount: number;
  failedRuleIds: string[];
  triggeredRules: TriggeredRuleSummary[];
  signals: RiskSignalDefinition[];
  evidence: EvidenceItem[];
  contradictions: SignalContradiction[];
  processingTimeMs: number;
  limitations: string[];
}
