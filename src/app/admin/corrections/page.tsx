import { AdminCorrectionsView } from "@/components/admin/AdminSubpageViews";
import { AdminShell } from "@/components/layout/admin-shell";
import { requireAdminPageSession } from "@/server/admin/page-guard";
import { getCorrectionRequests } from "@/server/intelligence/service";

export const dynamic = "force-dynamic";

export default async function AdminCorrectionsPage() {
  const session = await requireAdminPageSession(
    "/admin/corrections",
    "corrections:review",
  );
  const corrections = getCorrectionRequests();

  return (
    <AdminShell
      title="Corrections & Appeals"
      titleBn="সংশোধন ও আপিল অনুরোধ"
      role={session.role}
      roleLabel={session.role}
    >
      <AdminCorrectionsView count={corrections.length} />
    </AdminShell>
  );
}
