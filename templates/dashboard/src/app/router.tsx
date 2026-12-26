import { createBrowserRouter, type RouteObject } from "react-router";
import { RequireAuth } from "@/features/auth/RequireAuth";
import { LoginPage } from "@/features/auth/LoginPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { AppShell } from "./layout/AppShell";
import { FullPageSpinner, RouteError } from "./RouteError";

/**
 * All routes. To add a page: create it under src/features/<name>/, add a route below,
 * then add a nav entry in src/config/nav.ts.
 *
 * Pages use `lazy` so each one is its own JS chunk, loaded on first visit.
 */
const userForm = () =>
  import("@/features/users/UserFormPage").then((m) => ({ Component: m.UserFormPage }));

export const routes: RouteObject[] = [
  { path: "/login", element: <LoginPage /> },
  {
    element: <RequireAuth />,
    errorElement: <RouteError />,
    hydrateFallbackElement: <FullPageSpinner />,
    children: [
      {
        element: <AppShell />,
        children: [
          {
            index: true,
            lazy: () =>
              import("@/features/overview/OverviewPage").then((m) => ({
                Component: m.OverviewPage,
              })),
          },
          {
            path: "users",
            lazy: () =>
              import("@/features/users/UsersPage").then((m) => ({ Component: m.UsersPage })),
          },
          { path: "users/new", lazy: userForm },
          { path: "users/:id", lazy: userForm },
          {
            path: "settings",
            lazy: () =>
              import("@/features/settings/SettingsPage").then((m) => ({
                Component: m.SettingsPage,
              })),
          },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
];

// basename = Vite's base (from BASE_PATH), so the app works when served from a sub-path.
export const router = createBrowserRouter(routes, {
  basename: import.meta.env.BASE_URL.replace(/\/$/, "") || "/",
});
