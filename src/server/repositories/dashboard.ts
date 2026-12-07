import "server-only";

import { and, desc, eq } from "drizzle-orm";
import { parseServerEnv } from "@/config/env";
import { getDb } from "@/db";
import {
  accountDeletionRequests,
  userAnalysisHistory,
  userConsentSettings,
  userNotificationPrefs,
  userNotifications,
  userProfiles,
  userSavedResources,
} from "@/db/schema";

export async function getOrCreateUserProfileInDb(params: {
  userId: string;
  displayName: string;
}) {
  const env = parseServerEnv();
  if (!env.DATABASE_URL) return null;

  const db = getDb();
  const [existing] = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.userId, params.userId))
    .limit(1);

  if (existing) return existing;

  const [created] = await db
    .insert(userProfiles)
    .values({
      userId: params.userId,
      displayName: params.displayName.slice(0, 80),
      preferredLocale: "bn",
    })
    .onConflictDoNothing()
    .returning();

  return created ?? existing ?? null;
}

export async function updateUserProfileInDb(params: {
  userId: string;
  displayName?: string;
  preferredLocale?: "bn" | "en";
}) {
  const env = parseServerEnv();
  if (!env.DATABASE_URL) return null;

  const db = getDb();
  const [updated] = await db
    .update(userProfiles)
    .set({
      ...(params.displayName
        ? { displayName: params.displayName.trim().slice(0, 80) }
        : {}),
      ...(params.preferredLocale
        ? { preferredLocale: params.preferredLocale }
        : {}),
      updatedAt: new Date(),
    })
    .where(eq(userProfiles.userId, params.userId))
    .returning();

  return updated ?? null;
}

export async function recordUserAnalysisHistoryInDb(params: {
  ownerUserId: string;
  analysisId: string;
  inputType: "message" | "url";
  verdict: string;
  summaryBn: string;
  summaryEn: string;
}) {
  const env = parseServerEnv();
  if (!env.DATABASE_URL) return false;

  const db = getDb();
  const [consent] = await db
    .select()
    .from(userConsentSettings)
    .where(eq(userConsentSettings.userId, params.ownerUserId))
    .limit(1);

  // Only persist user history when user explicitly opted in
  if (!consent?.historyPersistence) {
    return false;
  }

  await db
    .insert(userAnalysisHistory)
    .values({
      ownerUserId: params.ownerUserId,
      analysisId: params.analysisId,
      inputType: params.inputType,
      verdict: params.verdict,
      summaryBn: params.summaryBn,
      summaryEn: params.summaryEn,
    })
    .onConflictDoNothing();

  return true;
}

export async function listUserHistoryInDb(ownerUserId: string) {
  const env = parseServerEnv();
  if (!env.DATABASE_URL) return null;
  const db = getDb();
  return db
    .select()
    .from(userAnalysisHistory)
    .where(eq(userAnalysisHistory.ownerUserId, ownerUserId))
    .orderBy(desc(userAnalysisHistory.createdAt))
    .limit(100);
}

export async function upsertUserConsentInDb(params: {
  userId: string;
  historyPersistence: boolean;
  anonymisedResearch: boolean;
  policyVersion?: string;
}) {
  const env = parseServerEnv();
  if (!env.DATABASE_URL) return null;
  const db = getDb();

  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(userConsentSettings)
      .where(eq(userConsentSettings.userId, params.userId))
      .limit(1);

    const now = new Date();
    let row;
    if (existing) {
      [row] = await tx
        .update(userConsentSettings)
        .set({
          historyPersistence: params.historyPersistence,
          anonymisedResearch: params.anonymisedResearch,
          policyVersion: params.policyVersion ?? existing.policyVersion,
          updatedAt: now,
        })
        .where(eq(userConsentSettings.userId, params.userId))
        .returning();
    } else {
      [row] = await tx
        .insert(userConsentSettings)
        .values({
          userId: params.userId,
          essentialStorage: true,
          historyPersistence: params.historyPersistence,
          anonymisedResearch: params.anonymisedResearch,
          policyVersion: params.policyVersion ?? "1.0.0",
          updatedAt: now,
        })
        .returning();
    }

    // If user withdraws historyPersistence consent, purge their stored history immediately
    if (!params.historyPersistence) {
      await tx
        .delete(userAnalysisHistory)
        .where(eq(userAnalysisHistory.ownerUserId, params.userId));
    }

    return row ?? null;
  });
}

export async function executeUserAccountDeletionInDb(params: {
  userId: string;
  reason?: string;
}) {
  const env = parseServerEnv();
  if (!env.DATABASE_URL) return null;
  const db = getDb();

  return db.transaction(async (tx) => {
    await tx
      .delete(userAnalysisHistory)
      .where(eq(userAnalysisHistory.ownerUserId, params.userId));
    await tx
      .delete(userSavedResources)
      .where(eq(userSavedResources.ownerUserId, params.userId));
    await tx
      .delete(userNotifications)
      .where(eq(userNotifications.ownerUserId, params.userId));
    await tx
      .delete(userNotificationPrefs)
      .where(eq(userNotificationPrefs.userId, params.userId));
    await tx
      .delete(userConsentSettings)
      .where(eq(userConsentSettings.userId, params.userId));
    await tx.delete(userProfiles).where(eq(userProfiles.userId, params.userId));

    const [deletionRecord] = await tx
      .insert(accountDeletionRequests)
      .values({
        userId: params.userId,
        status: "completed",
        reason: params.reason?.slice(0, 300) ?? null,
        completedAt: new Date(),
      })
      .returning();

    return deletionRecord ?? null;
  });
}

export async function markNotificationReadInDb(
  ownerUserId: string,
  notificationId: string,
) {
  const env = parseServerEnv();
  if (!env.DATABASE_URL) return false;
  const db = getDb();
  const res = await db
    .update(userNotifications)
    .set({ read: true })
    .where(
      and(
        eq(userNotifications.id, notificationId),
        eq(userNotifications.ownerUserId, ownerUserId),
      ),
    )
    .returning({ id: userNotifications.id });
  return res.length > 0;
}
