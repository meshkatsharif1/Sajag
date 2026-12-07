import "server-only";

import { classifyVerdict } from "./policy";
import { buildVerdictExplanation } from "./explanations";
import {
  ASSESSMENT_POLICY_VERSION,
  type VerdictAssessment,
  type VerdictEngineInput,
} from "./types";

/**
 * Unified SAJAG Verdict & Risk Assessment Engine.
 * Transforms aggregated detection signals and evidence into one of the four
 * approved public classifications without fabricating probabilities or guarantees.
 */
export function assessVerdict(input: VerdictEngineInput): VerdictAssessment {
  const start = performance.now();
  const analysisStatus = input.analysisStatus ?? "completed";
  const hasSufficientContext = input.hasSufficientContext ?? true;

  const { verdict, qualitativeConfidence } = classifyVerdict({
    detection: input.detection,
    inputType: input.inputType,
    analysisStatus,
    hasSufficientContext,
  });

  const explanation = buildVerdictExplanation({
    verdict,
    detection: input.detection,
    inputType: input.inputType,
    analysisStatus,
  });

  const reasons = input.detection.evidence.map((ev) => ({
    signalId: ev.signalId,
    ruleId: ev.ruleId,
    category: ev.evidenceCategory,
    titleBn: ev.explanationBn,
    titleEn: ev.explanationEn,
    severity: ev.severity,
    reliability: ev.reliability,
  }));

  const processingTimeMs = Number((performance.now() - start).toFixed(2));

  return {
    assessmentId: input.assessmentId,
    verdict,
    qualitativeConfidence,
    summaryBn: explanation.summaryBn,
    summaryEn: explanation.summaryEn,
    mainReasonBn: explanation.mainReasonBn,
    mainReasonEn: explanation.mainReasonEn,
    reasons,
    evidence: input.detection.evidence,
    recommendedActions: explanation.recommendedActions,
    limitationsBn: explanation.limitationsBn,
    limitationsEn: explanation.limitationsEn,
    inputType: input.inputType,
    analysisStatus,
    assessmentPolicyVersion: ASSESSMENT_POLICY_VERSION,
    ruleEngineVersion: input.detection.engineVersion,
    aggregatorVersion: input.detection.aggregatorVersion,
    processingTimeMs,
  };
}
