export const USER_ROLES = ["admin", "editor", "viewer"] as const;
export const USER_STATUSES = ["active", "invited", "suspended"] as const;
export const USER_TEAMS = [
  "Engineering",
  "Design",
  "Marketing",
  "Sales",
  "Support",
  "Finance",
] as const;

export type UserRole = (typeof USER_ROLES)[number];
export type UserStatus = (typeof USER_STATUSES)[number];

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  team: string;
  createdAt: string;
  lastActiveAt: string | null;
}

export type UserSortKey = "name" | "email" | "role" | "status" | "createdAt";

export interface UserListParams {
  page: number;
  pageSize: number;
  q?: string;
  sort?: UserSortKey;
  order?: "asc" | "desc";
}

/** Payload for create / update. */
export type UserInput = Pick<User, "name" | "email" | "role" | "status" | "team">;
