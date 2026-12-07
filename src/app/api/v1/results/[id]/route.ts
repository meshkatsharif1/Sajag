import { NextRequest } from "next/server";
import { z } from "zod";
import { parseServerEnv } from "@/config/env";
import { apiError, apiSuccess } from "@/lib/validation/api";
import { findAnalysisRecordById } from "@/server/repositories/analysis";

export const dynamic = "force-dynamic";

const uuidSchema = z.string().uuid();

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return apiError("VALIDATION_ERROR", "Invalid result identifier.", 400);
  }

  const env = parseServerEnv();
  if (!env.DATABASE_URL) {
    return apiError(
      "SERVICE_UNAVAILABLE",
      "Result storage is not configured in this environment.",
      503,
    );
  }

  const record = await findAnalysisRecordById(id);
  if (!record) {
    return apiError("NOT_FOUND", "Analysis result was not found.", 404);
  }

  return apiSuccess({
    analysisId: record.id,
    inputType: record.inputType,
    detectedLang: record.detectedLang,
    verdict: record.verdict,
    latencyMs: record.latencyMs,
    createdAt: record.createdAt.toISOString(),
  });
}
