import { apiError, apiSuccess } from "@/lib/validation/api";
import {
  generateUserDataExport,
  getDashboardSession,
} from "@/server/dashboard/service";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getDashboardSession();
  if (!session) {
    return apiError("AUTHENTICATION_ERROR", "Authentication required.", 401);
  }
  return apiSuccess(generateUserDataExport(session));
}
