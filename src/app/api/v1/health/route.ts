import { apiSuccess } from "@/lib/validation/api";
import { getHealthStatus } from "@/server/services/health";

export const dynamic = "force-dynamic";

export async function GET() {
  const health = getHealthStatus();
  return apiSuccess(health, 200);
}
