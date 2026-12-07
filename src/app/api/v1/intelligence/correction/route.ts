import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/validation/api";
import { toSafeErrorResponse } from "@/server/errors/app-error";
import { submitIndicatorCorrection } from "@/server/intelligence/service";
import { detectAndRedactSensitiveInfo } from "@/server/preprocessing/sensitive-data";
import { checkRateLimit } from "@/server/rate-limit/limiter";

export const dynamic = "force-dynamic";

const correctionSchema = z.object({
  indicatorId: z.string().min(1).max(120),
  reasonCategory: z.enum([
    "inaccurate",
    "resolved_or_expired",
    "legitimate_entity",
    "privacy_concern",
  ]),
  explanation: z.string().trim().min(10).max(1000),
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
  const rl = await checkRateLimit("reports", clientIp);
  if (!rl.allowed) {
    return apiError(
      "RATE_LIMITED",
      "Too many correction requests. Please wait a few minutes and try again.",
      429,
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError("VALIDATION_ERROR", "Malformed JSON request body.", 400);
  }

  const parsed = correctionSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Please provide indicator ID, reason category, and an explanation (10-1000 chars).",
      400,
    );
  }

  try {
    const safeExplanation = detectAndRedactSensitiveInfo(
      parsed.data.explanation,
    ).redactedText;
    const record = submitIndicatorCorrection({
      ...parsed.data,
      explanation: safeExplanation,
    });
    return apiSuccess(record, 201);
  } catch (err) {
    return toSafeErrorResponse(err);
  }
}
