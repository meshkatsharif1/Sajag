import { AdminAuditLogsView } from "@/components/admin/AdminSubpageViews";
import { AdminShell } from "@/components/layout/admin-shell";
import { listAdminAuditLogs } from "@/server/admin/audit";
import { requireAdminPageSession } from "@/server/admin/page-guard";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogsPage() {
  const session = await requireAdminPageSession(
    "/admin/audit-logs",
    "audit:read",
  );
  const logs = listAdminAuditLogs();

  return (
    <AdminShell
      title="Administrative Audit Logs"
      titleBn="প্রশাসনিক অডিট লগ"
      role={session.role}
      roleLabel={session.role}
    >
      <AdminAuditLogsView total={logs.total} items={logs.items} />
    </AdminShell>
  );
}
