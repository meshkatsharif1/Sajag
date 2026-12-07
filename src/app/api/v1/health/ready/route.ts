import { sql } from "drizzle-orm";
import { parseServerEnv } from "@/config/env";
import { getDb } from "@/db";
import { apiError, apiSuccess } from "@/lib/validation/api";
import { logEvent } from "@/server/logging/logger";

export const dynamic = "force-dynamic";

export async function GET() {
  const env = parseServerEnv();

  const redisConfigured = Boolean(
    env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN,
  );
  let redisStatus: "not_configured" | "reachable" | "unreachable" =
    "not_configured";

  if (redisConfigured) {
    try {
      const redisRes = await fetch(`${env.UPSTASH_REDIS_REST_URL}/ping`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}`,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(2500),
      });
      redisStatus = redisRes.ok ? "reachable" : "unreachable";
    } catch {
      redisStatus = "unreachable";
    }
  }

  const checks = {
    database: env.DATABASE_URL ? "configured" : "not_configured",
    redis: redisStatus,
    notifications: env.RESEND_API_KEY ? "configured" : "not_configured",
    observability: env.SENTRY_DSN ? "configured" : "not_configured",
  } as const;

  if (!env.DATABASE_URL) {
    return apiError(
      "SERVICE_UNAVAILABLE",
      "Required database dependency is not configured.",
      503,
      checks,
    );
  }

  try {
    const db = getDb();
    await db.execute(sql`SELECT 1`);
    return apiSuccess(
      {
        service: "sajag-web",
        status: "ready",
        checks: { ...checks, database: "reachable" },
        timestamp: new Date().toISOString(),
      },
      200,
    );
  } catch {
    logEvent("error", "Readiness database check failed", {
      route: "/api/v1/health/ready",
      environment: env.NODE_ENV,
    });
    return apiError(
      "DATABASE_ERROR",
      "Database dependency is currently unreachable.",
      503,
    );
  }
}
