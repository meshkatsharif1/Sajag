import "server-only";

import { randomUUID } from "node:crypto";
import type { AggregatedDetectionOutput } from "@/server/detection/types";
import { AppError } from "@/server/errors/app-error";
import { runUnifiedDetectionFusion } from "@/server/fusion/engine";
import type { UnifiedDetectionResult } from "@/server/fusion/types";
import { recordPrivacySafeImpactEvent } from "@/server/impact/metrics";
import { logEvent } from "@/server/logging/logger";
import { preprocessMessage } from "@/server/preprocessing/pipeline";
import { checkRateLimit } from "@/server/rate-limit/limiter";
import { saveAnalysisAssessment } from "@/server/repositories/analysis";
import { recordUserAnalysisHistoryInDb } from "@/server/repositories/dashboard";
import { preprocessUrl } from "@/server/url-processing/analyzer";
import { assessVerdict } from "@/server/verdict/engine";
import type { VerdictAssessment } from "@/server/verdict/types";
import {
  assertValidTransition,
  type AnalysisLifecycleState,
} from "./lifecycle";

export type AnalysisInputPayload =
  | {
      inputType: "message";
      text: string;
      clientIdentifier: string;
      ownerUserId?: string;
    }
  | {
      inputType: "url";
      originalUrl: string;
      canonicalUrl: string;
      clientIdentifier: string;
      ownerUserId?: string;
    };

export interface OrchestratedAnalysisResult {
  analysisId: string;
  correlationId: string;
  inputType: "message" | "url";
  lifecycleState: AnalysisLifecycleState;
  processingTimeMs: number;
  engineStatus: "rule_verdict_active";
  mlStatus: UnifiedDetectionResult["componentStatus"]["ml"];
  componentStatus: UnifiedDetectionResult["componentStatus"];
  versions: UnifiedDetectionResult["versions"];
  detection: AggregatedDetectionOutput;
  assessment: VerdictAssessment;
}

/**
 * Centralised unified analysis orchestrator.
 * Coordinates rate limiting, preprocessing, unified detection fusion (rules + intel + ML),
 * verdict classification, lifecycle transitions, metadata persistence, and non-PII logging.
 */
export async function orchestrateAnalysis(
  payload: AnalysisInputPayload,
): Promise<OrchestratedAnalysisResult> {
  const analysisId = randomUUID();
  const correlationId = randomUUID();
  let state: AnalysisLifecycleState = "received";

  state = assertValidTransition(state, "validating");

  const policy =
    payload.inputType === "message" ? "analyze_message" : "analyze_url";
  const rl = await checkRateLimit(policy, payload.clientIdentifier);
  if (!rl.allowed) {
    throw new AppError(
      "RATE_LIMITED",
      "Too many check requests. Please wait a moment and try again.",
      429,
    );
  }

  state = assertValidTransition(state, "preprocessing");

  let preTimeMs = 0;
  let detectedLang = "unknown";
  let hasSufficientContext = true;
  let fused: UnifiedDetectionResult;

  if (payload.inputType === "message") {
    const pre = preprocessMessage(payload.text);
    preTimeMs = pre.processingTimeMs;
    detectedLang = pre.language;
    hasSufficientContext = pre.structuralFeatures.charCount >= 10;
    state = assertValidTransition(state, "processing");
    fused = await runUnifiedDetectionFusion({
      inputType: "message",
      preprocessed: pre,
    });
    logEvent("info", "Unified orchestrator evaluated message", {
      correlationId,
      inputType: "message",
      language: pre.language,
      charLength: pre.structuralFeatures.charCount,
      redactedCount: pre.redactedCount,
      ruleEngineVersion: fused.versions.rules,
      fusionPolicyVersion: fused.versions.fusionPolicy,
      triggeredRuleCount: fused.fusedDetection.triggeredRules.length,
    });
  } else {
    const pre = preprocessUrl(payload.originalUrl, payload.canonicalUrl);
    preTimeMs = pre.processingTimeMs;
    detectedLang = "url";
    hasSufficientContext = pre.hostname.length > 0;
    state = assertValidTransition(state, "processing");
    fused = await runUnifiedDetectionFusion({
      inputType: "url",
      preprocessed: pre,
    });
    logEvent("info", "Unified orchestrator evaluated URL", {
      correlationId,
      inputType: "url",
      scheme: pre.features.scheme,
      isKnownShortener: pre.features.isKnownShortener,
      sensitiveParamCount: pre.sensitiveQueryParams.length,
      ruleEngineVersion: fused.versions.rules,
      fusionPolicyVersion: fused.versions.fusionPolicy,
      triggeredRuleCount: fused.fusedDetection.triggeredRules.length,
    });
  }

  const assessment = assessVerdict({
    assessmentId: analysisId,
    detection: fused.fusedDetection,
    inputType: payload.inputType,
    analysisStatus: fused.analysisStatus,
    hasSufficientContext,
  });

  state = assertValidTransition(state, "completed");

  const processingTimeMs = Number(
    (
      preTimeMs +
      fused.fusedDetection.processingTimeMs +
      assessment.processingTimeMs
    ).toFixed(2),
  );
  assessment.processingTimeMs = processingTimeMs;

  // Best-effort metadata-only persistence when DATABASE_URL is configured
  try {
    const saved = await saveAnalysisAssessment({ assessment, detectedLang });
    if (saved && payload.ownerUserId) {
      await recordUserAnalysisHistoryInDb({
        ownerUserId: payload.ownerUserId,
        analysisId: assessment.assessmentId,
        inputType: assessment.inputType,
        verdict: assessment.verdict,
        summaryBn: assessment.summaryBn,
        summaryEn: assessment.summaryEn,
      });
    }
  } catch {
    logEvent("warn", "Skipped assessment persistence due to storage error", {
      correlationId,
      inputType: payload.inputType,
    });
  }

  recordPrivacySafeImpactEvent({
    event: "check_completed",
    channel: "web",
    language:
      detectedLang === "bangla"
        ? "bn"
        : detectedLang === "english"
          ? "en"
          : detectedLang === "banglish" || detectedLang === "mixed"
            ? detectedLang
            : "unknown",
    inputType: payload.inputType,
    verdict: assessment.verdict,
    timestamp: new Date().toISOString(),
  });

  return {
    analysisId,
    correlationId,
    inputType: payload.inputType,
    lifecycleState: state,
    processingTimeMs,
    engineStatus: "rule_verdict_active",
    mlStatus: fused.componentStatus.ml,
    componentStatus: fused.componentStatus,
    versions: fused.versions,
    detection: fused.fusedDetection,
    assessment,
  };
}
