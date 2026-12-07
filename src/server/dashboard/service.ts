import "server-only";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { getAuth, isAuthConfigured } from "@/server/auth";
import { getPublishedArticleBySlug } from "@/server/awareness/service";
import { AppError } from "@/server/errors/app-error";
import { listPublicScamAlerts } from "@/server/intelligence/service";
import type {
  AccountDeletionRequest,
  NotificationPreferences,
  SavedResourceItem,
  UserConsentSettings,
  UserDashboardProfile,
  UserHistoryItem,
  UserNotificationItem,
  UserReportItem,
} from "./types";

export interface DashboardSession {
  userId: string;
  email: string;
  name: string;
  mfaVerified: boolean;
}

export async function getDashboardSession(): Promise<DashboardSession | null> {
  if (!isAuthConfigured()) {
    return null;
  }
  let session;
  try {
    session = await getAuth().api.getSession({
      headers: await headers(),
    });
  } catch {
    return null;
  }
  if (!session?.user) {
    return null;
  }
  const userWithMfa = session.user as typeof session.user & {
    twoFactorEnabled?: boolean;
  };
  return {
    userId: session.user.id,
    email: session.user.email,
    name: session.user.name,
    mfaVerified: Boolean(userWithMfa.twoFactorEnabled),
  };
}

// Per-user scoped stores (keyed by server-verified userId; never trusted from client input)
const profileStore = new Map<string, UserDashboardProfile>();
const historyStore: UserHistoryItem[] = [];
const userReportStore: UserReportItem[] = [];
const savedResourceStore: SavedResourceItem[] = [];
const notificationStore: UserNotificationItem[] = [];
const notifPrefsStore = new Map<string, NotificationPreferences>();
const consentStore = new Map<string, UserConsentSettings>();
const deletionStore: AccountDeletionRequest[] = [];

export function getOrInitProfile(
  session: DashboardSession,
): UserDashboardProfile {
  let prof = profileStore.get(session.userId);
  if (!prof) {
    prof = {
      userId: session.userId,
      displayName: session.name || "SAJAG User",
      email: session.email,
      preferredLanguage: "bn",
      timezone: "Asia/Dhaka",
      createdAt: new Date().toISOString(),
    };
    profileStore.set(session.userId, prof);
  }
  return prof;
}

export function updateProfile(
  session: DashboardSession,
  updates: {
    displayName?: string;
    preferredLanguage?: "bn" | "en";
    timezone?: string;
  },
): UserDashboardProfile {
  const prof = getOrInitProfile(session);
  if (updates.displayName)
    prof.displayName = updates.displayName.trim().slice(0, 80);
  if (updates.preferredLanguage)
    prof.preferredLanguage = updates.preferredLanguage;
  if (updates.timezone) prof.timezone = updates.timezone.trim().slice(0, 64);
  return prof;
}

export function listUserHistory(
  userId: string,
  params?: { inputType?: "message" | "url" | "all" },
): UserHistoryItem[] {
  return historyStore.filter(
    (h) =>
      h.ownerUserId === userId &&
      (!params?.inputType ||
        params.inputType === "all" ||
        h.inputType === params.inputType),
  );
}

export function getUserHistoryById(
  userId: string,
  analysisId: string,
): UserHistoryItem {
  const item = historyStore.find((h) => h.analysisId === analysisId);
  if (!item) {
    throw new AppError("NOT_FOUND", "Analysis history item not found.", 404);
  }
  if (item.ownerUserId !== userId) {
    throw new AppError("AUTHORISATION_ERROR", "Access denied.", 403);
  }
  return item;
}

export function listUserReports(userId: string): UserReportItem[] {
  return userReportStore.filter((r) => r.ownerUserId === userId);
}

export function getUserReportById(
  userId: string,
  reportId: string,
): UserReportItem {
  const rep = userReportStore.find((r) => r.reportId === reportId);
  if (!rep) {
    throw new AppError("NOT_FOUND", "Report not found.", 404);
  }
  if (rep.ownerUserId !== userId) {
    throw new AppError("AUTHORISATION_ERROR", "Access denied.", 403);
  }
  return rep;
}

export function listSavedResources(userId: string): SavedResourceItem[] {
  return savedResourceStore.filter((s) => s.ownerUserId === userId);
}

export function saveEducationalResource(params: {
  userId: string;
  resourceType: "awareness_article" | "scam_alert";
  slugOrId: string;
}): SavedResourceItem {
  const existing = savedResourceStore.find(
    (s) => s.ownerUserId === params.userId && s.slugOrId === params.slugOrId,
  );
  if (existing) return existing;

  let titleBn = "";
  let titleEn = "";
  let href = "";

  if (params.resourceType === "awareness_article") {
    const art = getPublishedArticleBySlug(params.slugOrId);
    if (!art) {
      throw new AppError(
        "NOT_FOUND",
        "Only published awareness articles can be saved.",
        404,
      );
    }
    titleBn = art.titleBn;
    titleEn = art.titleEn;
    href = `/learn/${art.slug}`;
  } else {
    const alert = listPublicScamAlerts().find((a) => a.id === params.slugOrId);
    if (!alert) {
      throw new AppError("NOT_FOUND", "Published alert not found.", 404);
    }
    titleBn = alert.titleBn;
    titleEn = alert.titleEn;
    href = "/intelligence";
  }

  const item: SavedResourceItem = {
    id: randomUUID(),
    ownerUserId: params.userId,
    resourceType: params.resourceType,
    slugOrId: params.slugOrId,
    titleBn,
    titleEn,
    href,
    savedAt: new Date().toISOString(),
  };
  savedResourceStore.unshift(item);
  return item;
}

