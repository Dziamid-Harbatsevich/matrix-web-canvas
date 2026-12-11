# 🟩 MATRIX WELCOMES YOU!

[![Live Demo: Enter](./images/demo-badge.svg)](https://dziamid-harbatsevich.github.io/matrix-web-canvas)
[![License: MIT](./images/license-badge.svg)](LICENSE)

> *"Wake up, Neo...*  
> *The Matrix has you...*  
> *Follow the white rabbit."*  
(["The Matrix" scene](https://en.wikipedia.org/wiki/The_Matrix_(franchise)))

An interactive, zero-dependency **Digital Rain Construct** built with pure HTML5 Canvas, modern CSS, and native browser ES modules. No frameworks. No bundlers. Just raw code cascading through the void.

---

## 💊 Choose Your Reality (Features)

* **🔒 Stateful Glyph Memory:** Once a symbol materializes in a cell, it stays locked in place while decaying smoothly into darkness. A cell only mutates into a new random Katakana or alphanumeric glyph *after* it has completely faded out—preventing overlapping streams from scrambling active trails.
* **⚡ Organic Glitch & Mutation:** Driven by a skewed cubic probability curve (`Math.random()³`), most glyphs hold steady in the stream while a select few flicker rapidly like unstable anomalies in the code.
* **🌌 Parallax Depth & Luminance:** Streams fall across the viewport at independent velocities (`0.55×` to `1.45×`). Foreground code burns bright phosphor green, while slower background streams recede into the shadows.
* **🚀 Hardware-Accelerated Engine:** Backed by contiguous `TypedArray` buffers (Structure-of-Arrays), an offscreen GPU glyph sprite atlas with CJK monospace fallbacks, opaque `{ alpha: false }` compositing, and axis-culled spatial math for high-FPS performance even on 4K displays.
* **🔋 Adaptive Power & Battery Efficiency:** Automatically caps mobile `devicePixelRatio` (`1.5×`), paces idle mobile frames at `30 FPS` while unlocking full `60–120 FPS` during touch/ripple interactions, and scales down automatically when `Save-Data` or low battery (`≤ 20%`) is detected.
* **💊 Blue Pill / Red Pill Opt-Out Mode:** Prefer a static screen or running on constrained hardware? Take the **Blue Pill** to tear down the canvas, disconnect observers/listeners via `AbortController`, and persist your opt-out in `localStorage`—ensuring zero simulation modules or assets are downloaded on future visits until you click **Take the Red Pill — Wake Up**.
* **🖐️ Tactile Neural Interface (Pointer & Touch Physics):**
  * **Radial Spotlight & Repulsion:** Moving your cursor or finger illuminates nearby glyphs with a smooth quadratic falloff and gently parts the code outward.
  * **Shockwave Ripples:** Clicking or tapping sends an expanding kinetic ring across the grid, displacing and flashing symbols in its path.
  * **Overdrive (`2×`):** Holding down click or touch doubles the stream velocity.
* **🎛️ Persistent Operator HUD:** Pointer-safe, glassmorphic overlays (`About`, `Controls`, `Privacy`, `Reset`) that save your custom preferences locally in `localStorage` across sessions—with a one-click **Defaults → Restore** option to wipe saved settings.
* **📊 Live Telemetry & Snapshot (`1200×630`):** Toggle a live **FPS / frame-time / cell-count** HUD readout or export a clean, center-cropped Open Graph preview image (`og-preview.png`) directly from **Controls**.
* **📱 Adaptive & Accessible:** Automatically shifts to `Dense (12px)` on mobile viewports (`≤ 600px`), respects OS `prefers-reduced-motion`, `<noscript>`, and safe-area notches, and supports full keyboard navigation.

---

## 🕹️ Operator Console (Controls & Shortcuts)

| Signal / Input | System Response |
| :--- | :--- |
| **Move Cursor / Drag** | Illuminate and radially repel glyphs around the pointer |
| **Click / Tap** | Detonate an expanding shockwave ripple across the grid (and close open panels) |
| **Hold Click / Touch** | Accelerate fall velocity (`2×` boost) |
| **`Space`** | Freeze or resume time in the Construct |
| **`Esc`** | Dismiss any active HUD panel and focus the `<canvas>` directly so `Space` controls playback immediately |
| **Controls → Speed** | Cycle stream velocity (`1x`, `1.5x`, `2x`, `0.5x`) |
| **Controls → Density** | Adjust glyph resolution (`14px`, `12px`, `10px`, `18px`, `22px`) |
| **Controls → Theme** | Shift spectrum (`Matrix`, `Cyber`, `Amber`, `Crimson`) |
| **Controls → Playback** | Toggle simulation pause / resume |
| **Controls → Snapshot** | Export a clean `1200×630` PNG frame (`og-preview.png`) |
| **Controls → Stats** | Toggle live `FPS · ms · cells` telemetry readout |
| **Controls → Defaults** | Restore initial OS/viewport defaults and clear `localStorage` |
| **Controls → Effect (Blue Pill)** | Shut down the Construct and switch to zero-asset static fallback mode |
| **Reset** | Purge the buffer, unpause if paused, and seed a new cascade |

---

## 🧬 Architecture of the Simulation

Written in clean, modular vanilla JavaScript (`<script type="module">`) with zero external dependencies:

```text
├── index.html                  # Semantic HTML5 shell, Open Graph meta tags, HUD panels & static fallback
├── icon.svg                    # Scalable vector favicon (plus favicon.ico & apple-touch-icon.png)
├── images/
│   ├── demo-badge.svg          # Self-hosted Matrix-styled Live Demo badge
│   ├── license-badge.svg       # Self-hosted Matrix-styled MIT License badge
│   ├── pills.svg               # Red & Blue Pills crossroads emblem for static fallback
│   ├── blue-pill.svg           # Blue Pill status & opt-out icon
│   ├── red-pill.svg            # Red Pill re-enable action icon
│   └── neo.svg                 # Glowing Katakana "ネ" (Neo) glyph icon
├── css/
│   └── style.css               # Full-bleed canvas layout, glassmorphic HUD, fallback & mobile rules
├── js/
│   ├── app.js                  # Lightweight zero-import gatekeeper & dynamic engine loader
│   ├── engine.js               # Main orchestrator, AbortController lifecycle, ResizeObserver & loop
│   ├── config.js               # Physics constants, Katakana/Latin glyph set, presets & themes
│   ├── cell.js                 # TypedArray Structure-of-Arrays grid state & glitch timers
│   ├── simulation.js           # Viewport sizing, column velocities, drop physics & grid state
│   ├── pointer.js              # Unified pointer tracking & expanding shockwave ripples
│   ├── renderer.js             # Offscreen GPU glyph atlas, depth shading & repulsion math
│   ├── power.js                # Battery API, Save-Data detection, DPR caps & FPS pacing
│   ├── snapshot.js             # 1200×630 center-cropped PNG exporter & OG meta URL sync
│   └── hud.js                  # Operator panels, localStorage persistence, stats & shortcuts
└── .github/
    └── workflows/
        └── pages.yml           # Automated zero-config deployment to GitHub Pages
```

---

## 🔌 Jacking In (Running Locally)

Because native ES modules require HTTP/HTTPS (`file://` is blocked by browser CORS policy), spin up any lightweight local server in the project root:

```bash
# Node.js
npx serve

# Python 3
python -m http.server 8000

# PHP
php -S localhost:8000
```

Then open `http://localhost:3000` (or `http://localhost:8000`) to enter the Matrix.

---

## 📡 Broadcasting to Zion (GitHub Pages Deployment)

This repository includes `.github/workflows/pages.yml` for automated static deployment:

1. Push your code to the `main` branch.
2. Open your repository **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. *(Optional)* Open **Controls → Snapshot** on the live site to download `og-preview.png`, commit it to your root directory, and verify the `og:url` and `og:image` meta tags in `index.html`.

---

## 📜 License

Licensed under the [MIT License](LICENSE). *"Free your mind."*
