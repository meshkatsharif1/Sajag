import { ApiClientError, apiRequest } from "@/lib/api/client";
import type { VerdictAssessment } from "@/server/verdict/types";

export type UrlSubmissionOutcome =
  | { status: "engine_pending"; message: string }
  | { status: "completed"; assessment: VerdictAssessment };

/**
 * Typed frontend submission boundary for POST /api/v1/analyze/url.
 * Never fetches submitted URLs from the browser.
 */
export async function submitUrlCheck(
  rawUrl: string,
  signal?: AbortSignal,
): Promise<UrlSubmissionOutcome> {
  try {
    const data = await apiRequest<VerdictAssessment>("/api/v1/analyze/url", {
      method: "POST",
      body: { url: rawUrl.trim() },
      signal,
    });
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
