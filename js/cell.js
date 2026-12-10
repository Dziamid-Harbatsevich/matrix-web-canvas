import { CONFIG } from './config.js';

export function randomCharIndex() {
  return Math.floor(Math.random() * CONFIG.chars.length);
}

export function randomColumnSpeed() {
  return CONFIG.minColSpeed + Math.random() * CONFIG.speedRange;
}

// Skewed cubic curve: rare fast flickers (~0.36s) vs mostly steady glyphs (up to ~16.5s)
function rollMutationDelay() {
  return 0.36 + Math.pow(Math.random(), 3) * 16.5;
}

export function createGridState(cols, rows, prevState = null) {
  const size = cols * rows;
  const charIndices = new Uint16Array(size);
  const alphas = new Float32Array(size);
  const mutateTimers = new Float32Array(size);
  const isHead = new Uint8Array(size);

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const idx = c * rows + r;

      if (prevState && c < prevState.cols && r < prevState.rows) {
        const prevIdx = c * prevState.rows + r;
        charIndices[idx] = prevState.charIndices[prevIdx];
        alphas[idx] = prevState.alphas[prevIdx];
        mutateTimers[idx] = prevState.mutateTimers[prevIdx];
        isHead[idx] = prevState.isHead[prevIdx];
      } else {
        charIndices[idx] = randomCharIndex();
        alphas[idx] = 0;
        mutateTimers[idx] = rollMutationDelay();
        isHead[idx] = 0;
      }
    }
  }

  return {
    cols,
    rows,
    charIndices,
    alphas,
    mutateTimers,
    isHead,

    activate(col, row, asHead = false) {
      const idx = col * rows + row;
      if (alphas[idx] <= 0) {
        charIndices[idx] = randomCharIndex();
        mutateTimers[idx] = rollMutationDelay();
      }
      alphas[idx] = 1;
      isHead[idx] = asHead ? 1 : 0;
    },

    updateColumn(col, dt, activeHeadRow) {
      const offset = col * rows;
      const fadeStep = CONFIG.fadeSpeed * dt;
      const charCount = CONFIG.chars.length;

      for (let r = 0; r < rows; r++) {
        const idx = offset + r;
        const a = alphas[idx];
        if (a <= 0) continue;

        const nextAlpha = a - fadeStep;
        if (nextAlpha <= 0) {
          alphas[idx] = 0;
          isHead[idx] = 0;
          continue;
        }

        alphas[idx] = nextAlpha;
        if (r !== activeHeadRow) isHead[idx] = 0;

        const nextTimer = mutateTimers[idx] - dt;
        if (nextTimer <= 0) {
          charIndices[idx] = Math.floor(Math.random() * charCount);
          mutateTimers[idx] = rollMutationDelay();
        } else {
          mutateTimers[idx] = nextTimer;
        }
      }
    }
  };
}
