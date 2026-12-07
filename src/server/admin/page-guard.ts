import "server-only";

import { redirect } from "next/navigation";
import { assertAdminPermission, type AdminPermission } from "./permissions";
import { getAdminSessionContext } from "./session";

export async function requireAdminPageSession(
  nextPath: string,
  permission: AdminPermission,
) {
  const session = await getAdminSessionContext();
  if (!session) {
    redirect(`/admin/login?next=${encodeURIComponent(nextPath)}`);
  }
  try {
    return assertAdminPermission(session, permission);
  } catch {
    if (
      (session.role === "moderator" || session.role === "admin") &&
      !session.mfaVerified
    ) {
      redirect("/admin/login?error=mfa_required");
    }
    redirect("/admin/login?error=forbidden");
  }
}
