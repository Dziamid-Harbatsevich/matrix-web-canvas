import { DENSITY_PRESETS } from './config.js';
import { createGridState, randomColumnSpeed } from './cell.js';
import { createPointerController } from './pointer.js';
import { initHud } from './hud.js';
import { createRenderer } from './renderer.js';

const main = document.querySelector('main');
const canvas = main.querySelector('canvas') || main.appendChild(document.createElement('canvas'));
canvas.tabIndex = -1;
const ctx = canvas.getContext('2d', { alpha: false });
const drawScene = createRenderer(ctx);

function syncSocialMetaUrls() {
  const pageUrl = new URL('./', window.location.href).href;
  const imageUrl = new URL('./og-preview.png', window.location.href).href;

  document.querySelector('meta[property="og:url"]')?.setAttribute('content', pageUrl);
  document.querySelector('meta[property="og:image"]')?.setAttribute('content', imageUrl);
  document.querySelector('meta[name="twitter:image"]')?.setAttribute('content', imageUrl);
}

syncSocialMetaUrls();

const isMobileViewport = window.matchMedia('(max-width: 600px)').matches;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const initialDensityIndex = isMobileViewport ? 1 : 0;   // 1 = Dense (12px), 0 = Normal (14px)
const initialSpeedIndex = prefersReducedMotion ? 3 : 0; // 3 = 0.5x calm speed, 0 = 1x normal

let isLowPowerDevice = navigator.connection?.saveData || false;

let width = 0, height = 0, offsetX = 0, dpr = 1;
let lastTime = 0, lastRenderTime = 0;
let fontSize = DENSITY_PRESETS[initialDensityIndex].size;
let columns = 0, rows = 0;
let drops = [], columnSpeeds = [];
let gridState = null;

let frameCount = 0;
let fpsSampleStart = 0;
let workTimeAccum = 0;

const pointerCtrl = createPointerController(
  canvas,
  () => ({ width, height }),
  () => hud.closeAllPanels()
);

const render = () => drawScene({
  width, height, offsetX, fontSize, dpr, columns, rows, gridState, columnSpeeds,
  theme: hud.theme, pointer: pointerCtrl.pointer, ripples: pointerCtrl.ripples
});

function captureOgPreview() {
  render(); // Guarantee fresh frame buffer before capture

  const targetW = 1200;
  const targetH = 630;
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = targetW;
  exportCanvas.height = targetH;

  const exportCtx = exportCanvas.getContext('2d', { alpha: false });
  exportCtx.fillStyle = '#000000';
  exportCtx.fillRect(0, 0, targetW, targetH);

  const srcRatio = canvas.width / canvas.height;
  const dstRatio = targetW / targetH;
  let sx = 0, sy = 0, sw = canvas.width, sh = canvas.height;

  if (srcRatio > dstRatio) {
    sw = canvas.height * dstRatio;
    sx = (canvas.width - sw) / 2;
  } else {
    sh = canvas.width / dstRatio;
    sy = (canvas.height - sh) / 2;
  }

  exportCtx.drawImage(canvas, sx, sy, sw, sh, 0, 0, targetW, targetH);

  const link = document.createElement('a');
  link.download = 'og-preview.png';
  link.href = exportCanvas.toDataURL('image/png');
  link.click();
}

const hud = initHud({
  initialSpeedIndex,
  initialDensityIndex,
  onDensityChange(newSize) { fontSize = newSize; resize(true); },
  onReset: init,
  onRedraw: render,
  onScreenshot: captureOgPreview
});

fontSize = hud.fontSize;

function getEffectiveDpr() {
  const rawDpr = window.devicePixelRatio || 1;
  if (isLowPowerDevice) return 1;
  if (isMobileViewport) return Math.min(rawDpr, 1.5);
  return Math.min(rawDpr, 2);
}

