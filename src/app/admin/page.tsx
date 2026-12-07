import { AdminQueueClient } from "@/components/admin/admin-queue-client";
import { AdminShell } from "@/components/layout/admin-shell";
import { listAdminNotificationsForRole } from "@/server/admin/notifications";
import { getAdminOverviewMetrics } from "@/server/admin/operations";
import { requireAdminPageSession } from "@/server/admin/page-guard";

export const dynamic = "force-dynamic";

export default async function AdminProtectedPage() {
  const session = await requireAdminPageSession("/admin", "dashboard:view");
  const metrics = getAdminOverviewMetrics(session);
  const notifications = listAdminNotificationsForRole(session.role);

  return (
    <AdminShell
      title="Operations Overview"
      titleBn="একনজরে কার্যক্রম"
      role={session.role}
      roleLabel={session.role}
    >
      <AdminQueueClient
        staffId={session.userId}
        role={session.role}
        metrics={metrics}
        notifications={notifications}
      />
    </AdminShell>
  );
}
