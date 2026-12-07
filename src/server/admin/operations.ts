import "server-only";

import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import { parseServerEnv } from "@/config/env";
import { getDb } from "@/db";
import { auditLogs, scamReports } from "@/db/schema";
import {
  getCorrectionRequests,
  listPublicScamAlerts,
  searchPublicIntelligence,
} from "@/server/intelligence/service";
import {
  assertReportTransition,
  type ReportLifecycleState,
} from "@/server/reporting/lifecycle";
import { countVerifiedIndicators } from "@/server/repositories/indicators";
import {
  listScamReportsForModeration,
  updateReportStatusWithAudit,
} from "@/server/repositories/reports";
import type { ServerSessionContext } from "@/server/security/auth-boundary";
import { listAdminAuditLogs, recordAdminAuditEvent } from "./audit";
import { pushAdminNotification } from "./notifications";
import { assertAdminPermission } from "./permissions";

export interface ModerationQueueRecord {
  id: string;
  category: string;
  channel: string;
  redactedContent: string;
  status: ReportLifecycleState;
  assignedReviewerId: string | null;
  assignmentHistory: Array<{
    reviewerId: string;
    assignedBy: string;
    reason: string;
    timestamp: string;
  }>;
  statusHistory: Array<{
    from: ReportLifecycleState;
    to: ReportLifecycleState;
    actorId: string;
    reason: string;
    timestamp: string;
  }>;
  createdAt: string;
}

// Operational queue store (populated from DB when DATABASE_URL is configured)
const moderationRecords: ModerationQueueRecord[] = [];

export function getAdminOverviewMetrics(session: ServerSessionContext | null) {
  assertAdminPermission(session, "dashboard:view");
  const env = parseServerEnv();
  const dbConfigured = Boolean(env.DATABASE_URL);
  const intel = searchPublicIntelligence({});
  const alerts = listPublicScamAlerts();
  const corrections = getCorrectionRequests();
  const audits = listAdminAuditLogs();

  return {
    storageConfigured: dbConfigured,
    reportsAwaitingReview: dbConfigured
      ? moderationRecords.filter((r) => r.status === "user_reported").length
      : null,
    reportsUnderReview: dbConfigured
      ? moderationRecords.filter((r) => r.status === "under_review").length
      : null,
    verifiedPublishedIndicators: intel.total,
    activeScamAlerts: alerts.length,
    pendingCorrections: corrections.filter((c) => c.status === "pending_review")
      .length,
    auditEventCount: audits.total,
  };
}

export function listModerationQueue(
  session: ServerSessionContext | null,
  params?: {
    status?: ReportLifecycleState | "all";
    page?: number;
    pageSize?: number;
  },
) {
  assertAdminPermission(session, "reports:read");
  const page = Math.max(1, params?.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, params?.pageSize ?? 20));
  const filtered =
    params?.status && params.status !== "all"
      ? moderationRecords.filter((r) => r.status === params.status)
      : moderationRecords;

  const start = (page - 1) * pageSize;
  return {
    items: filtered.slice(start, start + pageSize),
    total: filtered.length,
    page,
    pageSize,
  };
}

export function assignReportToReviewer(params: {
  session: ServerSessionContext | null;
  reportId: string;
  reviewerId: string;
  reason: string;
  records?: ModerationQueueRecord[];
}): ModerationQueueRecord {
  const actor = assertAdminPermission(params.session, "reports:assign");
  const pool = params.records ?? moderationRecords;
  const record = pool.find((r) => r.id === params.reportId);
  if (!record) {
    throw new Error(`Report ${params.reportId} not found.`);
  }

  record.assignedReviewerId = params.reviewerId;
  record.assignmentHistory.push({
    reviewerId: params.reviewerId,
    assignedBy: actor.userId,
    reason: params.reason,
    timestamp: new Date().toISOString(),
  });

  recordAdminAuditEvent({
    actorId: actor.userId,
    actorRole: actor.role,
    action: "report.assigned",
    targetEntity: "scam_report",
    targetId: record.id,
    reason: params.reason,
    result: "success",
  });

  pushAdminNotification({
    targetRoles: ["moderator", "admin"],
    title: `Report ${record.id.slice(0, 8)} assigned for review.`,
    category: "report",
  });

  return record;
}

export function moderateReportStatus(params: {
  session: ServerSessionContext | null;
  reportId: string;
  nextStatus: ReportLifecycleState;
  reason: string;
  records?: ModerationQueueRecord[];
}): ModerationQueueRecord {
  const actor = assertAdminPermission(params.session, "reports:moderate");
  const pool = params.records ?? moderationRecords;
  const record = pool.find((r) => r.id === params.reportId);
  if (!record) {
    throw new Error(`Report ${params.reportId} not found.`);
  }

  const prevStatus = record.status;
  record.status = assertReportTransition(prevStatus, params.nextStatus);
  record.statusHistory.push({
    from: prevStatus,
    to: record.status,
    actorId: actor.userId,
    reason: params.reason,
    timestamp: new Date().toISOString(),
  });

  recordAdminAuditEvent({
    actorId: actor.userId,
    actorRole: actor.role,
    action: `report.status.${record.status}`,
    targetEntity: "scam_report",
    targetId: record.id,
    reason: params.reason,
    result: "success",
  });

  return record;
}

