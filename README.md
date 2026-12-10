# 🟩 MATRIX WELCOMES YOU!

> *"Wake up, Neo...*  
> *The Matrix has you...*  
> *Follow the white rabbit."*

An interactive, zero-dependency **Digital Rain Construct** built with pure HTML5 Canvas, modern CSS, and native browser ES modules. No frameworks. No bundlers. Just raw code cascading through the void.

---

## 💊 Choose Your Reality (Features)

* **🔒 Stateful Glyph Memory:** Once a symbol materializes in a cell, it stays locked in place while decaying smoothly into darkness. A cell only mutates into a new random Katakana or alphanumeric glyph *after* it has completely faded out—preventing overlapping streams from scrambling active trails.
* **⚡ Organic Glitch & Mutation:** Driven by a skewed cubic probability curve (`Math.random()³`), most glyphs hold steady in the stream while a select few flicker rapidly like unstable anomalies in the code.
* **🌌 Parallax Depth & Luminance:** Streams fall across the viewport at independent velocities (`0.55×` to `1.45×`). Foreground code burns bright phosphor green, while slower background streams recede into the shadows.
* **🖐️ Tactile Neural Interface (Pointer & Touch Physics):**
  * **Radial Spotlight & Repulsion:** Moving your cursor or finger illuminates nearby glyphs with a smooth quadratic falloff and gently parts the code outward.
  * **Shockwave Ripples:** Clicking or tapping sends an expanding kinetic ring across the grid, displacing and flashing symbols in its path.
  * **Overdrive (`2×`):** Holding down click or touch doubles the stream velocity.
* **🎛️ Floating Operator HUD:** Pointer-safe, glassmorphic overlays (`About`, `Controls`, `Privacy`, `Reset`) that float cleanly above the full-bleed canvas without blocking cursor interaction.
* **📸 Construct Snapshot (`1200×630`):** Capture and download a clean, center-cropped Open Graph preview image (`og-preview.png`) directly from the **Controls** panel—with all HUD overlays stripped out.
* **📱 Adaptive Viewport:** Automatically shifts to `Dense (12px)` on mobile screens (`≤ 600px`), respects safe-area notches, and locks touch gestures to prevent accidental browser pull-to-refresh.

---

## 🕹️ Operator Console (Controls & Shortcuts)

| Signal / Input | System Response |
| :--- | :--- |
| **Move Cursor / Drag** | Illuminate and radially repel glyphs around the pointer |
| **Click / Tap** | Detonate an expanding shockwave ripple across the grid |
| **Hold Click / Touch** | Accelerate fall velocity (`2×` boost) |
| **`Space`** | Freeze or resume time in the Construct |
| **`Esc`** | Dismiss any active HUD panel |
| **Controls → Speed** | Cycle stream velocity (`1x`, `1.5x`, `2x`, `0.5x`) |
| **Controls → Density** | Adjust glyph resolution (`14px`, `12px`, `10px`, `18px`, `22px`) |
| **Controls → Theme** | Shift spectrum (`Matrix`, `Cyber`, `Amber`, `Crimson`) |
| **Controls → Snapshot** | Export a `1200×630` PNG frame (`og-preview.png`) |
| **Reset** | Purge the buffer and seed a new cascade |

---

## 🧬 Architecture of the Simulation

Written in clean, modular vanilla JavaScript (`<script type="module">`) with zero external dependencies:

```text
├── index.html                  # Semantic HTML5 shell, Open Graph meta tags & HUD panels
├── css/
│   └── style.css               # Full-bleed canvas layout, glassmorphic HUD & mobile rules
├── js/
│   ├── app.js                  # Main orchestrator, HiDPI resize, loop & PNG snapshot exporter
│   ├── config.js               # Physics constants, Katakana/Latin glyph set, presets & themes
│   ├── cell.js                 # Encapsulated cell state machine (fade decay & glitch timers)
│   ├── pointer.js              # Unified pointer tracking & expanding shockwave ripples
│   ├── renderer.js             # Canvas 2D rendering pipeline, depth shading & repulsion math
│   └── hud.js                  # Operator panel toggles, presets, shortcuts & dynamic year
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
4. *(Optional)* Open **Controls → Snapshot** on the live site to download `og-preview.png`, commit it to your root directory, and update the `og:url` and `og:image` meta tags in `index.html`.

---

## 📜 License

Licensed under the [MIT License](LICENSE). *"Free your mind."*
