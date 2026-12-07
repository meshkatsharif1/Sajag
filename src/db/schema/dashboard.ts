import {
  boolean,
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { analysisRecords } from "./analysis";

/**
 * Authenticated user dashboard profile preferences (isolated from raw check inputs).
 */
export const userProfiles = pgTable("user_profiles", {
  userId: text("user_id").primaryKey(),
  displayName: text("display_name").notNull(),
  preferredLocale: text("preferred_locale").notNull().default("bn"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

/**
 * User-owned check history summaries (only persisted when user consents to historyPersistence).
 */
export const userAnalysisHistory = pgTable(
  "user_analysis_history",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ownerUserId: text("owner_user_id").notNull(),
    analysisId: uuid("analysis_id")
      .notNull()
      .references(() => analysisRecords.id, { onDelete: "cascade" }),
    inputType: text("input_type").notNull(),
    verdict: text("verdict").notNull(),
    summaryBn: text("summary_bn").notNull(),
    summaryEn: text("summary_en").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("idx_user_history_owner_created").on(t.ownerUserId, t.createdAt),
    uniqueIndex("uq_user_history_owner_analysis").on(
      t.ownerUserId,
      t.analysisId,
    ),
  ],
);

/**
 * User-bookmarked awareness articles, threat indicators, or analysis summaries.
 */
export const userSavedResources = pgTable(
  "user_saved_resources",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ownerUserId: text("owner_user_id").notNull(),
    resourceType: text("resource_type").notNull(),
    resourceId: text("resource_id").notNull(),
    titleBn: text("title_bn").notNull(),
    titleEn: text("title_en").notNull(),
    href: text("href").notNull(),
    savedAt: timestamp("saved_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex("uq_user_saved_resource").on(
      t.ownerUserId,
      t.resourceType,
      t.resourceId,
    ),
    index("idx_user_saved_owner").on(t.ownerUserId, t.savedAt),
  ],
);

/**
 * In-app user notifications (never stores sensitive message content or OTPs).
 */
export const userNotifications = pgTable(
  "user_notifications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ownerUserId: text("owner_user_id").notNull(),
    type: text("type").notNull(),
    titleBn: text("title_bn").notNull(),
    titleEn: text("title_en").notNull(),
    bodyBn: text("body_bn").notNull(),
    bodyEn: text("body_en").notNull(),
    referenceId: text("reference_id"),
    read: boolean("read").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("idx_user_notifications_owner").on(t.ownerUserId, t.createdAt)],
);

/**
 * User notification delivery preferences.
 */
export const userNotificationPrefs = pgTable("user_notification_prefs", {
  userId: text("user_id").primaryKey(),
  emailReportUpdates: boolean("email_report_updates").default(true).notNull(),
  emailSecurityAlerts: boolean("email_security_alerts").default(true).notNull(),
  inAppUpdates: boolean("in_app_updates").default(true).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

/**
 * User privacy and consent preferences.
 */
export const userConsentSettings = pgTable("user_consent_settings", {
  userId: text("user_id").primaryKey(),
  essentialStorage: boolean("essential_storage").default(true).notNull(),
  historyPersistence: boolean("history_persistence").default(false).notNull(),
  anonymisedResearch: boolean("anonymised_research").default(false).notNull(),
  policyVersion: text("policy_version").notNull().default("1.0.0"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

/**
 * User account deletion requests and retention status.
 */
export const accountDeletionRequests = pgTable(
  "account_deletion_requests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id").notNull(),
    status: text("status").notNull().default("scheduled"),
    reason: text("reason"),
    requestedAt: timestamp("requested_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (t) => [index("idx_deletion_requests_user").on(t.userId, t.requestedAt)],
);

/**
 * Privacy-safe transactional notification delivery log (never stores email addresses or raw content).
 */
export const notificationDeliveryLogs = pgTable(
  "notification_delivery_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    template: text("template").notNull(),
    referenceId: text("reference_id").notNull(),
    mode: text("mode").notNull(),
    providerMessageId: text("provider_message_id"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("idx_notification_delivery_ref").on(t.referenceId, t.createdAt),
  ],
);
