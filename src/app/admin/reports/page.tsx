import { AdminReportsView } from "@/components/admin/AdminSubpageViews";
import { AdminShell } from "@/components/layout/admin-shell";
import { listModerationQueue } from "@/server/admin/operations";
import { requireAdminPageSession } from "@/server/admin/page-guard";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const session = await requireAdminPageSession(
    "/admin/reports",
    "reports:read",
  );
  const queue = listModerationQueue(session);

  return (
    <AdminShell
      title="Report Moderation Queue"
      titleBn="রিপোর্ট পর্যালোচনা কিউ"
      role={session.role}
      roleLabel={session.role}
    >
      <AdminReportsView total={queue.total} shownCount={queue.items.length} />
    </AdminShell>
  );
}
