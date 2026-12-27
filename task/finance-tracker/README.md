# Kosha: personal finance tracker

Kosha (Sanskrit for "treasury") is a personal finance tracker that runs entirely in the
browser. You log income and expenses, set monthly budgets per category, and see where the
money goes. It opens with six months of realistic demo data for a salaried professional in
Bengaluru, so every screen has something on it from the first load.

> Kosha is a fictional product, built as a UI sample. Data stays in `localStorage`.

## Features

- **Transactions**: add, edit and delete in an accessible modal built on native `<dialog>`
  (focus trap, Esc to close, focus goes back to the opener). Each entry has an amount,
  type, category, date, note and currency. Deleting asks for confirmation and offers
  **Undo**.
- **Filters**: one row that scopes the whole page: period (month or all time), category,
  type, and free-text search across notes and category names.
- **Summary tiles**: income, expenses, net cash flow and savings rate. Each has a delta
  against the previous month. A month still in progress is compared with the *same days*
  of last month ("vs Nov 1–24"), so the comparison is fair.
- **Income vs expenses chart**: grouped monthly columns with a crosshair-style tooltip.
  Bands can be focused with the keyboard, and clicking or pressing Enter on a month
  filters to it.
- **Spending by category chart**: ranked horizontal bars. The long tail folds into
  "Other". Hover or focus shows the share and number of payments, and clicking a bar
  filters to that category.
- **Table view**: every chart has a Chart/Table toggle, so no value is only reachable on hover.
- **Monthly budgets**: per-category limits shown as meters. "Close to the limit" starts at
  85% and "over budget" shows the overspend. Warnings always pair an icon with text, never
  color alone.
- **Multi-currency**: INR is the default, with USD and EUR. Each transaction keeps the
  currency it was entered in. Totals are converted into the display currency at fixed,
  clearly labelled demo rates.
- **CSV export and import**: columns are `date,type,category,amount,currency,note`.
  - Import validates each row and reports the bad ones instead of failing the whole file.
  - Export guards against CSV formula injection.
- **Data controls**: "Reset demo data" and "Start empty" (with an empty state for every
  panel).
- **Light and dark themes**: follows the OS until you pick one. The theme is applied before
  first paint, so there is no flash.
- **Responsive**: works from 360 px to 1440 px. On mobile, tapping a row opens it for
  editing.

## Money and dates, done properly

- Amounts are stored as **positive integers in minor units** (paise or cents), and
  direction comes from `type`. No floats are used for money.
- Parsing (`parseAmount`) works on the input string and rejects ambiguous input:
  negatives, more than 2 decimals, `1e3`.
- Formatting passes an **exact decimal string** to `Intl.NumberFormat`. INR uses Indian
  grouping (`₹1,42,500.00`) and compact axes use `₹1.5L`.
- Currency conversion uses **BigInt** internally and rounds once, half away from zero.
- Dates are local `YYYY-MM-DD` strings handled with native `Date` and `Intl`
  (`DateTimeFormat`, `RelativeTimeFormat`). There is no date library.

## Charts: why hand-built SVG

The two charts are small, fixed forms (grouped columns and ranked bars). Writing them by
hand took about 450 lines (including the table views) and **no chart dependency**. Recharts or similar would add roughly
100 KB gzip. Writing them by hand also gives full control over the details:

- 2px gaps between adjacent bars
- 4px rounded data ends with square baselines
- hairline grids
- the tooltip layout
- keyboard focus on every mark

Chart colors come from a validated categorical palette, selected separately for light and
dark, and the pairs were checked for color-vision-deficiency separation. Spending by
category is a single series, so it uses a single color.

## Tech stack

- Vite 8, React 19, TypeScript 6.0 (strict, `noUncheckedIndexedAccess`)
- Tailwind CSS 4 via `@tailwindcss/vite`, with design tokens as CSS custom properties
- `lucide-react` for icons (tree-shaken)
- Vitest for unit tests of the money, aggregation and CSV logic
- ESLint 10 with typescript-eslint and react-hooks

TypeScript is pinned to 6.0 rather than 7 because typescript-eslint currently supports
TypeScript below 6.1.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests
npm run lint       # ESLint, zero warnings allowed
npm run build      # type-check + production build to dist/
```

To build for a sub-path (this is how it is deployed):

```bash
BASE_PATH=/task/finance-tracker/ npm run build
```

There is a single route, so no SPA rewrites are needed.

## Folder structure

```
src/
  lib/                  framework-free domain logic (unit tested)
    money.ts            parse / format / convert minor units
    aggregate.ts        filters, summaries, category totals, monthly series, budgets
    csv.ts              RFC 4180 export/import with validation
    dates.ts            local-date helpers on Intl/Date
    categories.ts       category catalogue
    seed.ts             deterministic six-month demo ledger
    types.ts            typed models
  store/                useReducer store + context + validated localStorage persistence
  features/
    transactions/       filter bar, grouped list, add/edit dialog
    budgets/            budget meters + dialog
    charts/             cash-flow columns, category bars, chart card with table view
    summary/            stat tiles with deltas
    dashboard/          useDashboardData: all derived numbers from one filter set
    data/               export / import / reset panel
  components/
    ui/                 Button, Dialog, ConfirmDialog, Field, Segmented, EmptyState
    AppHeader.tsx, Toast.tsx, CategoryIcon.tsx
  hooks/                useTheme, useElementWidth
```
