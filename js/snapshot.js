export function syncSocialMetaUrls() {
  const pageUrl = new URL('./', window.location.href).href;
  const imageUrl = new URL('./og-preview.png', window.location.href).href;

  document.querySelector('meta[property="og:url"]')?.setAttribute('content', pageUrl);
  document.querySelector('meta[property="og:image"]')?.setAttribute('content', imageUrl);
  document.querySelector('meta[name="twitter:image"]')?.setAttribute('content', imageUrl);
}

export function captureOgPreview(sourceCanvas, renderFreshFrame) {
  renderFreshFrame();

  const targetW = 1200;
  const targetH = 630;
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = targetW;
  exportCanvas.height = targetH;

  const exportCtx = exportCanvas.getContext('2d', { alpha: false });
  exportCtx.fillStyle = '#000000';
  exportCtx.fillRect(0, 0, targetW, targetH);

  const srcRatio = sourceCanvas.width / sourceCanvas.height;
  const dstRatio = targetW / targetH;
  let sx = 0, sy = 0, sw = sourceCanvas.width, sh = sourceCanvas.height;

  if (srcRatio > dstRatio) {
    sw = sourceCanvas.height * dstRatio;
    sx = (sourceCanvas.width - sw) / 2;
  } else {
    sh = sourceCanvas.width / dstRatio;
    sy = (sourceCanvas.height - sh) / 2;
  }

  exportCtx.drawImage(sourceCanvas, sx, sy, sw, sh, 0, 0, targetW, targetH);

  const link = document.createElement('a');
  link.download = 'og-preview.png';
  link.href = exportCanvas.toDataURL('image/png');
  link.click();
}
