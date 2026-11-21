# StoryForge

Interactive narrative engine for creating and playing branching stories with themes, characters, and achievements.

[![HTML](https://img.shields.io/badge/HTML-5-orange.svg)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow.svg)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## Description

StoryForge is a zero-dependency, vanilla JavaScript narrative engine. It manages story state, transitions, choice logic, conditions, effects, achievements, and persistent saves through LocalStorage. Stories are defined in JSON and rendered in the browser with theme support (Fantasy, Dark, Celestial).

## Features

- Multiple character arcs with unique endings
- Meaningful choices that modify stats, unlock flags, or grant items
- Three visual themes: Fantasy, Dark, Celestial
- Achievement system across endings, meta-goals, and speed runs
- Journey history with timestamps
- Persistent saves with export/import JSON
- Configurable typing effect speed
- Theme-reactive canvas background
- Zero dependencies — vanilla ES modules

## Requirements

- Node.js >= 18 (for build and local server)
- A modern browser

## Installation

```bash
git clone https://github.com/NGeff/StoryForge.git
cd StoryForge
npm install
```

## Usage

Build the project:

```bash
npm run build
```

Start a local server:

```bash
npm run dev
```

The app is served at `http://localhost:8000`.

Preview the build:

```bash
npm run preview
```

## Project Structure

```
StoryForge/
├── index.html
├── package.json
├── assets/
│   ├── logo.svg
│   └── og-image.png
├── css/
│   └── main.css
├── js/
│   ├── app.js
│   ├── config.js
│   ├── engine.js
│   ├── storage.js
│   └── ui.js
└── scripts/
    └── build.mjs
```

## License

MIT © StoryForge