export function getPlatformHealthStatus(session: ServerSessionContext | null) {
  assertAdminPermission(session, "health:read");
  const env = parseServerEnv();

  return {
    apiStatus: "healthy",
    databaseConfigured: Boolean(env.DATABASE_URL),
    redisConfigured: Boolean(
      env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN,
    ),
    authConfigured: Boolean(env.DATABASE_URL && env.BETTER_AUTH_SECRET),
    sentryConfigured: Boolean(env.SENTRY_DSN),
    versions: {
      rules: "rules-1.0.0",
      fusionPolicy: "fusion-1.0.0",
      verdictPolicy: "policy-1.0.0",
      intelligence: "intel-1.0.0",
    },
    checkedAt: new Date().toISOString(),
  };
}

/**
 * Database-backed admin overview metrics (falls back to in-memory/catalog when DATABASE_URL is unset).
 */
export async function getAdminOverviewMetricsAsync(
  session: ServerSessionContext | null,
) {
  assertAdminPermission(session, "dashboard:view");
  const env = parseServerEnv();
  if (!env.DATABASE_URL) {
    return getAdminOverviewMetrics(session);
  }

  const db = getDb();
  const [awaitingRows, reviewRows, verifiedIndicatorsCount, auditCountRows] =
    await Promise.all([
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(scamReports)
        .where(sql`${scamReports.status} = 'user_reported'`),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(scamReports)
        .where(sql`${scamReports.status} = 'under_review'`),
      countVerifiedIndicators(),
      db.select({ count: sql<number>`count(*)::int` }).from(auditLogs),
    ]);

  const alerts = listPublicScamAlerts();
  const corrections = getCorrectionRequests();

  return {
    storageConfigured: true,
    reportsAwaitingReview: awaitingRows[0]?.count ?? 0,
    reportsUnderReview: reviewRows[0]?.count ?? 0,
    verifiedPublishedIndicators: verifiedIndicatorsCount,
    activeScamAlerts: alerts.length,
    pendingCorrections: corrections.filter((c) => c.status === "pending_review")
      .length,
    auditEventCount: auditCountRows[0]?.count ?? 0,
  };
}

/**
 * Database-backed moderation queue listing (falls back to in-memory when DATABASE_URL is unset).
 */
export async function listModerationQueueAsync(
  session: ServerSessionContext | null,
  params?: {
    status?: ReportLifecycleState | "all";
    page?: number;
    pageSize?: number;
  },
) {
  assertAdminPermission(session, "reports:read");
  const env = parseServerEnv();
  if (!env.DATABASE_URL) {
    return listModerationQueue(session, params);
  }

  const page = Math.max(1, params?.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, params?.pageSize ?? 20));
  const offset = (page - 1) * pageSize;

  const res = await listScamReportsForModeration({
    status:
      params?.status && params.status !== "all" ? params.status : undefined,
    limit: pageSize,
    offset,
  });

  return {
    items: res.items.map((r) => ({
      id: r.id,
      category: r.category,
      channel: r.channel,
      redactedContent: r.redactedContent,
      status: r.status as ReportLifecycleState,
      assignedReviewerId: null,
      assignmentHistory: [],
      statusHistory: [],
      createdAt: r.createdAt.toISOString(),
    })),
    total: res.total,
    page,
    pageSize,
  };
}

/**
 * Database-backed moderation status transition with atomic audit & history persistence.
 */
export async function moderateReportStatusAsync(params: {
  session: ServerSessionContext | null;
  reportId: string;
  currentStatus: ReportLifecycleState;
  nextStatus: ReportLifecycleState;
  reason: string;
}) {
  const actor = assertAdminPermission(params.session, "reports:moderate");
  const validatedNext = assertReportTransition(
    params.currentStatus,
    params.nextStatus,
  );
  const env = parseServerEnv();
  if (!env.DATABASE_URL) {
    return moderateReportStatus({
      session: params.session,
      reportId: params.reportId,
      nextStatus: validatedNext,
      reason: params.reason,
    });
  }

  const updated = await updateReportStatusWithAudit({
    reportId: params.reportId,
    fromStatus: params.currentStatus,
    toStatus: validatedNext,
    actorId: actor.userId,
    reason: params.reason,
    correlationId: randomUUID(),
  });

  if (!updated) {
    throw new Error(`Report ${params.reportId} not found or state changed.`);
  }

  return updated;
}
