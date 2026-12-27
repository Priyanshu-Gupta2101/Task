import { z } from 'zod';

import { createMockApi } from './mock-api';
import {
  itemSchema,
  pageSchema,
  sessionSchema,
  statsSchema,
  userSchema,
  type Item,
  type ItemInput,
  type Page,
  type Session,
  type SignInInput,
  type Stats,
  type User,
} from './schemas';

/**
 * Typed API client.
 *
 * - If EXPO_PUBLIC_API_URL is set, every call goes to that REST API with `fetch`.
 * - Otherwise an in-memory mock (./mock-api.ts) with fake latency is used, so the
 *   template runs with zero backend.
 *
 * Screens only ever import `api` -- swapping mock -> real is a one-line env change.
 *
 * Expected REST contract (adapt paths in `httpApi` below to match your backend):
 *   POST   /auth/sign-in        { email, password }          -> Session
 *   GET    /me                                               -> User
 *   GET    /items?cursor=&limit=&search=                     -> Page<Item>
 *   GET    /items/:id                                        -> Item
 *   POST   /items               ItemInput                    -> Item
 *   PATCH  /items/:id           Partial<ItemInput>           -> Item
 *   DELETE /items/:id                                        -> 204
 *   GET    /stats                                            -> Stats
 */

export type ListParams = { cursor?: string | null; search?: string; limit?: number };

export interface ApiClient {
  auth: {
    signIn(input: SignInInput): Promise<Session>;
    me(): Promise<User>;
  };
  items: {
    list(params?: ListParams): Promise<Page<Item>>;
    get(id: string): Promise<Item>;
    create(input: ItemInput): Promise<Item>;
    update(id: string, input: Partial<ItemInput>): Promise<Item>;
    remove(id: string): Promise<void>;
  };
  stats(): Promise<Stats>;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// ---------------------------------------------------------------------------
// Auth token + 401 handling (wired up by the SessionProvider)
// ---------------------------------------------------------------------------

let authToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

export function getAuthToken() {
  return authToken;
}

// ---------------------------------------------------------------------------
// HTTP implementation
// ---------------------------------------------------------------------------

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | null | undefined>;
};

function createHttpApi(baseUrl: string): ApiClient {
  const root = baseUrl.replace(/\/+$/, '');

  async function request<T>(path: string, schema: z.ZodType<T> | null, opts: RequestOptions = {}) {
    const url = new URL(root + path);
    for (const [key, value] of Object.entries(opts.query ?? {})) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }

    const headers: Record<string, string> = { Accept: 'application/json' };
    if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
    if (authToken) headers.Authorization = `Bearer ${authToken}`;

    const res = await fetch(url.toString(), {
      method: opts.method ?? 'GET',
      headers,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    });

    const text = await res.text();
    const data: unknown = text ? JSON.parse(text) : undefined;

    if (!res.ok) {
      if (res.status === 401) onUnauthorized?.();
      const message =
        data && typeof data === 'object' && 'message' in data
          ? String(data.message)
          : `Request failed (${res.status})`;
      throw new ApiError(message, res.status, data);
    }

    return (schema ? schema.parse(data) : undefined) as T;
  }

  const page = pageSchema(itemSchema);

  return {
    auth: {
      signIn: (input) => request('/auth/sign-in', sessionSchema, { method: 'POST', body: input }),
      me: () => request('/me', userSchema),
    },
    items: {
      list: ({ cursor, search, limit = 20 } = {}) =>
        request('/items', page, { query: { cursor, search, limit } }),
      get: (id) => request(`/items/${encodeURIComponent(id)}`, itemSchema),
      create: (input) => request('/items', itemSchema, { method: 'POST', body: input }),
      update: (id, input) =>
        request(`/items/${encodeURIComponent(id)}`, itemSchema, { method: 'PATCH', body: input }),
      remove: (id) => request<void>(`/items/${encodeURIComponent(id)}`, null, { method: 'DELETE' }),
    },
    stats: () => request('/stats', statsSchema),
  };
}

// ---------------------------------------------------------------------------

const API_URL = process.env.EXPO_PUBLIC_API_URL;
const MOCK_LATENCY = Number(process.env.EXPO_PUBLIC_MOCK_LATENCY ?? 600);

export const isMockApi = !API_URL;

export const api: ApiClient = API_URL
  ? createHttpApi(API_URL)
  : createMockApi({ latency: Number.isFinite(MOCK_LATENCY) ? MOCK_LATENCY : 600 });
