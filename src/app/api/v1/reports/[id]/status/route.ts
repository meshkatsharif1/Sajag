import { NextRequest } from "next/server";
import { z } from "zod";
import { parseServerEnv } from "@/config/env";
import { apiError, apiSuccess } from "@/lib/validation/api";
import { findReportStatusById } from "@/server/repositories/reports";

export const dynamic = "force-dynamic";

const uuidSchema = z.string().uuid();

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return apiError("VALIDATION_ERROR", "Invalid report identifier.", 400);
  }

  const env = parseServerEnv();
  if (!env.DATABASE_URL) {
    return apiError(
      "SERVICE_UNAVAILABLE",
      "Report storage is not configured in this environment.",
      503,
    );
  }

  const report = await findReportStatusById(id);
  if (!report) {
    return apiError("NOT_FOUND", "Report was not found.", 404);
  }

  return apiSuccess({
    reportId: report.id,
    category: report.category,
    status: report.status,
    createdAt: report.createdAt.toISOString(),
    updatedAt: report.updatedAt.toISOString(),
  });
}
