# Deploying the portfolio + `/task` Lab

Everything is deployed as **one Vercel project** from the **repo root**. `scripts/build.mjs` assembles a single static site in `dist/`:

| URL | Source | How it's built |
|---|---|---|
| `/`, `/about.html`, … | `Resume/` | copied as-is |
| `/task/` | `task/index.html` + `task/projects.json` | hub cards rendered from the manifest |
| `/task/landing-page/` | `task/landing-page/` | static copy |
| `/task/website-builders/` | `task/website-builders/` | Vite build |
| `/task/kanban/` | `task/kanban/` | static copy |
| `/task/storefront/` | `task/storefront/` | static copy |
| `/task/finance-tracker/` | `task/finance-tracker/` | Vite build |
| `/task/templates/dashboard/` | `templates/dashboard/` | Vite build (client-side routes) |
| `/task/templates/mobile/` | `templates/mobile/` | Expo web export (client-side routes) |
| `/task/games/` | `task/games/` | Vite build (client-side routes) |

Routing rules live in `vercel.json`:

- **redirects:** `/task/<slug>` → `/task/<slug>/`, so relative asset paths work
- **rewrites:** deep links in the client-routed apps → that app's `index.html`
- **headers:** long cache for hashed assets, plus security headers

Unknown URLs fall through to `Resume/404.html`.

---

## 1. One-time: update the Vercel project settings

Your project was set up when only `Resume/` was deployed, so a few settings must change. In Vercel → your project → **Settings**:

