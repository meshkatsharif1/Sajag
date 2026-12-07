import { AppError } from "@/server/errors/app-error";
import {
  assertRole,
  type SajagRole,
  type ServerSessionContext,
} from "@/server/security/auth-boundary";

export type AdminPermission =
  | "dashboard:view"
  | "reports:read"
  | "reports:moderate"
  | "reports:assign"
  | "intelligence:read"
  | "intelligence:verify"
  | "intelligence:publish"
  | "intelligence:revoke"
  | "corrections:review"
  | "alerts:manage"
  | "content:manage"
  | "users:manage"
  | "audit:read"
  | "health:read";

const ROLE_PERMISSIONS: Record<SajagRole, readonly AdminPermission[]> = {
  public: [],
  authenticated_user: [],
  moderator: [
    "dashboard:view",
    "reports:read",
    "reports:moderate",
    "reports:assign",
    "intelligence:read",
    "corrections:review",
    "alerts:manage",
    "content:manage",
  ],
  admin: [
    "dashboard:view",
    "reports:read",
    "reports:moderate",
    "reports:assign",
    "intelligence:read",
    "intelligence:verify",
    "intelligence:publish",
    "intelligence:revoke",
    "corrections:review",
    "alerts:manage",
    "content:manage",
    "users:manage",
    "audit:read",
    "health:read",
  ],
  system_operator: [
    "dashboard:view",
    "reports:read",
    "reports:moderate",
    "reports:assign",
    "intelligence:read",
    "intelligence:verify",
    "intelligence:publish",
    "intelligence:revoke",
    "corrections:review",
    "alerts:manage",
    "content:manage",
    "users:manage",
    "audit:read",
    "health:read",
  ],
};

export function hasAdminPermission(
  role: SajagRole,
  permission: AdminPermission,
): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function assertAdminPermission(
  session: ServerSessionContext | null,
  permission: AdminPermission,
): ServerSessionContext {
  const verified = assertRole(session, [
    "moderator",
    "admin",
    "system_operator",
  ]);
  if (!hasAdminPermission(verified.role, permission)) {
    throw new AppError(
      "AUTHORISATION_ERROR",
      `Role '${verified.role}' lacks permission '${permission}'.`,
      403,
    );
  }
  return verified;
}

export function getPermissionsForRole(
  role: SajagRole,
): readonly AdminPermission[] {
  return ROLE_PERMISSIONS[role];
}
