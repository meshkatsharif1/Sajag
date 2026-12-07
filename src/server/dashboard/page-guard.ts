import "server-only";

import { redirect } from "next/navigation";
import { getDashboardSession } from "./service";

export async function requireDashboardPageSession(nextPath: string) {
  const session = await getDashboardSession();
  if (!session) {
    redirect(`/admin/login?next=${encodeURIComponent(nextPath)}`);
  }
  return session;
}
