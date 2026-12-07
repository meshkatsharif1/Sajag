import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DashboardReportsView } from "@/components/dashboard/DashboardViews";
import { requireDashboardPageSession } from "@/server/dashboard/page-guard";
import { getOrInitProfile, listUserReports } from "@/server/dashboard/service";

export const dynamic = "force-dynamic";

export default async function DashboardReportsPage() {
  const session = await requireDashboardPageSession("/dashboard/reports");
  const profile = getOrInitProfile(session);
  const reports = listUserReports(session.userId);

  return (
    <DashboardShell
      title="My Submitted Reports"
      titleBn="আমার জমাকৃত রিপোর্ট"
      displayName={profile.displayName}
    >
      <DashboardReportsView reports={reports} />
    </DashboardShell>
  );
}
