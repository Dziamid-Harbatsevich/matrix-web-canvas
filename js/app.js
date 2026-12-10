const main = document.querySelector('main');
const canvas = main.querySelector('canvas') || main.appendChild(document.createElement('canvas'));
const ctx = canvas.getContext('2d');

let width = 0;
let height = 0;
let offsetX = 0;
let lastTime = 0;

// Matrix configuration
const fadeSpeed = 0.65;
const minColSpeed = 0.55;
const speedRange = 0.9; // Max column speed = minColSpeed + speedRange (1.45)
const chars = 'アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const speedPresets = [
  { label: '1x', value: 16 },
  { label: '1.5x', value: 24 },
  { label: '2x', value: 32 },
  { label: '0.5x', value: 8 }
];

const densityPresets = [
  { label: 'Normal (14px)', size: 14 },
  { label: 'Dense (11px)',  size: 11 },
  { label: 'Ultra (9px)',  size: 9 },
  { label: 'Large (18px)',  size: 18 },
  { label: 'XXLarge (20px)',  size: 20 }
];

const themes = [
  { name: 'Matrix',  trail: '0, 255, 65',   head: '187, 247, 208', hover: '209, 250, 229' },
  { name: 'Cyber',   trail: '56, 189, 248', head: '224, 242, 254', hover: '255, 255, 255' },
  { name: 'Amber',   trail: '245, 158, 11', head: '254, 243, 199', hover: '255, 255, 255' },
  { name: 'Crimson', trail: '244, 63, 94',  head: '255, 228, 230', hover: '255, 255, 255' }
];

let speedIndex = 0;
let densityIndex = 0;
let themeIndex = 0;
let fontSize = densityPresets[densityIndex].size;
let isPaused = false;

let columns = 0;
let rows = 0;
let drops = [];
let columnSpeeds = [];
let grid = [];

const pointer = {
  x: 0,
  y: 0,
  isDown: false,
  isActive: false
};

function randomChar() {
  return chars[Math.floor(Math.random() * chars.length)];
}

function randomColumnSpeed() {
  return minColSpeed + Math.random() * speedRange;
}

function createCell() {
  let char = randomChar();
  let alpha = 0;
  let isHead = false;

  const rollMutationDelay = () => 0.12 + Math.pow(Math.random(), 3) * 5.5;
  let mutateTimer = rollMutationDelay();

  return {
    get char() { return char; },
    get alpha() { return alpha; },
    get isHead() { return isHead; },

    activate(asHead = false) {
      if (alpha === 0) {
        char = randomChar();
        mutateTimer = rollMutationDelay();
      }
      alpha = 1;
      isHead = asHead;
    },

    update(dt, keepHead = false) {
      if (alpha <= 0) return;

      alpha = Math.max(0, alpha - fadeSpeed * dt);
      if (!keepHead) isHead = false;

      if (alpha === 0) return;

      mutateTimer -= dt;
      if (mutateTimer <= 0) {
        char = randomChar();
        mutateTimer = rollMutationDelay();
      }
    }
  };
}

function updatePointer(e) {
  const rect = canvas.getBoundingClientRect();
  pointer.x = e.clientX - rect.left;
  pointer.y = e.clientY - rect.top;
  pointer.isActive = true;
}

canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  pointer.isDown = true;
  updatePointer(e);
});

canvas.addEventListener('pointermove', updatePointer);

canvas.addEventListener('pointerup', (e) => {
  if (canvas.hasPointerCapture(e.pointerId)) {
    canvas.releasePointerCapture(e.pointerId);
  }
  pointer.isDown = false;
});

canvas.addEventListener('pointercancel', () => {
  pointer.isDown = false;
  pointer.isActive = false;
});

canvas.addEventListener('pointerleave', () => {
  if (!pointer.isDown) pointer.isActive = false;
});

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = main.clientWidth;
  height = main.clientHeight;

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const newColumns = Math.max(1, Math.floor(width / fontSize));
  const newRows = Math.ceil(height / fontSize);
  offsetX = (width - newColumns * fontSize) / 2;

  const newDrops = new Array(newColumns);
  const newColumnSpeeds = new Array(newColumns);
  const newGrid = new Array(newColumns);

  for (let c = 0; c < newColumns; c++) {
    newDrops[c] = c < drops.length ? drops[c] : Math.random() * -newRows;
    newColumnSpeeds[c] = c < columnSpeeds.length ? columnSpeeds[c] : randomColumnSpeed();
    newGrid[c] = Array.from({ length: newRows }, (_, r) => {
      return grid[c]?.[r] ?? createCell();
    });
  }

  columns = newColumns;
  rows = newRows;
  drops = newDrops;
  columnSpeeds = newColumnSpeeds;
  grid = newGrid;
}

function init() {
  pointer.x = width / 2;
  pointer.y = height / 2;

  columns = Math.max(1, Math.floor(width / fontSize));
  rows = Math.ceil(height / fontSize);
  offsetX = (width - columns * fontSize) / 2;

  drops = Array.from({ length: columns }, () => Math.random() * -rows);
  columnSpeeds = Array.from({ length: columns }, () => randomColumnSpeed());
  grid = Array.from({ length: columns }, () =>
    Array.from({ length: rows }, () => createCell())
  );
}

