import "server-only";

import { and, desc, eq, gt, isNull, or, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  auditLogs,
  indicatorVersions,
  intelSources,
  moderationActions,
  threatIndicators,
} from "@/db/schema";

export type DbIndicatorStatus =
  | "user_reported"
  | "under_review"
  | "corroborated"
  | "verified"
  | "disputed"
  | "expired"
  | "removed";

/**
 * Parameterised repository query for verified threat indicators.
 */
export async function countVerifiedIndicators(): Promise<number> {
  const db = getDb();
  const rows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(threatIndicators)
    .where(eq(threatIndicators.status, "verified"));

  return rows[0]?.count ?? 0;
}

/**
 * Looks up an active, non-expired, verified threat indicator by type and normalised value.
 */
export async function findActiveVerifiedIndicator(
  indicatorType: string,
  normalisedValue: string,
) {
  const db = getDb();
  const now = new Date();
  const rows = await db
    .select({
      id: threatIndicators.id,
      indicatorType: threatIndicators.indicatorType,
      normalisedValue: threatIndicators.normalisedValue,
      status: threatIndicators.status,
      lastReviewedAt: threatIndicators.lastReviewedAt,
      expiresAt: threatIndicators.expiresAt,
      createdAt: threatIndicators.createdAt,
    })
    .from(threatIndicators)
    .where(
      and(
        eq(threatIndicators.indicatorType, indicatorType),
        eq(threatIndicators.normalisedValue, normalisedValue),
        eq(threatIndicators.status, "verified"),
        or(
          isNull(threatIndicators.expiresAt),
          gt(threatIndicators.expiresAt, now),
        ),
      ),
    )
    .limit(1);

  return rows[0] ?? null;
}

/**
 * Creates a candidate threat indicator with provenance and initial version record inside a transaction.
 */
export async function createCandidateIndicatorInDb(params: {
  indicatorType: string;
  normalisedValue: string;
  sourceName: string;
  actorId: string;
  reason: string;
  expiresAt?: Date | null;
}) {
  const db = getDb();
  return db.transaction(async (tx) => {
    let [source] = await tx
      .select({ id: intelSources.id })
      .from(intelSources)
      .where(eq(intelSources.name, params.sourceName))
      .limit(1);

    if (!source) {
      [source] = await tx
        .insert(intelSources)
        .values({
          name: params.sourceName,
          sourceType: "internal_moderation",
          licenseType: "internal",
          commercialAllowed: false,
          reliabilityTier: "medium",
        })
        .returning({ id: intelSources.id });
    }

    const [created] = await tx
      .insert(threatIndicators)
      .values({
        indicatorType: params.indicatorType,
        normalisedValue: params.normalisedValue,
        status: "user_reported",
        sourceId: source?.id ?? null,
        expiresAt: params.expiresAt ?? null,
      })
      .returning();

    if (!created) {
      throw new Error("Failed to create threat indicator.");
    }

    await tx.insert(indicatorVersions).values({
      indicatorId: created.id,
      versionNumber: 1,
      status: "user_reported",
      actorId: params.actorId,
      reason: params.reason.slice(0, 300),
    });

    return created;
  });
}

/**
 * Atomically transitions a threat indicator status, appends version history,
 * moderation action, and audit log inside a PostgreSQL transaction.
 */
export async function transitionIndicatorStatusInDb(params: {
  indicatorId: string;
  fromStatus: DbIndicatorStatus;
  toStatus: DbIndicatorStatus;
  actorId: string;
  reason: string;
  correlationId: string;
}) {
  const db = getDb();
  return db.transaction(async (tx) => {
    const now = new Date();
    const [updated] = await tx
      .update(threatIndicators)
      .set({
        status: params.toStatus,
        lastReviewedAt:
          params.toStatus === "verified" || params.toStatus === "disputed"
            ? now
            : undefined,
      })
      .where(
        and(
          eq(threatIndicators.id, params.indicatorId),
          eq(threatIndicators.status, params.fromStatus),
        ),
      )
      .returning();

    if (!updated) {
      return null;
    }

    const [latestVersion] = await tx
      .select({ versionNumber: indicatorVersions.versionNumber })
      .from(indicatorVersions)
      .where(eq(indicatorVersions.indicatorId, params.indicatorId))
      .orderBy(desc(indicatorVersions.versionNumber))
      .limit(1);

    const nextVersion = (latestVersion?.versionNumber ?? 0) + 1;

    await tx.insert(indicatorVersions).values({
      indicatorId: params.indicatorId,
      versionNumber: nextVersion,
      status: params.toStatus,
      actorId: params.actorId,
      reason: params.reason.slice(0, 300),
    });

    await tx.insert(moderationActions).values({
      targetType: "threat_indicator",
      targetId: params.indicatorId,
      actorId: params.actorId,
      fromState: params.fromStatus,
      toState: params.toStatus,
      reason: params.reason.slice(0, 300),
    });

    await tx.insert(auditLogs).values({
      actorId: params.actorId,
      action: `intelligence.indicator.${params.toStatus}`,
      resourceType: "threat_indicator",
      resourceId: params.indicatorId,
      correlationId: params.correlationId,
    });

    return updated;
  });
}
