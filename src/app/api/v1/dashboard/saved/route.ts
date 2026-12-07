import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/validation/api";
import {
  getDashboardSession,
  listSavedResources,
  removeSavedResource,
  saveEducationalResource,
} from "@/server/dashboard/service";
import { toSafeErrorResponse } from "@/server/errors/app-error";

export const dynamic = "force-dynamic";

const saveSchema = z.object({
  resourceType: z.enum(["awareness_article", "scam_alert"]),
  slugOrId: z.string().min(1).max(120),
});

export async function GET() {
  const session = await getDashboardSession();
  if (!session) {
    return apiError("AUTHENTICATION_ERROR", "Authentication required.", 401);
  }
  return apiSuccess({ items: listSavedResources(session.userId) });
}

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
  const parsed = saveSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid saved resource payload.", 400);
  }
  try {
    const item = saveEducationalResource({
      userId: session.userId,
      ...parsed.data,
    });
    return apiSuccess(item, 201);
  } catch (err) {
    return toSafeErrorResponse(err);
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getDashboardSession();
  if (!session) {
    return apiError("AUTHENTICATION_ERROR", "Authentication required.", 401);
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return apiError("VALIDATION_ERROR", "Missing saved resource id.", 400);
  }
  try {
    removeSavedResource(session.userId, id);
    return apiSuccess({ removed: true });
  } catch (err) {
    return toSafeErrorResponse(err);
  }
}
