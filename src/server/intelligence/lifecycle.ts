import { AppError } from "@/server/errors/app-error";
import type { IndicatorLifecycleState, InternalIndicatorRecord } from "./types";

export const ALLOWED_INDICATOR_TRANSITIONS: Record<
  IndicatorLifecycleState,
  readonly IndicatorLifecycleState[]
> = {
  candidate: ["under_verification", "rejected"],
  under_verification: ["more_evidence_required", "verified", "rejected"],
  more_evidence_required: ["under_verification", "rejected"],
  verified: ["published", "expired", "revoked", "withdrawn"],
  published: ["under_verification", "expired", "revoked", "withdrawn"],
  rejected: [],
  expired: ["under_verification"],
  revoked: [],
  withdrawn: [],
};

export function canTransitionIndicator(
  from: IndicatorLifecycleState,
  to: IndicatorLifecycleState,
): boolean {
  return ALLOWED_INDICATOR_TRANSITIONS[from].includes(to);
}

export function assertIndicatorTransition(
  from: IndicatorLifecycleState,
  to: IndicatorLifecycleState,
): IndicatorLifecycleState {
  if (!canTransitionIndicator(from, to)) {
    throw new AppError(
      "VALIDATION_ERROR",
      `Invalid indicator lifecycle transition from '${from}' to '${to}'.`,
      409,
    );
  }
  return to;
}

/**
 * Only verified or published indicators whose expiration timestamp has not passed
 * may be returned in public search or used by the detection engine.
 */
export function isIndicatorActive(
  record: InternalIndicatorRecord,
  now: Date = new Date(),
): boolean {
  if (record.status !== "verified" && record.status !== "published") {
    return false;
  }
  if (record.expiresAt && new Date(record.expiresAt) <= now) {
    return false;
  }
  return true;
}