function resize(force = false) {
  const nextWidth = main.clientWidth;
  const nextHeight = main.clientHeight;
  const nextDpr = getEffectiveDpr();
  if (!force && nextWidth === width && nextHeight === height && nextDpr === dpr) return;

  width = nextWidth;
  height = nextHeight;
  dpr = nextDpr;

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const newCols = Math.max(1, Math.floor(width / fontSize));
  const newRows = Math.ceil(height / fontSize);
  offsetX = (width - newCols * fontSize) / 2;

  drops = Array.from({ length: newCols }, (_, c) => c < drops.length ? drops[c] : Math.random() * -newRows);
  columnSpeeds = Array.from({ length: newCols }, (_, c) => c < columnSpeeds.length ? columnSpeeds[c] : randomColumnSpeed());
  gridState = createGridState(newCols, newRows, gridState);
  columns = newCols;
  rows = newRows;

  if (hud.isPaused) render();
}

function init() {
  pointerCtrl.reset();
  columns = Math.max(1, Math.floor(width / fontSize));
  rows = Math.ceil(height / fontSize);
  offsetX = (width - columns * fontSize) / 2;
  drops = Array.from({ length: columns }, () => Math.random() * -rows);
  columnSpeeds = Array.from({ length: columns }, () => randomColumnSpeed());
  gridState = createGridState(columns, rows, null);
}

function update(dt) {
  const activeSpeed = pointerCtrl.pointer.isDown ? hud.speed * 2 : hud.speed;

  for (let c = 0; c < columns; c++) {
    const prevRow = Math.floor(drops[c]);
    drops[c] += activeSpeed * columnSpeeds[c] * dt;
    const currRow = Math.floor(drops[c]);

    gridState.updateColumn(c, dt, currRow);

    if (currRow > prevRow) {
      const startRow = Math.max(0, prevRow + 1);
      const endRow = Math.min(rows - 1, currRow);
      for (let r = startRow; r <= endRow; r++) {
        gridState.activate(c, r, r === currRow);
      }
    }

    if (currRow >= rows && Math.random() > 0.975) {
      drops[c] = 0;
      columnSpeeds[c] = randomColumnSpeed();
    }
  }

  pointerCtrl.updateRipples(dt);
}

function loop(timestamp) {
  if (!hud.isPaused) {
    const isInteracting = pointerCtrl.pointer.isDown || pointerCtrl.ripples.length > 0;
    const throttleTo30Fps = (isMobileViewport || isLowPowerDevice) && !isInteracting;
    const minFrameInterval = throttleTo30Fps ? 32 : 0; // ~30 FPS idle on mobile/low-battery, uncapped on touch/desktop

    if (timestamp - lastRenderTime >= minFrameInterval) {
      const dt = Math.min((timestamp - lastTime) / 1000, 0.1);
      lastTime = timestamp;
      lastRenderTime = timestamp;

      const t0 = hud.isStatsVisible ? performance.now() : 0;
      update(dt);
      render();

      if (hud.isStatsVisible) {
        workTimeAccum += performance.now() - t0;
        frameCount++;

        const elapsed = timestamp - fpsSampleStart;
        if (elapsed >= 250) {
          const fps = Math.round((frameCount * 1000) / elapsed);
          const avgWorkMs = workTimeAccum / frameCount;
          hud.updateStats(fps, avgWorkMs, columns * rows);
          frameCount = 0;
          workTimeAccum = 0;
          fpsSampleStart = timestamp;
        }
      }
    }
  } else {
    lastTime = timestamp;
    lastRenderTime = timestamp;
    fpsSampleStart = timestamp;
    frameCount = 0;
    workTimeAccum = 0;
  }

  requestAnimationFrame(loop);
}

if ('getBattery' in navigator) {
  navigator.getBattery().then((battery) => {
    const syncBatteryState = () => {
      isLowPowerDevice = (!battery.charging && battery.level <= 0.2) || Boolean(navigator.connection?.saveData);
      resize(true);
    };
    syncBatteryState();
    battery.addEventListener('levelchange', syncBatteryState);
    battery.addEventListener('chargingchange', syncBatteryState);
  }).catch(() => {
    // Ignore if blocked by browser privacy policy
  });
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    const now = performance.now();
    lastTime = now;
    lastRenderTime = now;
    fpsSampleStart = now;
    frameCount = 0;
    workTimeAccum = 0;
  }
});

const resizeObserver = new ResizeObserver(() => resize(false));
resizeObserver.observe(main);

resize(true);
init();
requestAnimationFrame((t) => {
  lastTime = t;
  lastRenderTime = t;
  fpsSampleStart = t;
  loop(t);
});
