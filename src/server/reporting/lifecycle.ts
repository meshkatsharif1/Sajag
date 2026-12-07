import { AppError } from "@/server/errors/app-error";

export type ReportLifecycleState =
  | "user_reported"
  | "under_review"
  | "corroborated"
  | "verified"
  | "rejected"
  | "closed";

export const ALLOWED_REPORT_TRANSITIONS: Record<
  ReportLifecycleState,
  readonly ReportLifecycleState[]
> = {
  user_reported: ["under_review", "rejected", "closed"],
  under_review: ["corroborated", "verified", "rejected", "closed"],
  corroborated: ["verified", "rejected", "closed"],
  verified: ["closed"],
  rejected: ["closed", "under_review"],
  closed: [],
};

export function canTransitionReport(
  from: ReportLifecycleState,
  to: ReportLifecycleState,
): boolean {
  return ALLOWED_REPORT_TRANSITIONS[from].includes(to);
}

export function assertReportTransition(
  from: ReportLifecycleState,
  to: ReportLifecycleState,
): ReportLifecycleState {
  if (!canTransitionReport(from, to)) {
    throw new AppError(
      "VALIDATION_ERROR",
      `Invalid report lifecycle transition from '${from}' to '${to}'.`,
      409,
    );
  }
  return to;
}
