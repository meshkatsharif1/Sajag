import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DashboardSettingsView } from "@/components/dashboard/DashboardViews";
import { requireDashboardPageSession } from "@/server/dashboard/page-guard";
import { getOrInitProfile } from "@/server/dashboard/service";

export const dynamic = "force-dynamic";

export default async function DashboardSettingsPage() {
  const session = await requireDashboardPageSession("/dashboard/settings");
  const profile = getOrInitProfile(session);

  return (
    <DashboardShell
      title="Profile & Security Settings"
      titleBn="প্রোফাইল ও নিরাপত্তা সেটিংস"
      displayName={profile.displayName}
    >
      <DashboardSettingsView
        profile={profile}
        mfaVerified={session.mfaVerified}
      />
    </DashboardShell>
  );
}
