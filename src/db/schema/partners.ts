import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Institutional partner organisations (sandbox & future approved production tenants).
 */
export const partnerOrgs = pgTable(
  "partner_orgs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    partnerSlug: text("partner_slug").notNull(),
    name: text("name").notNull(),
    environment: text("environment").notNull().default("sandbox"),
    status: text("status").notNull().default("active"),
    scopes: jsonb("scopes").$type<string[]>().notNull(),
    dailyQuota: integer("daily_quota").notNull().default(500),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [uniqueIndex("uq_partner_orgs_slug").on(t.partnerSlug)],
);

/**
 * Hashed partner API credentials (raw secrets are never stored).
 */
export const partnerCredentials = pgTable(
  "partner_credentials",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    partnerId: uuid("partner_id")
      .notNull()
      .references(() => partnerOrgs.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    status: text("status").notNull().default("active"),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex("uq_partner_credentials_hash").on(t.tokenHash),
    index("idx_partner_credentials_org").on(t.partnerId, t.status),
  ],
);

/**
 * Privacy-safe partner API usage metering (never logs raw messages or URLs).
 */
export const partnerUsageLogs = pgTable(
  "partner_usage_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    partnerId: uuid("partner_id")
      .notNull()
      .references(() => partnerOrgs.id, { onDelete: "cascade" }),
    endpoint: text("endpoint").notNull(),
    environment: text("environment").notNull().default("sandbox"),
    succeeded: integer("succeeded").notNull().default(0),
    failed: integer("failed").notNull().default(0),
    recordedAt: timestamp("recorded_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("idx_partner_usage_org_time").on(t.partnerId, t.recordedAt)],
);
