import { apiError } from "@/lib/validation/api";
import { captureSafeException } from "@/server/logging/sentry";

export type ErrorCategory =
  | "VALIDATION_ERROR"
  | "AUTHENTICATION_ERROR"
  | "AUTHORISATION_ERROR"
  | "NOT_FOUND"
  | "RATE_LIMITED"
  | "DATABASE_ERROR"
  | "EXTERNAL_SERVICE_ERROR"
  | "INTERNAL_ERROR";

const STATUS_MAP: Record<ErrorCategory, number> = {
  VALIDATION_ERROR: 400,
  AUTHENTICATION_ERROR: 401,
  AUTHORISATION_ERROR: 403,
  NOT_FOUND: 404,
  RATE_LIMITED: 429,
  DATABASE_ERROR: 503,
  EXTERNAL_SERVICE_ERROR: 502,
  INTERNAL_ERROR: 500,
};

export class AppError extends Error {
  readonly code: ErrorCategory;
  readonly status: number;

  constructor(code: ErrorCategory, message: string, status?: number) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status ?? STATUS_MAP[code];
  }
}

export function toSafeErrorResponse(err: unknown) {
  if (err instanceof AppError) {
    return apiError(err.code, err.message, err.status);
  }
  void captureSafeException(err);
  return apiError(
    "INTERNAL_ERROR",
    "An unexpected error occurred. Please try again later.",
    500,
  );
}
