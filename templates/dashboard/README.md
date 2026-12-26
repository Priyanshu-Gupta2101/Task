# Admin Dashboard Template

A clone-and-go admin dashboard starter for client projects. It has a working app shell, auth,
a data table, forms with validation, charts and settings, all running on an in-memory mock
API, so you can start on features right away and point it at a real backend once one exists.

**Stack:** Vite 8 · React 19 · TypeScript (strict) · Tailwind CSS 4 · React Router 8 ·
TanStack Query 5 · react-hook-form + zod 4 · lucide-react icons · Vitest + Testing Library ·
ESLint (flat config) + Prettier · GitHub Actions CI.

The charts are plain SVG, about 300 lines in total, so there's no chart library in the bundle.

## Features

- **App shell:** collapsible sidebar (state is persisted), with nav defined in one config file. On mobile it
  becomes a `<dialog>` drawer. Top bar has global search (⌘K / Ctrl+K), a theme menu
  (light / dark / system) and a user menu. Skip link, visible focus states, and reduced-motion support.
- **Auth:** login page with validation, protected routes, redirect back to the page you asked for,
  logout, and automatic logout on any `401`. The mock accepts any email/password.
- **Overview:** KPI stat cards, an area chart (crosshair tooltip, arrow-key navigation), a bar chart
  (hover/focus tooltips), recent activity and quick actions. A date-range switch is stored in the URL.
  Every chart has a **Table view** toggle as an accessible fallback.
- **Users:** a generic `<DataTable>` with server-side search, column sort, pagination and page size.
  Table state lives in the URL, so it survives reloads and can be shared. It has row actions
  (edit / copy / delete with confirm dialog) and loading skeletons, plus empty and error states.
- **Create / edit form:** zod schema and react-hook-form. Server errors such as a `409` duplicate
  email are mapped back onto the field. There are loading and not-found states.
- **Settings:** profile form (`GET`/`PATCH /me`) and preferences (theme, notification switches).
- **404 page**, toast notifications, a route error boundary and per-page `document.title`.
- **Data layer:** a typed fetch client in `src/lib/api.ts`. If `VITE_API_URL` is unset, it uses
  the mock API (with fake latency). The mock is code-split out of the bundle once a real API is configured.
- **Theming** via CSS variables. One brand colour in `src/config/site.ts` drives the whole UI, in
  both light and dark mode.
- **Sub-path deploys** work out of the box (`BASE_PATH=/admin/ npm run build`).

## Quick start

```bash
npx degit Priyanshu-Gupta2101/Task/templates/dashboard my-app
cd my-app
npm install
cp .env.example .env    # optional — leave VITE_API_URL empty to use the mock API
npm run dev
```

If you don't want to use degit, plain git works too:

```bash
# Sparse checkout of just this folder
git clone --depth 1 --filter=blob:none --sparse https://github.com/Priyanshu-Gupta2101/Task.git
cd Task && git sparse-checkout set templates/dashboard
cp -r templates/dashboard ../my-app && cd ../my-app

# Start a fresh history
rm -rf .git && git init && git add -A && git commit -m "Initial commit from dashboard template"
```

Sign in with any email and password, or click **Fill demo credentials**. To see the error
state, search the Users table for `error`.

## Scripts

| Script                 | What it does                                    |
| ---------------------- | ----------------------------------------------- |
| `npm run dev`          | Start the dev server                            |
| `npm run build`        | Type-check (`tsc -b`) and build to `dist/`      |
| `npm run preview`      | Serve the production build locally              |
| `npm run typecheck`    | Type-check only                                 |
| `npm run lint`         | ESLint, zero warnings allowed                   |
| `npm run format`       | Prettier write (sorts Tailwind classes too)     |
| `npm run format:check` | Prettier check (used in CI)                     |
| `npm test`             | Run Vitest once (`npm run test:watch` to watch) |

CI (`.github/workflows/ci.yml`) runs lint, format check, typecheck, tests and build on every push and PR.
It only runs once this folder is the root of its own repository.

## Project structure

```
src/
├── app/                    # App wiring: router, providers, layout, theme
│   ├── layout/             # AppShell (sidebar + drawer), Topbar, SidebarNav
│   ├── theme/              # ThemeProvider + useTheme (light / dark / system)
│   ├── providers.tsx       # QueryClient, theme, toasts, auth
│   ├── router.tsx          # All routes (lazy-loaded pages)
│   └── RouteError.tsx
├── components/
│   ├── ui/                 # Button, inputs/Field, Card, Badge, Dialog, DropdownMenu, states…
│   ├── data-table/         # Generic <DataTable>
│   ├── charts/             # SVG AreaChart, BarChart, ChartCard (chart/table toggle)
│   ├── toast/              # Toast provider + useToast
│   └── Logo.tsx
├── config/
│   ├── site.ts             # Name, logo, brand colour, storage keys  ← rebrand here
│   └── nav.ts              # Sidebar navigation                       ← add pages here
├── features/               # One folder per domain feature
│   ├── auth/               # AuthProvider, useAuth, RequireAuth, LoginPage
│   ├── overview/           # Dashboard page, KPI cards, activity, types, query hooks
│   ├── users/              # List + form pages, schema, types, query hooks
│   └── settings/
├── lib/
│   ├── api.ts              # Typed REST client (fetch or mock transport)
│   ├── session.ts          # Token/user persistence
│   ├── query-client.ts     # TanStack Query defaults
│   ├── mock/               # In-memory mock API (delete when you have a backend)
│   ├── hooks.ts, utils.ts  # useDebouncedValue, cn(), formatters
├── pages/NotFoundPage.tsx
├── styles/index.css        # Design tokens (CSS variables) + Tailwind theme
└── test/setup.ts
```

