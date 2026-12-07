import { randomUUID } from "node:crypto";
import { AppError } from "@/server/errors/app-error";
import {
  assertRole,
  type ServerSessionContext,
} from "@/server/security/auth-boundary";
import { INITIAL_INDICATORS, PUBLIC_SCAM_ALERTS } from "./catalog";
import { assertIndicatorTransition, isIndicatorActive } from "./lifecycle";
import { normaliseDomain, normaliseIndicatorUrl } from "./normalisation";
import {
  INTELLIGENCE_POLICY_VERSION,
  type CorrectionRequestRecord,
  type IndicatorLifecycleState,
  type IndicatorType,
  type InternalIndicatorRecord,
  type PublicIntelligenceItem,
  type ScamAlertItem,
} from "./types";

const indicatorStore: InternalIndicatorRecord[] = [...INITIAL_INDICATORS];
const correctionRequests: CorrectionRequestRecord[] = [];

function toPublicItem(rec: InternalIndicatorRecord): PublicIntelligenceItem {
  return {
    id: rec.id,
    indicatorType: rec.indicatorType,
    normalisedValue: rec.normalisedValue,
    category: rec.category,
    verificationStatus: "verified",
    sourceReliability: rec.sourceReliability,
    titleBn: rec.titleBn,
    titleEn: rec.titleEn,
    summaryBn: rec.summaryBn,
    summaryEn: rec.summaryEn,
    watchForBn: rec.watchForBn,
    watchForEn: rec.watchForEn,
    actionsBn: rec.actionsBn,
    actionsEn: rec.actionsEn,
    firstObservedAt: rec.firstObservedAt,
    lastVerifiedAt: rec.lastVerifiedAt ?? rec.firstObservedAt,
    publishedAt: rec.publishedAt ?? rec.firstObservedAt,
    expiresAt: rec.expiresAt,
    policyVersion: rec.policyVersion,
  };
}

