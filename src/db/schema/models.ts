import {
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const artifactStatusEnum = pgEnum("artifact_status", [
  "draft",
  "shadow",
  "active",
  "retired",
]);

export const rulesetVersions = pgTable("ruleset_versions", {
  id: uuid("id").defaultRandom().primaryKey(),
  versionTag: text("version_tag").notNull().unique(),
  status: artifactStatusEnum("status").default("draft").notNull(),
  evalSummary: jsonb("eval_summary").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const modelVersions = pgTable("model_versions", {
  id: uuid("id").defaultRandom().primaryKey(),
  versionTag: text("version_tag").notNull().unique(),
  licenseType: text("license_type").notNull(),
  status: artifactStatusEnum("status").default("draft").notNull(),
  evalSummary: jsonb("eval_summary").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
