<p align="center">
  <img src="assets/logo.svg" alt="StoryForge Logo" width="120" height="120">
</p>

<h1 align="center">StoryForge</h1>

<p align="center">
  <strong>Interactive Narrative Engine</strong><br>
  Create and play immersive branching stories with themes, characters, and achievements
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#demo">Live Demo</a> •
  <a href="#quick-start">Quick Start</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#customization">Customization</a> •
  <a href="#contributing">Contributing</a>
</p>

---

## Features

- **Three Distinct Character Arcs** — Knight, Mage, and Rogue each with 8 unique endings (24 total)
- **Meaningful Choices** — Every decision modifies stats, unlocks flags, or grants items that gate future options
- **Three Visual Themes** — Fantasy (deep indigo/amber), Dark (true black/crimson), Celestial (teal/gold) — fully customizable via CSS custom properties
- **Achievement System** — 26 achievements across endings, meta-goals, and speed runs
- **Journey History** — Timeline of every choice with timestamps, accessible via side panel (desktop) or bottom sheet (mobile)
- **Persistent Saves** — LocalStorage with export/import JSON for backup or sharing
- **Typing Effect** — Configurable speed (instant to slow), respects `prefers-reduced-motion`
- **Atmospheric Particles** — Theme-reactive canvas background, paused when tab hidden
- **Zero Dependencies** — Vanilla ES modules, no framework, ~15KB gzipped
- **Fully Responsive** — Mobile-first, works from 320px to 4K
- **Accessible** — Semantic HTML, keyboard navigation, ARIA labels, focus management, reduced motion support
- **Offline-Capable** — Service worker ready, runs entirely in browser

---

## Live Demo

**[Play StoryForge →](https://ngeff.github.io/StoryForge/)** (GitHub Pages)

Or run locally:

```bash
git clone https://github.com/NGeff/StoryForge.git
cd StoryForge
npm install
npm run dev
# Open http://localhost:8000
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- npm/pnpm/yarn

### Development
```bash
npm install          # Install esbuild
npm run dev          # Build + start dev server at localhost:8000
```

### Production Build
```bash
npm run build        # Outputs to /dist (minified JS, CSS, optimized HTML)
npm run preview      # Serve /dist locally
```

### Deploy
The `dist/` folder is a complete static site. Deploy to:
- GitHub Pages
- Netlify / Vercel / Cloudflare Pages
- Any static hosting

---

## Architecture

```
StoryForge/
├── index.html           # Semantic HTML5, accessibility-first
├── css/
│   ├── main.css         # Entry point (imports all modules)
│   ├── tokens.css       # Design tokens: color, type, spacing, motion
│   ├── base.css         # Reset, base styles, utilities
│   ├── typography.css   # Font faces, type scale, narrative classes
│   ├── layout.css       # Screen structure, components, panels
│   ├── components.css   # Reusable UI: buttons, cards, modals, forms
│   ├── themes.css       # 3 themes + custom theme support
│   └── animations.css   # Minimal, purposeful motion
├── js/
│   ├── config.js        # Centralized configuration
│   ├── storage.js       # Persistence (localStorage + memory fallback, import/export)
│   ├── engine.js        # Narrative engine: state, conditions, effects, history
│   ├── ui.js            # Rendering, DOM, particles, toasts, achievements
│   ├── app.js           # App bootstrap, event binding, game loop
│   └── data/
│       └── stories.js   # Characters, nodes, choices, achievements
├── scripts/
│   └── build.mjs        # esbuild bundler (JS + CSS), asset copy
├── assets/
│   └── logo.svg         # Brand logo (inline SVG with gradients)
├── package.json
└── .gitignore
```

### Module Responsibilities

| Module | Role |
|--------|------|
| `config.js` | Single source of truth for all tunable values |
| `storage.js` | Persistence abstraction, import/export, migration |
| `engine.js` | Pure logic: state machine, condition evaluation, effect application |
| `ui.js` | All DOM manipulation, rendering, particle system |
| `app.js` | Orchestration: wiring engine ↔ UI, event handlers, keyboard shortcuts |

---

## Customization

### Add a New Character
1. Add entry to `CHARACTERS` in `js/data/stories.js` with `iconPath` (SVG path) and `stats`
2. Add corresponding node tree under `nodes.{characterId}` with same structure
3. Add ending achievements in `achievements` array with `character` field

### Add a New Theme
```css
/* In css/themes.css or your own CSS loaded after */
[data-theme="mytheme"] {
  --bg-deep: #your-color;
  --bg-surface: #your-color;
  --bg-elevated: #your-color;
  --accent-primary: #your-accent;
  --accent-secondary: #your-accent-2;
  --accent-tertiary: #your-accent-3;
  --char-glow: rgba(...);
  --text-primary: #your-text;
  --theme-preview-bg: linear-gradient(...);
}
```
Then add to `THEMES` in `js/data/stories.js`.

### Modify Typing Speed
```js
// In config.js or at runtime
CONFIG.textSpeed.custom = 25; // ms per char
```

### Create Custom Stories
Replace `STORIES.default` entirely or add new keys. Each story needs:
- `meta` (title, description, version)
- `characters` (can reuse or override)
- `nodes` (per-character node trees)
- `achievements` (array of achievement defs)

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `1–9` | Select choice by number |
| `H` | Toggle history panel |
| `M` | Open menu |
| `Esc` | Close modal / back to menu / close history |
| `Tab` | Navigate focusable elements |
| `Enter` / `Space` | Activate focused button |

---

## Design Philosophy

> **Text is the hero.** No decorative illustrations, no hero images. The narrative *is* the visual. Typography carries the atmosphere.

- **One accent per character** — Knight=amber, Mage=violet, Rogue=emerald. The accent appears only on that character's badge, choice highlights, and ending seal.
- **Particles = atmosphere, not decoration** — Subtle, theme-colored, respect `prefers-reduced-motion`.
- **Choices show consequence preview** — Effect pills render before clicking. Player sees mechanical weight.
- **History = timeline, not log** — Vertical line with dots. Collapsed by default on mobile.
- **No "gamey" chrome** — No XP bars, health meters, coin counters. Stats exist only on character select.
- **Endings get a seal** — Full-screen, centered, animated once. Title in Cinzel. One "New Adventure" button.
- **Reduced motion = instant** — No fade, no slide, no typing. Everything appears at once.

---

## Browser Support

| Browser | Version |
|---------|---------|
| Chrome | 90+ |
| Firefox | 88+ |
| Safari | 15+ |
| Edge | 90+ |

Uses: ES modules, CSS custom properties, `dialog` element, `localStorage`, `IntersectionObserver` (optional), `matchMedia` for reduced motion.

---

## License

MIT — Free for personal and commercial use. See [LICENSE](LICENSE) for details.

---

## Acknowledgments

- **Cinzel** by Natanael Gama (Google Fonts) — Display typeface
- **DM Sans** by Colophon Foundry (Google Fonts) — UI typeface
- **JetBrains Mono** by JetBrains (Google Fonts) — Monospace
- Inspired by classic Choose Your Own Adventure, TTRPGs, and interactive fiction

---

<p align="center">
  Made with ⚔️ by <a href="https://github.com/NGeff">NGeff</a>
</p>