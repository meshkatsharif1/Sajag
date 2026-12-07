import "server-only";

import { createHash, randomUUID } from "node:crypto";
import { redactSensitiveTokens } from "@/lib/security/pii-redactor";
import { AppError } from "@/server/errors/app-error";
import { recordPartnerUsageInDb } from "@/server/repositories/partners";

export type PartnerScope =
  "check:message" | "check:url" | "intel:read" | "intel:contribute";

export interface SandboxPartnerOrg {
  partnerId: string;
  name: string;
  environment: "sandbox";
  status: "active" | "suspended";
  scopes: PartnerScope[];
  reliabilityScore: "provisional" | "established";
  dailyQuota?: number;
}

export interface SandboxPartnerCredential {
  keyId: string;
  partnerId: string;
  tokenHash: string;
  status: "active" | "revoked" | "expired";
  expiresAt: string;
}

export interface PartnerContributionRecord {
  contributionId: string;
  partnerId: string;
  indicatorType: "url" | "domain" | "phone_pattern" | "message_pattern";
  indicatorValue: string;
  redactedCount: number;
  provenanceNote: string;
  status: "candidate";
  createdAt: string;
}

export interface PartnerUsageRecord {
  partnerId: string;
  endpoint: string;
  totalRequests: number;
  succeededRequests: number;
  failedRequests: number;
  lastRequestAt: string;
}

export interface SandboxStoredResult {
  analysisId: string;
  partnerId: string;
  inputType: "message" | "url";
  sandbox: true;
  environment: "sandbox";
  assessment: unknown;
  createdAt: string;
  expiresAt: string;
}

export interface SyntheticIntelFeedItem {
  indicatorId: string;
  indicatorType: "domain" | "url" | "phone_pattern";
  value: string;
  category: string;
  status: "synthetic_verified";
  provenance: string;
  firstSeen: string;
  lastVerified: string;
  expiresAt: string;
  synthetic: true;
  environment: "sandbox";
}

const DEFAULT_DAILY_SANDBOX_QUOTA = 500;

const partnerOrgs = new Map<string, SandboxPartnerOrg>();
const partnerCredsByHash = new Map<string, SandboxPartnerCredential>();
const contributionStore: PartnerContributionRecord[] = [];
const usageStore = new Map<string, PartnerUsageRecord>();
const sandboxResults = new Map<string, SandboxStoredResult>();
const idempotencyCache = new Map<
  string,
  { partnerId: string; analysisId: string }
>();

function hashPartnerToken(rawToken: string): string {
  return `sha256:${createHash("sha256").update(rawToken).digest("hex")}`;
}

export function registerSandboxPartner(
  org: SandboxPartnerOrg,
  rawToken: string,
) {
  if (org.environment !== "sandbox") {
    throw new AppError(
      "VALIDATION_ERROR",
      "Only sandbox partners are permitted.",
      400,
    );
  }
  partnerOrgs.set(org.partnerId, org);
  const tokenHash = hashPartnerToken(rawToken);
  partnerCredsByHash.set(tokenHash, {
    keyId: randomUUID(),
    partnerId: org.partnerId,
    tokenHash,
    status: "active",
    expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
  });
}

export function revokeSandboxCredential(rawToken: string) {
  const cred = partnerCredsByHash.get(hashPartnerToken(rawToken));
  if (cred) {
    cred.status = "revoked";
  }
}

export function suspendSandboxPartner(partnerId: string) {
  const org = partnerOrgs.get(partnerId);
  if (org) {
    org.status = "suspended";
  }
}

export function terminateSandboxPartner(partnerId: string) {
  suspendSandboxPartner(partnerId);
  for (const cred of partnerCredsByHash.values()) {
    if (cred.partnerId === partnerId) {
      cred.status = "revoked";
    }
  }
  for (const [id, result] of sandboxResults.entries()) {
    if (result.partnerId === partnerId) {
      sandboxResults.delete(id);
    }
  }
}

export function rotateSandboxCredential(
  oldRawToken: string,
  newRawToken: string,
): SandboxPartnerCredential {
  const oldCred = partnerCredsByHash.get(hashPartnerToken(oldRawToken));
  if (!oldCred || oldCred.status !== "active") {
    throw new AppError(
      "AUTHENTICATION_ERROR",
      "Cannot rotate inactive or unknown partner credential.",
      401,
    );
  }
  oldCred.status = "revoked";
  const newHash = hashPartnerToken(newRawToken);
  const rotated: SandboxPartnerCredential = {
    keyId: randomUUID(),
    partnerId: oldCred.partnerId,
    tokenHash: newHash,
    status: "active",
    expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
  };
  partnerCredsByHash.set(newHash, rotated);
  return rotated;
}

