# Pocket Playroom — Mini Games

Eight bite-sized brain games in one React app, playable with a mouse, keyboard or touch.

**Live:** `/task/games/` on the portfolio site.

## Games

| Route | Game | Trains |
|---|---|---|
| `/` | Games hub | — |
| `/diff` | **Spot the Difference**: pick a puzzle, then tap every edit before the timer runs out (hints cost points) | Visual attention |
| `/diff/play/:puzzleId` | Play one puzzle (`beach-day`, `london-dusk`, or one you made) | |
| `/diff/create` | **Create your own puzzle**: upload two images and draw the hit areas (saved in this browser only) | |
| `/memory` | **Memory Match**: pair up cards in as few moves as possible | Working memory |
| `/quiz` | **World Knowledge Quiz**: timed trivia on space, science, geography and art | General knowledge |
| `/typing` | **Typing Sprint**: type a pangram with live WPM and accuracy | Typing speed |
| `/maze` | **Maze Runner**: escape a random maze with arrow keys/WASD, swipes or the on-screen pad | Spatial planning |
| `/classification` | **Habitat Sort**: drag (or tap) animals into land, sky or water | Categorisation |
| `/count` | **Count & Sort**: count shapes, sort by colour, put numbers in order | Number sense |
| `/flashcard` | **Flashcards**: maths, French and chemistry cards with "knew it / still learning" tracking | Recall |

`/admin` redirects to `/diff/create`. Unknown routes show a 404 page.

## Features

- A consistent game shell: back-to-hub link, title, skill, difficulty and time.
- Touch-friendly: every drag-and-drop game also supports tap-to-select, then tap-to-place.
- Confetti is skipped when `prefers-reduced-motion` is set.
- Each game is lazy-loaded, so the hub loads fast.
- Self-hosted fonts (Fredoka, Nunito). No tracking and no backend; everything runs in the browser.

## Tech

React 19 · TypeScript · Vite 8 · Tailwind CSS 4 (`@tailwindcss/vite`) · React Router 8 · lucide-react · canvas-confetti

TypeScript is pinned to 5.9 because typescript-eslint doesn't support newer versions yet.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run lint
```

When it's deployed under a sub-path, the build reads `BASE_PATH`, e.g. `BASE_PATH=/task/games/ npm run build`. The router `basename` and every asset URL follow it.

## Structure

```
src/
├── App.tsx               # routes (lazy-loaded games)
├── pages/Home.tsx        # hub grid
├── games/
│   ├── registry.ts       # ← metadata for every game (hub cards + page headers)
│   ├── spot-difference/  # game, gallery, editor, puzzles.json, hit-area types
│   ├── quiz/  memory/  typing/  maze/  classification/  count/  flashcards/
├── components/           # Layout, GameShell, ResultPanel, ui/ (button, card, …)
└── lib/                  # utils (asset(), shuffle, …), boundaryChecks, celebrate
public/
├── puzzles/              # aligned Spot-the-Difference image pairs
└── quiz/                 # quiz images
```

## Adding a game

1. Create `src/games/<name>/<Name>.tsx`. Wrap it in `GameShell` for the standard header.
2. Add an entry to `GAMES` in `src/games/registry.ts`: `path`, `title`, `description`, `skill`, `difficulty`, `minutes`, `icon` and `accent`.
3. Add a lazy route for it in `src/App.tsx`.

## Spot the Difference puzzle format

Bundled puzzles live in `src/games/spot-difference/puzzles.json`. The types are in `types.ts`.

```jsonc
{
  "id": "beach-day",
  "title": "Beach Day",
  "image1": "puzzles/beach-a.jpg",   // original (relative to public/)
  "image2": "puzzles/beach-b.jpg",   // edited copy, same size and alignment
  "width": 592, "height": 567,        // reference pixel size the coordinates use
  "timeLimit": 90, "pointsPerFind": 100, "penaltyPerMiss": 20,
  "differences": [
    { "id": "beach-umbrella", "shape": "circle",    "coordinates": { "x": 316, "y": 204, "radius": 22 } },
    { "id": "beach-chest",    "shape": "rectangle", "coordinates": { "x": 384, "y": 424, "width": 44, "height": 32 } }
  ]
}
```

Coordinates are measured in the reference size, and a tap on either image is scaled to the displayed size. For each shape:

| Shape | `x`, `y` mean | Plus |
|---|---|---|
| `rectangle` | top-left corner | `width`, `height` |
| `circle` | centre | `radius` |
| `triangle` | bottom-left corner of the base | `width` (the base), `height` (rise to the apex) |

Taps get a small tolerance. Puzzles made in the editor are stored in `localStorage` under `pocket-playroom:diff-puzzles`.
