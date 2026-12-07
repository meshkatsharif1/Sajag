import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/validation/api";
import {
  getDashboardSession,
  getNotificationPreferences,
  listUserNotifications,
  markAllUserNotificationsRead,
  markUserNotificationRead,
  updateNotificationPreferences,
} from "@/server/dashboard/service";
import { toSafeErrorResponse } from "@/server/errors/app-error";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  markAllRead: z.boolean().optional(),
  notificationId: z.string().optional(),
  preferences: z
    .object({
      reportUpdates: z.boolean().optional(),
      securityAlerts: z.boolean().optional(),
      publicScamAlerts: z.boolean().optional(),
      emailEnabled: z.boolean().optional(),
    })
    .optional(),
});

export async function GET() {
  const session = await getDashboardSession();
  if (!session) {
    return apiError("AUTHENTICATION_ERROR", "Authentication required.", 401);
  }
  return apiSuccess({
    items: listUserNotifications(session.userId),
    preferences: getNotificationPreferences(session.userId),
  });
}

export async function PATCH(req: NextRequest) {
  const session = await getDashboardSession();
  if (!session) {
    return apiError("AUTHENTICATION_ERROR", "Authentication required.", 401);
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError("VALIDATION_ERROR", "Malformed JSON body.", 400);
  }
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid notification payload.", 400);
  }

  try {
    if (parsed.data.markAllRead) {
      markAllUserNotificationsRead(session.userId);
    } else if (parsed.data.notificationId) {
      markUserNotificationRead(session.userId, parsed.data.notificationId);
    }
    if (parsed.data.preferences) {
      updateNotificationPreferences(session.userId, parsed.data.preferences);
    }
    return apiSuccess({
      items: listUserNotifications(session.userId),
      preferences: getNotificationPreferences(session.userId),
    });
  } catch (err) {
    return toSafeErrorResponse(err);
  }
}
