import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { modelVersions, rulesetVersions } from "./models";

export const verdictEnum = pgEnum("verdict_type", [
  "likely_scam",
  "suspicious",
  "no_red_flags_found",
  "cant_tell",
]);

export const inputTypeEnum = pgEnum("input_type", ["message", "url"]);

export const decisionOutcomeEnum = pgEnum("decision_outcome", [
  "changed",
  "confirmed",
  "unsure",
]);

/**
 * Ephemeral metadata record for checks. Never stores raw submitted text, OTPs, PINs, or PII.
 */
export const analysisRecords = pgTable(
  "analysis_records",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    inputType: inputTypeEnum("input_type").notNull(),
    detectedLang: text("detected_lang").notNull(),
    verdict: verdictEnum("verdict").notNull(),
    rulesetVersionId: uuid("ruleset_version_id").references(
      () => rulesetVersions.id,
      {
        onDelete: "restrict",
      },
    ),
    modelVersionId: uuid("model_version_id").references(
      () => modelVersions.id,
      {
        onDelete: "restrict",
      },
    ),
    latencyMs: integer("latency_ms").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    check("chk_analysis_latency_non_negative", sql`${t.latencyMs} >= 0`),
    index("idx_analysis_created_verdict").on(t.createdAt, t.verdict),
  ],
);

export const detectionSignals = pgTable(
  "detection_signals",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    analysisId: uuid("analysis_id")
      .notNull()
      .references(() => analysisRecords.id, { onDelete: "cascade" }),
    reasonCode: text("reason_code").notNull(),
    engine: text("engine").notNull(), // 'rules_v1' | 'url_static' | 'intel_lookup'
    severity: text("severity").notNull(), // 'high' | 'medium' | 'low'
    verificationStatus: text("verification_status").notNull(), // 'verified' | 'pattern_detected'
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("idx_signals_analysis_id").on(t.analysisId)],
);

export const userFeedback = pgTable(
  "user_feedback",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    analysisId: uuid("analysis_id")
      .notNull()
      .references(() => analysisRecords.id, { onDelete: "cascade" }),
    decisionOutcome: decisionOutcomeEnum("decision_outcome").notNull(),
    helpful: boolean("helpful").notNull(),
    category: text("category"),
    redactedNote: text("redacted_note"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    check(
      "chk_feedback_note_len",
      sql`${t.redactedNote} IS NULL OR length(${t.redactedNote}) <= 300`,
    ),
    index("idx_feedback_analysis_id").on(t.analysisId),
  ],
);