export function authenticateSandboxPartner(
  rawToken: string | null,
  requiredScope: PartnerScope,
): SandboxPartnerOrg {
  if (!rawToken) {
    throw new AppError(
      "AUTHENTICATION_ERROR",
      "Missing partner credential.",
      401,
    );
  }
  const cred = partnerCredsByHash.get(hashPartnerToken(rawToken));
  if (!cred || cred.status === "revoked") {
    throw new AppError(
      "AUTHENTICATION_ERROR",
      "Invalid or revoked partner credential.",
      401,
    );
  }
  if (cred.status === "expired" || Date.parse(cred.expiresAt) <= Date.now()) {
    throw new AppError(
      "AUTHENTICATION_ERROR",
      "Expired partner credential.",
      401,
    );
  }
  const org = partnerOrgs.get(cred.partnerId);
  if (!org || org.status !== "active") {
    throw new AppError(
      "AUTHORISATION_ERROR",
      "Partner organisation is not active.",
      403,
    );
  }
  if (!org.scopes.includes(requiredScope)) {
    throw new AppError(
      "AUTHORISATION_ERROR",
      `Partner lacks required scope: ${requiredScope}.`,
      403,
    );
  }
  return org;
}

export function checkAndRecordPartnerUsage(
  partnerId: string,
  endpoint: string,
  succeeded: boolean,
): PartnerUsageRecord {
  const org = partnerOrgs.get(partnerId);
  const quota = org?.dailyQuota ?? DEFAULT_DAILY_SANDBOX_QUOTA;
  const totalForPartner = Array.from(usageStore.values())
    .filter((u) => u.partnerId === partnerId)
    .reduce((sum, u) => sum + u.totalRequests, 0);

  if (totalForPartner >= quota) {
    throw new AppError(
      "RATE_LIMITED",
      "Partner sandbox daily quota exceeded.",
      429,
    );
  }

  const key = `${partnerId}:${endpoint}`;
  const existing = usageStore.get(key) ?? {
    partnerId,
    endpoint,
    totalRequests: 0,
    succeededRequests: 0,
    failedRequests: 0,
    lastRequestAt: new Date().toISOString(),
  };

  const updated: PartnerUsageRecord = {
    ...existing,
    totalRequests: existing.totalRequests + 1,
    succeededRequests: existing.succeededRequests + (succeeded ? 1 : 0),
    failedRequests: existing.failedRequests + (succeeded ? 0 : 1),
    lastRequestAt: new Date().toISOString(),
  };
  usageStore.set(key, updated);
  void recordPartnerUsageInDb({
    partnerId,
    endpoint,
    environment: "sandbox",
    succeeded,
  }).catch(() => undefined);
  return updated;
}

export function getPartnerUsageSummary(rawToken: string | null): {
  partnerId: string;
  environment: "sandbox";
  dailyQuota: number;
  endpoints: PartnerUsageRecord[];
} {
  const org = authenticateSandboxPartner(rawToken, "check:message");
  const endpoints = Array.from(usageStore.values()).filter(
    (u) => u.partnerId === org.partnerId,
  );
  return {
    partnerId: org.partnerId,
    environment: "sandbox",
    dailyQuota: org.dailyQuota ?? DEFAULT_DAILY_SANDBOX_QUOTA,
    endpoints,
  };
}

export function storeSandboxAnalysisResult(params: {
  partnerId: string;
  inputType: "message" | "url";
  assessment: unknown;
  idempotencyKey?: string;
}): SandboxStoredResult {
  if (params.idempotencyKey) {
    const cacheKey = `${params.partnerId}:${params.idempotencyKey}`;
    const existing = idempotencyCache.get(cacheKey);
    if (existing) {
      const stored = sandboxResults.get(existing.analysisId);
      if (stored) return stored;
    }
  }

  const analysisId = randomUUID();
  const record: SandboxStoredResult = {
    analysisId,
    partnerId: params.partnerId,
    inputType: params.inputType,
    sandbox: true,
    environment: "sandbox",
    assessment: params.assessment,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
  };
  sandboxResults.set(analysisId, record);

  if (params.idempotencyKey) {
    idempotencyCache.set(`${params.partnerId}:${params.idempotencyKey}`, {
      partnerId: params.partnerId,
      analysisId,
    });
  }

  return record;
}

