import { ApiClientError, apiRequest } from "@/lib/api/client";
import { normaliseMessagePreserveSignals } from "@/lib/security/pii-redactor";
import type { VerdictAssessment } from "@/server/verdict/types";

export type MessageSubmissionOutcome =
  | { status: "engine_pending"; message: string }
  | { status: "completed"; assessment: VerdictAssessment };

/**
 * Typed frontend submission boundary for POST /api/v1/analyze/message.
 */
export async function submitMessageCheck(
  rawText: string,
  signal?: AbortSignal,
): Promise<MessageSubmissionOutcome> {
  const text = normaliseMessagePreserveSignals(rawText);

  try {
    const data = await apiRequest<VerdictAssessment>(
      "/api/v1/analyze/message",
      {
        method: "POST",
        body: { text },
        signal,
      },
    );
    return { status: "completed", assessment: data };
  } catch (err) {
    if (
      err instanceof ApiClientError &&
      err.code === "DETECTION_ENGINE_PENDING"
    ) {
      return { status: "engine_pending", message: err.message };
    }
    throw err;
  }
}
