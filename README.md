<div align="center">

# tarunsud.dev

**Just a guy, a terminal, and too many hobbies.**

[![Website](https://img.shields.io/badge/Live-tarunsud.dev-cba6f7?style=flat-square)](https://tarunsud.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-a6e3a1?style=flat-square)](LICENSE)

</div>

---

## Overview

Lightweight static site built with plain HTML, CSS, and vanilla JavaScript — **JetBrains Mono** with crisp light/dark system theming, hosted on Cloudflare Workers from this private repo.

## Structure

```text
home/
├── .github/workflows/
│   └── steam.yml           # Syncs Steam library to data/steam.json every 6 hours
├── assets/
│   ├── favicon.svg         # Minimal monogram icon
│   ├── main.js             # Live HKT clock, GitHub stars & vim navigation
│   └── style.css           # Catppuccin Mocha design tokens & layout
├── career/index.html       # Experience, education & toolbox
├── work/index.html         # Selected public repositories
├── games/index.html        # Steam library grouped by year
├── writing/index.html      # Musings archive
├── data/steam.json         # Auto-updated Steam snapshot
├── index.html              # Homepage
└── LICENSE
```
