import { z } from "zod";
import { ResultPageClient } from "@/components/results/ResultPageClient";
import { parseServerEnv } from "@/config/env";
import { RISK_SIGNAL_LIBRARY } from "@/server/detection/signals";
import {
  AGGREGATOR_VERSION,
  RULE_ENGINE_VERSION,
  type EvidenceItem,
} from "@/server/detection/types";
import {
  findAnalysisRecordById,
  findDetectionSignalsByAnalysisId,
} from "@/server/repositories/analysis";
import { buildVerdictExplanation } from "@/server/verdict/explanations";
import {
  ASSESSMENT_POLICY_VERSION,
  type QualitativeConfidence,
  type VerdictAssessment,
} from "@/server/verdict/types";

export const dynamic = "force-dynamic";

const uuidSchema = z.string().uuid();

const CONFIDENCE_BY_VERDICT: Record<
  VerdictAssessment["verdict"],
  QualitativeConfidence
> = {
  likely_scam: "strong_warning_signs",
  suspicious: "some_warning_signs",
  no_red_flags_found: "no_major_warning_signs",
  cant_tell: "insufficient_information",
};

export default async function ResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!uuidSchema.safeParse(id).success) {
    return <ResultPageClient status="invalid_id" />;
  }

  const env = parseServerEnv();
  if (!env.DATABASE_URL) {
    return <ResultPageClient status="storage_unconfigured" />;
  }

  const record = await findAnalysisRecordById(id);
  if (!record) {
    return <ResultPageClient status="not_found" />;
  }

  const storedSignals = await findDetectionSignalsByAnalysisId(record.id);
  const evidence: EvidenceItem[] = storedSignals.map((sig) => {
    const def = RISK_SIGNAL_LIBRARY[sig.reasonCode];
    return {
      evidenceId: sig.id,
      ruleId: def?.associatedRuleIds[0] ?? sig.reasonCode,
      signalId: sig.reasonCode,
      evidenceCategory: def?.category ?? "social_engineering",
      explanationBn: def?.description ?? sig.reasonCode,
      explanationEn: def?.description ?? sig.reasonCode,
      whyItMattersBn: def?.evidenceRequirements ?? "",
      whyItMattersEn: def?.evidenceRequirements ?? "",
      limitationBn: "সংরক্ষিত মেটাডেটা থেকে পুনরুদ্ধারকৃত সংকেত।",
      limitationEn: "Reconstructed from stored non-PII signal metadata.",
      matchedPatternCategory: sig.reasonCode,
      nonSensitiveContext: sig.verificationStatus,
      severity: def?.severity ?? "moderate",
      reliability: def?.reliability ?? "moderate",
      sourceComponent: "rule_engine",
      ruleVersion: RULE_ENGINE_VERSION,
    };
  });

  const dummyDetection = {
    engineVersion: RULE_ENGINE_VERSION,
    aggregatorVersion: AGGREGATOR_VERSION,
    inputType: record.inputType,
    evaluatedRuleCount: 0,
    activeRuleCount: 0,
    failedRuleIds: [],
    triggeredRules: [],
    signals: [],
    evidence,
    contradictions: [],
    processingTimeMs: record.latencyMs,
    limitations: [],
  };

  const explanation = buildVerdictExplanation({
    verdict: record.verdict,
    detection: dummyDetection,
    inputType: record.inputType,
    analysisStatus: "completed",
  });

  const assessment: VerdictAssessment = {
    assessmentId: record.id,
    verdict: record.verdict,
    qualitativeConfidence: CONFIDENCE_BY_VERDICT[record.verdict],
    summaryBn: explanation.summaryBn,
    summaryEn: explanation.summaryEn,
    mainReasonBn: explanation.mainReasonBn,
    mainReasonEn: explanation.mainReasonEn,
    reasons: evidence.map((ev) => ({
      signalId: ev.signalId,
      ruleId: ev.ruleId,
      category: ev.evidenceCategory,
      titleBn: ev.explanationBn,
      titleEn: ev.explanationEn,
      severity: ev.severity,
      reliability: ev.reliability,
    })),
    evidence,
    recommendedActions: explanation.recommendedActions,
    limitationsBn: explanation.limitationsBn,
    limitationsEn: explanation.limitationsEn,
    inputType: record.inputType,
    analysisStatus: "completed",
    assessmentPolicyVersion: ASSESSMENT_POLICY_VERSION,
    ruleEngineVersion: RULE_ENGINE_VERSION,
    aggregatorVersion: AGGREGATOR_VERSION,
    processingTimeMs: record.latencyMs,
  };

  return <ResultPageClient status="ready" assessment={assessment} />;
}
