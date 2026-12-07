import "server-only";

import { parseServerEnv } from "@/config/env";
import { getDb } from "@/db";
import { notificationDeliveryLogs } from "@/db/schema";
import { logEvent } from "@/server/logging/logger";

export type NotificationTemplateType =
  | "report_received"
  | "report_status_changed"
  | "additional_info_requested"
  | "account_security_event";

export interface SendNotificationParams {
  toEmail: string;
  template: NotificationTemplateType;
  referenceId: string;
  statusLabel?: string;
  userOptedIn?: boolean;
}

export interface NotificationDeliveryResult {
  delivered: boolean;
  mode:
    | "resend"
    | "unconfigured_skipped"
    | "unsubscribed_skipped"
    | "delivery_failed";
  messageId?: string;
}

function buildSafeSubjectAndText(params: SendNotificationParams): {
  subject: string;
  text: string;
} {
  switch (params.template) {
    case "report_received":
      return {
        subject: "SAJAG: Your scam report has been received",
        text: `Thank you. Your report (${params.referenceId}) is queued for moderation review. No sensitive message contents are included in this email.`,
      };
    case "report_status_changed":
      return {
        subject: "SAJAG: Update on your scam report",
        text: `Your report (${params.referenceId}) status is now: ${params.statusLabel ?? "updated"}. Visit your SAJAG dashboard for details.`,
      };
    case "additional_info_requested":
      return {
        subject: "SAJAG: Additional context requested for your report",
        text: `Moderators requested non-sensitive context for report (${params.referenceId}). Never reply with OTPs, PINs, or passwords.`,
      };
    case "account_security_event":
      return {
        subject: "SAJAG: Account security notification",
        text: `A security event (${params.statusLabel ?? "session_update"}) occurred on your account (ref: ${params.referenceId}).`,
      };
  }
}

async function persistDeliveryLog(
  template: NotificationTemplateType,
  referenceId: string,
  result: NotificationDeliveryResult,
): Promise<void> {
  const env = parseServerEnv();
  if (!env.DATABASE_URL) return;
  try {
    const db = getDb();
    await db.insert(notificationDeliveryLogs).values({
      template,
      referenceId,
      mode: result.mode,
      providerMessageId: result.messageId ?? null,
    });
  } catch {
    logEvent("warn", "Failed to persist notification delivery log", {
      template,
      mode: result.mode,
    });
  }
}

/**
 * Privacy-safe transactional notification sender via Resend.
 * Never includes raw message text, URLs, OTPs, or PINs; degrades gracefully when unconfigured.
 */
export async function sendSafeNotificationEmail(
  params: SendNotificationParams,
): Promise<NotificationDeliveryResult> {
  if (
    params.template !== "account_security_event" &&
    params.userOptedIn === false
  ) {
    const res: NotificationDeliveryResult = {
      delivered: false,
      mode: "unsubscribed_skipped",
    };
    await persistDeliveryLog(params.template, params.referenceId, res);
    return res;
  }

  const env = parseServerEnv();
  if (
    !env.RESEND_API_KEY ||
    (env.APP_ENV === "local" && env.NODE_ENV === "development")
  ) {
    const res: NotificationDeliveryResult = {
      delivered: false,
      mode: "unconfigured_skipped",
    };
    await persistDeliveryLog(params.template, params.referenceId, res);
    return res;
  }

  const { subject, text } = buildSafeSubjectAndText(params);

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from:
          env.RESEND_FROM_EMAIL ?? "SAJAG Notifications <noreply@sajag.org.bd>",
        to: [params.toEmail],
        subject,
        text,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });

    if (!res.ok) {
      logEvent("warn", "Resend notification returned non-OK status", {
        template: params.template,
        status: res.status,
      });
      const failedRes: NotificationDeliveryResult = {
        delivered: false,
        mode: "delivery_failed",
      };
      await persistDeliveryLog(params.template, params.referenceId, failedRes);
      return failedRes;
    }

    const body = (await res.json()) as { id?: string };
    const okRes: NotificationDeliveryResult = {
      delivered: true,
      mode: "resend",
      messageId: body.id,
    };
    await persistDeliveryLog(params.template, params.referenceId, okRes);
    return okRes;
  } catch {
    logEvent("warn", "Resend notification request failed", {
      template: params.template,
    });
    const failedRes: NotificationDeliveryResult = {
      delivered: false,
      mode: "delivery_failed",
    };
    await persistDeliveryLog(params.template, params.referenceId, failedRes);
    return failedRes;
  }
}
