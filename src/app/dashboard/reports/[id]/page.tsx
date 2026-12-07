import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DashboardReportDetailView } from "@/components/dashboard/DashboardViews";
import { requireDashboardPageSession } from "@/server/dashboard/page-guard";
import {
  getOrInitProfile,
  getUserReportById,
} from "@/server/dashboard/service";

export const dynamic = "force-dynamic";

export default async function DashboardReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireDashboardPageSession(`/dashboard/reports/${id}`);
  const profile = getOrInitProfile(session);
  const report = getUserReportById(session.userId, id);

  return (
    <DashboardShell
      title="Report Status Detail"
      titleBn="রিপোর্টের অবস্থার বিবরণ"
      displayName={profile.displayName}
    >
      <DashboardReportDetailView report={report} />
    </DashboardShell>
  );
}
