import { siteConfig } from "@/config/site";
import type { ApiResponse } from "@/types";

/** Error thrown when the API responds with a non-2xx status. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  /** Bearer token for protected endpoints. */
  token?: string;
};

/**
 * Single entry point for browser-to-API calls.
 * Adds JSON headers, the JWT header and the shared response envelope handling.
 */
export async function apiRequest<T>(
  path: string,
  { body, token, headers, ...options }: RequestOptions = {},
): Promise<T> {
  const response = await fetch(`${siteConfig.apiBaseUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const payload = (await response.json().catch(() => null)) as
    | ApiResponse<T>
    | null;

  if (!response.ok || !payload?.success) {
    throw new ApiError(
      payload && !payload.success ? payload.message : response.statusText,
      response.status,
      payload && !payload.success ? payload.errors : undefined,
    );
  }

  return payload.data;
}

export async function apiDownload(
  path: string,
  token: string,
): Promise<Blob> {
  const response = await fetch(`${siteConfig.apiBaseUrl}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as
      | { success: false; message: string; errors?: Record<string, string[]> }
      | null;
    throw new ApiError(
      payload?.message ?? response.statusText,
      response.status,
      payload?.errors,
    );
  }
  return response.blob();
}
