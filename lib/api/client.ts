import { apiErrorSchema } from "@/lib/validation/api";

export class ApiClientError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = "ApiClientError";
    this.code = code;
    this.status = status;
  }
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
  headers?: Record<string, string>;
}

/**
 * Typed fetch wrapper aligned with SAJAG's `{ ok: true, data }` / `{ ok: false, error }` contract.
 * Never logs request bodies or persists sensitive submissions.
 */
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { method = "GET", body, signal, headers = {} } = options;

  const response = await fetch(path, {
    method,
    signal,
    cache: "no-store",
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const parsedErr = apiErrorSchema.safeParse(payload);
    if (parsedErr.success) {
      throw new ApiClientError(
        parsedErr.data.error.code,
        parsedErr.data.error.message,
        response.status,
      );
    }
    throw new ApiClientError(
      "REQUEST_FAILED",
      "The request could not be completed.",
      response.status,
    );
  }

  if (
    payload &&
    typeof payload === "object" &&
    "ok" in payload &&
    (payload as { ok: unknown }).ok === true &&
    "data" in payload
  ) {
    return (payload as { data: T }).data;
  }

  throw new ApiClientError(
    "INVALID_RESPONSE",
    "Unexpected response format from server.",
    response.status,
  );
}
