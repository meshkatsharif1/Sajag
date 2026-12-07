import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
  check,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { consentRecords } from "./consent";

export const reportStatusEnum = pgEnum("report_status", [
  "user_reported",
  "under_review",
  "corroborated",
  "verified",
  "rejected",
  "closed",
]);

/**
 * User-submitted scam reports.
 * Never auto-published; content is PII-redacted prior to persistence.
 */
export const scamReports = pgTable(
  "scam_reports",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    category: text("category").notNull(),
    channel: text("channel").notNull(),
    redactedContent: text("redacted_content").notNull(),
    extractedUrl: text("extracted_url"),
    alreadyAffected: boolean("already_affected").default(false).notNull(),
    reporterUserId: text("reporter_user_id"),
    status: reportStatusEnum("status").default("user_reported").notNull(),
    duplicateOfId: uuid("duplicate_of_id").references(
      (): AnyPgColumn => scamReports.id,
      { onDelete: "set null" },
    ),
    consentId: uuid("consent_id")
      .notNull()
      .references(() => consentRecords.id, { onDelete: "restrict" }),
    purgeAfter: timestamp("purge_after", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    check(
      "chk_report_content_len",
      sql`length(${t.redactedContent}) >= 10 AND length(${t.redactedContent}) <= 2000`,
    ),
    index("idx_reports_status_created").on(t.status, t.createdAt),
    index("idx_reports_duplicate_of").on(t.duplicateOfId),
    index("idx_reports_reporter_user").on(t.reporterUserId, t.createdAt),
  ],
);

/**
 * Append-only status transition history for user-submitted scam reports.
 */
export const reportStatusHistory = pgTable(
  "report_status_history",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    reportId: uuid("report_id")
      .notNull()
      .references(() => scamReports.id, { onDelete: "cascade" }),
    fromStatus: text("from_status"),
    toStatus: text("to_status").notNull(),
    actorId: text("actor_id"),
    reason: text("reason").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("idx_report_status_history_report").on(t.reportId, t.createdAt),
  ],
);
