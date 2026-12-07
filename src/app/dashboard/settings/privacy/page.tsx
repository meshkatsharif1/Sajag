import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DashboardPrivacyView } from "@/components/dashboard/DashboardViews";
import { requireDashboardPageSession } from "@/server/dashboard/page-guard";
import {
  getOrInitProfile,
  getUserConsentSettings,
} from "@/server/dashboard/service";

export const dynamic = "force-dynamic";

export default async function DashboardPrivacyPage() {
  const session = await requireDashboardPageSession(
    "/dashboard/settings/privacy",
  );
  const profile = getOrInitProfile(session);
  const consent = getUserConsentSettings(session.userId);

  return (
    <DashboardShell
      title="Privacy & Consent Controls"
      titleBn="গোপনীয়তা ও সম্মতি নিয়ন্ত্রণ"
      displayName={profile.displayName}
    >
      <DashboardPrivacyView consent={consent} />
    </DashboardShell>
  );
}
