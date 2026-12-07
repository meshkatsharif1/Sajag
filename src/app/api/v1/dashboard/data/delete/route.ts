import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/validation/api";
import {
  getDashboardSession,
  requestAccountDeletion,
} from "@/server/dashboard/service";

export const dynamic = "force-dynamic";

const deleteSchema = z.object({
  confirmDeletion: z.literal(true),
});

export async function POST(req: NextRequest) {
  const session = await getDashboardSession();
  if (!session) {
    return apiError("AUTHENTICATION_ERROR", "Authentication required.", 401);
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError("VALIDATION_ERROR", "Malformed JSON body.", 400);
  }
  const parsed = deleteSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Explicit confirmation is required to delete account data.",
      400,
    );
  }

  return apiSuccess(requestAccountDeletion(session), 200);
}
