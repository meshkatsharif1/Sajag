import { AppError } from "@/server/errors/app-error";

export type AnalysisLifecycleState =
  | "received"
  | "validating"
  | "preprocessing"
  | "awaiting_engine"
  | "queued"
  | "processing"
  | "completed"
  | "failed"
  | "cancelled"
  | "expired";

export const ALLOWED_TRANSITIONS: Record<
  AnalysisLifecycleState,
  readonly AnalysisLifecycleState[]
> = {
  received: ["validating", "failed", "cancelled"],
  validating: ["preprocessing", "failed", "cancelled"],
  preprocessing: [
    "awaiting_engine",
    "queued",
    "processing",
    "failed",
    "cancelled",
  ],
  awaiting_engine: ["queued", "processing", "expired", "cancelled"],
  queued: ["processing", "failed", "cancelled", "expired"],
  processing: ["completed", "failed", "cancelled"],
  completed: ["expired"],
  failed: ["queued"],
  cancelled: [],
  expired: [],
};

export function canTransition(
  from: AnalysisLifecycleState,
  to: AnalysisLifecycleState,
): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function assertValidTransition(
  from: AnalysisLifecycleState,
  to: AnalysisLifecycleState,
): AnalysisLifecycleState {
  if (!canTransition(from, to)) {
    throw new AppError(
      "INTERNAL_ERROR",
      `Invalid analysis lifecycle transition: ${from} -> ${to}`,
      500,
    );
  }
  return to;
}
