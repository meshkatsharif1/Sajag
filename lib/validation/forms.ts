import { z } from "zod";

export const MESSAGE_MIN_LENGTH = 10;
export const MESSAGE_MAX_LENGTH = 2000;
export const URL_MAX_LENGTH = 2048;
export const FEEDBACK_NOTE_MAX_LENGTH = 300;

export function isPrivateOrLocalHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  return (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "metadata.google.internal" ||
    host === "metadata.goog" ||
    host === "0.0.0.0" ||
    host.startsWith("0.") ||
    host.startsWith("127.") ||
    host.startsWith("10.") ||
    host.startsWith("192.168.") ||
    host.startsWith("169.254.") ||
    host.startsWith("100.64.") ||
    host === "100.100.100.200" ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
    /^\d+$/.test(host) || // Decimal integer IP obfuscation (e.g. 2130706433)
    /^0x[0-9a-f]+(\.|$)/i.test(host) || // Hex IP obfuscation
    host === "::1" ||
    host === "::" ||
    host.startsWith("fe80:") ||
    host.startsWith("fc00:") ||
    host.startsWith("fd") ||
    host.startsWith("::ffff:")
  );
}

export const messageInputSchema = z.object({
  text: z
    .string()
    .trim()
    .min(MESSAGE_MIN_LENGTH, "MESSAGE_TOO_SHORT")
    .max(MESSAGE_MAX_LENGTH, "MESSAGE_TOO_LONG"),
});

export const urlInputSchema = z
  .string()
  .trim()
  .min(1, "URL_EMPTY")
  .max(URL_MAX_LENGTH, "URL_TOO_LONG")
  .refine((val) => !/^(javascript|file|ftp|data):/i.test(val), {
    message: "URL_UNSUPPORTED_SCHEME",
  })
  .transform((val) => (/^https?:\/\//i.test(val) ? val : `https://${val}`))
  .refine(
    (val) => {
      try {
        const parsed = new URL(val);
        return (
          (parsed.protocol === "http:" || parsed.protocol === "https:") &&
          !parsed.username &&
          !parsed.password &&
          parsed.hostname.includes(".") &&
          !isPrivateOrLocalHostname(parsed.hostname)
        );
      } catch {
        return false;
      }
    },
    { message: "URL_INVALID_OR_PRIVATE" },
  );

export const feedbackSchema = z.object({
  analysisId: z.string().min(1),
  outcome: z.enum(["helped_avoid", "helped_confirm", "incorrect_or_unclear"]),
  reason: z.string().max(64).optional(),
  note: z.string().max(FEEDBACK_NOTE_MAX_LENGTH).optional(),
});

export const reportFormSchema = z.object({
  category: z.enum([
    "mfs_impersonation",
    "otp_pin",
    "fake_job",
    "courier_parcel",
    "lottery_prize",
    "phishing_link",
    "other",
  ]),
  channel: z.enum(["sms", "whatsapp", "facebook", "phone_call", "other"]),
  content: z
    .string()
    .trim()
    .min(MESSAGE_MIN_LENGTH, "REPORT_CONTENT_TOO_SHORT")
    .max(MESSAGE_MAX_LENGTH, "REPORT_CONTENT_TOO_LONG"),
  url: z.string().trim().max(URL_MAX_LENGTH).optional(),
  alreadyAffected: z.boolean(),
  consentModeration: z.literal(true, {
    error: "MODERATION_CONSENT_REQUIRED",
  }),
  consentResearch: z.boolean(),
});
