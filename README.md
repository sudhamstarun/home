<div align="center">

# tarunsud.dev

**Personal website and writing of Tarun Sudhams — Senior AI Engineer.**

[![Website](https://img.shields.io/badge/Live-tarunsud.dev-cba6f7?style=flat-square)](https://tarunsud.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-a6e3a1?style=flat-square)](LICENSE)

</div>

---

## Overview

Lightweight static site built with plain HTML, CSS, and vanilla JavaScript — zero build step, instant GitHub Pages deployment, and styled with the Catppuccin Mocha palette.

## Structure

```text
tarunsud.dev/
├── assets/
│   ├── favicon.svg         # Minimal monogram icon
│   ├── main.js             # Live GitHub star hydration with static fallback
│   └── style.css           # Catppuccin Mocha design tokens & responsive layout
├── writing/
│   ├── index.html          # Writing archive
│   └── hello-world.html    # Starter post template
├── CNAME                   # Custom domain (tarunsud.dev)
├── .nojekyll               # Bypass Jekyll processing on GitHub Pages
├── index.html              # Homepage
└── LICENSE
```

## Adding a Post

Duplicate `writing/hello-world.html`, update the content and date, and link it from `index.html` and `writing/index.html`.
