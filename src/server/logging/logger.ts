import "server-only";

export type LogLevel = "info" | "warn" | "error";

const REDACTED_KEYS = new Set([
  "otp",
  "pin",
  "password",
  "token",
  "secret",
  "authorization",
  "database_url",
  "rawtext",
  "rawurl",
  "url",
  "cookie",
  "session",
  "email",
  "phone",
  "description",
  "content",
  "text",
]);

export function redactLogMetadata(
  meta: Record<string, unknown>,
): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(meta)) {
    const normalized = key.toLowerCase();
    if (REDACTED_KEYS.has(normalized)) {
      clean[key] = "[REDACTED]";
    } else if (value && typeof value === "object" && !Array.isArray(value)) {
      clean[key] = redactLogMetadata(value as Record<string, unknown>);
    } else {
      clean[key] = value;
    }
  }
  return clean;
}

export function logEvent(
  level: LogLevel,
  message: string,
  meta: Record<string, unknown> = {},
) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...redactLogMetadata(meta),
  };
  if (level === "error") {
    console.error(JSON.stringify(entry));
  } else if (level === "warn") {
    console.warn(JSON.stringify(entry));
  } else {
    console.info(JSON.stringify(entry));
  }
}