| Setting | Set it to | Why |
|---|---|---|
| **Root Directory** (General / Build and Deployment) | *empty* (repo root) | The build needs `Resume/`, `task/`, `templates/` and `scripts/`. |
| **Framework Preset** | **Other** | Already declared in `vercel.json` (`"framework": null`). |
| **Build / Install / Output overrides** | Leave the override toggles **off** | `vercel.json` sets them: build `node scripts/build.mjs`, output `dist`, install is a no-op because each app installs its own deps. |
| **Node.js Version** | **24.x** (or 26.x if that's the only option) | The Expo template needs Node ≥ 22.13. The old `18.x` setting is what broke your last deploy. |

Leave environment variables empty; nothing needs secrets yet.

## 2. Check locally before you push

```bash
# from the repo root (uses each app's package-lock.json; first run takes a few minutes)
npm run build          # = node scripts/build.mjs
npm run preview        # serves dist/ with the same redirects/rewrites as Vercel → http://localhost:4173
```

Open and click through:

- `http://localhost:4173/`: the portfolio. "Lab" is in the header and the dock.
- `http://localhost:4173/task/`: the hub. You should see 8 cards and filters for UI samples, Apps, Games and Templates.
- Each `/task/<slug>/` from the table above.
- A deep link such as `/task/templates/dashboard/users`. It should load the sign-in screen, **not** a 404.

Faster rebuilds once dependencies are installed:

- `npm run build:fast` skips `npm ci`.
- `node scripts/build.mjs --only kanban,finance-tracker` builds just those projects.
- `npm run build:hub` rebuilds only the portfolio and the hub.

## 3. Commit and push

Commit everything **except** what `.gitignore` already excludes: `node_modules/`, `dist/`, `.env*` and `.expo/`. Check these are included:

- `Resume.pdf` (all résumé links point to `/Resume.pdf`)
- `package.json`, `vercel.json` and `scripts/` at the root
- the moved folders `task/…` and `templates/…`
- the removal of `Resume/vercel.json` (replaced by the root `vercel.json`)

Then:

- **Push to a branch other than `main`** to get a **Preview deployment** with its own URL. Test there first.
- **Merge or push to `main`** for **Production**.

You can also deploy from your machine with the CLI:

```bash
npx vercel          # preview deployment
npx vercel --prod   # production
```

A full build on Vercel takes roughly 3–6 minutes, mostly the per-app `npm ci` installs.

## 4. After deploying: quick checks

```bash
SITE=https://portfolio-ebon-three-67.vercel.app
for p in / /task /task/ /task/landing-page/ /task/website-builders/ /task/kanban/ \
         /task/storefront/ /task/finance-tracker/ /task/templates/dashboard/users \
         /task/templates/mobile/ /task/games/quiz /sitemap.xml; do
  printf "%-36s %s\n" "$p" "$(curl -s -o /dev/null -w '%{http_code}' "$SITE$p")"
done
```

Expect `308` for `/task` (redirect to `/task/`) and `200` everywhere else. Then resubmit `/sitemap.xml` in Google Search Console, because it now lists the `/task` pages.

## 5. Adding a new route under `/task`

1. Put the code in `task/<slug>/` (or `templates/<name>/`).
   - **Static:** use relative asset paths (`./css/x.css`), never `/css/x.css`.
   - **Vite:** set `base: process.env.BASE_PATH ?? "/"` in `vite.config`. Use `basename={import.meta.env.BASE_URL}` for the router, and don't reference public assets with a leading `/`.
2. Add an entry to `task/projects.json` with these fields:
   - required: `slug`, `title`, `description`, `category` (`ui` | `app` | `game` | `template`), `tags`, `kind` (`static` | `vite` | `expo`), `dir`
   - optional: `spa`, `featured`, `enabled`
3. In `vercel.json`:
   - add a redirect `{ "source": "/task/<slug>", "destination": "/task/<slug>/", "permanent": true }`
   - if the app has client-side routes, add a rewrite `{ "source": "/task/<slug>/:path*", "destination": "/task/<slug>/index.html" }`
   - for Vite apps, add the slug to the long-cache `assets` header pattern
4. Run `npm run build && npm run preview` and check it.
5. Optional: add a hub thumbnail at `task/_hub/thumbs/<slug-with-dashes>.jpg` (960×540). Without one, the card shows a styled placeholder.

## 6. Pausing or re-enabling a project

To take a project offline without deleting it (the games were paused this way once):

- Set `"enabled": false` on its entry in `task/projects.json`. The build then skips it and hides it from the hub.
- Remove its redirect, rewrite and cache-header entries from `vercel.json`.

To bring the games back after pausing them:

1. In `task/projects.json`, remove `"enabled": false` (and the `$note`) from the `games` entry.
2. In `vercel.json`, put back:
   - `{ "source": "/task/games", "destination": "/task/games/", "permanent": true }` under **redirects**
   - `{ "source": "/task/games/:path*", "destination": "/task/games/index.html" }` under **rewrites**
   - `games` in the long-cache header pattern: `/task/(website-builders|games|finance-tracker|templates/dashboard)/assets/(.*)`
3. `npm run build && npm run preview` → test `/task/games/` and a deep link such as `/task/games/quiz`.

## 7. Custom domain (recommended)

1. Vercel → **Domains** → add your domain and follow the DNS instructions.
2. Replace `https://portfolio-ebon-three-67.vercel.app` with the new URL everywhere it appears:

   ```bash
   grep -rl "portfolio-ebon-three-67.vercel.app" Resume task scripts --exclude-dir=node_modules
   ```

   It's used in canonical/OG/JSON-LD tags, `robots.txt`, `sitemap.xml` and `SITE_URL` in `scripts/build.mjs`.

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| `Found invalid or discontinued Node.js Version: "18.x"` | Set **Node.js Version** to 24.x (step 1). |
| Build can't find `Resume/` or `task/` | **Root Directory** is still `Resume`. Clear it (step 1). |
| A client-routed app 404s on refresh or deep link | The app is missing its **rewrite** in `vercel.json`. |
| Page loads but CSS/JS 404 (unstyled page) | The app references assets with a leading `/`, or `BASE_PATH` isn't used in its `vite.config`. |
| A static sample is unstyled at `/task/<slug>` (no trailing slash) | The trailing-slash **redirect** is missing for that slug. |
| `Warning: Failed to fetch one or more git submodules` | Harmless: leftover submodule entries for deleted folders. Clear them with `git rm --cached CodeAnt OOTDiffusion react-chat-app` if they're still in the index. |
| npm prints an "install-scripts" warning during `npm ci` | Harmless; the build continues. |
