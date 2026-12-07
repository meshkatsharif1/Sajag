import "server-only";

import { parseServerEnv } from "@/config/env";

export interface HealthStatus {
  service: string;
  status: "ok";
  environment: string;
  databaseConfigured: boolean;
  timestamp: string;
}

/**
 * Returns safe, non-sensitive service health metadata for /api/v1/health.
 */
export function getHealthStatus(): HealthStatus {
  const env = parseServerEnv();
  return {
    service: "sajag-web",
    status: "ok",
    environment: env.NODE_ENV,
    databaseConfigured: Boolean(env.DATABASE_URL),
    timestamp: new Date().toISOString(),
  };
}
