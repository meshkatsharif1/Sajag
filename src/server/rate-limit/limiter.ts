import "server-only";

import { parseServerEnv } from "@/config/env";
import { logEvent } from "@/server/logging/logger";

export type RateLimitPolicyKey =
  "analyze_message" | "analyze_url" | "reports" | "feedback" | "admin" | "auth";

export interface RateLimitPolicy {
  limit: number;
  windowSeconds: number;
}

export const RATE_LIMIT_POLICIES: Record<RateLimitPolicyKey, RateLimitPolicy> =
  {
    analyze_message: { limit: 20, windowSeconds: 60 },
    analyze_url: { limit: 20, windowSeconds: 60 },
    reports: { limit: 5, windowSeconds: 300 },
    feedback: { limit: 15, windowSeconds: 60 },
    admin: { limit: 60, windowSeconds: 60 },
    auth: { limit: 10, windowSeconds: 300 },
  };

export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  resetSeconds: number;
  mode: "upstash" | "memory_fallback" | "unconfigured_bypass";
}

export interface RateLimitOptions {
  /** Force conservative in-memory fallback even under NODE_ENV=test. */
  forceMemoryFallback?: boolean;
}

const memoryBuckets = new Map<string, { count: number; expiresAtMs: number }>();

function checkMemoryFallback(
  policyKey: RateLimitPolicyKey,
  identifier: string,
  isProduction: boolean,
): RateLimitDecision {
  const policy = RATE_LIMIT_POLICIES[policyKey];
  // Conservative 50% cap in production when Redis is unavailable
  const effectiveLimit = isProduction
    ? Math.max(1, Math.floor(policy.limit / 2))
    : policy.limit;

  const now = Date.now();
  const bucket = Math.floor(now / (policy.windowSeconds * 1000));
  const key = `${policyKey}:${identifier}:${bucket}`;

  const existing = memoryBuckets.get(key);
  const count = existing && existing.expiresAtMs > now ? existing.count + 1 : 1;
  memoryBuckets.set(key, {
    count,
    expiresAtMs: (bucket + 1) * policy.windowSeconds * 1000,
  });

  if (memoryBuckets.size > 5_000) {
    for (const [k, v] of memoryBuckets.entries()) {
      if (v.expiresAtMs <= now) memoryBuckets.delete(k);
    }
  }

  return {
    allowed: count <= effectiveLimit,
    remaining: Math.max(0, effectiveLimit - count),
    resetSeconds: policy.windowSeconds,
    mode: "memory_fallback",
  };
}

export function resetMemoryRateLimiterForTests(): void {
  memoryBuckets.clear();
}

/**
 * Checks rate limit via Upstash Redis REST API when configured.
 * Enforces a conservative in-memory fallback in non-test environments (or on Redis failure)
 * so Redis outages never silently permit unlimited requests.
 */
export async function checkRateLimit(
  policyKey: RateLimitPolicyKey,
  identifier: string,
  options?: RateLimitOptions,
): Promise<RateLimitDecision> {
  const env = parseServerEnv();
  const policy = RATE_LIMIT_POLICIES[policyKey];

  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) {
    if (env.NODE_ENV === "test" && !options?.forceMemoryFallback) {
      return {
        allowed: true,
        remaining: policy.limit,
        resetSeconds: policy.windowSeconds,
        mode: "unconfigured_bypass",
      };
    }
    return checkMemoryFallback(
      policyKey,
      identifier,
      env.NODE_ENV === "production",
    );
  }

  const bucket = Math.floor(Date.now() / (policy.windowSeconds * 1000));
  const key = `sajag:rl:${policyKey}:${identifier}:${bucket}`;

  try {
    const res = await fetch(
      `${env.UPSTASH_REDIS_REST_URL}/incr/${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}`,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(2000),
      },
    );

    if (!res.ok) {
      logEvent("warn", "Upstash rate limit HTTP error; using memory fallback", {
        policyKey,
        status: res.status,
      });
      return checkMemoryFallback(
        policyKey,
        identifier,
        env.NODE_ENV === "production",
      );
    }

    const body = (await res.json()) as { result?: number };
    const count = body.result ?? 1;

    if (count === 1) {
      await fetch(
        `${env.UPSTASH_REDIS_REST_URL}/expire/${encodeURIComponent(key)}/${policy.windowSeconds}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}`,
          },
          cache: "no-store",
          signal: AbortSignal.timeout(2000),
        },
      ).catch(() => {});
    }

    return {
      allowed: count <= policy.limit,
      remaining: Math.max(0, policy.limit - count),
      resetSeconds: policy.windowSeconds,
      mode: "upstash",
    };
  } catch {
    logEvent("warn", "Upstash rate limit unreachable; using memory fallback", {
      policyKey,
    });
    return checkMemoryFallback(
      policyKey,
      identifier,
      env.NODE_ENV === "production",
    );
  }
}
