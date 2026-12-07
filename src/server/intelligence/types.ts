export const INTELLIGENCE_POLICY_VERSION = "intel-1.0.0";

export type IndicatorType =
  "url" | "domain" | "pattern" | "impersonation_advisory" | "campaign";

export type IndicatorLifecycleState =
  | "candidate"
  | "under_verification"
  | "more_evidence_required"
  | "verified"
  | "published"
  | "rejected"
  | "expired"
  | "revoked"
  | "withdrawn";

export type SourceReliabilityTier = "high" | "moderate" | "low";

export interface InternalIndicatorRecord {
  id: string;
  indicatorType: IndicatorType;
  normalisedValue: string;
  category: string;
  status: IndicatorLifecycleState;
  sourceName: string;
  sourceReliability: SourceReliabilityTier;
  submittedByUserId: string;
  reviewedByUserId: string | null;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  watchForBn: string[];
  watchForEn: string[];
  actionsBn: string[];
  actionsEn: string[];
  firstObservedAt: string;
  lastVerifiedAt: string | null;
  publishedAt: string | null;
  expiresAt: string | null;
  revocationReason: string | null;
  policyVersion: string;
}

export interface PublicIntelligenceItem {
  id: string;
  indicatorType: IndicatorType;
  normalisedValue: string;
  category: string;
  verificationStatus: "verified";
  sourceReliability: SourceReliabilityTier;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  watchForBn: string[];
  watchForEn: string[];
  actionsBn: string[];
  actionsEn: string[];
  firstObservedAt: string;
  lastVerifiedAt: string;
  publishedAt: string;
  expiresAt: string | null;
  policyVersion: string;
}

export interface ScamAlertItem {
  id: string;
  category: string;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  affectedService: string;
  verificationStatus: "verified" | "advisory";
  publishedAt: string;
  expiresAt: string | null;
  actionsBn: string[];
  actionsEn: string[];
}

export interface CorrectionRequestRecord {
  correctionId: string;
  indicatorId: string;
  reasonCategory:
    | "inaccurate"
    | "resolved_or_expired"
    | "legitimate_entity"
    | "privacy_concern";
  explanation: string;
  status: "pending_review";
  createdAt: string;
}
