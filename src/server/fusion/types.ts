import type {
  AggregatedDetectionOutput,
  ReliabilityLevel,
  ScamCategory,
  SeverityLevel,
} from "@/server/detection/types";

export const FUSION_POLICY_VERSION = "fusion-1.0.0";

export type UnifiedEvidenceType = "rule" | "ml" | "intelligence" | "contextual";

export type ComponentExecutionStatus =
  "completed" | "disabled" | "unavailable" | "failed" | "skipped";

export interface UnifiedEvidenceItem {
  evidenceId: string;
  evidenceType: UnifiedEvidenceType;
  sourceComponent: string;
  category: ScamCategory | string;
  descriptionBn: string;
  descriptionEn: string;
  severity: SeverityLevel;
  reliability: ReliabilityLevel;
  relevance: "direct" | "supporting" | "contextual";
  freshness: "current" | "historical" | "n/a";
  provenance: string;
  version: string;
  timestamp: string;
  limitationsBn: string;
  limitationsEn: string;
}

export interface UnifiedDetectionResult {
  fusionPolicyVersion: string;
  analysisStatus: "completed" | "incomplete" | "failed";
  componentStatus: {
    rules: ComponentExecutionStatus;
    ml: ComponentExecutionStatus;
    intelligence: ComponentExecutionStatus;
  };
  unifiedEvidence: UnifiedEvidenceItem[];
  fusedDetection: AggregatedDetectionOutput;
  versions: {
    preprocessing: string;
    rules: string;
    aggregator: string;
    model: string;
    intelligence: string;
    fusionPolicy: string;
  };
}
