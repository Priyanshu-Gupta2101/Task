# Flowboard — kanban task board

A fast, accessible kanban board built with plain HTML, CSS and vanilla JavaScript modules. It has no build step and no dependencies. Flowboard is a fictional product made as a UI sample.

Live path: `/task/kanban/`

## Features

- **Columns:** To do / In progress / Review / Done by default. You can add, rename, reorder and delete columns, and set a per-column **WIP limit**. The count badge turns amber when a column is at its limit and red when it is over.
- **Cards:** title, description, colour-coded labels, priority (urgent / high / medium / low), due date (shows "Today", "Tomorrow" or overdue), and an assignee avatar with initials.
- **Create / edit** in an accessible native `<dialog>` modal, with focus management, validation, Esc to close and backdrop click to close.
- **Delete with undo:** toasts offer Undo for deleted cards, deleted columns and a reset board. Each toast pauses while you hover over it or focus it.
- **Drag and drop** with Pointer Events (not HTML5 DnD), so it works with mouse, pen and touch:
  - Mouse: drag after 5px of movement.
  - Touch: long-press a card (300ms) or drag its grip handle. Normal swipes still scroll the board.
  - The board auto-scrolls horizontally and columns scroll vertically near the edges. Esc cancels a drag.
- **Keyboard alternative:**
  - Arrow keys move focus between cards. Enter opens a card.
  - `Alt + ←/→` moves a card between columns and `Alt + ↑/↓` reorders it.
  - `M` opens the card's action menu. `Delete` deletes the card.
  - `N` creates a new card, `/` focuses search and `?` shows the shortcuts.
  - Moves are announced through an ARIA live region.
- **Search and filters:** free-text search (title, description, assignee, labels), label filter chips that can be combined, and a priority filter. A "Showing x of y" summary appears while filters are active.
- **Persistence:** the board is saved in `localStorage` and synced across tabs. The first visit loads a seeded demo board with due dates relative to today. **Reset demo** restores it, and that can be undone too.
- **Light/dark theme:** follows `prefers-color-scheme` until you pick a theme yourself. The choice is applied before first paint so there is no flash.
- Responsive from 360px to wide desktop. On mobile, columns snap-scroll horizontally. Respects `prefers-reduced-motion` and forced-colors mode.

## Tech stack

- Semantic HTML5 with native `<dialog>`
- Modern CSS: custom properties, `color-mix()`, `dvh`, scroll-snap, no framework
- Vanilla JS ES modules with no dependencies and no build

## Run locally

Any static server works. From the repository root:

```bash
python3 -m http.server 8811
# open http://localhost:8811/task/kanban/
```

All asset paths are relative, so the folder can be served from any sub-path.

## Folder structure

```
kanban/
├── index.html        # markup, dialogs, theme bootstrap
├── css/styles.css    # design tokens, light/dark themes, layout, components
├── js/
│   ├── main.js       # rendering, events, dialogs, keyboard, filters, theme
│   ├── store.js      # state mutations + localStorage persistence
│   ├── dnd.js        # pointer-events drag & drop (mouse/touch/pen)
│   ├── ui.js         # action menu, toasts, live announcer, dialog wiring
│   ├── seed.js       # demo board, labels, team members
│   └── utils.js      # ids, escaping, date helpers
└── assets/favicon.svg
```
