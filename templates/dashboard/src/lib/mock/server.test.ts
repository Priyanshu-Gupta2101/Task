import { describe, expect, it } from "vitest";
import type { ApiRequest, Paginated } from "@/lib/api";
import type { User } from "@/features/users/types";
import { createDb } from "./db";
import { handle } from "./server";

const auth = { Authorization: "Bearer test" };
const get = (path: string, query?: ApiRequest["query"]) => ({
  method: "GET" as const,
  path,
  query,
  headers: auth,
});

describe("mock API", () => {
  it("rejects requests without a token", () => {
    expect(handle(createDb(), { method: "GET", path: "/users" }).status).toBe(401);
  });

  it("paginates, searches and sorts users", () => {
    const db = createDb();
    const page2 = handle(db, get("/users", { page: 2, pageSize: 5 })).data as Paginated<User>;
    expect(page2.data).toHaveLength(5);
    expect(page2.total).toBe(db.users.length);
    expect(page2.data[0]).toEqual(db.users[5]);

    const sorted = handle(db, get("/users", { sort: "name", order: "desc", pageSize: 100 }))
      .data as Paginated<User>;
    const names = sorted.data.map((u) => u.name);
    expect(names).toEqual([...names].sort((a, b) => b.localeCompare(a)));

    const target = db.users[3]!;
    const found = handle(db, get("/users", { q: target.email.toUpperCase() }))
      .data as Paginated<User>;
    expect(found.data.map((u) => u.id)).toContain(target.id);
  });

  it("creates users and rejects duplicate emails", () => {
    const db = createDb();
    const input = {
      name: "Ada Lovelace",
      email: "ada@example.com",
      role: "admin",
      status: "active",
      team: "Design",
    };
    const created = handle(db, { method: "POST", path: "/users", body: input, headers: auth });
    expect(created.status).toBe(201);
    expect(db.users[0]).toMatchObject(input);

    const dup = handle(db, { method: "POST", path: "/users", body: input, headers: auth });
    expect(dup.status).toBe(409);
  });
});
