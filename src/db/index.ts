import "server-only";

import { Pool as NeonPool } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-serverless";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool as PgPool } from "pg";
import { parseServerEnv } from "@/config/env";
import * as schema from "./schema";

let cachedNeonPool: { url: string; pool: NeonPool } | null = null;
let cachedPgPool: { url: string; pool: PgPool } | null = null;

/**
 * Returns true when the connection string targets a local TCP PostgreSQL instance
 * (e.g., Docker Compose on localhost:5432) rather than a remote Neon WebSocket endpoint.
 */
export function isLocalPostgresUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    return (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "::1" ||
      host === "host.docker.internal" ||
      parsed.searchParams.get("sslmode") === "disable"
    );
  } catch {
    return false;
  }
}

/**
 * Returns a Drizzle ORM client backed by node-postgres for local TCP PostgreSQL
 * or Neon serverless Pool for staging/production.
 * Refuses to connect from APP_ENV=local to remote Neon/production hosts.
 */
export function getDb() {
  const { APP_ENV, DATABASE_URL } = parseServerEnv();
  if (!DATABASE_URL) {
    throw new Error(
      "DATABASE_URL is not configured. Set it in .env.local or Vercel Environment Variables.",
    );
  }

  if (
    APP_ENV === "local" &&
    (DATABASE_URL.includes("neon.tech") ||
      DATABASE_URL.includes("sajag.org.bd"))
  ) {
    throw new Error(
      "Safety guard: APP_ENV=local must not connect to remote Neon or production databases.",
    );
  }

  if (isLocalPostgresUrl(DATABASE_URL)) {
    if (!cachedPgPool || cachedPgPool.url !== DATABASE_URL) {
      cachedPgPool = {
        url: DATABASE_URL,
        pool: new PgPool({
          connectionString: DATABASE_URL,
          max: 10,
          connectionTimeoutMillis: 5000,
          idleTimeoutMillis: 10000,
        }),
      };
    }
    return drizzlePg({ client: cachedPgPool.pool, schema });
  }

  if (!cachedNeonPool || cachedNeonPool.url !== DATABASE_URL) {
    cachedNeonPool = {
      url: DATABASE_URL,
      pool: new NeonPool({
        connectionString: DATABASE_URL,
        max: 10,
        connectionTimeoutMillis: 5000,
        idleTimeoutMillis: 10000,
      }),
    };
  }

  return drizzleNeon({ client: cachedNeonPool.pool, schema });
}

export type SajagDb = ReturnType<typeof getDb>;
