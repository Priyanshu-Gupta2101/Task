# Shortlisted — Best Website Builders (comparison page)

A portfolio-grade, affiliate-review style comparison page: "The best website builders in the US".
It ranks eight **fictional** website builders (WixPro, SiteCraft, Pagewell, …) with scores, star
ratings, pros & cons, a top-3 comparison table, related deals and a newsletter sign-up.

Originally a static assignment built with absolute positioning and bitmap icons; rebuilt as a
fully interactive, responsive, accessible TypeScript app.

## Features

- **Sort** the ranking by *Top relevant* (editorial rank), *Highest rated* or *Name (A–Z)*.
- **Category filters** (Small business, Online stores, Portfolios, Blogging, Beginners) as toggle
  buttons with `aria-pressed` and live result counts.
- **Search** from the header (desktop) or the mobile menu; filters the list in real time across
  names, taglines and highlights, with an empty state and a one-click reset.
- **Show more / Show less** per card (`aria-expanded` + `aria-controls`) revealing extra highlights,
  pros & cons and plan facts.
- **SVG star ratings** filled proportionally to the 0–10 score, labelled "Rated 9.8 out of 10".
- **Top pick** card treatment, score badges and editorial badges (Best overall / Best value /
  Editor's choice).
- **Top 3 at a glance** table on tablet/desktop, stacked summary cards on mobile.
- **Outbound "View deal" links** using a fake affiliate pattern (`#go/<slug>`, `rel="sponsored"`)
  that show a toast instead of leaving the page.
- **Newsletter form** with client-side validation, inline errors (`aria-invalid`,
  `aria-describedby`) and a success state.
- Accessible mobile nav (Escape / outside click / link click closes it, focus returns to the toggle),
  advertising disclosure toggle, skip link, visible focus rings, `prefers-reduced-motion` support.
- No bitmap assets — logos, icons and deal artwork are inline SVG.

## Tech stack

- React 19 + TypeScript (strict)
- Vite 8
- Tailwind CSS 4 (`@tailwindcss/vite`, theme tokens in `src/index.css`)
- ESLint 10 (typescript-eslint, react-hooks, react-refresh)
- Self-hosted variable fonts: Fraunces (headings) and Inter (body) via Fontsource

TypeScript is pinned to 5.9 because typescript-eslint does not yet support TypeScript 7.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run lint       # zero warnings allowed
npm run build      # type-check + production build to dist/
npm run preview
```

The app reads `BASE_PATH` at build time so it can be served from a sub-path:

```bash
BASE_PATH=/task/website-builders/ npm run build
```

## Folder structure

```
src/
├── App.tsx                 # page composition + filter/sort/search state
├── main.tsx                # entry, fonts, global CSS
├── index.css               # Tailwind 4 import, theme tokens, base styles
├── data/
│   ├── types.ts            # Product, Deal, Category, SortKey types
│   ├── products.ts         # categories + 8 fictional builders
│   └── deals.ts            # related deals
├── lib/
│   └── catalog.ts          # filtering, sorting, score labels, price formatting
└── components/
    ├── Header.tsx          # sticky header, search, accessible mobile menu
    ├── SearchField.tsx
    ├── PageIntro.tsx       # title, byline, disclosure, stats, quick picks
    ├── CompareTable.tsx    # top-3 table (desktop) / cards (mobile)
    ├── Toolbar.tsx         # category filters + sort select
    ├── ProductCard.tsx     # ranked review card with expandable details
    ├── ScoreBadge.tsx · StarRating.tsx · BrandMark.tsx · DealButton.tsx
    ├── EmptyState.tsx · Methodology.tsx · RelatedDeals.tsx
    ├── Newsletter.tsx · Toast.tsx · Footer.tsx · Logo.tsx · Icons.tsx
public/
└── favicon.svg
```

All product names, brands, prices and people are made up for demonstration purposes.