Each feature owns its `types.ts`, an `api.ts` (query keys and hooks) and its pages. Pages call
hooks and never call `api` directly.

## How to add a page

1. Create `src/features/invoices/InvoicesPage.tsx`, using `<PageHeader title="Invoices" />`
   at the top.
2. Register the route in `src/app/router.tsx`, inside the `AppShell` children:
   ```tsx
   {
     path: "invoices",
     lazy: () => import("@/features/invoices/InvoicesPage").then((m) => ({ Component: m.InvoicesPage })),
   },
   ```
3. Add it to the sidebar in `src/config/nav.ts`:
   ```ts
   { label: "Invoices", to: "/invoices", icon: Receipt },
   ```
4. For data, add `src/features/invoices/api.ts` with query keys and `useQuery`/`useMutation`
   hooks (copy `features/users/api.ts`). Add matching routes to `src/lib/mock/server.ts`
   while the backend isn't ready.

Pages that don't need a login go next to `/login` in `router.tsx`, outside `RequireAuth`.

## How to connect a real API

1. Set the base URL in `.env` (or in your host's environment variables):
   ```bash
   VITE_API_URL=https://api.example.com/v1
   ```
   Every `api.get/post/patch/delete` call then goes to `${VITE_API_URL}${path}` with
   `Authorization: Bearer <token>` and JSON bodies. The mock is no longer loaded.
2. Implement these endpoints, or change the paths in each feature's `api.ts`:

   | Method & path                                 | Request                | Response                                      |
   | --------------------------------------------- | ---------------------- | --------------------------------------------- |
   | `POST /auth/login`                            | `{ email, password }`  | `{ token, user: { id, name, email, role } }`  |
   | `GET /me` · `PATCH /me`                       | `{ name, email, bio }` | profile                                       |
   | `GET /overview?range=30d`                     |                        | `OverviewData` (`features/overview/types.ts`) |
   | `GET /users?page&pageSize&q&sort&order`       |                        | `{ data: User[], total, page, pageSize }`     |
   | `GET/PATCH/DELETE /users/:id` · `POST /users` | `UserInput`            | `User`                                        |

   If your list envelope looks different (for example `{ items, count }`), adapt it in the
   feature's `queryFn`. Nothing else needs to change.

3. **Errors:** non-2xx responses throw `ApiError` (`status`, `message`, `data`). The message is
   read from `message` (Express), `detail` (FastAPI) or `error`. A `401` logs the user out.
   A `409` on the user form is shown on the email field.
4. **Auth options:**
   - **JWT in a header** (default): return `{ token, user }` from `/auth/login`. The token is stored in
     `localStorage` (`src/lib/session.ts`).
   - **httpOnly cookie session:** uncomment `credentials: "include"` in `fetchTransport`
     (`src/lib/api.ts`), return `{ token: "cookie", user }` from login, and configure CORS on
     the API with `credentials: true` and an explicit origin.
   - **Refresh tokens:** wrap `request()` in `createApiClient` so that on a `401` it calls
     `/auth/refresh` once and retries.
5. Delete `src/lib/mock/` when it's no longer needed, along with the `mockTransport` lines in `api.ts`.

Quick backend examples: Express uses `res.status(401).json({ message })`. FastAPI uses
`raise HTTPException(401, "…")` and returns `{ detail }`. Both are handled without changes.

## How to rebrand

- **Name, logo, brand colour:** edit `src/config/site.ts`.
  - `brandColor` is used for buttons, links, focus rings, the active nav item, the login panel and
    tints. Pick a colour dark enough for white text (aim for 4.5:1).
  - For `logo`, drop `logo.svg` into `public/` and set `logo: "logo.svg"`. The monogram is used otherwise.
- **Storage keys:** change `storagePrefix` in `site.ts` **and** the key in the inline script in
  `index.html`. That script prevents a dark-mode flash on load.
- **Favicon and tab title:** `public/favicon.svg` and the `<title>` in `index.html`.
- **Neutrals, status colours, chart colours:** all CSS variables live at the top of
  `src/styles/index.css`, in `:root` for light and `.dark` for dark. Change them there. Components only
  use semantic classes such as `bg-surface`, `text-muted-foreground` and `bg-brand`.
- **Font:** set `--font-sans` in `src/styles/index.css` (it defaults to the system UI font, with no download).

## Deployment

`npm run build` writes a static SPA to `dist/`. Client-side routes such as `/users/123` need a
**rewrite to `index.html`**, otherwise a page refresh returns a 404.

- **Vercel:** the included `vercel.json` rewrites every path to `/index.html`. Import the repo
  and keep the defaults (build `npm run build`, output `dist`). Set `VITE_API_URL` in Project settings.
- **Netlify:** the included `public/_redirects` (`/* /index.html 200`) is copied into `dist/`.
  Use build command `npm run build` and publish directory `dist`.
- **Nginx / others:** `try_files $uri /index.html;`.
- **Under a sub-path** (for example `https://example.com/admin/`): build with
  `BASE_PATH=/admin/ npm run build`. Vite's `base` and the router's `basename` both follow it.
  Point the rewrite at `/admin/index.html`.

`VITE_*` variables are inlined at build time, so rebuild after you change them.
