import type {
  AggregatedDetectionOutput,
  SeverityLevel,
} from "@/server/detection/types";
import {
  assertRole,
  type ServerSessionContext,
} from "@/server/security/auth-boundary";
import {
  ASSESSMENT_POLICY_VERSION,
  type PublicVerdict,
  type QualitativeConfidence,
} from "./types";

export interface ClassificationThresholds {
  version: string;
  reviewed: boolean;
  messageLikelyScamMinHighRelHighSev: number;
  messageLikelyScamMinIndependentModeratePlus: number;
  urlLikelyScamMinHighSeveritySignals: number;
}

const activePolicy: ClassificationThresholds = {
  version: ASSESSMENT_POLICY_VERSION,
  reviewed: true,
  messageLikelyScamMinHighRelHighSev: 1,
  messageLikelyScamMinIndependentModeratePlus: 2,
  urlLikelyScamMinHighSeveritySignals: 2,
};

export interface PolicyAuditEntry {
  policyVersion: string;
  actorUserId: string;
  timestamp: string;
  reason: string;
}

const policyAuditTrail: PolicyAuditEntry[] = [];

export function getClassificationPolicy(): Readonly<ClassificationThresholds> {
  return activePolicy;
}

export function updateClassificationPolicy(params: {
  session: ServerSessionContext | null;
  reason: string;
  updates: Partial<Omit<ClassificationThresholds, "version">>;
}): Readonly<ClassificationThresholds> {
  const verified = assertRole(params.session, ["admin", "system_operator"]);
  if (params.updates.reviewed === false) {
    throw new Error("Cannot deploy an unreviewed classification policy.");
  }
  Object.assign(activePolicy, params.updates);
  policyAuditTrail.push({
    policyVersion: activePolicy.version,
    actorUserId: verified.userId,
    timestamp: new Date().toISOString(),
    reason: params.reason,
  });
  return activePolicy;
}

export function getPolicyAuditTrail(): readonly PolicyAuditEntry[] {
  return policyAuditTrail;
}

function isModerateOrHigher(sev: SeverityLevel): boolean {
  return sev === "moderate" || sev === "high" || sev === "critical";
}

function isHighOrCritical(sev: SeverityLevel): boolean {
  return sev === "high" || sev === "critical";
}

/**
 * Conservative, deterministic 4-category classification policy.
 * Never returns "no_red_flags_found" on failed/incomplete analysis or insufficient context.
 */
export function classifyVerdict(params: {
  detection: AggregatedDetectionOutput;
  inputType: "message" | "url";
  analysisStatus: "completed" | "incomplete" | "failed";
  hasSufficientContext: boolean;
}): { verdict: PublicVerdict; qualitativeConfidence: QualitativeConfidence } {
  const { detection, inputType, analysisStatus, hasSufficientContext } = params;

  if (
    analysisStatus !== "completed" ||
    !hasSufficientContext ||
    (detection.failedRuleIds.length > 0 &&
      detection.triggeredRules.length === 0)
  ) {
    return {
      verdict: "cant_tell",
      qualitativeConfidence: "insufficient_information",
    };
  }

  // Filter out purely informational signals (e.g. plain http://) when deciding suspicion
  const actionableSignals = detection.triggeredRules.filter(
    (r) => r.severity !== "informational",
  );

  if (detection.contradictions.length > 0 && actionableSignals.length <= 1) {
    return {
      verdict: "cant_tell",
      qualitativeConfidence: "insufficient_information",
    };
  }

  if (actionableSignals.length === 0) {
    return {
      verdict: "no_red_flags_found",
      qualitativeConfidence: "no_major_warning_signs",
    };
  }

  if (inputType === "message") {
    const highSevHighRelCount = actionableSignals.filter(
      (r) => isHighOrCritical(r.severity) && r.reliability === "high",
    ).length;

    const independentModPlusCount = actionableSignals.filter(
      (r) =>
        isModerateOrHigher(r.severity) &&
        (r.reliability === "moderate" || r.reliability === "high"),
    ).length;

    if (
      highSevHighRelCount >= activePolicy.messageLikelyScamMinHighRelHighSev ||
      independentModPlusCount >=
        activePolicy.messageLikelyScamMinIndependentModeratePlus
    ) {
      return {
        verdict: "likely_scam",
        qualitativeConfidence: "strong_warning_signs",
      };
    }

    return {
      verdict: "suspicious",
      qualitativeConfidence: "some_warning_signs",
    };
  }

  // URL policy: structural anomalies alone never auto-promote to likely_scam
  const highSevUrlSignals = actionableSignals.filter((r) =>
    isHighOrCritical(r.severity),
  ).length;
  const modOrHighUrlSignals = actionableSignals.filter((r) =>
    isModerateOrHigher(r.severity),
  ).length;

  if (
    highSevUrlSignals >= activePolicy.urlLikelyScamMinHighSeveritySignals ||
    (highSevUrlSignals >= 1 && modOrHighUrlSignals >= 2)
  ) {
    return {
      verdict: "likely_scam",
      qualitativeConfidence: "strong_warning_signs",
    };
  }

  const hasShortenerOrModerate = actionableSignals.some(
    (r) => isModerateOrHigher(r.severity) || r.signalId === "SIG-URL-SHORTENER",
  );
  if (hasShortenerOrModerate) {
    return {
      verdict: "suspicious",
      qualitativeConfidence: "some_warning_signs",
    };
  }

  return {
    verdict: "no_red_flags_found",
    qualitativeConfidence: "no_major_warning_signs",
  };
}
