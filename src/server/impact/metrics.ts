import "server-only";

import { parseServerEnv } from "@/config/env";
import { getDb } from "@/db";
import { analyticsEvents } from "@/db/schema";
import { redactLogMetadata } from "@/server/logging/logger";

export type ImpactEventName =
  | "check_initiated"
  | "check_completed"
  | "result_viewed"
  | "evidence_expanded"
  | "recommendation_viewed"
  | "protective_action_acknowledged"
  | "feedback_submitted"
  | "report_submitted"
  | "learning_activity_completed"
  | "follow_up_survey_completed";

export type DecisionOutcome = "changed" | "confirmed" | "unsure";

export interface ImpactEventRecord {
  event: ImpactEventName;
  channel: "web" | "android";
  language: "bn" | "en" | "banglish" | "mixed" | "unknown";
  inputType?: "message" | "url";
  helpful?: boolean;
  decisionOutcome?: DecisionOutcome;
  verdict?: "likely_scam" | "suspicious" | "no_red_flags_found" | "cant_tell";
  timestamp: string;
}

const impactEvents: ImpactEventRecord[] = [];

export function recordPrivacySafeImpactEvent(
  input: ImpactEventRecord & Record<string, unknown>,
): ImpactEventRecord {
  // Strip any accidental raw text, URLs, or PII before recording
  redactLogMetadata(input);

  const safe: ImpactEventRecord = {
    event: input.event,
    channel: input.channel,
    language: input.language,
    ...(input.inputType ? { inputType: input.inputType } : {}),
    ...(input.helpful !== undefined ? { helpful: input.helpful } : {}),
    ...(input.decisionOutcome
      ? { decisionOutcome: input.decisionOutcome }
      : {}),
    ...(input.verdict ? { verdict: input.verdict } : {}),
    timestamp: input.timestamp || new Date().toISOString(),
  };
  impactEvents.push(safe);

  // Best-effort zero-PII persistence to PostgreSQL analytics_events when configured
  const env = parseServerEnv();
  if (env.DATABASE_URL) {
    try {
      const db = getDb();
      void db
        .insert(analyticsEvents)
        .values({
          eventName: safe.event,
          properties: {
            channel: safe.channel,
            language: safe.language,
            ...(safe.inputType ? { inputType: safe.inputType } : {}),
            ...(safe.helpful !== undefined ? { helpful: safe.helpful } : {}),
            ...(safe.decisionOutcome
              ? { decisionOutcome: safe.decisionOutcome }
              : {}),
            ...(safe.verdict ? { verdict: safe.verdict } : {}),
          },
        })
        .catch(() => undefined);
    } catch {
      // Never break user workflow on analytics persistence failure
    }
  }

  return safe;
}

export function getImpactSummaryMetrics() {
  const resultsViewed = impactEvents.filter(
    (e) => e.event === "result_viewed",
  ).length;
  const feedbackResponses = impactEvents.filter(
    (e) => e.event === "feedback_submitted" && e.decisionOutcome !== undefined,
  );
  const decisionChangedOrConfirmed = feedbackResponses.filter(
    (e) => e.decisionOutcome === "changed" || e.decisionOutcome === "confirmed",
  ).length;
  const unhelpfulFeedbackCount = impactEvents.filter(
    (e) => e.event === "feedback_submitted" && e.helpful === false,
  ).length;
  const completedList = impactEvents.filter(
    (e) => e.event === "check_completed",
  );
  const completedChecks = completedList.length;
  const messageChecks = completedList.filter(
    (e) => e.inputType === "message",
  ).length;
  const urlChecks = completedList.filter((e) => e.inputType === "url").length;
  const cantTellCount = completedList.filter(
    (e) => e.verdict === "cant_tell",
  ).length;
  const reportSubmittedCount = impactEvents.filter(
    (e) => e.event === "report_submitted",
  ).length;

  return {
    completedChecks,
    messageChecks,
    urlChecks,
    resultsViewed,
    reportSubmittedCount,
    explicitFeedbackCount: feedbackResponses.length,
    unhelpfulFeedbackCount,
    northStarDecisionImpactCount: decisionChangedOrConfirmed,
    northStarRateAmongRespondents:
      feedbackResponses.length > 0
        ? decisionChangedOrConfirmed / feedbackResponses.length
        : 0,
    cantTellRate: completedChecks > 0 ? cantTellCount / completedChecks : 0,
  };
}

export function resetImpactEventsForTests() {
  impactEvents.length = 0;
}
