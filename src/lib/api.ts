/**
 * The CareConnect API, served from this site's own /api/v1 (see next.config.ts),
 * so the refresh-token cookie is first-party and no CORS preflight is needed.
 */
const BASE = "/api/v1";

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export const request = async <T,>(path: string, init: RequestInit = {}, token?: string): Promise<T> => {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body?.message || "Something went wrong. Please try again.", res.status);
  return body as T;
};

export const post = <T,>(path: string, data?: unknown, token?: string) =>
  request<T>(path, { method: "POST", body: data === undefined ? undefined : JSON.stringify(data) }, token);
