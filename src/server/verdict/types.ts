import type {
  AggregatedDetectionOutput,
  EvidenceItem,
  ReliabilityLevel,
  ScamCategory,
  SeverityLevel,
} from "@/server/detection/types";

export const ASSESSMENT_POLICY_VERSION = "policy-1.0.0";

export type PublicVerdict =
  "likely_scam" | "suspicious" | "no_red_flags_found" | "cant_tell";

export type QualitativeConfidence =
  | "strong_warning_signs"
  | "some_warning_signs"
  | "no_major_warning_signs"
  | "insufficient_information";

export interface RecommendedAction {
  id: string;
  textBn: string;
  textEn: string;
  priority: "immediate" | "verify" | "general";
}

export interface VerdictReasonSummary {
  signalId: string;
  ruleId: string;
  category: ScamCategory;
  titleBn: string;
  titleEn: string;
  severity: SeverityLevel;
  reliability: ReliabilityLevel;
}

export interface VerdictAssessment {
  assessmentId: string;
  verdict: PublicVerdict;
  qualitativeConfidence: QualitativeConfidence;
  summaryBn: string;
  summaryEn: string;
  mainReasonBn: string;
  mainReasonEn: string;
  reasons: VerdictReasonSummary[];
  evidence: EvidenceItem[];
  recommendedActions: RecommendedAction[];
  limitationsBn: string[];
  limitationsEn: string[];
  inputType: "message" | "url";
  analysisStatus: "completed" | "incomplete" | "failed";
  assessmentPolicyVersion: string;
  ruleEngineVersion: string;
  aggregatorVersion: string;
  processingTimeMs: number;
}

export interface VerdictEngineInput {
  assessmentId: string;
  detection: AggregatedDetectionOutput;
  inputType: "message" | "url";
  analysisStatus?: "completed" | "incomplete" | "failed";
  hasSufficientContext?: boolean;
}
