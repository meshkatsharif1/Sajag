import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/validation/api";
import { getPublicIndicatorById } from "@/server/intelligence/service";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const item = getPublicIndicatorById(id);
  if (!item) {
    return apiError(
      "NOT_FOUND",
      "Published threat indicator was not found or has expired.",
      404,
    );
  }
  return apiSuccess(item);
}
