import { NextRequest } from "next/server";
import { z } from "zod";
import { parseServerEnv } from "@/config/env";
import { redactSensitiveTokens } from "@/lib/security/pii-redactor";
import { apiError, apiSuccess } from "@/lib/validation/api";
import { toSafeErrorResponse } from "@/server/errors/app-error";
import { recordPrivacySafeImpactEvent } from "@/server/impact/metrics";
import { checkRateLimit } from "@/server/rate-limit/limiter";
import { saveUserFeedback } from "@/server/repositories/analysis";

export const dynamic = "force-dynamic";

const feedbackSchema = z.object({
  analysisId: z.string().uuid(),
  decisionOutcome: z.enum(["changed", "confirmed", "unsure"]),
  helpful: z.boolean(),
  category: z.string().max(64).optional(),
  note: z.string().max(300).optional(),
});

export async function POST(req: NextRequest) {
  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return apiError(
      "UNSUPPORTED_MEDIA_TYPE",
      "Content-Type must be application/json.",
      415,
    );
  }

  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rl = await checkRateLimit("feedback", clientIp);
  if (!rl.allowed) {
    return apiError(
      "RATE_LIMITED",
      "Too many feedback submissions. Please wait a moment and try again.",
      429,
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError("VALIDATION_ERROR", "Malformed JSON request body.", 400);
  }

  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid feedback payload.", 400);
  }

  const env = parseServerEnv();
  if (!env.DATABASE_URL) {
    return apiError(
      "SERVICE_UNAVAILABLE",
      "Feedback storage is not configured in this environment.",
      503,
    );
  }

  const redactedNote = parsed.data.note
    ? redactSensitiveTokens(parsed.data.note).redactedText
    : undefined;

  try {
    await saveUserFeedback({
      analysisId: parsed.data.analysisId,
      decisionOutcome: parsed.data.decisionOutcome,
      helpful: parsed.data.helpful,
      category: parsed.data.category,
      redactedNote,
    });

    recordPrivacySafeImpactEvent({
      event: "feedback_submitted",
      channel: "web",
      language: "unknown",
      decisionOutcome: parsed.data.decisionOutcome,
      helpful: parsed.data.helpful,
      timestamp: new Date().toISOString(),
    });

    return apiSuccess({ recorded: true }, 201);
  } catch (err) {
    return toSafeErrorResponse(err);
  }
}
