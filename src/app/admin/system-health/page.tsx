import { AdminSystemHealthView } from "@/components/admin/AdminSubpageViews";
import { AdminShell } from "@/components/layout/admin-shell";
import { getPlatformHealthStatus } from "@/server/admin/operations";
import { requireAdminPageSession } from "@/server/admin/page-guard";

export const dynamic = "force-dynamic";

export default async function AdminSystemHealthPage() {
  const session = await requireAdminPageSession(
    "/admin/system-health",
    "health:read",
  );
  const health = getPlatformHealthStatus(session);

  return (
    <AdminShell
      title="Platform Operations & System Health"
      titleBn="প্ল্যাটফর্ম কার্যক্রম ও সিস্টেম হেলথ"
      role={session.role}
      roleLabel={session.role}
    >
      <AdminSystemHealthView health={health} />
    </AdminShell>
  );
}
