// Reads a team code from a picture on this device (nothing is uploaded):
// first the code saved inside the site's own PNG, then the QR code in the
// bottom-right corner (re-shared or cropped pictures lose the saved code).
import { readCode } from './pngText.js';

// The browser's own QR reader where there is one, else jsQR (Apache 2.0) from the CDN.
const JSQR = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';
let loading = null;
const loadJsQR = () =>
  window.jsQR
    ? Promise.resolve(window.jsQR)
    : (loading ??= new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = JSQR;
        s.onload = () => resolve(window.jsQR);
        s.onerror = () => {
          loading = null;
          reject(new Error('qr'));
        };
        document.head.appendChild(s);
      }));

async function readQR(bitmap) {
  if ('BarcodeDetector' in window) {
    try {
      const found = await new window.BarcodeDetector({ formats: ['qr_code'] }).detect(bitmap);
      if (found[0]?.rawValue) return found[0].rawValue;
    } catch {
      /* fall back to jsQR */
    }
  }
  const jsQR = await loadJsQR().catch(() => null);
  if (!jsQR) return null;
  for (const [x0, y0] of [
    [0.7, 0.6],
    [0, 0],
  ]) {
    const sw = bitmap.width * (1 - x0);
    const sh = bitmap.height * (1 - y0);
    const k = Math.min(2, 1400 / Math.max(sw, sh));
    const c = document.createElement('canvas');
    c.width = Math.round(sw * k);
    c.height = Math.round(sh * k);
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(bitmap, bitmap.width * x0, bitmap.height * y0, sw, sh, 0, 0, c.width, c.height);
    const img = ctx.getImageData(0, 0, c.width, c.height);
    const r = jsQR(img.data, img.width, img.height);
    if (r?.data) return r.data;
  }
  return null;
}

/** { code, exact } from a picture file, or null. */
export async function codeFromImage(file) {
  const saved = await readCode(file).catch(() => null);
  if (saved) return { code: saved, exact: true };
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return null;
  const text = await readQR(bitmap);
  return text ? { code: text, exact: false } : null;
}
