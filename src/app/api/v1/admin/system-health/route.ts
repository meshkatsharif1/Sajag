import { apiSuccess } from "@/lib/validation/api";
import { getPlatformHealthStatus } from "@/server/admin/operations";
import { getAdminSessionContext } from "@/server/admin/session";
import { toSafeErrorResponse } from "@/server/errors/app-error";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getAdminSessionContext();
    return apiSuccess(getPlatformHealthStatus(session));
  } catch (err) {
    return toSafeErrorResponse(err);
  }
}
