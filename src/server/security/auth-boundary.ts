import "server-only";

import { AppError } from "@/server/errors/app-error";

export type SajagRole =
  "public" | "authenticated_user" | "moderator" | "admin" | "system_operator";

export interface ServerSessionContext {
  userId: string;
  role: SajagRole;
  mfaVerified: boolean;
}

/**
 * Server-side RBAC enforcement boundary.
 * Ready for Better Auth session resolution in Stage 5.
 */
export function assertRole(
  session: ServerSessionContext | null,
  allowedRoles: readonly SajagRole[],
): ServerSessionContext {
  if (!session) {
    throw new AppError(
      "AUTHENTICATION_ERROR",
      "Authentication is required for this operation.",
      401,
    );
  }
  if (!allowedRoles.includes(session.role)) {
    throw new AppError(
      "AUTHORISATION_ERROR",
      "You do not have permission to perform this operation.",
      403,
    );
  }
  if (
    (session.role === "moderator" || session.role === "admin") &&
    !session.mfaVerified
  ) {
    throw new AppError(
      "AUTHORISATION_ERROR",
      "Multi-factor authentication is required for staff actions.",
      403,
    );
  }
  return session;
}
