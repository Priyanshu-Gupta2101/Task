/**
 * In-memory "database" for the mock API. Seeded deterministically so the demo looks the
 * same on every load. Delete this folder once you are on a real backend.
 */
import type { ActivityItem } from "@/features/overview/types";
import { USER_ROLES, USER_TEAMS, type User, type UserStatus } from "@/features/users/types";

/** Small seeded PRNG (mulberry32) so mock data is stable between reloads. */
export function createRandom(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (min: number, max: number) => Math.floor(next() * (max - min + 1)) + min,
    pick: <T>(items: readonly T[]): T => items[Math.floor(next() * items.length)] as T,
  };
}

// prettier-ignore
const FIRST = [
  "Ava", "Liam", "Maya", "Noah", "Zara", "Ethan", "Iris", "Omar", "Lena", "Kai",
  "Nora", "Ravi", "Elena", "Theo", "Aisha", "Lucas", "Mei", "Jonas", "Sofia", "Diego",
  "Hana", "Felix", "Priya", "Owen",
];
// prettier-ignore
const LAST = [
  "Patel", "Nguyen", "Okafor", "Silva", "Kim", "Novak", "Haddad", "Larsen", "Moreau",
  "Tanaka", "Reyes", "Fischer", "Costa", "Mensah", "Ivanova", "Walsh", "Sato", "Kaur",
];

const DAY = 86_400_000;

export function seedUsers(count = 64, now = Date.now()): User[] {
  const r = createRandom(42);
  const used = new Set<string>();
  const users: User[] = [];
  for (let i = 0; users.length < count; i++) {
    const first = r.pick(FIRST);
    const last = r.pick(LAST);
    const name = `${first} ${last}`;
    if (used.has(name)) continue;
    used.add(name);
    const createdAt = new Date(now - r.int(3, 540) * DAY - r.int(0, DAY)).toISOString();
    const status: UserStatus = i % 9 === 4 ? "invited" : i % 13 === 7 ? "suspended" : "active";
    users.push({
      id: `usr_${(1000 + i).toString(36)}`,
      name,
      email: `${first}.${last}@example.com`.toLowerCase(),
      role: i % 11 === 0 ? "admin" : r.pick(USER_ROLES.slice(1)),
      status,
      team: r.pick(USER_TEAMS),
      createdAt,
      lastActiveAt:
        status === "invited" ? null : new Date(now - r.int(0, 20 * 24) * 3_600_000).toISOString(),
    });
  }
  return users;
}

export function seedActivity(users: User[], now = Date.now()): ActivityItem[] {
  const r = createRandom(7);
  const actions: Array<[string, string]> = [
    ["created invoice", "INV-2041"],
    ["updated role for", "a teammate"],
    ["exported report", "Q4 revenue"],
    ["invited", "a new member"],
    ["closed ticket", "#3187"],
    ["changed billing plan to", "Scale"],
    ["published", "Release notes 2.4"],
    ["archived project", "Atlas"],
  ];
  let t = now - 4 * 60_000;
  return Array.from({ length: 8 }, (_, i) => {
    const [action, target] = actions[i % actions.length]!;
    t -= r.int(10, 240) * 60_000;
    return {
      id: `act_${i}`,
      actor: r.pick(users).name,
      action,
      target,
      at: new Date(t).toISOString(),
    };
  });
}

export interface MockDb {
  users: User[];
  activity: ActivityItem[];
  me: { id: string; name: string; email: string; role: string; bio: string };
}

export function createDb(now = Date.now()): MockDb {
  const users = seedUsers(64, now);
  return {
    users,
    activity: seedActivity(users, now),
    me: {
      id: "usr_me",
      name: "Jordan Avery",
      email: "jordan@example.com",
      role: "admin",
      bio: "Runs operations and keeps the lights on.",
    },
  };
}
