import type { PublicVerdict } from "@/server/verdict/types";

export type SajagAnalyticsEvent =
  | {
      type: "result_viewed";
      inputType: "message" | "url";
      verdict: PublicVerdict;
    }
  | { type: "evidence_expanded"; inputType: "message" | "url" }
  | { type: "feedback_submitted"; helpful: boolean; decisionOutcome: string }
  | { type: "report_initiated"; inputType: "message" | "url" }
  | { type: "recheck_initiated"; inputType: "message" | "url" };

/**
 * Privacy-preserving analytics dispatcher.
 * Never accepts or transmits raw submitted messages, raw URLs, or personal identifiers.
 */
export function trackResultEvent(event: SajagAnalyticsEvent): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent("sajag:analytics", { detail: event }));
  } catch {
    // Non-blocking
  }
}
