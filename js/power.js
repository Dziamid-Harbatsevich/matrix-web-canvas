export function createPowerManager(onPowerChange, signal) {
  const isMobileViewport = window.matchMedia('(max-width: 600px)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let isLowPowerDevice = Boolean(navigator.connection?.saveData);

  if ('getBattery' in navigator) {
    navigator.getBattery().then((battery) => {
      if (signal?.aborted) return;
      const syncBatteryState = () => {
        isLowPowerDevice = (!battery.charging && battery.level <= 0.2) || Boolean(navigator.connection?.saveData);
        onPowerChange?.();
      };
      syncBatteryState();
      battery.addEventListener('levelchange', syncBatteryState, { signal });
      battery.addEventListener('chargingchange', syncBatteryState, { signal });
    }).catch(() => {
      // Ignore if blocked by browser privacy policy
    });
  }

  return {
    isMobileViewport,
    prefersReducedMotion,
    get isLowPowerDevice() { return isLowPowerDevice; },

    getEffectiveDpr() {
      const rawDpr = window.devicePixelRatio || 1;
      if (isLowPowerDevice) return 1;
      if (isMobileViewport) return Math.min(rawDpr, 1.5);
      return Math.min(rawDpr, 2);
    },

    getMinFrameInterval(isInteracting) {
      const throttleTo30Fps = (isMobileViewport || isLowPowerDevice) && !isInteracting;
      return throttleTo30Fps ? 32 : 0;
    }
  };
}
