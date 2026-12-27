# Vaultline — Landing Page

A marketing landing page for **Vaultline**, a fictional decentralised asset-management platform.

**Live:** `/task/landing-page/` on the portfolio site.

## Features

- Responsive from 360px to wide desktop, with a sticky header that turns translucent on scroll
- Accessible mobile menu (`aria-expanded`, closes on Escape or link click)
- Monthly / yearly pricing toggle
- Feature grid, 3-step "how it works", benefits, testimonials and an FAQ accordion (native `<details>`)
- Newsletter form with client-side validation and a live status message (demo only, nothing is sent)
- Scroll-reveal animations that respect `prefers-reduced-motion`
- No framework and no build step: plain HTML, hand-written CSS and a small vanilla JS file

## Tech

HTML5 · CSS (custom properties, grid, `clamp()`) · Vanilla JavaScript · Google Fonts (Space Grotesk, Inter)

## Run locally

Open `index.html` directly, or serve the folder:

```bash
npx serve .
# or
python3 -m http.server 8000
```

## Structure

```
landing-page/
├── index.html
├── css/styles.css   # design tokens at the top (:root)
├── js/main.js       # menu, pricing toggle, reveal, form
└── assets/hero-globe.png
```

To rebrand it, change the colour tokens in `:root` in `css/styles.css` and the copy in `index.html`.
