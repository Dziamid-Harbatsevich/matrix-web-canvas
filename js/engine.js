import { DENSITY_PRESETS } from './config.js';
import { createPowerManager } from './power.js';
import { createSimulation } from './simulation.js';
import { createPointerController } from './pointer.js';
import { initHud } from './hud.js';
import { createRenderer } from './renderer.js';
import { syncSocialMetaUrls, captureOgPreview } from './snapshot.js';

export function startMatrix({ onDisable } = {}) {
  syncSocialMetaUrls();

  const main = document.querySelector('main');
  const canvas = main.querySelector('canvas') || main.appendChild(document.createElement('canvas'));
  canvas.tabIndex = -1;
  const ctx = canvas.getContext('2d', { alpha: false });
  const drawScene = createRenderer(ctx);

  const lifecycle = new AbortController();
  const { signal } = lifecycle;

  let rafId = 0;
  let isDestroyed = false;
  let lastTime = 0;
  let lastRenderTime = 0;
  let frameCount = 0;
  let fpsSampleStart = 0;
  let workTimeAccum = 0;

  const power = createPowerManager(() => handleResize(true), signal);
  const initialDensityIndex = power.isMobileViewport ? 1 : 0;   // 1 = Dense (12px), 0 = Normal (14px)
  const initialSpeedIndex = power.prefersReducedMotion ? 3 : 0; // 3 = 0.5x calm, 0 = 1x normal

  const sim = createSimulation(main, canvas, ctx, DENSITY_PRESETS[initialDensityIndex].size);

  const pointerCtrl = createPointerController(
    canvas,
    () => sim.getViewportSize(),
    () => hud.closeAllPanels(),
    signal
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
    signal,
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
    if (isDestroyed) return;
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
    if (isDestroyed) return;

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

    rafId = requestAnimationFrame(loop);
  }

  const resizeObserver = new ResizeObserver(() => handleResize(false));
  resizeObserver.observe(main);

  function teardown() {
    if (isDestroyed) return;
    isDestroyed = true;
    cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
    lifecycle.abort();
    hud.closeAllPanels();
    canvas.remove();
    onDisable?.();
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) resetClocks(performance.now());
  }, { signal });

  document.getElementById('disable-matrix-btn')?.addEventListener('click', teardown, { signal });
  window.addEventListener('matrix:disable', teardown, { signal });

  handleResize(true);
  pointerCtrl.reset();
  sim.init();
  rafId = requestAnimationFrame((t) => {
    resetClocks(t);
    loop(t);
  });

  return teardown;
}
