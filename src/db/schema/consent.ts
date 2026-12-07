import {
  boolean,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const consentPurposeEnum = pgEnum("consent_purpose", [
  "moderation_review",
  "anonymised_research",
]);

export const consentRecords = pgTable(
  "consent_records",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    subjectRef: text("subject_ref").notNull(), // Pseudonymous hash; never raw phone/NID
    purpose: consentPurposeEnum("purpose").notNull(),
    policyVersion: text("policy_version").notNull(),
    granted: boolean("granted").notNull(),
    grantedAt: timestamp("granted_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    withdrawnAt: timestamp("withdrawn_at", { withTimezone: true }),
  },
  (t) => [index("idx_consent_subject_purpose").on(t.subjectRef, t.purpose)],
);
