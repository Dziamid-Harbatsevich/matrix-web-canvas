import { CONFIG } from './config.js';

export function createPointerController(canvas, getViewportSize, onCanvasInteract, signal) {
  const pointer = {
    x: 0,
    y: 0,
    isDown: false,
    isActive: false
  };

  let ripples = [];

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
    onCanvasInteract?.();

    const { width, height } = getViewportSize();
    ripples.push({
      x: pointer.x,
      y: pointer.y,
      radius: 0,
      maxRadius: Math.max(width, height) * 0.45,
      speed: CONFIG.rippleSpeed,
      strength: 1
    });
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

  function updateRipples(dt) {
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rip = ripples[i];
      rip.radius += rip.speed * dt;
      rip.strength = Math.max(0, 1 - rip.radius / rip.maxRadius);
      if (rip.strength <= 0) {
        ripples.splice(i, 1);
      }
    }
  }

  window.addEventListener('blur', () => {
    pointer.isDown = false;
    pointer.isActive = false;
  }, { signal });

  function reset() {
    const { width, height } = getViewportSize();
    pointer.x = width / 2;
    pointer.y = height / 2;
    ripples = [];
  }

  return {
    pointer,
    get ripples() { return ripples; },
    updateRipples,
    reset
  };
}
