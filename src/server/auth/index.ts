import "server-only";

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { twoFactor } from "better-auth/plugins";
import { parseServerEnv } from "@/config/env";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { logEvent } from "@/server/logging/logger";

export function isAuthConfigured(): boolean {
  const env = parseServerEnv();
  return Boolean(env.DATABASE_URL && env.BETTER_AUTH_SECRET);
}

/**
 * Validates post-login redirect targets to prevent open-redirect vulnerabilities.
 */
export function isSafeRelativeRedirect(
  target: string | null | undefined,
): string {
  if (!target || !target.startsWith("/") || target.startsWith("//")) {
    return "/admin";
  }
  return target;
}

let cachedAuth: ReturnType<typeof createBetterAuth> | null = null;

function createBetterAuth() {
  const env = parseServerEnv();
  const db = getDb();

  return betterAuth({
    appName: "SAJAG (সজাগ)",
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL ?? "http://localhost:3000",
    database: drizzleAdapter(db, {
      provider: "pg",
      schema,
    }),
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "authenticated_user",
          input: false,
        },
      },
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification:
        env.APP_ENV === "staging" || env.APP_ENV === "production",
      minPasswordLength: 12,
      maxPasswordLength: 128,
    },
    session: {
      expiresIn: 60 * 60 * 8, // 8-hour staff session
      updateAge: 60 * 60,
    },
    rateLimit: {
      enabled: true,
      window: 60,
      max: 10,
    },
    advanced: {
      useSecureCookies: env.NODE_ENV === "production",
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
      },
    },
    plugins: [
      twoFactor({
        issuer: "SAJAG",
      }),
      nextCookies(),
    ],
    databaseHooks: {
      session: {
        create: {
          after: async (session) => {
            logEvent("info", "Auth session created", {
              event: "auth.session.create",
              actorId: session.userId,
            });
          },
        },
      },
    },
  });
}

export function getAuth() {
  if (!isAuthConfigured()) {
    throw new Error("AUTH_NOT_CONFIGURED");
  }
  if (!cachedAuth) {
    cachedAuth = createBetterAuth();
  }
  return cachedAuth;
}
