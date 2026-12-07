export interface UserDashboardProfile {
  userId: string;
  displayName: string;
  email: string;
  preferredLanguage: "bn" | "en";
  timezone: string;
  createdAt: string;
}

export interface UserHistoryItem {
  analysisId: string;
  ownerUserId: string;
  inputType: "message" | "url";
  verdict: "likely_scam" | "suspicious" | "no_red_flags_found" | "cant_tell";
  analysisStatus: "completed" | "incomplete" | "failed";
  summaryBn: string;
  summaryEn: string;
  policyVersion: string;
  createdAt: string;
}

export interface UserReportItem {
  reportId: string;
  ownerUserId: string;
  category: string;
  status:
    | "user_reported"
    | "under_review"
    | "corroborated"
    | "verified"
    | "rejected"
    | "closed";
  redactedSummary: string;
  createdAt: string;
  updatedAt: string;
}

export interface SavedResourceItem {
  id: string;
  ownerUserId: string;
  resourceType: "awareness_article" | "scam_alert";
  slugOrId: string;
  titleBn: string;
  titleEn: string;
  href: string;
  savedAt: string;
}

export interface UserNotificationItem {
  id: string;
  ownerUserId: string;
  category:
    "report_update" | "security_event" | "scam_alert" | "service_notice";
  titleBn: string;
  titleEn: string;
  href: string;
  read: boolean;
  createdAt: string;
}

export interface NotificationPreferences {
  reportUpdates: boolean;
  securityAlerts: boolean;
  publicScamAlerts: boolean;
  emailEnabled: boolean;
}

export interface UserConsentSettings {
  researchContribution: boolean;
  policyVersion: string;
  updatedAt: string;
}

export interface AccountDeletionRequest {
  requestId: string;
  ownerUserId: string;
  status: "completed" | "pending_async";
  requestedAt: string;
  retentionNote: string;
}
