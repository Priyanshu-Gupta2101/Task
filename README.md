# Priyanshu Gupta — Portfolio & Lab

My portfolio site plus **the Lab**: live UI samples, small apps and clone-and-go starter templates, all deployed together as one site.

**🌐 Portfolio:** https://portfolio-ebon-three-67.vercel.app/
**🧪 Lab:** https://portfolio-ebon-three-67.vercel.app/task/

I'm a full-stack developer (React, Next.js, TypeScript, Node.js, Python/FastAPI, PostgreSQL) based in Mumbai. I'm available for freelance projects and open to full-time roles. [Get in touch →](https://portfolio-ebon-three-67.vercel.app/contact.html)

---

## What's in the Lab

| Project | What it is | Tech | Live | Code |
|---|---|---|---|---|
| **Vaultline** | Landing page for a fictional DeFi asset platform: pricing toggle, FAQ, accessible mobile menu | HTML, CSS, vanilla JS | [/task/landing-page/](https://portfolio-ebon-three-67.vercel.app/task/landing-page/) | [task/landing-page](task/landing-page) |
| **Shortlisted** | Editorial review page with live sort, filters, search, expandable reviews and a top-3 table | React 19, TypeScript, Tailwind 4, Vite | [/task/website-builders/](https://portfolio-ebon-three-67.vercel.app/task/website-builders/) | [task/website-builders](task/website-builders) |
| **Flowboard** | Kanban board with mouse, touch **and keyboard** drag-and-drop, WIP limits, filters, undo, dark mode | Vanilla JS, Pointer Events | [/task/kanban/](https://portfolio-ebon-three-67.vercel.app/task/kanban/) | [task/kanban](task/kanban) |
| **Velmora** | E-commerce product page: SVG gallery and zoom, variants and stock states, cart drawer, delivery check, reviews, JSON-LD | Vanilla JS, SVG | [/task/storefront/](https://portfolio-ebon-three-67.vercel.app/task/storefront/) | [task/storefront](task/storefront) |
| **Kosha** | Personal finance tracker: transactions, budgets, cash-flow charts, multi-currency, CSV import/export | React 19, TypeScript, Tailwind 4, SVG charts, Vitest | [/task/finance-tracker/](https://portfolio-ebon-three-67.vercel.app/task/finance-tracker/) | [task/finance-tracker](task/finance-tracker) |
| **Pocket Playroom** 🚧 | Mini-games arcade: quiz, memory, typing, maze, spot the difference and more | React 19, TypeScript, Tailwind 4, React Router | *coming soon* at `/task/games/` | [task/games](task/games) |

All brands, products and people in the samples are fictional.

### 🎮 Games (coming soon)

The games arcade is being rebuilt and will be live at `/task/games/` once it's tested. The planned games are:

| Route | Game |
|---|---|
| `/task/games/` | Games hub |
| `/task/games/diff` | Spot the Difference: find every edit before the timer runs out (plus a "create your own puzzle" editor) |
| `/task/games/memory` | Memory Match: pair up cards in as few moves as possible |
| `/task/games/quiz` | World Knowledge Quiz: timed trivia |
| `/task/games/typing` | Typing Sprint: live speed and accuracy |
| `/task/games/maze` | Maze Runner: keys, swipes or on-screen pad |
| `/task/games/classification` | Habitat Sort: put animals into land, sky or water |
| `/task/games/count` | Count & Sort: counting and ordering puzzles |
| `/task/games/flashcard` | Flashcards with "knew it / still learning" tracking |

## Starter templates

Standalone starters I use to kick off client projects. Copy one without cloning the whole repo:

### Dashboard: React + Vite ([templates/dashboard](templates/dashboard), [live demo](https://portfolio-ebon-three-67.vercel.app/task/templates/dashboard/))

Auth with protected routes, a responsive shell (collapsible sidebar, theme toggle), a reusable data table, validated forms, SVG charts, and a typed API client with a mock backend you swap for your REST API via `VITE_API_URL`.

```bash
npx degit Priyanshu-Gupta2101/Task/templates/dashboard my-app
cd my-app && npm install && npm run dev
```

Vite 8 · React 19 · TypeScript · Tailwind 4 · React Router · TanStack Query · react-hook-form + zod · Vitest

### Mobile app: Expo + React Native ([templates/mobile](templates/mobile), [web preview](https://portfolio-ebon-three-67.vercel.app/task/templates/mobile/))

An auth flow, tabs, infinite lists with pull-to-refresh, detail and edit screens, validated forms, light/dark theming, secure token storage, and EAS build profiles. The API layer switches from mock to REST with `EXPO_PUBLIC_API_URL`.

```bash
npx degit Priyanshu-Gupta2101/Task/templates/mobile my-app
cd my-app && npm install && npx expo start
```

Expo SDK 58 · Expo Router · TypeScript · TanStack Query · react-hook-form + zod · expo-secure-store · Jest

Each template's README covers adding pages, connecting a real API, rebranding and deployment.

---

## Repository structure

```
.
├── Resume/              # Portfolio site, served at /  (hand-written HTML/CSS/JS, SEO-optimised)
├── task/
│   ├── index.html       # Lab hub page at /task/ (cards are rendered from projects.json at build time)
│   ├── projects.json    # ← single source of truth for everything under /task
│   ├── _hub/            # hub styles + thumbnails
│   ├── landing-page/    # static
│   ├── website-builders/# Vite + React
│   ├── kanban/          # static
│   ├── storefront/      # static
│   ├── finance-tracker/ # Vite + React
│   └── games/           # Vite + React (paused)
├── templates/
│   ├── dashboard/       # Vite + React starter (also deployed as a demo)
│   └── mobile/          # Expo starter (web export deployed as a preview)
├── scripts/
│   ├── build.mjs        # builds everything into dist/
│   └── preview.mjs      # serves dist/ with Vercel-style redirects/rewrites
├── docs/
│   ├── DEPLOYMENT.md        # how to deploy, add a route, use a custom domain
│   └── admin-console-plan.md# design proposal for a future admin area
└── vercel.json          # redirects, SPA rewrites, cache + security headers
```

Every app is **standalone**, with its own `package.json` and lockfile, so any folder can be cloned and run on its own.

## Run it locally

Requires Node.js 22.13+ (24 recommended).

```bash
npm run build      # installs each app's deps and builds the whole site into dist/
npm run preview    # http://localhost:4173, same routing as production

npm run build:fast # rebuild without reinstalling
node scripts/build.mjs --only kanban,finance-tracker   # build specific projects
```

To work on one app, `cd` into its folder and use its own scripts, e.g. `cd task/finance-tracker && npm install && npm run dev`.

## Deployment

The repo is deployed as a single Vercel project from the repo root: `node scripts/build.mjs` builds into `dist/`. See **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)** for:
- Vercel settings
- adding a new `/task` route
- re-enabling the games
- custom domains
- troubleshooting
