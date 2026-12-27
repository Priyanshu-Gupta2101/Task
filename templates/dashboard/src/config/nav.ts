import { LayoutDashboard, Settings, Users, type LucideIcon } from "lucide-react";

export interface NavItem {
  label: string;
  /** Path relative to the router basename, e.g. "/users". */
  to: string;
  icon: LucideIcon;
  /** Match child routes too (e.g. /users/new keeps "Users" active). Defaults to true. */
  matchNested?: boolean;
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

/** Sidebar navigation. Add an entry here after you add a route in src/app/router.tsx. */
export const navSections: NavSection[] = [
  {
    items: [
      { label: "Overview", to: "/", icon: LayoutDashboard, matchNested: false },
      { label: "Users", to: "/users", icon: Users },
    ],
  },
  {
    title: "Account",
    items: [{ label: "Settings", to: "/settings", icon: Settings }],
  },
];
