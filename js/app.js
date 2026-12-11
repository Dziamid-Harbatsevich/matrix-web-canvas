import { DENSITY_PRESETS } from './config.js';
import { createPowerManager } from './power.js';
import { createSimulation } from './simulation.js';
import { createPointerController } from './pointer.js';
import { initHud } from './hud.js';
import { createRenderer } from './renderer.js';
import { syncSocialMetaUrls, captureOgPreview } from './snapshot.js';

syncSocialMetaUrls();

const main = document.querySelector('main');
const canvas = main.querySelector('canvas') || main.appendChild(document.createElement('canvas'));
canvas.tabIndex = -1;
const ctx = canvas.getContext('2d', { alpha: false });
const drawScene = createRenderer(ctx);

let lastTime = 0, lastRenderTime = 0;
let frameCount = 0, fpsSampleStart = 0, workTimeAccum = 0;

const power = createPowerManager(() => handleResize(true));
const initialDensityIndex = power.isMobileViewport ? 1 : 0;   // 1 = Dense (12px), 0 = Normal (14px)
const initialSpeedIndex = power.prefersReducedMotion ? 3 : 0; // 3 = 0.5x calm, 0 = 1x normal

const sim = createSimulation(main, canvas, ctx, DENSITY_PRESETS[initialDensityIndex].size);

const pointerCtrl = createPointerController(
  canvas,
  () => sim.getViewportSize(),
  () => hud.closeAllPanels()
);

const render = () => drawScene({
  ...sim.getRenderProps(),
  theme: hud.theme,
  pointer: pointerCtrl.pointer,
  ripples: pointerCtrl.ripples
});

const hud = initHud({
  initialSpeedIndex,
  initialDensityIndex,
  onDensityChange(newSize) {
    sim.setFontSize(newSize);
    handleResize(true);
  },
  onReset() {
    pointerCtrl.reset();
    sim.init();
  },
  onRedraw: render,
  onScreenshot: () => captureOgPreview(canvas, render)
});

sim.setFontSize(hud.fontSize);

function handleResize(force = false) {
  const didResize = sim.resize(power.getEffectiveDpr(), force);
  if (didResize && hud.isPaused) render();
}

function resetClocks(now) {
  lastTime = now;
  lastRenderTime = now;
  fpsSampleStart = now;
  frameCount = 0;
  workTimeAccum = 0;
}

function loop(timestamp) {
  if (!hud.isPaused) {
    const isInteracting = pointerCtrl.pointer.isDown || pointerCtrl.ripples.length > 0;
    if (timestamp - lastRenderTime >= power.getMinFrameInterval(isInteracting)) {
      const dt = Math.min((timestamp - lastTime) / 1000, 0.1);
      lastTime = timestamp;
      lastRenderTime = timestamp;

      const t0 = hud.isStatsVisible ? performance.now() : 0;
      const activeSpeed = pointerCtrl.pointer.isDown ? hud.speed * 2 : hud.speed;
      sim.update(dt, activeSpeed);
      pointerCtrl.updateRipples(dt);
      render();

      if (hud.isStatsVisible) {
        workTimeAccum += performance.now() - t0;
        frameCount++;
        const elapsed = timestamp - fpsSampleStart;
        if (elapsed >= 250) {
          hud.updateStats(Math.round((frameCount * 1000) / elapsed), workTimeAccum / frameCount, sim.cellCount);
          frameCount = 0;
          workTimeAccum = 0;
          fpsSampleStart = timestamp;
        }
      }
    }
  } else {
    resetClocks(timestamp);
  }
  requestAnimationFrame(loop);
}

document.addEventListener('visibilitychange', () => { if (!document.hidden) resetClocks(performance.now()); });
new ResizeObserver(() => handleResize(false)).observe(main);

handleResize(true);
pointerCtrl.reset();
sim.init();
requestAnimationFrame((t) => { resetClocks(t); loop(t); });
