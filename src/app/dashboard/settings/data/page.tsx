import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DashboardDataView } from "@/components/dashboard/DashboardViews";
import { requireDashboardPageSession } from "@/server/dashboard/page-guard";
import { getOrInitProfile } from "@/server/dashboard/service";

export const dynamic = "force-dynamic";

export default async function DashboardDataPage() {
  const session = await requireDashboardPageSession("/dashboard/settings/data");
  const profile = getOrInitProfile(session);

  return (
    <DashboardShell
      title="Data Export & Account Deletion"
      titleBn="ডেটা এক্সপোর্ট ও অ্যাকাউন্ট মুছুন"
      displayName={profile.displayName}
    >
      <DashboardDataView />
    </DashboardShell>
  );
}
