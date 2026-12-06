/**
 * Background removal for product photos, with no outside service.
 *
 * Shop photos are usually taken on a plain backdrop (white sweep, table,
 * wall). The backdrop touches the photo's edges, so we learn its colours from
 * the border, then flood inwards from the edges through pixels that match it.
 * Gradual shading is followed step by step, and edge pixels get partial
 * transparency so outlines stay smooth. Busy backgrounds are detected and
 * left alone rather than cut badly.
 *
 * Works on raw RGBA pixels, so the same code runs in the browser (canvas)
 * and in Node (sharp) for the catalogue's own photos.
 */

export type RemoveResult = {
  /** New RGBA pixels (same size as the input). */
  data: Uint8ClampedArray;
  /** False when the background was too busy to remove safely. */
  removed: boolean;
  /** Share of the picture that became transparent, 0–1. */
  cleared: number;
  /** Tight box around the product, for trimming. */
  box: { x: number; y: number; w: number; h: number };
  reason?: "busy" | "nothing";
};

export type RemoveOptions = {
  /** How different a colour may be from the backdrop and still count as backdrop. 10–60. */
  tolerance?: number;
};

// Perceptual-ish colour distance (weighted RGB, "redmean").
function dist(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number) {
  const rm = (r1 + r2) / 2;
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt((2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db) / 3;
}

export function removeBackground(src: Uint8ClampedArray | Uint8Array, w: number, h: number, opts: RemoveOptions = {}): RemoveResult {
  const tol = opts.tolerance ?? 28;
  const n = w * h;
  const out = new Uint8ClampedArray(src);
  const full = { x: 0, y: 0, w, h };

  // 1. Learn the backdrop from a band around the border.
  const band = Math.max(2, Math.round(Math.min(w, h) * 0.02));
  const samples: number[] = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (x >= band && x < w - band && y >= band && y < h - band) continue;
      const i = (y * w + x) * 4;
      if (src[i + 3] < 16) continue; // already transparent
      samples.push(i);
    }
  }
  if (!samples.length) return { data: out, removed: false, cleared: 0, box: full, reason: "nothing" };

  // Cluster border colours into a few backdrop tones (handles two-tone sweeps).
  type Tone = { r: number; g: number; b: number; n: number };
  const tones: Tone[] = [];
  for (const i of samples) {
    const r = src[i], g = src[i + 1], b = src[i + 2];
    let best: Tone | null = null;
    let bd = 1e9;
    for (const t of tones) {
      const d = dist(r, g, b, t.r, t.g, t.b);
      if (d < bd) {
        bd = d;
        best = t;
      }
    }
    if (best && bd < tol * 1.2) {
      best.r += (r - best.r) / (best.n + 1);
      best.g += (g - best.g) / (best.n + 1);
      best.b += (b - best.b) / (best.n + 1);
      best.n++;
    } else if (tones.length < 24) {
      tones.push({ r, g, b, n: 1 });
    }
  }
  tones.sort((a, b) => b.n - a.n);
  // The backdrop: the main tones that together cover most of the border.
  const bg: Tone[] = [];
  let covered = 0;
  for (const t of tones) {
    if (covered / samples.length >= 0.85 || bg.length >= 3) break;
    bg.push(t);
    covered += t.n;
  }
  if (covered / samples.length < 0.7) return { data: out, removed: false, cleared: 0, box: full, reason: "busy" };

  const nearBg = (r: number, g: number, b: number) => {
    let d = 1e9;
    for (const t of bg) d = Math.min(d, dist(r, g, b, t.r, t.g, t.b));
    return d;
  };

  // 2. Edge strength at every pixel: the largest colour jump to a neighbour.
  //    The flood will not cross strong edges, so a white product on a white
  //    sweep keeps its outline instead of leaking away.
  const grad = new Float32Array(n);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const i = p * 4;
      let g = 0;
      if (x < w - 1) g = Math.max(g, dist(src[i], src[i + 1], src[i + 2], src[i + 4], src[i + 5], src[i + 6]));
      if (y < h - 1) {
        const j = i + w * 4;
        g = Math.max(g, dist(src[i], src[i + 1], src[i + 2], src[j], src[j + 1], src[j + 2]));
      }
      if (x > 0) g = Math.max(g, dist(src[i], src[i + 1], src[i + 2], src[i - 4], src[i - 3], src[i - 2]));
      if (y > 0) {
        const j = i - w * 4;
        g = Math.max(g, dist(src[i], src[i + 1], src[i + 2], src[j], src[j + 1], src[j + 2]));
      }
      grad[p] = g;
    }
  }
  const edgeLimit = tol * 0.42;

  // 3. Flood inwards from every border pixel that looks like backdrop.
  const isBg = new Uint8Array(n);
  const queue = new Int32Array(n);
  let qh = 0;
  let qt = 0;
  const push = (p: number) => {
    isBg[p] = 1;
    queue[qt++] = p;
  };
  const seed = (p: number) => {
    const i = p * 4;
    if (!isBg[p] && (src[i + 3] < 16 || nearBg(src[i], src[i + 1], src[i + 2]) < tol)) push(p);
  };
  for (let x = 0; x < w; x++) {
    seed(x);
    seed((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    seed(y * w);
    seed(y * w + w - 1);
  }
  const step = tol * 0.35; // small steps follow soft shading and gradients
  while (qh < qt) {
    const p = queue[qh++];
    const x = p % w;
    const y = (p - x) / w;
    const i = p * 4;
    const r0 = src[i], g0 = src[i + 1], b0 = src[i + 2];
    const nb = [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1];
    for (const q of nb) {
      if (q < 0 || isBg[q]) continue;
      const j = q * 4;
      if (src[j + 3] < 16) {
        push(q);
        continue;
      }
      const r = src[j], g = src[j + 1], b = src[j + 2];
      const dBg = nearBg(r, g, b);
      // Stop at outlines, even faint ones, and only follow gentle shading.
      if (grad[q] > edgeLimit) continue;
      if (dBg < tol || (dBg < tol * 1.6 && dist(r, g, b, r0, g0, b0) < step)) push(q);
    }
  }

  // 4. Check the result: the product should be one solid piece (plus small
  //    parts like cables). Many scattered pieces mean the photo was too busy.
  const comp = new Int32Array(n).fill(-1);
  const sizes: number[] = [];
  for (let p0 = 0; p0 < n; p0++) {
    if (isBg[p0] || comp[p0] >= 0) continue;
    const id = sizes.length;
    let size = 0;
    qh = 0;
    qt = 0;
    queue[qt++] = p0;
    comp[p0] = id;
    while (qh < qt) {
      const p = queue[qh++];
      size++;
      const x = p % w;
      const y = (p - x) / w;
      const nb = [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1];
      for (const q of nb) {
        if (q >= 0 && !isBg[q] && comp[q] < 0) {
          comp[q] = id;
          queue[qt++] = q;
        }
      }
    }
    sizes.push(size);
  }
  const fgTotal = sizes.reduce((a, b) => a + b, 0);
  const largest = Math.max(0, ...sizes);
  if (!fgTotal || largest / n < 0.03) return { data: new Uint8ClampedArray(src), removed: false, cleared: 0, box: full, reason: "busy" };
  // Keep the main piece and any sizeable parts; drop specks.
  const keep = sizes.map((sz) => sz >= Math.max(largest * 0.04, 60));
  const kept = sizes.reduce((a, sz, k) => a + (keep[k] ? sz : 0), 0);
  if (largest / kept < 0.72 || sizes.filter((sz, k) => keep[k] && sz < largest).length > 6) {
    return { data: new Uint8ClampedArray(src), removed: false, cleared: 0, box: full, reason: "busy" };
  }
  for (let p = 0; p < n; p++) if (!isBg[p] && !keep[comp[p]]) isBg[p] = 1;

  // 5. Write alpha, softening the outline.
  let cleared = 0;
  for (let p = 0; p < n; p++) {
    const i = p * 4;
    if (isBg[p]) {
      out[i + 3] = 0;
      cleared++;
      continue;
    }
    const x = p % w;
    const y = (p - x) / w;
    const edge = (x > 0 && isBg[p - 1]) || (x < w - 1 && isBg[p + 1]) || (y > 0 && isBg[p - w]) || (y < h - 1 && isBg[p + w]);
    if (edge) {
      const d = nearBg(src[i], src[i + 1], src[i + 2]);
      const a = Math.max(0, Math.min(1, (d - tol * 0.6) / (tol * 1.6)));
      out[i + 3] = Math.round(src[i + 3] * Math.max(0.35, a));
    }
  }
  const share = cleared / n;
  if (share < 0.04) return { data: new Uint8ClampedArray(src), removed: false, cleared: 0, box: full, reason: "nothing" };
  if (share > 0.95) return { data: new Uint8ClampedArray(src), removed: false, cleared: 0, box: full, reason: "busy" };

  // 6. Tight box around what is left.
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (out[(y * w + x) * 4 + 3] > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  const box = maxX < 0 ? full : { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
  return { data: out, removed: true, cleared: share, box };
}
