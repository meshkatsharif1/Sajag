import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DashboardOverviewView } from "@/components/dashboard/DashboardViews";
import { requireDashboardPageSession } from "@/server/dashboard/page-guard";
import {
  getOrInitProfile,
  listSavedResources,
  listUserHistory,
  listUserNotifications,
  listUserReports,
} from "@/server/dashboard/service";

export const dynamic = "force-dynamic";

export default async function DashboardOverviewPage() {
  const session = await requireDashboardPageSession("/dashboard");
  const profile = getOrInitProfile(session);
  const history = listUserHistory(session.userId);
  const reports = listUserReports(session.userId);
  const saved = listSavedResources(session.userId);
  const notifications = listUserNotifications(session.userId);

  return (
    <DashboardShell
      title="Welcome to Your SAJAG Dashboard"
      titleBn="আপনার সজাগ (SAJAG) ড্যাশবোর্ডে স্বাগতম"
      displayName={profile.displayName}
    >
      <DashboardOverviewView
        historyCount={history.length}
        reportsCount={reports.length}
        savedCount={saved.length}
        unreadNotificationsCount={notifications.filter((n) => !n.read).length}
      />
    </DashboardShell>
  );
}
