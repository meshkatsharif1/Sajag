import "server-only";

import { and, desc, eq, gt } from "drizzle-orm";
import { parseServerEnv } from "@/config/env";
import { getDb } from "@/db";
import { partnerCredentials, partnerOrgs, partnerUsageLogs } from "@/db/schema";

export async function findActivePartnerByTokenHashInDb(tokenHash: string) {
  const env = parseServerEnv();
  if (!env.DATABASE_URL) return null;

  const db = getDb();
  const now = new Date();
  const rows = await db
    .select({
      credId: partnerCredentials.id,
      credStatus: partnerCredentials.status,
      expiresAt: partnerCredentials.expiresAt,
      partnerId: partnerOrgs.id,
      partnerSlug: partnerOrgs.partnerSlug,
      name: partnerOrgs.name,
      environment: partnerOrgs.environment,
      orgStatus: partnerOrgs.status,
      scopes: partnerOrgs.scopes,
      dailyQuota: partnerOrgs.dailyQuota,
    })
    .from(partnerCredentials)
    .innerJoin(partnerOrgs, eq(partnerCredentials.partnerId, partnerOrgs.id))
    .where(
      and(
        eq(partnerCredentials.tokenHash, tokenHash),
        eq(partnerCredentials.status, "active"),
        gt(partnerCredentials.expiresAt, now),
        eq(partnerOrgs.status, "active"),
      ),
    )
    .limit(1);

  return rows[0] ?? null;
}

export async function recordPartnerUsageInDb(params: {
  partnerId: string;
  endpoint: string;
  environment?: string;
  succeeded: boolean;
}) {
  const env = parseServerEnv();
  if (!env.DATABASE_URL) return false;

  const db = getDb();
  await db.insert(partnerUsageLogs).values({
    partnerId: params.partnerId,
    endpoint: params.endpoint,
    environment: params.environment ?? "sandbox",
    succeeded: params.succeeded ? 1 : 0,
    failed: params.succeeded ? 0 : 1,
  });

  return true;
}

export async function revokePartnerCredentialInDb(credentialId: string) {
  const env = parseServerEnv();
  if (!env.DATABASE_URL) return false;

  const db = getDb();
  const rows = await db
    .update(partnerCredentials)
    .set({ status: "revoked" })
    .where(eq(partnerCredentials.id, credentialId))
    .returning({ id: partnerCredentials.id });

  return rows.length > 0;
}

export async function listPartnerUsageInDb(partnerId: string) {
  const env = parseServerEnv();
  if (!env.DATABASE_URL) return null;

  const db = getDb();
  return db
    .select()
    .from(partnerUsageLogs)
    .where(eq(partnerUsageLogs.partnerId, partnerId))
    .orderBy(desc(partnerUsageLogs.recordedAt))
    .limit(100);
}