function update(dt) {
  const currentSpeed = speedPresets[speedIndex].value;
  const activeSpeed = pointer.isDown ? currentSpeed * 2 : currentSpeed;

  for (let c = 0; c < columns; c++) {
    const prevRow = Math.floor(drops[c]);
    drops[c] += activeSpeed * columnSpeeds[c] * dt;
    const currRow = Math.floor(drops[c]);

    for (let r = 0; r < rows; r++) {
      grid[c][r].update(dt, r === currRow);
    }

    if (currRow > prevRow) {
      for (let r = Math.max(0, prevRow + 1); r <= Math.min(rows - 1, currRow); r++) {
        grid[c][r].activate(r === currRow);
      }
    }

    if (currRow >= rows && Math.random() > 0.975) {
      drops[c] = 0;
      columnSpeeds[c] = randomColumnSpeed();
    }
  }
}

function draw() {
  const theme = themes[themeIndex];
  const hoverRadius = fontSize * 5.5;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);

  ctx.font = `bold ${fontSize}px monospace`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'center';

  for (let c = 0; c < columns; c++) {
    const x = offsetX + c * fontSize + fontSize / 2;

    const speedFactor = (columnSpeeds[c] - minColSpeed) / speedRange;
    const depthBrightness = 0.45 + speedFactor * 0.55;

    for (let r = 0; r < rows; r++) {
      const cell = grid[c][r];
      if (cell.alpha <= 0) continue;

      const y = r * fontSize;
      const dist = pointer.isActive ? Math.hypot(x - pointer.x, y + fontSize / 2 - pointer.y) : Infinity;

      const isHovered = dist < hoverRadius;
      const finalAlpha = isHovered ? cell.alpha : cell.alpha * depthBrightness;

      if (isHovered) {
        ctx.fillStyle = `rgba(${theme.hover}, ${finalAlpha})`;
      } else if (cell.isHead) {
        ctx.fillStyle = `rgba(${theme.head}, ${finalAlpha})`;
      } else {
        ctx.fillStyle = `rgba(${theme.trail}, ${finalAlpha})`;
      }

      ctx.fillText(cell.char, x, y);
    }
  }
}

function loop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 3000, 0.1);
  lastTime = timestamp;

  if (!isPaused) {
    update(dt);
    draw();
  }

  requestAnimationFrame(loop);
}

// Header Navigation & HUD Panels
const aboutBtn = document.getElementById('about-btn');
const controlsBtn = document.getElementById('controls-btn');
const resetBtn = document.getElementById('reset-btn');

const aboutPanel = document.getElementById('about-panel');
const controlsPanel = document.getElementById('controls-panel');

const speedBtn = document.getElementById('speed-btn');
const densityBtn = document.getElementById('density-btn');
const themeBtn = document.getElementById('theme-btn');
const pauseBtn = document.getElementById('pause-btn');

function closeAllPanels() {
  if (aboutPanel) aboutPanel.hidden = true;
  if (controlsPanel) controlsPanel.hidden = true;
  aboutBtn?.setAttribute('aria-expanded', 'false');
  controlsBtn?.setAttribute('aria-expanded', 'false');
}

function togglePanel(panel, triggerBtn) {
  if (!panel || !triggerBtn) return;
  const willOpen = panel.hidden;
  closeAllPanels();
  if (willOpen) {
    panel.hidden = false;
    triggerBtn.setAttribute('aria-expanded', 'true');
  }
}

function togglePause() {
  isPaused = !isPaused;
  if (pauseBtn) {
    pauseBtn.textContent = isPaused ? 'Resume' : 'Pause';
    pauseBtn.setAttribute('aria-pressed', String(isPaused));
  }
}

aboutBtn?.addEventListener('click', () => togglePanel(aboutPanel, aboutBtn));
controlsBtn?.addEventListener('click', () => togglePanel(controlsPanel, controlsBtn));

document.querySelectorAll('[data-close-panel]').forEach((btn) => {
  btn.addEventListener('click', closeAllPanels);
});

speedBtn?.addEventListener('click', () => {
  speedIndex = (speedIndex + 1) % speedPresets.length;
  speedBtn.textContent = speedPresets[speedIndex].label;
});

densityBtn?.addEventListener('click', () => {
  densityIndex = (densityIndex + 1) % densityPresets.length;
  const preset = densityPresets[densityIndex];
  fontSize = preset.size;
  densityBtn.textContent = preset.label;
  resize();
  if (isPaused) draw();
});

themeBtn?.addEventListener('click', () => {
  themeIndex = (themeIndex + 1) % themes.length;
  themeBtn.textContent = themes[themeIndex].name;
  if (isPaused) draw();
});

pauseBtn?.addEventListener('click', togglePause);

resetBtn?.addEventListener('click', () => {
  init();
  if (isPaused) draw();
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && document.activeElement?.tagName !== 'BUTTON') {
    e.preventDefault();
    togglePause();
  } else if (e.code === 'Escape') {
    closeAllPanels();
  }
});

window.addEventListener('resize', () => {
  resize();
  if (isPaused) draw();
});

resize();
init();
requestAnimationFrame((timestamp) => {
  lastTime = timestamp;
  loop(timestamp);
});
