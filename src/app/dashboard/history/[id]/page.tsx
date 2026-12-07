import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DashboardHistoryDetailView } from "@/components/dashboard/DashboardViews";
import { requireDashboardPageSession } from "@/server/dashboard/page-guard";
import {
  getOrInitProfile,
  getUserHistoryById,
} from "@/server/dashboard/service";

export const dynamic = "force-dynamic";

export default async function DashboardHistoryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireDashboardPageSession(`/dashboard/history/${id}`);
  const profile = getOrInitProfile(session);
  const item = getUserHistoryById(session.userId, id);

  return (
    <DashboardShell
      title="Historical Check Detail"
      titleBn="যাচাইয়ের বিস্তারিত তথ্য"
      displayName={profile.displayName}
    >
      <DashboardHistoryDetailView item={item} />
    </DashboardShell>
  );
}
