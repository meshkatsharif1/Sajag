export type Locale = "bn" | "en";

export type VerdictType =
  "likely_scam" | "suspicious" | "no_red_flags_found" | "cant_tell";

export type EvidenceProvenance =
  "verified_indicator" | "pattern_detected" | "unverified_report";

export interface EvidenceItem {
  id: string;
  textBn: string;
  textEn: string;
  provenance: EvidenceProvenance;
}

export interface MockAnalysisResult {
  analysisId: string;
  mode: "message" | "url";
  verdict: VerdictType;
  summaryBn: string;
  summaryEn: string;
  reasons: EvidenceItem[];
  recommendedActionsBn: string[];
  recommendedActionsEn: string[];
  limitationsBn: string[];
  limitationsEn: string[];
  defangedUrl?: string;
  relatedGuideSlug?: string;
  modelVersion: string;
  timestamp: string;
  isSimulated: true;
}

export type ScamCategory =
  | "mfs_impersonation"
  | "otp_pin"
  | "fake_job"
  | "courier_parcel"
  | "lottery_prize"
  | "phishing_link"
  | "other";

export type ScamChannel =
  "sms" | "whatsapp" | "facebook" | "phone_call" | "other";

export type ModerationStatus =
  "pending" | "needs_review" | "approved" | "rejected";

export interface MockReportItem {
  id: string;
  category: ScamCategory;
  channel: ScamChannel;
  redactedContent: string;
  defangedUrl?: string;
  incidentDate?: string;
  alreadyAffected: boolean;
  status: ModerationStatus;
  priority: "high" | "medium" | "low";
  submittedAt: string;
  signals: string[];
  reviewNote?: string;
}

export interface AwarenessGuide {
  slug: string;
  category: ScamCategory;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  howItWorksBn: string[];
  howItWorksEn: string[];
  redFlagsBn: string[];
  redFlagsEn: string[];
  exampleBn: string;
  exampleEn: string;
  actionsBn: string[];
  actionsEn: string[];
}
