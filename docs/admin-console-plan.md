# Admin Console for `/task` — Design Proposal (for discussion)

> Status: **draft, nothing built yet.** Read it, answer the questions in [§9](#9-open-questions-for-you), and we'll lock the scope before writing code.

## 1. Goal

A private admin area on the portfolio where **only you** can:

1. **Sign in** securely.
2. **Rearrange** what appears on `/task`: order, featured flag, visibility (draft/live), and metadata such as title, description, tags and category.
3. **Add a new site**, with its code, from:
   - a folder or `.zip` upload (static HTML/CSS/JS, or a Vite/React project),
   - a GitHub repo, optionally a subfolder of one,
   - one of the starter templates (e.g. clone `templates/dashboard` as a new project).
4. **Preview** a change before it goes live, then **publish** it so it's served at `/task/<slug>/`.
5. See **deploy status**, and **roll back** if something breaks.

Visitors see only the public hub. Nothing about the admin should slow down or complicate the public site.

## 2. What already exists (the foundation)

The `/task` section is already driven by one file:

```
task/projects.json   ← source of truth (order, title, description, tags, kind, dir…)
scripts/build.mjs    ← builds every project into dist/task/<slug>/ and renders the hub from the manifest
vercel.json          ← redirects / SPA rewrites / headers
```

So the admin console doesn't need a database for content. In practice, **"rearranging" means editing `projects.json`, and "adding a site" means adding a folder plus a manifest entry.** The question is only *how* the admin UI writes those changes and triggers a deploy.

## 3. Options

| | **A. Git-backed (recommended)** | B. Database + blob storage | C. External repos + CI sync |
|---|---|---|---|
| How it works | Admin API commits to this GitHub repo (manifest + files). Vercel deploys on push. | Metadata in Postgres (e.g. Neon/Supabase), project files in object storage (Vercel Blob/S3). `/task/*` served via rewrites or a function. | Each project lives in its own repo. Admin registers repo + build settings. A GitHub Action builds and syncs them in. |
| Time to go live | ~1–3 min (a Vercel build) | Instant | ~2–5 min |
| History / rollback | Free (git history, revert a commit) | Must build it | Per-repo git history |
| Preview before publish | Free (commit to a branch → Vercel preview URL) | Must build it | Via preview deploys |
| Infra / cost | GitHub + Vercel only, $0 | DB + storage + more code | GitHub Actions minutes |
| Code visible on GitHub (good for recruiters/devs) | ✅ | ❌ (files in a bucket) | ✅ |
| Complexity | Low–medium | High | Medium |

**Recommendation: A.** It keeps everything in git (which is also your public proof of work), gives preview, history and rollback for free, and needs no database. Its one downside, publishing taking a minute or two instead of being instant, doesn't matter for a portfolio. We can borrow C's "import from repo" as a feature within A.

## 4. Proposed architecture (Option A)

```
Browser (you)                 Vercel                                   GitHub
─────────────                 ──────                                   ──────
/admin  (React SPA) ──fetch──▶ /api/*  (Vercel Functions, Node)
                               ├─ auth  ── OAuth ───────────────────▶ GitHub OAuth (sign in)
                               ├─ projects (read/reorder/edit) ─────▶ GitHub App: commit to branch
                               ├─ imports  (upload / repo / template)▶ create branch + PR
                               └─ deploys  ◀── Vercel API ──────────── (status of preview/prod)
                                                    ▲
                               push / merge ────────┘  Vercel builds → dist/ → /task/<slug>/
```

**Flow for any change:**

1. You make edits in `/admin`, e.g. drag cards to reorder, or upload a zip.
2. The API writes the changes to a new branch `admin/<timestamp>-<summary>` and opens a pull request.
3. Vercel builds that branch automatically and returns a **preview URL**, which the admin shows ("Preview ready ↗").
4. You click **Publish**, the API merges the PR into `main`, and Vercel deploys to production.
5. **Rollback:** pick a previous publish → the API opens a revert PR → Publish.

A "quick edit" mode can skip the preview for metadata-only changes (titles, order) and commit straight to `main`.

### Auth

- **Sign in with GitHub** (OAuth). Only your GitHub user ID (an env var allowlist) is accepted; everyone else gets "not authorised".
- The session lives in an `httpOnly`, `Secure`, `SameSite=Strict` signed cookie (short expiry, rotated). No tokens ever reach the browser.
- Repo writes use a **GitHub App** installed only on this repo, with only `contents` and `pull_requests` permissions, rather than your personal token. Its private key lives in Vercel env vars.
- Mutating requests need a CSRF token header, and API routes are rate-limited.

### Important security point: same-origin user code

Every project under `/task/*` runs JavaScript **on the same origin as `/admin`**. If you ever import a third-party repo, its scripts could call `/api/*` with your session cookie. Mitigations, pick one:

1. **Host the admin on its own subdomain** (`admin.yourdomain.com`), with cookies scoped to it. This is the strongest option and needs a custom domain.
2. Keep `/admin` on the same origin, but require a per-session CSRF token held only in memory by the admin app, plus re-authentication for destructive actions.

A custom domain makes option 1 easy, and it's worth having anyway for SEO and credibility.

## 5. Features & screens

**Dashboard (`/admin`)**

```
┌──────────────────────────────────────────────────────────────────┐
│  Lab admin                         Deploy: ● Live (2 min ago)  👤 │
├──────────────────────────────────────────────────────────────────┤
│  [+ New project]   Filter: All ▾   Search…                        │
│                                                                   │
│  ⋮⋮  [thumb] Kanban Board          UI   ★ featured  ● live   [Edit]│
│  ⋮⋮  [thumb] Finance Tracker       App  ★ featured  ● live   [Edit]│
│  ⋮⋮  [thumb] Vaultline Landing     UI              ○ draft  [Edit]│
│  …  (drag ⋮⋮ to reorder)                                          │
│                                                                   │
│  Unpublished changes: 2   [Discard]  [Preview ↗]  [Publish]       │
└──────────────────────────────────────────────────────────────────┘
```

**Project editor:** title, slug (validated and unique), description, category, tags, featured, visibility, thumbnail (upload, or "auto-capture"), source link, build settings (static / Vite / Expo, build command, output dir), danger zone (archive/delete).

**New project wizard:**

1. Source: *Upload folder/zip* · *GitHub repo (+ ref, subfolder)* · *From template*
2. Detect the kind: has `package.json` + vite → Vite; `index.html` only → static; `app.json` + expo → Expo.
3. Fill in metadata (pre-filled from `package.json` / `<title>`).
4. Review, which creates a branch + PR, then preview, then publish.

**Deploys:** a list of recent deployments (preview and production) with status, commit, author and preview link, plus a rollback button.

**Nice-to-haves (later):** auto-generated thumbnails (Playwright in a GitHub Action after each deploy), simple view counts per project (Vercel Web Analytics), an in-browser code viewer on each hub card ("View code" opens the repo folder via the GitHub API), and "duplicate project".

## 6. Data model

`task/projects.json` stays the source of truth and gains a few fields. It gets validated with a shared zod schema (`lib/manifest.ts`) in the admin API, the build script and CI.

```jsonc
{
  "slug": "kanban",                 // URL: /task/kanban/   (unique, kebab-case, may contain "/")
  "title": "Kanban Board",
  "description": "…",               // ≤ 160 chars (also used for SEO)
  "category": "ui",                 // ui | app | game | template
  "tags": ["JavaScript"],
  "kind": "static",                 // static | vite | expo
  "dir": "task/kanban",             // where the code lives in the repo
  "spa": false,                     // needs deep-link rewrite
  "featured": true,
  "visible": true,                  // NEW: draft vs live
  "thumbnail": "task/_hub/thumbs/kanban.jpg",   // NEW (optional)
  "source": { "type": "local" },    // NEW: local | { type: "repo", repo, ref, subdir }
  "build": { "command": "npm run build", "output": "dist" },  // NEW (optional overrides)
  "createdAt": "2026-12-24", "updatedAt": "2026-12-24"        // NEW
}
```

The order of entries in the array is the display order, so reordering only rewrites the array.

`vercel.json` redirects/rewrites are currently hand-written. With the admin in place, we'd **generate** them from the manifest. Either the build writes `.vercel/output/config.json` using Vercel's Build Output API, or a small script regenerates `vercel.json` and commits it as part of the same PR.

## 7. Proposed code structure

```
/
├── admin/                    # Admin SPA (Vite + React + TS + TanStack Query), built to dist/admin/
│   └── src/{routes,components,features/{projects,imports,deploys},lib/api.ts}
├── api/                      # Vercel Functions (Node, TypeScript)
│   ├── auth/{login,callback,logout,me}.ts
│   ├── projects/index.ts     # GET list · PUT reorder/bulk update
│   ├── projects/[slug].ts    # GET · PATCH · DELETE
│   ├── imports/{upload,repo,template}.ts
│   ├── publish.ts            # merge PR / commit to main
│   └── deploys/index.ts      # Vercel deployments for this project
├── lib/                      # shared between api/, admin/ and scripts/
│   ├── manifest.ts           # zod schema + read/write helpers
│   ├── github.ts             # GitHub App client (Octokit): branch, commit tree, PR, merge
│   ├── session.ts            # signed cookie sessions, CSRF
│   └── detect.ts             # detect static/vite/expo from a file tree
├── scripts/build.mjs         # (exists) + validate manifest, generate rewrites
├── task/projects.json        # (exists) content source of truth
└── .github/workflows/
    ├── ci.yml                # validate manifest, build everything
    └── thumbnails.yml        # (later) capture screenshots after deploy
```

**Env vars:** `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY`, `GITHUB_INSTALLATION_ID`, `GITHUB_OAUTH_CLIENT_ID/SECRET`, `ADMIN_GITHUB_USER_IDS`, `SESSION_SECRET`, `VERCEL_TOKEN` (read-only deployments), `VERCEL_PROJECT_ID`.

## 8. Phased delivery

| Phase | Scope | Outcome |
|---|---|---|
| **0 — done** | Manifest-driven hub + one-command build | `/task` hub, every project builds from `projects.json` |
| **1** | Auth (GitHub OAuth + allowlist), read-only dashboard, deploy status | You can sign in and see everything |
| **2** | Reorder, edit metadata, visibility/featured → commit (quick mode) | Rearrange the hub from the browser |
| **3** | New project wizard (upload / repo / template) → branch + PR → preview → publish; rollback | Add new sites without touching the terminal |
| **4** | Thumbnails automation, code viewer, analytics, generated rewrites | Polish |

Phases 1–2 are a good first milestone; phase 3 is the biggest.

## 9. Open questions for you

1. **Domain:** will you get a custom domain (e.g. `priyanshugupta.dev`)? That enables the safer `admin.` subdomain setup (§4) and is better for SEO.
2. **Where new project code lives:** always inside this repo (simplest, everything in one place), or keep some in their own repos and pull them in (Option C-style import)?
3. **Preview step:** do you want every change to go through a preview + Publish, or only code changes (metadata edits go live directly)?
4. **What kinds of projects?** Static, Vite and Expo-web only? Anything needing a **backend** (an Express/FastAPI server or a database) can't run as static files. Should those just be links to wherever they're hosted?
5. **Uploads:** is a size limit of ~25 MB per upload OK? (Bigger repos should use "import from GitHub".)
6. **Only you, or other admins later?** (This affects whether we need roles.)
7. **Hosting plan:** Vercel's free Hobby plan is officially for non-commercial use. Since the site advertises freelance services, consider whether you'd move to Pro later. This doesn't change the design.

Once these are answered, I'll turn the chosen scope into tasks and start with Phase 1.
