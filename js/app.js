const main = document.querySelector('main');
const canvas = main.querySelector('canvas') || main.appendChild(document.createElement('canvas'));
const ctx = canvas.getContext('2d');

let width = 0;
let height = 0;
let offsetX = 0;
let lastTime = 0;

// Matrix configuration
const fontSize = 14;
const fadeSpeed = 0.65; // Alpha lost per second
const chars = 'アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

let columns = 0;
let rows = 0;
let drops = [];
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

/**
 * Encapsulates a single Matrix grid cell's symbol, fade lifecycle,
 * and randomized mutation delay (some cells mutate fast, others rarely).
 */
function createCell() {
  let char = randomChar();
  let alpha = 0;
  let isHead = false;

  // Power-curve distribution: most cells mutate rarely (1.5s–6s), a few mutate fast (0.12s–0.4s)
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
  const newGrid = new Array(newColumns);

  for (let c = 0; c < newColumns; c++) {
    newDrops[c] = c < drops.length ? drops[c] : Math.random() * -newRows;
    newGrid[c] = Array.from({ length: newRows }, (_, r) => {
      return grid[c]?.[r] ?? createCell();
    });
  }

  columns = newColumns;
  rows = newRows;
  drops = newDrops;
  grid = newGrid;
}

function init() {
  pointer.x = width / 2;
  pointer.y = height / 2;

  columns = Math.max(1, Math.floor(width / fontSize));
  rows = Math.ceil(height / fontSize);
  offsetX = (width - columns * fontSize) / 2;

  drops = Array.from({ length: columns }, () => Math.random() * -rows);
  grid = Array.from({ length: columns }, () =>
    Array.from({ length: rows }, () => createCell())
  );
}

function update(dt) {
  const baseSpeed = pointer.isDown ? 32 : 16; // Rows per second

  for (let c = 0; c < columns; c++) {
    const prevRow = Math.floor(drops[c]);
    drops[c] += baseSpeed * dt;
    const currRow = Math.floor(drops[c]);

    // Update fade and independent symbol mutation timer for each cell
    for (let r = 0; r < rows; r++) {
      grid[c][r].update(dt, r === currRow);
    }

    // Activate newly entered row(s) as the drop moves down
    if (currRow > prevRow) {
      for (let r = Math.max(0, prevRow + 1); r <= Math.min(rows - 1, currRow); r++) {
        grid[c][r].activate(r === currRow);
      }
    }

    // Reset drop to top randomly after passing the bottom edge
    if (currRow >= rows && Math.random() > 0.975) {
      drops[c] = 0;
    }
  }
}

function draw() {
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);

  ctx.font = `bold ${fontSize}px monospace`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'center';

  for (let c = 0; c < columns; c++) {
    const x = offsetX + c * fontSize + fontSize / 2;

    for (let r = 0; r < rows; r++) {
      const cell = grid[c][r];
      if (cell.alpha <= 0) continue;

      const y = r * fontSize;
      const dist = pointer.isActive ? Math.hypot(x - pointer.x, y + fontSize / 2 - pointer.y) : Infinity;

      if (dist < 90) {
        ctx.fillStyle = `rgba(209, 250, 229, ${cell.alpha})`;
      } else if (cell.isHead) {
        ctx.fillStyle = `rgba(187, 247, 208, ${cell.alpha})`;
      } else {
        ctx.fillStyle = `rgba(0, 255, 65, ${cell.alpha})`;
      }

      ctx.fillText(cell.char, x, y);
    }
  }
}

function loop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 3000, 0.1);
  lastTime = timestamp;

  update(dt);
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener('resize', resize);
document.getElementById('action-btn')?.addEventListener('click', init);

resize();
init();
requestAnimationFrame((timestamp) => {
  lastTime = timestamp;
  loop(timestamp);
});
