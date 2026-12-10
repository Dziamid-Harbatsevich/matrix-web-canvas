import { CONFIG } from './config.js';

export function randomChar() {
  return CONFIG.chars[Math.floor(Math.random() * CONFIG.chars.length)];
}

export function randomColumnSpeed() {
  return CONFIG.minColSpeed + Math.random() * CONFIG.speedRange;
}

export function createCell() {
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

      alpha = Math.max(0, alpha - CONFIG.fadeSpeed * dt);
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
