import { parseServerEnv } from "@/config/env";
import { apiSuccess } from "@/lib/validation/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const env = parseServerEnv();
  return apiSuccess({
    service: "sajag-web",
    status: "operational",
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
    dependencies: {
      database: env.DATABASE_URL ? "configured" : "not_configured",
      redis: env.UPSTASH_REDIS_REST_URL ? "configured" : "not_configured",
      auth: env.BETTER_AUTH_SECRET ? "configured" : "not_configured",
    },
  });
}
