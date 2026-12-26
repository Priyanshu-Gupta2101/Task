# Orbit: Expo mobile starter

A small, production-minded React Native starter you can clone for any client project. It has
auth, tabs, a list → detail → form flow, light/dark theming and a typed API layer that runs
against an in-memory mock until you point it at a real REST API.

The same code runs on **iOS, Android and the web**.

## Features

- **Expo SDK 58** with **Expo Router** (file-based routing, typed routes) and **TypeScript strict**
- **Auth flow**: an `(auth)` group with the sign-in screen and an `(app)` group guarded by `Stack.Protected`.
  The session is restored on launch while the native splash screen stays up. The token is stored with
  `expo-secure-store` (Keychain/Keystore) on native and `localStorage` on web. Any 401 signs the user out.
- **Tabs**
  - **Home**: greeting, stat cards, recent items, pull-to-refresh
  - **Items**: search (debounced), pull-to-refresh, infinite scroll (cursor pagination), loading, empty, no-results and error states
  - **Settings**: profile, theme override (System / Light / Dark, persisted), about, sign out
- **Item detail** (stack push) with edit and delete (cross-platform confirm dialog)
- **Create / edit form** built with `react-hook-form` and a `zod` schema. The same schema validates API responses.
- **Data layer**: TanStack Query hooks with centralised query keys, cache invalidation and placeholder data
- **Theme system**: tokens (colours, spacing, radius, type) in one file, a `useTheme()` hook and a `createStyles()` helper.
  Plain `StyleSheet`, no UI kit.
- **Reusable components**: `Screen`, `Button`, `TextField`, `Card`, `ListItem`, `EmptyState`, `LoadingState`, `Badge`, `StatCard`, `SegmentedControl`, `Text`, `Icon`, `Divider`
- **Accessibility**: labelled inputs, roles and states on buttons, tabs and radios, live-region errors, and visible keyboard focus on web
- **Tooling**: ESLint (`eslint-config-expo`) + Prettier, Jest (`jest-expo`) + React Native Testing Library, EAS build profiles

## Prerequisites

