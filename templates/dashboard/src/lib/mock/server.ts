/**
 * Mock REST API. Implements the same endpoints a real backend would expose, so feature code
 * never knows the difference. Used automatically when VITE_API_URL is not set.
 *
 *   POST   /auth/login           { email, password } -> { token, user }
 *   GET    /me                   -> Profile
 *   PATCH  /me                   Partial<Profile> -> Profile
 *   GET    /overview?range=30d   -> OverviewData
 *   GET    /users?page&pageSize&q&sort&order -> Paginated<User>
 *   GET    /users/:id            -> User
 *   POST   /users                UserInput -> User
 *   PATCH  /users/:id            Partial<UserInput> -> User
 *   DELETE /users/:id            -> 204
 *
 * Tip: search the Users table for "error" to see the error state.
 */
import type { ApiRequest, ApiResponse, Paginated } from "@/lib/api";
import { sleep } from "@/lib/utils";
import type { Kpi, OverviewData, OverviewRange } from "@/features/overview/types";
import { OVERVIEW_RANGES } from "@/features/overview/types";
import type { User, UserInput, UserSortKey } from "@/features/users/types";
import { createDb, createRandom, type MockDb } from "./db";

type Params = Record<string, string>;
type Handler = (ctx: { db: MockDb; req: ApiRequest; params: Params }) => ApiResponse;

const ok = (data: unknown, status = 200): ApiResponse => ({ status, data });
const fail = (status: number, message: string): ApiResponse => ({ status, data: { message } });

const SORT_KEYS: UserSortKey[] = ["name", "email", "role", "status", "createdAt"];

function listUsers(db: MockDb, query: ApiRequest["query"] = {}): ApiResponse {
  const q = String(query.q ?? "")
    .trim()
    .toLowerCase();
  if (q === "error") return fail(500, "The mock server failed on purpose (you searched “error”).");

  const page = Math.max(1, Number(query.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 10));
  const sort = SORT_KEYS.includes(query.sort as UserSortKey) ? (query.sort as UserSortKey) : null;
  const dir = query.order === "desc" ? -1 : 1;

  let rows = db.users;
  if (q) {
    rows = rows.filter((u) =>
      [u.name, u.email, u.team, u.role].some((v) => v.toLowerCase().includes(q)),
    );
  }
  if (sort) {
    rows = [...rows].sort((a, b) => String(a[sort]).localeCompare(String(b[sort])) * dir);
  }
  const start = (page - 1) * pageSize;
  const body: Paginated<User> = {
    data: rows.slice(start, start + pageSize),
    total: rows.length,
    page,
    pageSize,
  };
  return ok(body);
}

function validateUser(input: Partial<UserInput>, db: MockDb, id?: string): string | null {
  if (input.email && db.users.some((u) => u.email === input.email && u.id !== id)) {
    return "A user with this email already exists.";
  }
  return null;
}

const DAY = 86_400_000;

function overview(db: MockDb, rangeParam: unknown): ApiResponse {
  const range: OverviewRange = OVERVIEW_RANGES.includes(rangeParam as OverviewRange)
    ? (rangeParam as OverviewRange)
    : "30d";
  const days = Number.parseInt(range, 10);
  const r = createRandom(days * 31);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let level = 4200;
  const revenue = Array.from({ length: days }, (_, i) => {
    const date = new Date(today.getTime() - (days - 1 - i) * DAY);
    const weekend = date.getDay() === 0 || date.getDay() === 6;
    level = level * (1 + (r.next() - 0.42) * 0.06);
    const value = Math.round(level * (weekend ? 0.72 : 1) + r.int(-250, 250));
    return { date: date.toISOString(), value };
  });

  const total = revenue.reduce((s, p) => s + p.value, 0);
  const scale = days / 30;
  const kpis: Kpi[] = [
    {
      id: "revenue",
      label: "Revenue",
      value: total,
      format: "currency",
      delta: 12.4,
      positiveIsGood: true,
    },
    {
      id: "new-users",
      label: "New users",
      value: Math.round(1280 * scale),
      format: "number",
      delta: 8.1,
      positiveIsGood: true,
    },
    {
      id: "active",
      label: "Active users",
      value: db.users.filter((u) => u.status === "active").length * 37,
      format: "number",
      delta: -2.3,
      positiveIsGood: true,
    },
    {
      id: "churn",
      label: "Churn rate",
      value: 2.8,
      format: "percent",
      delta: -0.4,
      positiveIsGood: false,
    },
  ];

  const channels = ["Organic", "Referral", "Ads", "Social", "Email", "Partner"];
  const weights = [0.34, 0.21, 0.17, 0.12, 0.1, 0.06];
  const signupsByChannel = channels.map((label, i) => ({
    label,
    value: Math.round(1280 * scale * (weights[i] ?? 0) * (0.9 + r.next() * 0.2)),
  }));

  const body: OverviewData = { range, kpis, revenue, signupsByChannel, activity: db.activity };
  return ok(body);
}

