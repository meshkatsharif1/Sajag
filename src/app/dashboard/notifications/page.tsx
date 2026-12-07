import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DashboardNotificationsView } from "@/components/dashboard/DashboardViews";
import { requireDashboardPageSession } from "@/server/dashboard/page-guard";
import {
  getNotificationPreferences,
  getOrInitProfile,
  listUserNotifications,
} from "@/server/dashboard/service";

export const dynamic = "force-dynamic";

export default async function DashboardNotificationsPage() {
  const session = await requireDashboardPageSession("/dashboard/notifications");
  const profile = getOrInitProfile(session);
  const items = listUserNotifications(session.userId);
  const prefs = getNotificationPreferences(session.userId);

  return (
    <DashboardShell
      title="Notifications"
      titleBn="নোটিফিকেশন"
      displayName={profile.displayName}
    >
      <DashboardNotificationsView items={items} prefs={prefs} />
    </DashboardShell>
  );
}