export function removeSavedResource(userId: string, savedId: string): void {
  const idx = savedResourceStore.findIndex((s) => s.id === savedId);
  if (idx === -1) {
    throw new AppError("NOT_FOUND", "Saved resource not found.", 404);
  }
  if (savedResourceStore[idx]!.ownerUserId !== userId) {
    throw new AppError("AUTHORISATION_ERROR", "Access denied.", 403);
  }
  savedResourceStore.splice(idx, 1);
}

export function listUserNotifications(userId: string): UserNotificationItem[] {
  return notificationStore.filter((n) => n.ownerUserId === userId);
}

export function markUserNotificationRead(
  userId: string,
  notifId: string,
): void {
  const item = notificationStore.find((n) => n.id === notifId);
  if (!item) {
    throw new AppError("NOT_FOUND", "Notification not found.", 404);
  }
  if (item.ownerUserId !== userId) {
    throw new AppError("AUTHORISATION_ERROR", "Access denied.", 403);
  }
  item.read = true;
}

export function markAllUserNotificationsRead(userId: string): number {
  let count = 0;
  for (const item of notificationStore) {
    if (item.ownerUserId === userId && !item.read) {
      item.read = true;
      count++;
    }
  }
  return count;
}

export function getNotificationPreferences(
  userId: string,
): NotificationPreferences {
  let prefs = notifPrefsStore.get(userId);
  if (!prefs) {
    prefs = {
      reportUpdates: true,
      securityAlerts: true,
      publicScamAlerts: false,
      emailEnabled: false,
    };
    notifPrefsStore.set(userId, prefs);
  }
  return prefs;
}

export function updateNotificationPreferences(
  userId: string,
  updates: Partial<NotificationPreferences>,
): NotificationPreferences {
  const prefs = getNotificationPreferences(userId);
  Object.assign(prefs, updates);
  return prefs;
}

export function getUserConsentSettings(userId: string): UserConsentSettings {
  let consent = consentStore.get(userId);
  if (!consent) {
    consent = {
      researchContribution: false,
      policyVersion: "privacy-1.0.0",
      updatedAt: new Date().toISOString(),
    };
    consentStore.set(userId, consent);
  }
  return consent;
}

export function updateUserConsentSettings(
  userId: string,
  researchContribution: boolean,
): UserConsentSettings {
  const consent = {
    researchContribution,
    policyVersion: "privacy-1.0.0",
    updatedAt: new Date().toISOString(),
  };
  consentStore.set(userId, consent);
  return consent;
}

export function generateUserDataExport(session: DashboardSession) {
  return {
    exportedAt: new Date().toISOString(),
    profile: getOrInitProfile(session),
    savedResources: listSavedResources(session.userId),
    notificationPreferences: getNotificationPreferences(session.userId),
    consentSettings: getUserConsentSettings(session.userId),
    reports: listUserReports(session.userId),
    history: listUserHistory(session.userId),
  };
}

export function requestAccountDeletion(
  session: DashboardSession,
): AccountDeletionRequest {
  // Remove user-scoped mutable preferences & saved resources
  profileStore.delete(session.userId);
  notifPrefsStore.delete(session.userId);
  consentStore.delete(session.userId);

  for (let i = savedResourceStore.length - 1; i >= 0; i--) {
    if (savedResourceStore[i]!.ownerUserId === session.userId) {
      savedResourceStore.splice(i, 1);
    }
  }
  for (let i = notificationStore.length - 1; i >= 0; i--) {
    if (notificationStore[i]!.ownerUserId === session.userId) {
      notificationStore.splice(i, 1);
    }
  }

  const record: AccountDeletionRequest = {
    requestId: randomUUID(),
    ownerUserId: session.userId,
    status: "completed",
    requestedAt: new Date().toISOString(),
    retentionNote:
      "User profile, preferences, and saved items removed; statutory anonymised audit/report references follow approved retention policy.",
  };
  deletionStore.push(record);
  return record;
}

// Test-only seed helper (internal)
export function _seedDashboardTestRecords(params: {
  history?: UserHistoryItem;
  report?: UserReportItem;
  notification?: UserNotificationItem;
}) {
  if (params.history) historyStore.push(params.history);
  if (params.report) userReportStore.push(params.report);
  if (params.notification) notificationStore.push(params.notification);
}
