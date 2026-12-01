/** Visible (non-transparent) bounds of an image, as fractions of its own box. Cached per image. */
export type Bounds = { x: number; y: number; w: number; h: number };
const cache = new WeakMap<CanvasImageSource, Bounds>();
const byUrl = new Map<string, Promise<{ bounds: Bounds; iw: number; ih: number }>>();

export function artBounds(img: HTMLImageElement): Bounds {
  const hit = cache.get(img); if (hit) return hit;
  const n = 128, c = document.createElement('canvas'); c.width = c.height = n;
  const x = c.getContext('2d', { willReadFrequently: true })!;
  x.drawImage(img, 0, 0, n, n);
  const d = x.getImageData(0, 0, n, n).data;
  let x0 = n, y0 = n, x1 = -1, y1 = -1;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (d[(j * n + i) * 4 + 3] > 16) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
  const b = x1 < 0 ? { x: 0, y: 0, w: 1, h: 1 } : { x: x0 / n, y: y0 / n, w: (x1 + 1 - x0) / n, h: (y1 + 1 - y0) / n };
  cache.set(img, b); return b;
}

export function artBoundsOf(url: string) {
  let p = byUrl.get(url);
  if (!p) {
    p = new Promise((res, rej) => { const i = new Image(); i.onload = () => res({ bounds: artBounds(i), iw: i.naturalWidth || 1, ih: i.naturalHeight || 1 }); i.onerror = rej; i.src = url; });
    byUrl.set(url, p);
  }
  return p;
}
