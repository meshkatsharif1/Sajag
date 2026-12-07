import "server-only";

import type { SajagRole } from "@/server/security/auth-boundary";

export type SajagPermission =
  | "public:check"
  | "public:report"
  | "public:awareness"
  | "reports:review"
  | "indicators:verify"
  | "indicators:publish"
  | "audit:read"
  | "users:manage"
  | "system:configure";

export const ROLE_PERMISSIONS: Record<SajagRole, readonly SajagPermission[]> = {
  public: ["public:check", "public:report", "public:awareness"],
  authenticated_user: ["public:check", "public:report", "public:awareness"],
  moderator: [
    "public:check",
    "public:report",
    "public:awareness",
    "reports:review",
    "indicators:verify",
  ],
  admin: [
    "public:check",
    "public:report",
    "public:awareness",
    "reports:review",
    "indicators:verify",
    "indicators:publish",
    "audit:read",
    "users:manage",
  ],
  system_operator: ["audit:read", "system:configure"],
};

export function hasPermission(
  role: SajagRole,
  permission: SajagPermission,
): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
