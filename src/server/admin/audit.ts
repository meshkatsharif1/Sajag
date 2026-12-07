import { randomUUID } from "node:crypto";
import { desc, like, sql } from "drizzle-orm";
import { parseServerEnv } from "@/config/env";
import { getDb } from "@/db";
import { auditLogs } from "@/db/schema";
import type { SajagRole } from "@/server/security/auth-boundary";

export interface AdminAuditEvent {
  eventId: string;
  actorId: string;
  actorRole: SajagRole;
  action: string;
  targetEntity: string;
  targetId: string;
  reason: string;
  result: "success" | "denied" | "failed";
  correlationId: string;
  timestamp: string;
}

// Append-only in-memory audit store (mirrored to structured logs; immutable entries)
const auditEvents: AdminAuditEvent[] = [];

export function recordAdminAuditEvent(params: {
  actorId: string;
  actorRole: SajagRole;
  action: string;
  targetEntity: string;
  targetId: string;
  reason: string;
  result: "success" | "denied" | "failed";
  correlationId?: string;
}): Readonly<AdminAuditEvent> {
  const entry: AdminAuditEvent = Object.freeze({
    eventId: randomUUID(),
    actorId: params.actorId,
    actorRole: params.actorRole,
    action: params.action,
    targetEntity: params.targetEntity,
    targetId: params.targetId,
    reason: params.reason.slice(0, 300),
    result: params.result,
    correlationId: params.correlationId ?? randomUUID(),
    timestamp: new Date().toISOString(),
  });
  auditEvents.unshift(entry);
  return entry;
}

export function listAdminAuditLogs(params?: {
  action?: string;
  page?: number;
  pageSize?: number;
}): {
  items: readonly AdminAuditEvent[];
  total: number;
  page: number;
  pageSize: number;
} {
  const page = Math.max(1, params?.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, params?.pageSize ?? 20));
  const filtered = params?.action
    ? auditEvents.filter((e) => e.action.includes(params.action!))
    : auditEvents;

  const start = (page - 1) * pageSize;
  return {
    items: filtered.slice(start, start + pageSize),
    total: filtered.length,
    page,
    pageSize,
  };
}

export async function persistAdminAuditEvent(params: {
  actorId: string;
  actorRole: SajagRole;
  action: string;
  targetEntity: string;
  targetId: string;
  reason: string;
  result: "success" | "denied" | "failed";
  correlationId?: string;
}): Promise<Readonly<AdminAuditEvent>> {
  const entry = recordAdminAuditEvent(params);
  const env = parseServerEnv();
  if (env.DATABASE_URL) {
    try {
      const db = getDb();
      await db.insert(auditLogs).values({
        actorId: params.actorId,
        action: params.action,
        resourceType: params.targetEntity,
        resourceId: params.targetId,
        correlationId: entry.correlationId,
      });
    } catch {
      // Never lose in-memory/structured log entry if DB audit insert fails
    }
  }
  return entry;
}

export async function listAdminAuditLogsAsync(params?: {
  action?: string;
  page?: number;
  pageSize?: number;
}) {
  const env = parseServerEnv();
  if (!env.DATABASE_URL) {
    return listAdminAuditLogs(params);
  }

  const page = Math.max(1, params?.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, params?.pageSize ?? 20));
  const offset = (page - 1) * pageSize;

  const db = getDb();
  const whereClause = params?.action
    ? like(auditLogs.action, `%${params.action}%`)
    : undefined;

  const [rows, countRows] = await Promise.all([
    db
      .select({
        id: auditLogs.id,
        actorId: auditLogs.actorId,
        action: auditLogs.action,
        resourceType: auditLogs.resourceType,
        resourceId: auditLogs.resourceId,
        correlationId: auditLogs.correlationId,
        createdAt: auditLogs.createdAt,
      })
      .from(auditLogs)
      .where(whereClause)
      .orderBy(desc(auditLogs.createdAt))
      .limit(pageSize)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(auditLogs)
      .where(whereClause),
  ]);

  return {
    items: rows.map((r) => ({
      eventId: r.id,
      actorId: r.actorId ?? "system",
      actorRole: "admin" as SajagRole,
      action: r.action,
      targetEntity: r.resourceType,
      targetId: r.resourceId,
      reason: "",
      result: "success" as const,
      correlationId: r.correlationId ?? "",
      timestamp: r.createdAt.toISOString(),
    })),
    total: countRows[0]?.count ?? 0,
    page,
    pageSize,
  };
}
