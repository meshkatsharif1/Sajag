import { AdminIntelligenceView } from "@/components/admin/AdminSubpageViews";
import { AdminShell } from "@/components/layout/admin-shell";
import { requireAdminPageSession } from "@/server/admin/page-guard";
import { searchPublicIntelligence } from "@/server/intelligence/service";

export const dynamic = "force-dynamic";

export default async function AdminIntelligencePage() {
  const session = await requireAdminPageSession(
    "/admin/intelligence",
    "intelligence:read",
  );
  const intel = searchPublicIntelligence({});

  return (
    <AdminShell
      title="Intelligence Verification & Publications"
      titleBn="থ্রেট ইন্টেলিজেন্স যাচাই ও প্রকাশনা"
      role={session.role}
      roleLabel={session.role}
    >
      <AdminIntelligenceView total={intel.total} />
    </AdminShell>
  );
}
