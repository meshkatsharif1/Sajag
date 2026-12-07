import "server-only";

import { randomUUID } from "node:crypto";
import { parseServerEnv } from "@/config/env";
import { redactSensitiveTokens } from "@/lib/security/pii-redactor";
import { redactLogMetadata } from "./logger";

export interface SentryCaptureResult {
  captured: boolean;
  mode: "sentry_http" | "unconfigured_skipped" | "capture_failed";
  eventId?: string;
}

export function parseSentryDsn(dsn: string): {
  storeUrl: string;
  publicKey: string;
} | null {
  try {
    const parsed = new URL(dsn);
    const publicKey = parsed.username;
    const projectId = parsed.pathname.replace(/^\/+/, "");
    if (!publicKey || !projectId) return null;
    return {
      storeUrl: `${parsed.protocol}//${parsed.host}/api/${projectId}/store/`,
      publicKey,
    };
  } catch {
    return null;
  }
}

/**
 * Privacy-safe server-side error capture for Sentry.
 * Scrubs raw scam text, OTP/PIN/NID patterns, and secret keys before transmission.
 * Never throws or crashes the caller if Sentry is unconfigured or unreachable.
 */
export async function captureSafeException(
  err: unknown,
  context?: Record<string, unknown>,
): Promise<SentryCaptureResult> {
  const env = parseServerEnv();
  if (!env.SENTRY_DSN) {
    return { captured: false, mode: "unconfigured_skipped" };
  }

  const parsedDsn = parseSentryDsn(env.SENTRY_DSN);
  if (!parsedDsn) {
    return { captured: false, mode: "capture_failed" };
  }

  const rawMessage = err instanceof Error ? err.message : "Unknown error";
  const safeMessage = redactSensitiveTokens(rawMessage).redactedText.slice(
    0,
    300,
  );
  const errorType = err instanceof Error ? err.name : "Error";
  const eventId = randomUUID().replace(/-/g, "");
  const safeTags = context ? redactLogMetadata(context) : {};

  try {
    const res = await fetch(parsedDsn.storeUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Sentry-Auth": `Sentry sentry_version=7, sentry_client=sajag-server/1.0, sentry_key=${parsedDsn.publicKey}`,
      },
      body: JSON.stringify({
        event_id: eventId,
        timestamp: new Date().toISOString(),
        platform: "node",
        level: "error",
        environment: env.SENTRY_ENVIRONMENT ?? env.APP_ENV,
        ...(env.SENTRY_RELEASE ? { release: env.SENTRY_RELEASE } : {}),
        exception: {
          values: [
            {
              type: errorType,
              value: safeMessage,
            },
          ],
        },
        extra: safeTags,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(2000),
    });

    if (!res.ok) {
      return { captured: false, mode: "capture_failed" };
    }
    return { captured: true, mode: "sentry_http", eventId };
  } catch {
    return { captured: false, mode: "capture_failed" };
  }
}
