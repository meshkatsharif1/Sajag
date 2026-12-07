import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DashboardHistoryView } from "@/components/dashboard/DashboardViews";
import { requireDashboardPageSession } from "@/server/dashboard/page-guard";
import { getOrInitProfile, listUserHistory } from "@/server/dashboard/service";

export const dynamic = "force-dynamic";

export default async function DashboardHistoryPage() {
  const session = await requireDashboardPageSession("/dashboard/history");
  const profile = getOrInitProfile(session);
  const items = listUserHistory(session.userId);

  return (
    <DashboardShell
      title="Check History"
      titleBn="যাচাইয়ের ইতিহাস"
      displayName={profile.displayName}
    >
      <DashboardHistoryView items={items} />
    </DashboardShell>
  );
}
