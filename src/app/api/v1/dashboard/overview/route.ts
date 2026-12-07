import { apiError, apiSuccess } from "@/lib/validation/api";
import {
  getDashboardSession,
  getOrInitProfile,
  listSavedResources,
  listUserHistory,
  listUserNotifications,
  listUserReports,
} from "@/server/dashboard/service";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getDashboardSession();
  if (!session) {
    return apiError("AUTHENTICATION_ERROR", "Authentication required.", 401);
  }

  return apiSuccess({
    profile: getOrInitProfile(session),
    recentHistory: listUserHistory(session.userId).slice(0, 5),
    recentReports: listUserReports(session.userId).slice(0, 5),
    savedResources: listSavedResources(session.userId).slice(0, 5),
    notifications: listUserNotifications(session.userId).slice(0, 5),
  });
}
