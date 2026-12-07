import "server-only";

import { createHash } from "node:crypto";
import { z } from "zod";
import { redactSensitiveTokens } from "@/lib/security/pii-redactor";
import { urlInputSchema } from "@/lib/validation/forms";
import {
  CLAIMED_ORGANISATIONS,
  REPORT_CATEGORIES,
  REPORT_CHANNELS,
  type ClaimedOrganisationId,
  type ReportCategoryId,
  type ReportChannelId,
} from "./taxonomy";

const categoryIds = REPORT_CATEGORIES.map((c) => c.id) as [
  ReportCategoryId,
  ...ReportCategoryId[],
];
const channelIds = REPORT_CHANNELS.map((c) => c.id) as [
  ReportChannelId,
  ...ReportChannelId[],
];
const orgIds = CLAIMED_ORGANISATIONS.map((o) => o.id) as [
  ClaimedOrganisationId,
  ...ClaimedOrganisationId[],
];

export const reportSubmissionSchema = z.object({
  category: z.enum(categoryIds),
  channel: z.enum(channelIds),
  description: z.string().trim().min(10).max(2000),
  suspiciousUrl: z
    .string()
    .trim()
    .max(2048)
    .optional()
    .transform((v) => (v === "" ? undefined : v)),
  claimedOrganisation: z.enum(orgIds).optional().default("none"),
  incidentDate: z
    .string()
    .trim()
    .max(32)
    .optional()
    .transform((v) => (v === "" ? undefined : v)),
  requestedMoneyOrSecret: z.boolean().optional().default(false),
  alreadyAffected: z.boolean().optional().default(false),
  analysisRefId: z.string().uuid().optional(),
  consentModeration: z.literal(true),
  consentResearch: z.boolean().optional().default(false),
});

export type ReportSubmissionInput = z.infer<typeof reportSubmissionSchema>;

export interface SanitisedReportPayload {
  category: ReportCategoryId;
  channel: ReportChannelId;
  redactedContent: string;
  redactedCount: number;
  extractedUrl: string | null;
  claimedOrganisation: ClaimedOrganisationId;
  alreadyAffected: boolean;
  consentResearch: boolean;
  dedupFingerprint: string;
}

/**
 * Redacts personal secrets (OTPs, PINs, NIDs, phones, emails) and validates
 * any optional suspicious URL without fetching remote content.
 */
export function prepareSanitisedReport(
  input: ReportSubmissionInput,
): SanitisedReportPayload {
  let canonicalUrl: string | null = null;
  if (input.suspiciousUrl) {
    const urlParsed = urlInputSchema.safeParse(input.suspiciousUrl);
    if (!urlParsed.success) {
      throw new Error(urlParsed.error.issues[0]?.message ?? "URL_INVALID");
    }
    // Strip query string / fragment from stored URL candidate to prevent token leakage
    const u = new URL(urlParsed.data);
    canonicalUrl = `${u.protocol}//${u.hostname}${u.pathname}`;
  }

  const { redactedText, redactedCount } = redactSensitiveTokens(
    input.description,
  );

  // Prefix metadata safely inside redactedContent while staying within 2,000 chars
  const redactedContent = redactedText.slice(0, 2000);

  const fingerprintBasis = canonicalUrl
    ? `url:${canonicalUrl}`
    : `cat:${input.category}|txt:${redactedContent.toLowerCase().slice(0, 120)}`;

  const dedupFingerprint = createHash("sha256")
    .update(fingerprintBasis)
    .digest("hex");

  return {
    category: input.category,
    channel: input.channel,
    redactedContent,
    redactedCount,
    extractedUrl: canonicalUrl,
    claimedOrganisation: input.claimedOrganisation,
    alreadyAffected: input.alreadyAffected,
    consentResearch: input.consentResearch,
    dedupFingerprint,
  };
}
