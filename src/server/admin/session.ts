import "server-only";

import { headers } from "next/headers";
import { getAuth, isAuthConfigured } from "@/server/auth";
import type {
  SajagRole,
  ServerSessionContext,
} from "@/server/security/auth-boundary";

export async function getAdminSessionContext(): Promise<ServerSessionContext | null> {
  if (!isAuthConfigured()) {
    return null;
  }

  let session;
  try {
    session = await getAuth().api.getSession({
      headers: await headers(),
    });
  } catch {
    return null;
  }

  if (!session?.user) {
    return null;
  }

  const userWithRole = session.user as typeof session.user & {
    role?: string;
    twoFactorEnabled?: boolean;
  };

  const role: SajagRole =
    userWithRole.role === "admin" ||
    userWithRole.role === "system_operator" ||
    userWithRole.role === "moderator"
      ? userWithRole.role
      : "authenticated_user";

  return {
    userId: session.user.id,
    role,
    mfaVerified: Boolean(userWithRole.twoFactorEnabled),
  };
}

export async function getOptionalAuthenticatedUser(): Promise<{
  userId: string;
  email: string | null;
} | null> {
  if (!isAuthConfigured()) {
    return null;
  }

  try {
    const session = await getAuth().api.getSession({
      headers: await headers(),
    });
    if (!session?.user) {
      return null;
    }
    return {
      userId: session.user.id,
      email: session.user.email ?? null,
    };
  } catch {
    return null;
  }
}
