import "server-only";

import { createHash, randomUUID } from "node:crypto";
import { parseServerEnv } from "@/config/env";
import { AppError } from "@/server/errors/app-error";
import { recordPrivacySafeImpactEvent } from "@/server/impact/metrics";
import { logEvent } from "@/server/logging/logger";
import { sendSafeNotificationEmail } from "@/server/notifications/service";
import { checkRateLimit } from "@/server/rate-limit/limiter";
import {
  findDuplicateReportCandidate,
  persistScamReport,
} from "@/server/repositories/reports";
import { REPORT_TAXONOMY_VERSION } from "./taxonomy";
import {
  prepareSanitisedReport,
  type ReportSubmissionInput,
} from "./validation";

export interface ReportSubmissionResult {
  reportId: string;
  correlationId: string;
  status: "user_reported";
  redactedCount: number;
  duplicateDetected: boolean;
  taxonomyVersion: string;
  createdAt: string;
}

export async function submitScamReport(params: {
  input: ReportSubmissionInput;
  clientIdentifier: string;
  reporterUserId?: string | null;
  notifyEmail?: string | null;
}): Promise<ReportSubmissionResult> {
  const correlationId = randomUUID();
  const rl = await checkRateLimit("reports", params.clientIdentifier);
  if (!rl.allowed) {
    throw new AppError(
      "RATE_LIMITED",
      "Too many report submissions. Please wait a few minutes and try again.",
      429,
    );
  }

  let sanitised;
  try {
    sanitised = prepareSanitisedReport(params.input);
  } catch (err) {
    throw new AppError(
      "VALIDATION_ERROR",
      err instanceof Error ? err.message : "Invalid report submission.",
      400,
    );
  }

  const env = parseServerEnv();
  if (!env.DATABASE_URL) {
    throw new AppError(
      "DATABASE_ERROR",
      "Report storage is not configured in this environment.",
      503,
    );
  }

  const duplicateOfId = await findDuplicateReportCandidate(
    sanitised.extractedUrl,
  );
  const subjectRef = createHash("sha256")
    .update(params.clientIdentifier)
    .digest("hex");

  const saved = await persistScamReport({
    sanitised,
    subjectRef,
    policyVersion: REPORT_TAXONOMY_VERSION,
    duplicateOfId,
    reporterUserId: params.reporterUserId ?? null,
  });

  if (params.notifyEmail) {
    await sendSafeNotificationEmail({
      toEmail: params.notifyEmail,
      template: "report_received",
      referenceId: saved.id,
      userOptedIn: true,
    });
  }

  logEvent("info", "Scam report submitted", {
    correlationId,
    category: sanitised.category,
    channel: sanitised.channel,
    redactedCount: sanitised.redactedCount,
    hasUrl: Boolean(sanitised.extractedUrl),
    duplicateDetected: Boolean(duplicateOfId),
  });

  recordPrivacySafeImpactEvent({
    event: "report_submitted",
    channel: "web",
    language: "unknown",
    timestamp: new Date().toISOString(),
  });

  return {
    reportId: saved.id,
    correlationId,
    status: "user_reported",
    redactedCount: sanitised.redactedCount,
    duplicateDetected: Boolean(saved.duplicateOfId),
    taxonomyVersion: REPORT_TAXONOMY_VERSION,
    createdAt: saved.createdAt.toISOString(),
  };
}
