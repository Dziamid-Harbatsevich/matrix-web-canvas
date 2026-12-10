import { DENSITY_PRESETS } from './config.js';
import { createCell, randomColumnSpeed } from './cell.js';
import { createPointerController } from './pointer.js';
import { initHud } from './hud.js';
import { createRenderer } from './renderer.js';

function syncSocialMetaUrls() {
  const pageUrl = new URL('./', window.location.href).href;
  const imageUrl = new URL('./images/og-preview.png', window.location.href).href;

  document.querySelector('meta[property="og:url"]')?.setAttribute('content', pageUrl);
  document.querySelector('meta[property="og:image"]')?.setAttribute('content', imageUrl);
  document.querySelector('meta[name="twitter:image"]')?.setAttribute('content', imageUrl);
}

syncSocialMetaUrls();

const main = document.querySelector('main');
const canvas = main.querySelector('canvas') || main.appendChild(document.createElement('canvas'));
const drawScene = createRenderer(canvas.getContext('2d'));

const isMobileViewport = window.matchMedia('(max-width: 600px)').matches;
const initialDensityIndex = isMobileViewport ? 1 : 0; // 1 = Dense (12px), 0 = Normal (14px)

let width = 0, height = 0, offsetX = 0, lastTime = 0;
let fontSize = DENSITY_PRESETS[initialDensityIndex].size;
let columns = 0, rows = 0;
let drops = [], columnSpeeds = [], grid = [];

const pointerCtrl = createPointerController(canvas, () => ({ width, height }));
const render = () => drawScene({
  width, height, offsetX, fontSize, columns, rows, grid, columnSpeeds,
  theme: hud.theme, pointer: pointerCtrl.pointer, ripples: pointerCtrl.ripples
});

function captureOgPreview() {
  const targetW = 1200;
  const targetH = 630;
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = targetW;
  exportCanvas.height = targetH;

  const exportCtx = exportCanvas.getContext('2d');
  exportCtx.fillStyle = '#000000';
  exportCtx.fillRect(0, 0, targetW, targetH);

  // Center-crop ("cover") live canvas into 1200x630 without distortion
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
  initialDensityIndex,
  onDensityChange(newSize) { fontSize = newSize; resize(); },
  onReset: init,
  onRedraw: render,
  onScreenshot: captureOgPreview
});

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = main.clientWidth;
  height = main.clientHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);

  const newCols = Math.max(1, Math.floor(width / fontSize));
  const newRows = Math.ceil(height / fontSize);
  offsetX = (width - newCols * fontSize) / 2;

  drops = Array.from({ length: newCols }, (_, c) => c < drops.length ? drops[c] : Math.random() * -newRows);
  columnSpeeds = Array.from({ length: newCols }, (_, c) => c < columnSpeeds.length ? columnSpeeds[c] : randomColumnSpeed());
  grid = Array.from({ length: newCols }, (_, c) => Array.from({ length: newRows }, (_, r) => grid[c]?.[r] ?? createCell()));
  columns = newCols;
  rows = newRows;
}

function init() {
  pointerCtrl.reset();
  columns = Math.max(1, Math.floor(width / fontSize));
  rows = Math.ceil(height / fontSize);
  offsetX = (width - columns * fontSize) / 2;
  drops = Array.from({ length: columns }, () => Math.random() * -rows);
  columnSpeeds = Array.from({ length: columns }, () => randomColumnSpeed());
  grid = Array.from({ length: columns }, () => Array.from({ length: rows }, () => createCell()));
}

function update(dt) {
  const activeSpeed = pointerCtrl.pointer.isDown ? hud.speed * 2 : hud.speed;
  for (let c = 0; c < columns; c++) {
    const prevRow = Math.floor(drops[c]);
    drops[c] += activeSpeed * columnSpeeds[c] * dt;
    const currRow = Math.floor(drops[c]);

    for (let r = 0; r < rows; r++) grid[c][r].update(dt, r === currRow);
    if (currRow > prevRow) {
      for (let r = Math.max(0, prevRow + 1); r <= Math.min(rows - 1, currRow); r++) grid[c][r].activate(r === currRow);
    }
    if (currRow >= rows && Math.random() > 0.975) {
      drops[c] = 0;
      columnSpeeds[c] = randomColumnSpeed();
    }
  }
  pointerCtrl.updateRipples(dt);
}

function loop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 3000, 0.1);
  lastTime = timestamp;
  if (!hud.isPaused) { update(dt); render(); }
  requestAnimationFrame(loop);
}

window.addEventListener('resize', () => { resize(); if (hud.isPaused) render(); });
resize();
init();
requestAnimationFrame((t) => { lastTime = t; loop(t); });
