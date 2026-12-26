/**
 * Typed REST client.
 *
 * - With `VITE_API_URL` set, requests go to `${VITE_API_URL}${path}` via fetch, with
 *   `Authorization: Bearer <token>` attached from the stored session.
 * - Without it, requests are served by the in-memory mock API in src/lib/mock (fake latency).
 *
 * Feature code only ever calls `api.get/post/patch/put/delete`, so switching to a real
 * backend is a config change, not a refactor.
 */
import { loadSession, UNAUTHORIZED_EVENT } from "./session";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
export type QueryParams = Record<string, string | number | boolean | null | undefined>;

export interface ApiRequest {
  method: HttpMethod;
  path: string;
  query?: QueryParams;
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

export interface ApiResponse {
  status: number;
  data: unknown;
}

/** Anything that can turn an ApiRequest into an ApiResponse (fetch, mock, test double). */
export type Transport = (req: ApiRequest) => Promise<ApiResponse>;

export class ApiError extends Error {
  readonly status: number;
  readonly data: unknown;
  constructor(status: number, message: string, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

/** Paginated list envelope used by list endpoints. Match this to your backend. */
export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export function buildUrl(baseUrl: string, path: string, query?: QueryParams): string {
  const url = new URL(baseUrl.replace(/\/$/, "") + path);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "")
      url.searchParams.set(key, String(value));
  }
  return url.toString();
}

export function fetchTransport(baseUrl: string, fetchImpl: typeof fetch = fetch): Transport {
  return async ({ method, path, query, body, headers, signal }) => {
    const res = await fetchImpl(buildUrl(baseUrl, path, query), {
      method,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
      // credentials: "include", // uncomment for cookie-based sessions
    });
    const text = await res.text();
    let data: unknown = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    }
    return { status: res.status, data };
  };
}

function errorMessage(data: unknown, status: number): string {
  if (data && typeof data === "object") {
    const d = data as { message?: unknown; detail?: unknown; error?: unknown };
    // Express-style { message }, FastAPI-style { detail }, or { error }
    for (const v of [d.message, d.detail, d.error]) if (typeof v === "string") return v;
  }
  return status === 0 ? "Network error" : `Request failed (${status})`;
}

export interface ApiClientOptions {
  transport: Transport;
  getToken?: () => string | null | undefined;
  onUnauthorized?: () => void;
}

export function createApiClient({ transport, getToken, onUnauthorized }: ApiClientOptions) {
  async function request<T>(req: ApiRequest): Promise<T> {
    const token = getToken?.();
    const headers = { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...req.headers };
    let res: ApiResponse;
    try {
      res = await transport({ ...req, headers });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") throw err;
      throw new ApiError(0, "Network error — check your connection.", err);
    }
    if (res.status === 401) onUnauthorized?.();
    if (res.status < 200 || res.status >= 300) {
      throw new ApiError(res.status, errorMessage(res.data, res.status), res.data);
    }
    return res.data as T;
  }

  type Opts = Omit<ApiRequest, "method" | "path" | "body">;
  return {
    request,
    get: <T>(path: string, opts?: Opts) => request<T>({ method: "GET", path, ...opts }),
    post: <T>(path: string, body?: unknown, opts?: Opts) =>
      request<T>({ method: "POST", path, body, ...opts }),
    put: <T>(path: string, body?: unknown, opts?: Opts) =>
      request<T>({ method: "PUT", path, body, ...opts }),
    patch: <T>(path: string, body?: unknown, opts?: Opts) =>
      request<T>({ method: "PATCH", path, body, ...opts }),
    delete: <T = void>(path: string, opts?: Opts) =>
      request<T>({ method: "DELETE", path, ...opts }),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;

const API_URL = import.meta.env.VITE_API_URL?.trim();

/** True when no backend is configured and the in-memory mock is serving requests. */
export const isMockApi = !API_URL;

// The mock is lazy-loaded so it is code-split out of the bundle when a real API is configured.
const mockTransport: Transport = async (req) => {
  const { mockTransport } = await import("./mock/server");
  return mockTransport(req);
};

export const api = createApiClient({
  transport: API_URL ? fetchTransport(API_URL) : mockTransport,
  getToken: () => loadSession()?.token,
  onUnauthorized: () => window.dispatchEvent(new Event(UNAUTHORIZED_EVENT)),
});
