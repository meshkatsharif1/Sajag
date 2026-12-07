import "server-only";

import { eq } from "drizzle-orm";
import { parseServerEnv } from "@/config/env";
import { getDb } from "@/db";
import { analysisRecords, detectionSignals, userFeedback } from "@/db/schema";
import type { VerdictAssessment } from "@/server/verdict/types";

export async function findAnalysisRecordById(id: string) {
  const db = getDb();
  const rows = await db
    .select({
      id: analysisRecords.id,
      inputType: analysisRecords.inputType,
      detectedLang: analysisRecords.detectedLang,
      verdict: analysisRecords.verdict,
      latencyMs: analysisRecords.latencyMs,
      createdAt: analysisRecords.createdAt,
    })
    .from(analysisRecords)
    .where(eq(analysisRecords.id, id))
    .limit(1);

  return rows[0] ?? null;
}

export async function findDetectionSignalsByAnalysisId(analysisId: string) {
  const db = getDb();
  return db
    .select({
      id: detectionSignals.id,
      reasonCode: detectionSignals.reasonCode,
      engine: detectionSignals.engine,
      severity: detectionSignals.severity,
      verificationStatus: detectionSignals.verificationStatus,
      createdAt: detectionSignals.createdAt,
    })
    .from(detectionSignals)
    .where(eq(detectionSignals.analysisId, analysisId));
}

/**
 * Persists minimal assessment metadata and signal codes when DATABASE_URL is configured.
 * Never persists raw submitted messages, raw URLs, or personal credentials.
 */
export async function saveAnalysisAssessment(params: {
  assessment: VerdictAssessment;
  detectedLang: string;
}): Promise<boolean> {
  const env = parseServerEnv();
  if (!env.DATABASE_URL) {
    return false;
  }

  const db = getDb();
  const { assessment, detectedLang } = params;

  await db.transaction(async (tx) => {
    await tx.insert(analysisRecords).values({
      id: assessment.assessmentId,
      inputType: assessment.inputType,
      detectedLang,
      verdict: assessment.verdict,
      latencyMs: Math.max(0, Math.round(assessment.processingTimeMs)),
    });

    if (assessment.reasons.length > 0) {
      await tx.insert(detectionSignals).values(
        assessment.reasons.map((r) => ({
          analysisId: assessment.assessmentId,
          reasonCode: r.signalId,
          engine:
            assessment.inputType === "message" ? "rules_v1" : "url_static",
          severity:
            r.severity === "high" || r.severity === "critical"
              ? "high"
              : r.severity === "moderate"
                ? "medium"
                : "low",
          verificationStatus: "pattern_detected",
        })),
      );
    }
  });

  return true;
}

/**
 * Persists user feedback separately from verified ground truth.
 */
export async function saveUserFeedback(params: {
  analysisId: string;
  decisionOutcome: "changed" | "confirmed" | "unsure";
  helpful: boolean;
  category?: string;
  redactedNote?: string;
}): Promise<boolean> {
  const env = parseServerEnv();
  if (!env.DATABASE_URL) {
    return false;
  }

  const db = getDb();
  await db.insert(userFeedback).values({
    analysisId: params.analysisId,
    decisionOutcome: params.decisionOutcome,
    helpful: params.helpful,
    category: params.category ?? null,
    redactedNote: params.redactedNote?.slice(0, 300) ?? null,
  });

  return true;
}