- Node.js 22.13+ or 24.3+ (current LTS recommended) and npm
- One of these:
  - [Expo Go](https://expo.dev/go) on your phone (quickest option)
  - Xcode and an iOS Simulator (macOS only)
  - Android Studio and an emulator
  - A web browser
- For store builds: a free [Expo account](https://expo.dev/signup) (`npx eas-cli@latest login`)

## Quick start

```bash
npx degit Priyanshu-Gupta2101/Task/templates/mobile my-app
cd my-app
npm install
npx expo start
```

From the Expo CLI you can then:

- scan the QR code with **Expo Go** (Android) or the Camera app (iOS)
- press `i` for the iOS Simulator, `a` for the Android emulator, or `w` for the web

Sign in with any email and password, or tap **Use demo account**.

> Tip: search for `error` on the Items tab to preview the error state from the mock API.

## Scripts

| Script              | What it does                                        |
| ------------------- | --------------------------------------------------- |
| `npm start`         | Start the Expo dev server                           |
| `npm run ios`       | Start and open the iOS Simulator                    |
| `npm run android`   | Start and open the Android emulator                 |
| `npm run web`       | Start and open in the browser                       |
| `npm run build`     | Static web export to `dist/` (`expo export -p web`) |
| `npm run typecheck` | `tsc --noEmit`                                      |
| `npm run lint`      | ESLint via `expo lint`                              |
| `npm run format`    | Prettier write (`format:check` to verify)           |
| `npm test`          | Jest unit and component tests                       |
| `npm run check`     | Typecheck, lint and tests (good for CI)             |

## Project structure

```
app.config.ts            # name, slug, scheme, bundle ids, splash and web base path (rebrand here)
eas.json                 # EAS Build profiles: development / preview / production
.env.example             # EXPO_PUBLIC_API_URL, EXPO_PUBLIC_MOCK_LATENCY
assets/                  # icon, adaptive icon layers, splash icon, favicon
src/
  app/                   # routes (every file is a screen, _layout.tsx files are navigators)
    _layout.tsx          # providers + auth gate (Stack.Protected)
    +not-found.tsx
    (auth)/sign-in.tsx
    (app)/_layout.tsx    # signed-in stack
    (app)/(tabs)/        # index (Home), items, settings
    (app)/items/new.tsx
    (app)/items/[id]/index.tsx, edit.tsx
  components/            # reusable UI primitives (barrel: '@/components')
  features/
    auth/                # SessionProvider, SplashScreenController
    items/               # query hooks, ItemForm, status helpers
  hooks/                 # generic hooks (useDebouncedValue)
  lib/
    api.ts               # typed API client (real REST or mock)
    mock-api.ts          # in-memory backend with fake latency
    schemas.ts           # zod schemas + inferred types
    storage.ts           # secure-store / localStorage wrapper
    queryClient.ts, config.ts, format.ts, confirm.ts, web-focus.ts
  theme/
    tokens.ts            # colours (light/dark), spacing, radius, typography
    ThemeProvider.tsx    # useTheme(), useThemePreference()
    createStyles.ts      # theme-aware StyleSheet helper
```

Imports use the `@/` alias, which points at `src/`.

## Add a screen

1. Create a file under `src/app/`. For example, `src/app/(app)/notifications.tsx` becomes `/notifications`:

   ```tsx
   import { Screen, Text } from '@/components';

   export default function NotificationsScreen() {
     return (
       <Screen>
         <Text variant="title">Notifications</Text>
       </Screen>
     );
   }
   ```

2. Give it a title in `src/app/(app)/_layout.tsx` with `<Stack.Screen name="notifications" options={{ title: 'Notifications' }} />`.
3. Navigate to it with `router.push('/notifications')` or `<Link href="/notifications" />`. Routes are typed, so typos fail `tsc`.
4. **Add a tab**: put the file in `src/app/(app)/(tabs)/` and add a `<Tabs.Screen>` with an icon in `(tabs)/_layout.tsx`.
5. **Public screen** (reachable while signed out): put it in `src/app/(auth)/`.

## Connect a real API

1. `cp .env.example .env` and set `EXPO_PUBLIC_API_URL=https://api.example.com`.
2. Restart with `npx expo start --clear`. `api` now uses `fetch` instead of the mock.
3. Adapt the endpoints in `createHttpApi()` in `src/lib/api.ts` to match your backend. The expected contract is
   documented at the top of that file. Responses are parsed with the zod schemas in `src/lib/schemas.ts`, so if the
   backend shape changes you get a clear error in one place.
4. **Auth**: `POST /auth/sign-in` must return `{ token, user }`. The token is sent as `Authorization: Bearer <token>`.
   Change `SessionProvider.signIn` if you use OAuth (for example `expo-auth-session`) or cookies.
5. Add a new resource by adding a schema, methods on `ApiClient` (HTTP + mock), and query hooks in `src/features/<name>/queries.ts`.

`EXPO_PUBLIC_*` variables are inlined into the app bundle. Never put secrets in them.

Local development tips:

- iOS Simulator can reach `http://localhost:8000`.
- The Android emulator needs `http://10.0.2.2:8000`.
- A physical device needs your machine's LAN IP.
- Plain `http://` is blocked by default in release builds. Use HTTPS in production.

## Rebrand

| What                   | Where                                                                                    |
| ---------------------- | ---------------------------------------------------------------------------------------- |
| App name, slug, scheme | `BRAND` in `app.config.ts` (the sign-in screen and settings read the name from here)     |
| Bundle id / package    | `BRAND.bundleId` in `app.config.ts`. Choose it before your first store build.            |
| Colours and type       | `src/theme/tokens.ts` (also `primaryColor` and the splash colours in `app.config.ts`)    |
| App icon               | `assets/icon.png` (1024×1024 PNG, no transparency for iOS)                               |
| Android adaptive icon  | `assets/android-icon-foreground.png`, `-background.png`, `-monochrome.png` (1024×1024)   |
| Splash screen          | `assets/splash-icon.png` plus the `expo-splash-screen` plugin options in `app.config.ts` |
| Favicon (web)          | `assets/favicon.png`                                                                     |
| `package.json` name    | `name` field                                                                             |

Native changes to icons, splash or bundle ids only show up in a new native build (development build or EAS build).
Expo Go always shows its own icon.

## Build and publish with EAS

```bash
npx eas-cli@latest login
npx eas-cli@latest init                                 # creates the project and prints a projectId
# paste the id into BRAND.easProjectId in app.config.ts (or set EAS_PROJECT_ID)

npx eas-cli@latest build --profile development --platform ios      # dev client for simulators/devices
npx eas-cli@latest build --profile preview --platform android      # installable APK for testers
npx eas-cli@latest build --profile production --platform all       # store builds (auto-incremented)

npx eas-cli@latest submit --platform ios       # App Store Connect / TestFlight
npx eas-cli@latest submit --platform android   # Google Play
```

Set environment variables for each profile with `env` in `eas.json` or with EAS environment variables
(`npx eas-cli@latest env:create`). For over-the-air JS updates, add `expo-updates` and use `eas update`.

## Web

`npm run build` exports a single-page app to `dist/`. To host it under a sub-path, set `BASE_PATH`:

```bash
BASE_PATH=/my/sub/path/ npm run build
```

This sets Expo's `experiments.baseUrl`, so asset URLs and router links get the prefix. The export uses
`web.output: "single"`, so your host must rewrite unknown paths to `index.html` for deep links and refreshes
(on Vercel, a rewrite from `/my/sub/path/(.*)` to `/my/sub/path/index.html`).
