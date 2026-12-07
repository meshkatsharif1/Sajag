import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/validation/api";
import { messageInputSchema } from "@/lib/validation/forms";
import { getOptionalAuthenticatedUser } from "@/server/admin/session";
import { orchestrateAnalysis } from "@/server/analysis/orchestrator";
import { toSafeErrorResponse } from "@/server/errors/app-error";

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

  const parsed = messageInputSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Message must be between 10 and 2,000 characters.",
      400,
    );
  }

  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  try {
    const authUser = await getOptionalAuthenticatedUser();
    const orchestrated = await orchestrateAnalysis({
      inputType: "message",
      text: parsed.data.text,
      clientIdentifier: clientIp,
      ownerUserId: authUser?.userId,
    });

    return apiSuccess(orchestrated.assessment, 200);
  } catch (err) {
    return toSafeErrorResponse(err);
  }
}
