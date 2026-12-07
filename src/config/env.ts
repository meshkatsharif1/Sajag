import { z } from "zod";

const clientEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
});

const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  APP_ENV: z
    .enum(["local", "development", "staging", "production"])
    .default("local"),
  DATABASE_URL: z.string().min(1).optional(),
  DATABASE_URL_UNPOOLED: z.string().min(1).optional(),
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1).optional(),
  BETTER_AUTH_SECRET: z.string().min(32).optional(),
  BETTER_AUTH_URL: z.string().url().optional(),
  RESEND_API_KEY: z.string().min(1).optional(),
  RESEND_FROM_EMAIL: z.string().min(3).optional(),
  SENTRY_DSN: z.string().url().optional(),
  SENTRY_ENVIRONMENT: z.string().min(1).optional(),
  SENTRY_RELEASE: z.string().min(1).optional(),
});

export type ClientEnv = z.infer<typeof clientEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

/**
 * Validates public client-safe environment variables.
 */
export function parseClientEnv(
  raw: Record<string, string | undefined> = {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  },
): ClientEnv {
  return clientEnvSchema.parse(raw);
}

/**
 * Validates server-only environment variables. Never import in client components.
 */
export function parseServerEnv(
  raw: Record<string, string | undefined> = process.env,
): ServerEnv {
  if (typeof window !== "undefined") {
    throw new Error("parseServerEnv must only be called on the server.");
  }
  return serverEnvSchema.parse(raw);
}

/**
 * Validates deployment environment separation and mandatory production/staging variables.
 * Never logs or exposes secret values; reports missing variable names only.
 */
export function validateDeploymentEnvironment(
  raw: Record<string, string | undefined> = process.env,
): {
  ok: boolean;
  appEnv: ServerEnv["APP_ENV"];
  missing: string[];
  errors: string[];
} {
  const env = parseServerEnv(raw);
  const missing: string[] = [];
  const errors: string[] = [];

  if (env.APP_ENV === "staging" || env.APP_ENV === "production") {
    if (!env.DATABASE_URL) missing.push("DATABASE_URL");
    if (!env.BETTER_AUTH_SECRET) missing.push("BETTER_AUTH_SECRET");
    if (!env.BETTER_AUTH_URL) missing.push("BETTER_AUTH_URL");
  }

  if (env.APP_ENV === "production") {
    if (!env.UPSTASH_REDIS_REST_URL) missing.push("UPSTASH_REDIS_REST_URL");
    if (!env.UPSTASH_REDIS_REST_TOKEN) missing.push("UPSTASH_REDIS_REST_TOKEN");
    if (env.BETTER_AUTH_URL && !env.BETTER_AUTH_URL.startsWith("https://")) {
      errors.push("BETTER_AUTH_URL must use HTTPS in production.");
    }
  }

  if (
    (env.APP_ENV === "local" || env.APP_ENV === "development") &&
    env.BETTER_AUTH_URL?.includes("://sajag.org.bd")
  ) {
    errors.push(
      "Non-production APP_ENV must not target production domain sajag.org.bd.",
    );
  }

  return {
    ok: missing.length === 0 && errors.length === 0,
    appEnv: env.APP_ENV,
    missing,
    errors,
  };
}
