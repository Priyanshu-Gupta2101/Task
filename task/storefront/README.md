# Velmora: Arc One product page

An editorial e-commerce product detail page for **Arc One**, a pair of wireless noise-cancelling headphones from **Velmora**, a fictional premium audio brand. It is built with plain HTML, CSS and vanilla JavaScript modules, with no build step and no framework. All product imagery is hand-built SVG generated from colour palettes, so there are no photo downloads.

Live path: `/task/storefront/`

## Features

- **Gallery:**
  - Thumbnails and a scroll-snap track, so swiping works natively on touch screens. Dots appear on mobile.
  - Hover zoom that follows the cursor on desktop, plus keyboard arrows.
  - A full-screen lightbox (`<dialog>`): tap or click to zoom, drag to pan, swipe or ←/→ to browse.
- **Variants:**
  - 5 colourways. Each one re-renders every gallery view in that colour and also tints the story section.
  - 3 editions with price deltas.
  - Per-variant stock: in stock, "only n left", sold-out editions (disabled and struck through), and a fully sold-out colour. A sold-out colour switches the button to **Notify me** with an email form.
  - The selection is kept in the URL (`?color=sage&edition=travel`).
- **Price:** shows the discount (compare-at price, a "Save $x" badge and a % badge) and an instalments line. All of it updates with the chosen variant.
- **Quantity stepper**, clamped to available stock and a per-order maximum.
- **Slide-in cart drawer** (modal `<dialog>` with focus trap and Esc to close):
  - Update quantities, or remove items with inline **Undo**.
  - Subtotal and shipping, plus a free-shipping progress bar ($300 threshold).
  - Saved in `localStorage` and synced across tabs.
- **Sticky mobile add-to-bag bar**, which appears once the main button scrolls out of view.
- **Delivery estimate** by 5-digit ZIP or 6-digit PIN. The logic is fake but deterministic: business days, a 2 pm dispatch cutoff countdown and remote-area handling.
- **Tabs** (Details / Specifications / In the box / Shipping & returns) following the WAI-ARIA tabs pattern, with arrow-key, Home and End support.
- **Reviews:**
  - A rating summary with a clickable star breakdown that filters the list.
  - Sort options, "Show more", and "Helpful" votes.
  - Verified-buyer badges.
- **"You may also like"** carousel: scroll-snap rail with prev/next buttons and quick add-to-bag.
- **SEO:**
  - Meta title and description, Open Graph tags and an SVG favicon.
  - `Product` JSON-LD with `AggregateOffer`, `AggregateRating` and `Review`.
- **Accessibility:**
  - Semantic landmarks and labelled controls.
  - Native radios for the swatches and editions.
  - Live regions for price, stock and delivery updates.
  - Visible focus states, `prefers-reduced-motion` support, and no horizontal scroll from 360px up.

## Tech stack

- HTML5 (`<dialog>`, native form controls)
- Modern CSS: custom properties, `:has()`, `color-mix()`, scroll-snap, `dvh`
- Vanilla JS ES modules with no dependencies
- One Google Fonts stylesheet (Instrument Serif) for display type, with system fonts for everything else

## Run locally

From the repository root:

```bash
python3 -m http.server 8811
# open http://localhost:8811/task/storefront/
```

All paths are relative, so the folder works from any sub-path.

## Folder structure

```
storefront/
├── index.html          # page markup, JSON-LD, drawer + lightbox dialogs
├── css/styles.css      # editorial design system and layout
├── js/
│   ├── main.js         # variants, price, qty, delivery, tabs, reviews, rail, sticky bar
│   ├── gallery.js      # gallery track, thumbnails, hover zoom, lightbox gestures
│   ├── cart.js         # cart store (localStorage) + drawer UI
│   ├── art.js          # SVG product renders generated per colourway
│   ├── data.js         # product, stock matrix, related products, reviews
│   └── utils.js        # formatting, escaping, toast
└── assets/
    ├── favicon.svg
    └── arc-one-onyx.svg   # static render used for og:image / JSON-LD / noscript
```

Note: for real rich results, search engines want raster images (JPEG/PNG/WebP) at absolute URLs in `image`. This demo uses a relative SVG to stay asset-free.