const routes: Array<[ApiRequest["method"], string, Handler]> = [
  [
    "POST",
    "/auth/login",
    ({ req, db }) => {
      const { email, password } = (req.body ?? {}) as { email?: string; password?: string };
      if (!email || !password) return fail(422, "Email and password are required.");
      // Demo: any credentials work. The token is opaque; a real API would return a JWT.
      const name = email
        .split("@")[0]!
        .split(/[._-]/)
        .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
        .join(" ");
      db.me = { ...db.me, name: name || db.me.name, email };
      return ok({ token: `mock.${btoa(email)}.${Date.now()}`, user: db.me });
    },
  ],
  ["GET", "/me", ({ db }) => ok(db.me)],
  [
    "PATCH",
    "/me",
    ({ db, req }) => {
      db.me = { ...db.me, ...(req.body as Partial<MockDb["me"]>) };
      return ok(db.me);
    },
  ],
  ["GET", "/overview", ({ db, req }) => overview(db, req.query?.range)],
  ["GET", "/users", ({ db, req }) => listUsers(db, req.query)],
  [
    "GET",
    "/users/:id",
    ({ db, params }) => {
      const user = db.users.find((u) => u.id === params.id);
      return user ? ok(user) : fail(404, "User not found.");
    },
  ],
  [
    "POST",
    "/users",
    ({ db, req }) => {
      const input = req.body as UserInput;
      const error = validateUser(input, db);
      if (error) return fail(409, error);
      const user: User = {
        ...input,
        id: `usr_${Math.random().toString(36).slice(2, 8)}`,
        createdAt: new Date().toISOString(),
        lastActiveAt: null,
      };
      db.users = [user, ...db.users];
      return ok(user, 201);
    },
  ],
  [
    "PATCH",
    "/users/:id",
    ({ db, req, params }) => {
      const idx = db.users.findIndex((u) => u.id === params.id);
      if (idx === -1) return fail(404, "User not found.");
      const input = req.body as Partial<UserInput>;
      const error = validateUser(input, db, params.id);
      if (error) return fail(409, error);
      const user = { ...db.users[idx]!, ...input };
      db.users = db.users.map((u, i) => (i === idx ? user : u));
      return ok(user);
    },
  ],
  [
    "DELETE",
    "/users/:id",
    ({ db, params }) => {
      if (!db.users.some((u) => u.id === params.id)) return fail(404, "User not found.");
      db.users = db.users.filter((u) => u.id !== params.id);
      return ok(null, 204);
    },
  ],
];

function match(pattern: string, path: string): Params | null {
  const p = pattern.split("/");
  const a = path.split("?")[0]!.replace(/\/$/, "").split("/");
  if (p.length !== a.length) return null;
  const params: Params = {};
  for (let i = 0; i < p.length; i++) {
    const seg = p[i]!;
    if (seg.startsWith(":")) params[seg.slice(1)] = decodeURIComponent(a[i]!);
    else if (seg !== a[i]) return null;
  }
  return params;
}

/** Pure request handler (no latency) — handy for tests. */
export function handle(db: MockDb, req: ApiRequest): ApiResponse {
  const isAuthRoute = req.path.startsWith("/auth/");
  if (!isAuthRoute && !req.headers?.Authorization) return fail(401, "Not authenticated.");
  for (const [method, pattern, handler] of routes) {
    if (method !== req.method) continue;
    const params = match(pattern, req.path);
    if (params) return handler({ db, req, params });
  }
  return fail(404, `No mock route for ${req.method} ${req.path}`);
}

const db = createDb();
const latency = Number(import.meta.env.VITE_MOCK_LATENCY ?? 450);

export async function mockTransport(req: ApiRequest): Promise<ApiResponse> {
  // Jitter the latency a little so loading states are visible but not annoying.
  await sleep(latency * (0.6 + Math.random() * 0.8), req.signal);
  // structuredClone mimics JSON over the wire: callers can't mutate the "server" state.
  return structuredClone(handle(db, req));
}
