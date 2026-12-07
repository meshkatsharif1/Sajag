import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DashboardSavedView } from "@/components/dashboard/DashboardViews";
import { requireDashboardPageSession } from "@/server/dashboard/page-guard";
import {
  getOrInitProfile,
  listSavedResources,
} from "@/server/dashboard/service";

export const dynamic = "force-dynamic";

export default async function DashboardSavedPage() {
  const session = await requireDashboardPageSession("/dashboard/saved");
  const profile = getOrInitProfile(session);
  const items = listSavedResources(session.userId);

  return (
    <DashboardShell
      title="Saved Educational Resources"
      titleBn="সংরক্ষিত সুরক্ষা ও শিক্ষা গাইড"
      displayName={profile.displayName}
    >
      <DashboardSavedView items={items} />
    </DashboardShell>
  );
}
