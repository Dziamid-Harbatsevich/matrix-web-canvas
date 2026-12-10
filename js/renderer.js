import { CONFIG } from './config.js';

export function createRenderer(ctx) {
  return function draw({
    width,
    height,
    offsetX,
    fontSize,
    columns,
    rows,
    grid,
    columnSpeeds,
    theme,
    pointer,
    ripples
  }) {
    const hoverRadius = fontSize * 5.5;
    const maxRepel = fontSize * 0.85;
    const rippleBand = fontSize * 3.5;

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    ctx.font = `bold ${fontSize}px monospace`;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'center';

    for (let c = 0; c < columns; c++) {
      const baseX = offsetX + c * fontSize + fontSize / 2;

      const speedFactor = (columnSpeeds[c] - CONFIG.minColSpeed) / CONFIG.speedRange;
      const depthBrightness = 0.45 + speedFactor * 0.55;

      for (let r = 0; r < rows; r++) {
        const cell = grid[c][r];
        if (cell.alpha <= 0) continue;

        const baseY = r * fontSize;
        const centerY = baseY + fontSize / 2;

        let offsetDrawX = 0;
        let offsetDrawY = 0;
        let energy = 0;

        if (pointer.isActive) {
          const dx = baseX - pointer.x;
          const dy = centerY - pointer.y;
          const dist = Math.hypot(dx, dy);

          if (dist < hoverRadius && dist > 0.001) {
            const t = 1 - dist / hoverRadius;
            const falloff = t * t;
            const push = falloff * maxRepel * (pointer.isDown ? 1.5 : 1);

            offsetDrawX += (dx / dist) * push;
            offsetDrawY += (dy / dist) * push;
            energy = Math.max(energy, falloff);
          }
        }

        for (let i = 0; i < ripples.length; i++) {
          const rip = ripples[i];
          const rdx = baseX - rip.x;
          const rdy = centerY - rip.y;
          const rDist = Math.hypot(rdx, rdy);
          const bandDelta = Math.abs(rDist - rip.radius);

          if (bandDelta < rippleBand && rDist > 0.001) {
            const wave = (1 - bandDelta / rippleBand) * rip.strength;
            const wavePush = wave * fontSize * 0.7;

            offsetDrawX += (rdx / rDist) * wavePush;
            offsetDrawY += (rdy / rDist) * wavePush;
            energy = Math.max(energy, wave * 0.9);
          }
        }

        const baseColor = cell.isHead ? theme.head : theme.trail;
        const rCol = Math.round(baseColor[0] + (theme.hover[0] - baseColor[0]) * energy);
        const gCol = Math.round(baseColor[1] + (theme.hover[1] - baseColor[1]) * energy);
        const bCol = Math.round(baseColor[2] + (theme.hover[2] - baseColor[2]) * energy);

        const effectiveBrightness = depthBrightness + (1 - depthBrightness) * energy;
        const finalAlpha = cell.alpha * effectiveBrightness;

        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${finalAlpha})`;
        ctx.fillText(cell.char, baseX + offsetDrawX, baseY + offsetDrawY);
      }
    }
  };
}
