import type { InferInsertModel } from "drizzle-orm";
import {
  analysisRecords,
  consentRecords,
  intelSources,
  roles,
  rulesetVersions,
  scamReports,
  threatIndicators,
} from "@/db/schema";

/**
 * Strictly synthetic development and test fixtures.
 * NEVER run automatically against production.
 */
export const SYNTHETIC_ROLES: InferInsertModel<typeof roles>[] = [
  {
    roleKey: "super_admin",
    description: "Full system administration (MFA required)",
  },
  {
    roleKey: "moderator",
    description: "Reviews reports and threat indicators",
  },
  {
    roleKey: "intel_reviewer",
    description: "Secondary verification & appeals",
  },
  {
    roleKey: "read_only_auditor",
    description: "Immutable audit log inspection",
  },
];

export const SYNTHETIC_RULESETS: InferInsertModel<typeof rulesetVersions>[] = [
  {
    versionTag: "rules-v1.0.0-dev",
    status: "active",
    evalSummary: { syntheticBaseline: true },
  },
];

export const SYNTHETIC_INTEL_SOURCES: InferInsertModel<typeof intelSources>[] =
  [
    {
      name: "SAJAG Synthetic Test Source",
      sourceType: "internal_moderation",
      licenseType: "internal",
      commercialAllowed: true,
      reliabilityTier: "high",
    },
  ];

export const SYNTHETIC_INDICATORS: InferInsertModel<typeof threatIndicators>[] =
  [
    {
      indicatorType: "domain",
      normalisedValue: "bkash-verify-sample.invalid",
      status: "verified",
    },
    {
      indicatorType: "domain",
      normalisedValue: "parcel-fee-sample.invalid",
      status: "under_review",
    },
  ];

export const SYNTHETIC_CONSENTS: InferInsertModel<typeof consentRecords>[] = [
  {
    subjectRef: "anon_hash_sample_001",
    purpose: "moderation_review",
    policyVersion: "2026-12-06-draft",
    granted: true,
  },
];

export const SYNTHETIC_ANALYSES: InferInsertModel<typeof analysisRecords>[] = [
  {
    inputType: "message",
    detectedLang: "bn",
    verdict: "no_red_flags_found",
    latencyMs: 42,
  },
];

export function buildSyntheticReport(
  consentId: string,
): InferInsertModel<typeof scamReports> {
  return {
    category: "mfs_impersonation",
    channel: "sms",
    redactedContent:
      "Synthetic test report: Your [BRAND_MFS] account is suspended. Verify at https://bkash-verify-sample.invalid",
    extractedUrl: "https://bkash-verify-sample.invalid",
    alreadyAffected: false,
    status: "user_reported",
    consentId,
  };
}
