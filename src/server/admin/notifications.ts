import { randomUUID } from "node:crypto";
import type { SajagRole } from "@/server/security/auth-boundary";

export interface AdminNotification {
  id: string;
  targetRoles: SajagRole[];
  title: string;
  category: "report" | "intelligence" | "correction" | "revocation";
  read: boolean;
  createdAt: string;
}

const notifications: AdminNotification[] = [
  {
    id: "notif-seed-1",
    targetRoles: ["moderator", "admin", "system_operator"],
    title:
      "Moderation workspace ready; awaiting live database provisioning (DEC-012).",
    category: "report",
    read: false,
    createdAt: "2026-12-06T00:00:00.000Z",
  },
];

export function pushAdminNotification(params: {
  targetRoles: SajagRole[];
  title: string;
  category: AdminNotification["category"];
}): AdminNotification {
  const item: AdminNotification = {
    id: randomUUID(),
    targetRoles: params.targetRoles,
    title: params.title.slice(0, 200),
    category: params.category,
    read: false,
    createdAt: new Date().toISOString(),
  };
  notifications.unshift(item);
  return item;
}

export function listAdminNotificationsForRole(
  role: SajagRole,
): AdminNotification[] {
  return notifications.filter((n) => n.targetRoles.includes(role));
}

export function markNotificationRead(id: string): boolean {
  const found = notifications.find((n) => n.id === id);
  if (!found) return false;
  found.read = true;
  return true;
}
