const main = document.querySelector('main');
const canvas = main.querySelector('canvas') || main.appendChild(document.createElement('canvas'));
const ctx = canvas.getContext('2d');

let width = 0;
let height = 0;
let lastTime = 0;

// Matrix configuration
const fontSize = 16;
const chars = 'アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
let columns = 0;
let drops = [];

const pointer = {
  x: 0,
  y: 0,
  isDown: false,
  isActive: false
};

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

  // Recalculate columns while preserving existing drops on resize
  const newColumns = Math.ceil(width / fontSize);
  const newDrops = new Array(newColumns);

  for (let i = 0; i < newColumns; i++) {
    newDrops[i] = i < drops.length ? drops[i] : Math.random() * -(height / fontSize);
  }

  columns = newColumns;
  drops = newDrops;

  // Fill solid black background on initial load or resize
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);
}

function init() {
  pointer.x = width / 2;
  pointer.y = height / 2;

  columns = Math.ceil(width / fontSize);
  drops = Array.from({ length: columns }, () => Math.random() * -(height / fontSize));

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);
}

function update(dt) {
  const baseSpeed = pointer.isDown ? 36 : 18; // Rows per second (hold click/touch for hyper-speed)

  for (let i = 0; i < columns; i++) {
    drops[i] += baseSpeed * dt;

    // Reset drop to top randomly after passing the bottom edge
    if (drops[i] * fontSize > height && Math.random() > 0.975) {
      drops[i] = 0;
    }
  }
}

function draw() {
  // Semi-transparent black overlay creates the fading trail effect
  ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
  ctx.fillRect(0, 0, width, height);

  ctx.font = `bold ${fontSize}px monospace`;
  ctx.textBaseline = 'top';

  for (let i = 0; i < columns; i++) {
    const x = i * fontSize;
    const y = Math.floor(drops[i]) * fontSize;

    if (y < -fontSize) continue;

    const char = chars[Math.floor(Math.random() * chars.length)];

    // Highlight characters near the pointer in bright white-green
    const dx = x - pointer.x;
    const dy = y - pointer.y;
    const dist = Math.hypot(dx, dy);

    if (pointer.isActive && dist < 90) {
      ctx.fillStyle = '#d1fae5';
    } else if (Math.random() > 0.92) {
      ctx.fillStyle = '#86efac'; // Occasional bright leading glint
    } else {
      ctx.fillStyle = '#00ff41'; // Classic Matrix green
    }

    ctx.fillText(char, x, y);
  }
}

function loop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 2000, 0.1);
  lastTime = timestamp;

  update(dt);
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener('resize', resize);
document.getElementById('reset-btn')?.addEventListener('click', init);

resize();
init();
requestAnimationFrame((timestamp) => {
  lastTime = timestamp;
  loop(timestamp);
});
