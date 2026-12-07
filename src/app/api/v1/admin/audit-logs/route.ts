import { NextRequest } from "next/server";
import { apiSuccess } from "@/lib/validation/api";
import { listAdminAuditLogsAsync } from "@/server/admin/audit";
import { assertAdminPermission } from "@/server/admin/permissions";
import { getAdminSessionContext } from "@/server/admin/session";
import { toSafeErrorResponse } from "@/server/errors/app-error";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSessionContext();
    assertAdminPermission(session, "audit:read");
    const page = Number(req.nextUrl.searchParams.get("page") ?? "1") || 1;
    const action = req.nextUrl.searchParams.get("action") ?? undefined;
    return apiSuccess(await listAdminAuditLogsAsync({ action, page }));
  } catch (err) {
    return toSafeErrorResponse(err);
  }
}
