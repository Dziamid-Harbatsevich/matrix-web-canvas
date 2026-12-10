import { SPEED_PRESETS, DENSITY_PRESETS, THEMES } from './config.js';

export function initHud({
  initialSpeedIndex = 0,
  initialDensityIndex = 0,
  onDensityChange,
  onReset,
  onRedraw,
  onScreenshot
}) {
  let speedIndex = initialSpeedIndex;
  let densityIndex = initialDensityIndex;
  let themeIndex = 0;
  let isPaused = false;
  let isStatsVisible = false;
  let lastTriggerBtn = null;

  const aboutBtn = document.getElementById('about-btn');
  const controlsBtn = document.getElementById('controls-btn');
  const privacyBtn = document.getElementById('privacy-btn');
  const resetBtn = document.getElementById('reset-btn');

  const aboutPanel = document.getElementById('about-panel');
  const controlsPanel = document.getElementById('controls-panel');
  const privacyPanel = document.getElementById('privacy-panel');

  const speedBtn = document.getElementById('speed-btn');
  const densityBtn = document.getElementById('density-btn');
  const themeBtn = document.getElementById('theme-btn');
  const pauseBtn = document.getElementById('pause-btn');
  const statsBtn = document.getElementById('stats-btn');
  const statsHud = document.getElementById('stats-hud');
  const screenshotBtn = document.getElementById('screenshot-btn');
  const defaultsBtn = document.getElementById('defaults-btn');

  const copyrightYearEl = document.getElementById('copyright-year');
  if (copyrightYearEl) {
    copyrightYearEl.textContent = String(new Date().getFullYear());
  }

  function syncControlLabels() {
    if (speedBtn) {
      speedBtn.textContent = SPEED_PRESETS[speedIndex].label;
    }
    if (densityBtn) {
      densityBtn.textContent = DENSITY_PRESETS[densityIndex].label;
    }
    if (themeBtn) {
      themeBtn.textContent = THEMES[themeIndex].name;
    }
    if (pauseBtn) {
      pauseBtn.textContent = isPaused ? 'Resume' : 'Pause';
      pauseBtn.setAttribute('aria-pressed', String(isPaused));
    }
    if (statsBtn) {
      statsBtn.textContent = isStatsVisible ? 'On' : 'Off';
      statsBtn.setAttribute('aria-pressed', String(isStatsVisible));
    }
    if (statsHud) {
      statsHud.hidden = !isStatsVisible;
    }
  }

  syncControlLabels();

  function closeAllPanels(restoreFocus = false) {
    if (aboutPanel) aboutPanel.hidden = true;
    if (controlsPanel) controlsPanel.hidden = true;
    if (privacyPanel) privacyPanel.hidden = true;
    aboutBtn?.setAttribute('aria-expanded', 'false');
    controlsBtn?.setAttribute('aria-expanded', 'false');
    privacyBtn?.setAttribute('aria-expanded', 'false');

    if (restoreFocus && lastTriggerBtn) {
      lastTriggerBtn.focus();
    }
    lastTriggerBtn = null;
  }

  function togglePanel(panel, triggerBtn) {
    if (!panel || !triggerBtn) return;
    const willOpen = panel.hidden;
    closeAllPanels(false);
    if (willOpen) {
      panel.hidden = false;
      triggerBtn.setAttribute('aria-expanded', 'true');
      lastTriggerBtn = triggerBtn;
    }
  }

  function togglePause() {
    isPaused = !isPaused;
    syncControlLabels();
  }

  function restoreDefaults() {
    const densityChanged = densityIndex !== initialDensityIndex;

    speedIndex = initialSpeedIndex;
    densityIndex = initialDensityIndex;
    themeIndex = 0;
    isPaused = false;
    isStatsVisible = false;

    syncControlLabels();

    if (densityChanged) {
      onDensityChange(DENSITY_PRESETS[densityIndex].size);
    }
    onRedraw();
  }

  aboutBtn?.addEventListener('click', () => togglePanel(aboutPanel, aboutBtn));
  controlsBtn?.addEventListener('click', () => togglePanel(controlsPanel, controlsBtn));
  privacyBtn?.addEventListener('click', () => togglePanel(privacyPanel, privacyBtn));

  document.querySelectorAll('[data-close-panel]').forEach((btn) => {
    btn.addEventListener('click', () => closeAllPanels(true));
  });

  speedBtn?.addEventListener('click', () => {
    speedIndex = (speedIndex + 1) % SPEED_PRESETS.length;
    speedBtn.textContent = SPEED_PRESETS[speedIndex].label;
  });

  densityBtn?.addEventListener('click', () => {
    densityIndex = (densityIndex + 1) % DENSITY_PRESETS.length;
    const preset = DENSITY_PRESETS[densityIndex];
    densityBtn.textContent = preset.label;
    onDensityChange(preset.size);
    if (isPaused) onRedraw();
  });

  themeBtn?.addEventListener('click', () => {
    themeIndex = (themeIndex + 1) % THEMES.length;
    themeBtn.textContent = THEMES[themeIndex].name;
    if (isPaused) onRedraw();
  });

  pauseBtn?.addEventListener('click', togglePause);

  statsBtn?.addEventListener('click', () => {
    isStatsVisible = !isStatsVisible;
    syncControlLabels();
  });

  screenshotBtn?.addEventListener('click', () => {
    onScreenshot?.();
    const originalLabel = screenshotBtn.textContent;
    screenshotBtn.textContent = 'Saved!';
    setTimeout(() => {
      screenshotBtn.textContent = originalLabel;
    }, 1200);
  });

  defaultsBtn?.addEventListener('click', () => {
    restoreDefaults();
    const originalLabel = defaultsBtn.textContent;
    defaultsBtn.textContent = 'Restored!';
    setTimeout(() => {
      defaultsBtn.textContent = originalLabel;
    }, 1200);
  });

  resetBtn?.addEventListener('click', () => {
    onReset();
    if (isPaused) onRedraw();
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && document.activeElement?.tagName !== 'BUTTON') {
      e.preventDefault();
      togglePause();
    } else if (e.code === 'Escape' && lastTriggerBtn) {
      closeAllPanels(true);
    }
  });

  return {
    get speed() { return SPEED_PRESETS[speedIndex].value; },
    get fontSize() { return DENSITY_PRESETS[densityIndex].size; },
    get theme() { return THEMES[themeIndex]; },
    get isPaused() { return isPaused; },
    get isStatsVisible() { return isStatsVisible; },
    updateStats(fps, workMs, activeCells) {
      if (statsHud && isStatsVisible) {
        statsHud.textContent = `${fps} FPS · ${workMs.toFixed(2)} ms · ${activeCells} cells`;
      }
    },
    closeAllPanels: () => closeAllPanels(false)
  };
}