export function searchPublicIntelligence(params: {
  query?: string;
  category?: string;
  indicatorType?: IndicatorType | "all";
  page?: number;
  pageSize?: number;
}): {
  items: PublicIntelligenceItem[];
  total: number;
  page: number;
  pageSize: number;
} {
  const now = new Date();
  const q = params.query?.trim().toLowerCase() ?? "";
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, params.pageSize ?? 12));

  const filtered = indicatorStore.filter((rec) => {
    if (rec.status !== "published" || !isIndicatorActive(rec, now)) {
      return false;
    }
    if (
      params.category &&
      params.category !== "all" &&
      rec.category !== params.category
    ) {
      return false;
    }
    if (
      params.indicatorType &&
      params.indicatorType !== "all" &&
      rec.indicatorType !== params.indicatorType
    ) {
      return false;
    }
    if (q) {
      const haystack =
        `${rec.normalisedValue} ${rec.titleBn} ${rec.titleEn} ${rec.summaryBn} ${rec.summaryEn} ${rec.category}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const start = (page - 1) * pageSize;
  return {
    items: filtered.slice(start, start + pageSize).map(toPublicItem),
    total: filtered.length,
    page,
    pageSize,
  };
}

export function getPublicIndicatorById(
  id: string,
): PublicIntelligenceItem | null {
  const now = new Date();
  const rec = indicatorStore.find((r) => r.id === id);
  if (!rec || rec.status !== "published" || !isIndicatorActive(rec, now)) {
    return null;
  }
  return toPublicItem(rec);
}

export function listPublicScamAlerts(): ScamAlertItem[] {
  const now = new Date();
  return PUBLIC_SCAM_ALERTS.filter(
    (a) => !a.expiresAt || new Date(a.expiresAt) > now,
  );
}

/**
 * Detection Engine integration boundary (`ThreatIntelligenceService`).
 * Respects verification status, expiration, and revocation without fetching external URLs.
 */
export const ThreatIntelligenceService = {
  lookupDomain(rawDomain: string): PublicIntelligenceItem | null {
    const norm = normaliseDomain(rawDomain);
    const now = new Date();
    const match = indicatorStore.find(
      (r) =>
        r.indicatorType === "domain" &&
        r.normalisedValue === norm &&
        isIndicatorActive(r, now),
    );
    return match ? toPublicItem(match) : null;
  },

  lookupUrl(rawUrl: string): PublicIntelligenceItem | null {
    let normUrl: string;
    let host: string;
    try {
      normUrl = normaliseIndicatorUrl(rawUrl);
      host = normaliseDomain(new URL(normUrl).hostname);
    } catch {
      return null;
    }
    const now = new Date();
    const match = indicatorStore.find(
      (r) =>
        isIndicatorActive(r, now) &&
        ((r.indicatorType === "url" && r.normalisedValue === normUrl) ||
          (r.indicatorType === "domain" && r.normalisedValue === host)),
    );
    return match ? toPublicItem(match) : null;
  },
};

/**
 * Admin intelligence management with separation-of-duties enforcement.
 */
export function submitIntelligenceCandidate(params: {
  session: ServerSessionContext | null;
  indicatorType: IndicatorType;
  rawValue: string;
  category: string;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
}): InternalIndicatorRecord {
  const verified = assertRole(params.session, [
    "moderator",
    "admin",
    "system_operator",
  ]);
  const normalisedValue =
    params.indicatorType === "domain"
      ? normaliseDomain(params.rawValue)
      : params.indicatorType === "url"
        ? normaliseIndicatorUrl(params.rawValue)
        : params.rawValue.trim();

  const record: InternalIndicatorRecord = {
    id: `intel-${randomUUID()}`,
    indicatorType: params.indicatorType,
    normalisedValue,
    category: params.category,
    status: "candidate",
    sourceName: "Internal Moderation Submission",
    sourceReliability: "moderate",
    submittedByUserId: verified.userId,
    reviewedByUserId: null,
    titleBn: params.titleBn,
    titleEn: params.titleEn,
    summaryBn: params.summaryBn,
    summaryEn: params.summaryEn,
    watchForBn: [],
    watchForEn: [],
    actionsBn: [],
    actionsEn: [],
    firstObservedAt: new Date().toISOString(),
    lastVerifiedAt: null,
    publishedAt: null,
    expiresAt: null,
    revocationReason: null,
    policyVersion: INTELLIGENCE_POLICY_VERSION,
  };

  indicatorStore.push(record);
  return record;
}

export function transitionIndicatorLifecycle(params: {
  session: ServerSessionContext | null;
  indicatorId: string;
  nextStatus: IndicatorLifecycleState;
  revocationReason?: string;
}): InternalIndicatorRecord {
  const verified = assertRole(params.session, ["admin", "system_operator"]);
  const record = indicatorStore.find((r) => r.id === params.indicatorId);
  if (!record) {
    throw new AppError("NOT_FOUND", "Indicator not found.", 404);
  }

  // Separation of duties: submitter cannot self-verify or self-publish
  if (
    (params.nextStatus === "verified" || params.nextStatus === "published") &&
    record.submittedByUserId === verified.userId
  ) {
    throw new AppError(
      "AUTHORISATION_ERROR",
      "Separation of duties: submitter cannot approve or publish their own candidate.",
      403,
    );
  }

  record.status = assertIndicatorTransition(record.status, params.nextStatus);
  record.reviewedByUserId = verified.userId;

  const nowIso = new Date().toISOString();
  if (params.nextStatus === "verified") {
    record.lastVerifiedAt = nowIso;
  }
  if (params.nextStatus === "published") {
    record.publishedAt = nowIso;
    if (!record.lastVerifiedAt) record.lastVerifiedAt = nowIso;
  }
  if (params.nextStatus === "revoked") {
    record.revocationReason =
      params.revocationReason ?? "Revoked by authorised administrator.";
  }

  return record;
}

export function submitIndicatorCorrection(params: {
  indicatorId: string;
  reasonCategory: CorrectionRequestRecord["reasonCategory"];
  explanation: string;
}): CorrectionRequestRecord {
  const item = getPublicIndicatorById(params.indicatorId);
  if (!item) {
    throw new AppError("NOT_FOUND", "Published indicator not found.", 404);
  }

  const record: CorrectionRequestRecord = {
    correctionId: randomUUID(),
    indicatorId: params.indicatorId,
    reasonCategory: params.reasonCategory,
    explanation: params.explanation.trim().slice(0, 1000),
    status: "pending_review",
    createdAt: new Date().toISOString(),
  };
  correctionRequests.push(record);
  return record;
}

export function getCorrectionRequests(): readonly CorrectionRequestRecord[] {
  return correctionRequests;
}
