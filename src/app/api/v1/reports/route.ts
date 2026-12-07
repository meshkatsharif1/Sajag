import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/validation/api";
import { getOptionalAuthenticatedUser } from "@/server/admin/session";
import { toSafeErrorResponse } from "@/server/errors/app-error";
import { submitScamReport } from "@/server/reporting/service";
import { reportSubmissionSchema } from "@/server/reporting/validation";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return apiError(
      "UNSUPPORTED_MEDIA_TYPE",
      "Content-Type must be application/json.",
      415,
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError("VALIDATION_ERROR", "Malformed JSON request body.", 400);
  }

  const parsed = reportSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Please check required report fields and moderation consent.",
      400,
    );
  }

  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  try {
    const authUser = await getOptionalAuthenticatedUser();
    const result = await submitScamReport({
      input: parsed.data,
      clientIdentifier: clientIp,
      reporterUserId: authUser?.userId ?? null,
      notifyEmail: authUser?.email ?? null,
    });
    return apiSuccess(result, 201);
  } catch (err) {
    return toSafeErrorResponse(err);
  }
}
