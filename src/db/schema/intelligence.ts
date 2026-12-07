import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const indicatorStatusEnum = pgEnum("indicator_status", [
  "user_reported",
  "under_review",
  "corroborated",
  "verified",
  "disputed",
  "expired",
  "removed",
]);

export const intelSources = pgTable("intel_sources", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().unique(),
  sourceType: text("source_type").notNull(), // 'internal_moderation' | 'official_allowlist' | 'open_feed'
  licenseType: text("license_type").notNull(),
  commercialAllowed: boolean("commercial_allowed").default(false).notNull(),
  reliabilityTier: text("reliability_tier").notNull(), // 'high' | 'medium' | 'low'
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const threatIndicators = pgTable(
  "threat_indicators",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    indicatorType: text("indicator_type").notNull(), // 'url' | 'domain' | 'pattern' | 'phone_h2'
    normalisedValue: text("normalised_value").notNull(),
    status: indicatorStatusEnum("status").default("user_reported").notNull(),
    sourceId: uuid("source_id").references(() => intelSources.id, {
      onDelete: "restrict",
    }),
    lastReviewedAt: timestamp("last_reviewed_at", { withTimezone: true }),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex("uq_indicator_type_val").on(t.indicatorType, t.normalisedValue),
    index("idx_verified_indicators")
      .on(t.indicatorType, t.lastReviewedAt)
      .where(sql`status = 'verified'`),
    index("idx_indicators_expires_at").on(t.expiresAt),
  ],
);

/**
 * Version history for threat-indicator lifecycle transitions.
 */
export const indicatorVersions = pgTable(
  "indicator_versions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    indicatorId: uuid("indicator_id")
      .notNull()
      .references(() => threatIndicators.id, { onDelete: "cascade" }),
    versionNumber: integer("version_number").notNull(),
    status: indicatorStatusEnum("status").notNull(),
    actorId: text("actor_id"),
    reason: text("reason").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("idx_indicator_versions_indicator").on(
      t.indicatorId,
      t.versionNumber,
    ),
  ],
);