export function getSandboxAnalysisResultForPartner(
  rawToken: string | null,
  analysisId: string,
): SandboxStoredResult {
  const org = authenticateSandboxPartner(rawToken, "check:message");
  const record = sandboxResults.get(analysisId);
  if (!record || record.partnerId !== org.partnerId) {
    throw new AppError(
      "AUTHORISATION_ERROR",
      "Analysis result not found for authenticated partner.",
      404,
    );
  }
  return record;
}

export function getSyntheticSandboxIntelFeed(rawToken: string | null): {
  environment: "sandbox";
  synthetic: true;
  version: string;
  items: SyntheticIntelFeedItem[];
} {
  authenticateSandboxPartner(rawToken, "intel:read");
  return {
    environment: "sandbox",
    synthetic: true,
    version: "sandbox-feed-v1",
    items: [
      {
        indicatorId: "syn-ind-001",
        indicatorType: "domain",
        value: "bkash-verify-sandbox.example.test",
        category: "mfs_impersonation",
        status: "synthetic_verified",
        provenance: "SAJAG Synthetic Sandbox Fixture (Not Real Threat Intel)",
        firstSeen: "2026-12-01T00:00:00.000Z",
        lastVerified: "2026-12-07T00:00:00.000Z",
        expiresAt: "2027-01-07T00:00:00.000Z",
        synthetic: true,
        environment: "sandbox",
      },
      {
        indicatorId: "syn-ind-002",
        indicatorType: "domain",
        value: "nagad-bonus-claim.example.test",
        category: "prize_lottery_scam",
        status: "synthetic_verified",
        provenance: "SAJAG Synthetic Sandbox Fixture (Not Real Threat Intel)",
        firstSeen: "2026-12-01T00:00:00.000Z",
        lastVerified: "2026-12-07T00:00:00.000Z",
        expiresAt: "2027-01-07T00:00:00.000Z",
        synthetic: true,
        environment: "sandbox",
      },
    ],
  };
}

export function submitPartnerContribution(params: {
  rawToken: string | null;
  indicatorType: PartnerContributionRecord["indicatorType"];
  indicatorValue: string;
  provenanceNote: string;
}): PartnerContributionRecord {
  const org = authenticateSandboxPartner(params.rawToken, "intel:contribute");

  if (!params.provenanceNote || params.provenanceNote.trim().length < 10) {
    throw new AppError(
      "VALIDATION_ERROR",
      "Partner contribution requires verifiable provenance metadata.",
      400,
    );
  }

  const redacted = redactSensitiveTokens(params.indicatorValue.trim());
  const duplicate = contributionStore.find(
    (c) =>
      c.partnerId === org.partnerId &&
      c.indicatorType === params.indicatorType &&
      c.indicatorValue === redacted.redactedText,
  );
  if (duplicate) {
    return duplicate;
  }

  const record: PartnerContributionRecord = {
    contributionId: randomUUID(),
    partnerId: org.partnerId,
    indicatorType: params.indicatorType,
    indicatorValue: redacted.redactedText,
    redactedCount: redacted.redactedCount,
    provenanceNote: params.provenanceNote.trim(),
    status: "candidate", // Never auto-published
    createdAt: new Date().toISOString(),
  };
  contributionStore.push(record);
  return record;
}

export function listPartnerContributionsForOrg(
  rawToken: string | null,
  targetPartnerId: string,
): PartnerContributionRecord[] {
  const org = authenticateSandboxPartner(rawToken, "intel:read");
  if (org.partnerId !== targetPartnerId) {
    throw new AppError(
      "AUTHORISATION_ERROR",
      "Cross-partner record access is strictly prohibited.",
      403,
    );
  }
  return contributionStore.filter((c) => c.partnerId === org.partnerId);
}

export function resetPartnerSandboxForTests() {
  partnerOrgs.clear();
  partnerCredsByHash.clear();
  contributionStore.length = 0;
  usageStore.clear();
  sandboxResults.clear();
  idempotencyCache.clear();
}
