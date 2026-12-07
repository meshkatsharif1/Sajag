import "server-only";

import { and, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  auditLogs,
  consentRecords,
  moderationActions,
  reportStatusHistory,
  scamReports,
} from "@/db/schema";
import type { SanitisedReportPayload } from "@/server/reporting/validation";

export async function findDuplicateReportCandidate(
  extractedUrl: string | null,
): Promise<string | null> {
  if (!extractedUrl) return null;
  const db = getDb();
  const rows = await db
    .select({ id: scamReports.id })
    .from(scamReports)
    .where(eq(scamReports.extractedUrl, extractedUrl))
    .orderBy(desc(scamReports.createdAt))
    .limit(1);

  return rows[0]?.id ?? null;
}

export async function persistScamReport(params: {
  sanitised: SanitisedReportPayload;
  subjectRef: string;
  policyVersion: string;
  duplicateOfId: string | null;
  reporterUserId?: string | null;
}) {
  const db = getDb();
  const purgeAfter = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);

  return db.transaction(async (tx) => {
    const [modConsent] = await tx
      .insert(consentRecords)
      .values({
        subjectRef: params.subjectRef,
        purpose: "moderation_review",
        policyVersion: params.policyVersion,
        granted: true,
      })
      .returning({ id: consentRecords.id });

    if (!modConsent) {
      throw new Error("Failed to record moderation consent.");
    }

    if (params.sanitised.consentResearch) {
      await tx.insert(consentRecords).values({
        subjectRef: params.subjectRef,
        purpose: "anonymised_research",
        policyVersion: params.policyVersion,
        granted: true,
      });
    }

    const [report] = await tx
      .insert(scamReports)
      .values({
        category: params.sanitised.category,
        channel: params.sanitised.channel,
        redactedContent: params.sanitised.redactedContent,
        extractedUrl: params.sanitised.extractedUrl,
        alreadyAffected: params.sanitised.alreadyAffected,
        reporterUserId: params.reporterUserId ?? null,
        status: "user_reported",
        duplicateOfId: params.duplicateOfId,
        consentId: modConsent.id,
        purgeAfter,
      })
      .returning({
        id: scamReports.id,
        status: scamReports.status,
        duplicateOfId: scamReports.duplicateOfId,
        createdAt: scamReports.createdAt,
      });

    if (!report) {
      throw new Error("Failed to persist scam report.");
    }

    await tx.insert(reportStatusHistory).values({
      reportId: report.id,
      fromStatus: null,
      toStatus: "user_reported",
      actorId: params.reporterUserId ?? null,
      reason: params.duplicateOfId
        ? `Submitted (linked duplicate of ${params.duplicateOfId})`
        : "Initial user report submission",
    });

    return report;
  });
}

export async function findReportStatusById(id: string) {
  const db = getDb();
  const rows = await db
    .select({
      id: scamReports.id,
      category: scamReports.category,
      status: scamReports.status,
      createdAt: scamReports.createdAt,
      updatedAt: scamReports.updatedAt,
    })
    .from(scamReports)
    .where(eq(scamReports.id, id))
    .limit(1);

  return rows[0] ?? null;
}

export async function listReportsByUserId(userId: string) {
  const db = getDb();
  return db
    .select({
      id: scamReports.id,
      category: scamReports.category,
      channel: scamReports.channel,
      status: scamReports.status,
      createdAt: scamReports.createdAt,
      updatedAt: scamReports.updatedAt,
    })
    .from(scamReports)
    .where(eq(scamReports.reporterUserId, userId))
    .orderBy(desc(scamReports.createdAt))
    .limit(100);
}

export async function listScamReportsForModeration(params?: {
  status?:
    | "user_reported"
    | "under_review"
    | "corroborated"
    | "verified"
    | "rejected"
    | "closed";
  limit?: number;
  offset?: number;
}) {
  const db = getDb();
  const limit = Math.min(50, Math.max(1, params?.limit ?? 20));
  const offset = Math.max(0, params?.offset ?? 0);

  const whereClause = params?.status
    ? eq(scamReports.status, params.status)
    : undefined;

  const [items, countRows] = await Promise.all([
    db
      .select({
        id: scamReports.id,
        category: scamReports.category,
        channel: scamReports.channel,
        redactedContent: scamReports.redactedContent,
        extractedUrl: scamReports.extractedUrl,
        alreadyAffected: scamReports.alreadyAffected,
        reporterUserId: scamReports.reporterUserId,
        status: scamReports.status,
        duplicateOfId: scamReports.duplicateOfId,
        createdAt: scamReports.createdAt,
        updatedAt: scamReports.updatedAt,
      })
      .from(scamReports)
      .where(whereClause)
      .orderBy(desc(scamReports.createdAt))
      .limit(limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(scamReports)
      .where(whereClause),
  ]);

  return {
    items,
    total: countRows[0]?.count ?? 0,
  };
}

export async function updateReportStatusWithAudit(params: {
  reportId: string;
  fromStatus:
    | "user_reported"
    | "under_review"
    | "corroborated"
    | "verified"
    | "rejected"
    | "closed";
  toStatus:
    | "user_reported"
    | "under_review"
    | "corroborated"
    | "verified"
    | "rejected"
    | "closed";
  actorId: string;
  reason: string;
  correlationId: string;
}) {
  const db = getDb();
  return db.transaction(async (tx) => {
    const [updated] = await tx
      .update(scamReports)
      .set({
        status: params.toStatus,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(scamReports.id, params.reportId),
          eq(scamReports.status, params.fromStatus),
        ),
      )
      .returning({
        id: scamReports.id,
        status: scamReports.status,
        reporterUserId: scamReports.reporterUserId,
        updatedAt: scamReports.updatedAt,
      });

    if (!updated) {
      return null;
    }

    await tx.insert(reportStatusHistory).values({
      reportId: params.reportId,
      fromStatus: params.fromStatus,
      toStatus: params.toStatus,
      actorId: params.actorId,
      reason: params.reason.slice(0, 300),
    });

    await tx.insert(moderationActions).values({
      targetType: "scam_report",
      targetId: params.reportId,
      actorId: params.actorId,
      fromState: params.fromStatus,
      toState: params.toStatus,
      reason: params.reason.slice(0, 300),
    });

    await tx.insert(auditLogs).values({
      actorId: params.actorId,
      action: `moderation.report.${params.toStatus}`,
      resourceType: "scam_report",
      resourceId: params.reportId,
      correlationId: params.correlationId,
    });

    return updated;
  });
}
