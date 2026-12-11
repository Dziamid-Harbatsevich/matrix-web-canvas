const OPT_OUT_KEY = 'matrix-web-canvas-disabled';

const fallbackEl = document.getElementById('static-fallback');
const enableBtn = document.getElementById('enable-matrix-btn');
const footerToggleBtn = document.getElementById('toggle-effect-footer-btn');
const controlsBtn = document.getElementById('controls-btn');
const resetBtn = document.getElementById('reset-btn');
const yearEl = document.getElementById('copyright-year');

if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

function isOptedOut() {
  try {
    return localStorage.getItem(OPT_OUT_KEY) === 'true';
  } catch {
    return false;
  }
}

function setOptOut(value) {
  try {
    if (value) localStorage.setItem(OPT_OUT_KEY, 'true');
    else localStorage.removeItem(OPT_OUT_KEY);
  } catch {
    // Ignore storage restrictions
  }
}

function applyDisabledUI() {
  if (fallbackEl) fallbackEl.hidden = false;
  if (footerToggleBtn) footerToggleBtn.textContent = 'Enable Effect';
  if (controlsBtn) controlsBtn.hidden = true;
  if (resetBtn) resetBtn.hidden = true;
}

function applyEnabledUI() {
  if (fallbackEl) fallbackEl.hidden = true;
  if (footerToggleBtn) footerToggleBtn.textContent = 'Disable Effect';
  if (controlsBtn) controlsBtn.hidden = false;
  if (resetBtn) resetBtn.hidden = false;
}

async function bootMatrix() {
  applyEnabledUI();
  const { startMatrix } = await import('./engine.js');
  startMatrix({
    onDisable() {
      setOptOut(true);
      applyDisabledUI();
    }
  });
}

if (isOptedOut()) {
  applyDisabledUI();
} else {
  bootMatrix();
}

enableBtn?.addEventListener('click', () => {
  setOptOut(false);
  bootMatrix();
});

footerToggleBtn?.addEventListener('click', () => {
  if (isOptedOut()) {
    setOptOut(false);
    bootMatrix();
  } else {
    window.dispatchEvent(new CustomEvent('matrix:disable'));
  }
});
