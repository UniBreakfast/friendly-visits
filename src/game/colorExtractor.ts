export interface ExtractedPalette {
  /** Combined dominant and perceptually distant detail colors, sorted by hue (neutrals light-to-dark at the end). */
  colors: string[];
}

interface ColorBin {
  rSum: number;
  gSum: number;
  bSum: number;
  count: number;
}

interface WeightedRgb {
  r: number;
  g: number;
  b: number;
  count: number;
}

function toHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`.toUpperCase();
}

/** Perceptual weighted RGB distance (Redmean approximation). */
function colorDistance(a: WeightedRgb, b: WeightedRgb): number {
  const rMean = (a.r + b.r) * 0.5;
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return Math.sqrt(
    (2 + rMean / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rMean) / 256) * db * db
  );
}

function rgbToHue(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const l = (max + min) * 0.5;
  if (d === 0) return { h: 0, s: 0, l };
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
  else if (max === gn) h = ((bn - rn) / d + 2) / 6;
  else h = ((rn - gn) / d + 4) / 6;
  return { h, s, l };
}

/**
 * Extracts a rich two-tier palette from raw RGBA image pixels:
 * - `dominant`: most common distinct shades (broad regions, fur, clothing, backdrop)
 * - `accents`: perceptually distant colors from smaller details (berries, bows, leaves, highlights)
 */
export function extractColorsFromRgba(
  data: Uint8ClampedArray,
  maxDominant = 28,
  maxAccents = 20
): ExtractedPalette {
  const bins = new Map<number, ColorBin>();

  // 5-bit per channel quantization (32x32x32)
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 180) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    const existing = bins.get(key);
    if (existing) {
      existing.rSum += r;
      existing.gSum += g;
      existing.bSum += b;
      existing.count += 1;
    } else {
      bins.set(key, { rSum: r, gSum: g, bSum: b, count: 1 });
    }
  }

  const allBins: WeightedRgb[] = [];
  for (const bin of bins.values()) {
    allBins.push({
      r: bin.rSum / bin.count,
      g: bin.gSum / bin.count,
      b: bin.bSum / bin.count,
      count: bin.count,
    });
  }
  allBins.sort((a, b) => b.count - a.count);

  // Stage 1: statistically dominant distinct shades
  const dominantRgb: WeightedRgb[] = [];
  const DOMINANT_MIN_DIST = 34;

  for (const cand of allBins) {
    if (dominantRgb.length >= maxDominant) break;
    if (dominantRgb.some((picked) => colorDistance(cand, picked) < DOMINANT_MIN_DIST)) {
      continue;
    }
    dominantRgb.push(cand);
  }

  // Stage 2: farthest-point sampling for distinct small-detail accent colors
  const accentCandidates = allBins.filter((b) => b.count >= 3);
  const pool = accentCandidates.length >= maxAccents ? accentCandidates : allBins;
  const chosenAll: WeightedRgb[] = [...dominantRgb];
  const accentsRgb: WeightedRgb[] = [];
  const ACCENT_MIN_DIST = 30;

  while (accentsRgb.length < maxAccents) {
    let best: WeightedRgb | null = null;
    let bestScore = -1;

    for (const cand of pool) {
      let minDist = Infinity;
      for (const picked of chosenAll) {
        const d = colorDistance(cand, picked);
        if (d < minDist) minDist = d;
      }
      if (minDist < ACCENT_MIN_DIST) continue;
      // Gently favor real small-detail clusters over single-pixel compression specks
      const weight = 0.72 + Math.min(0.45, Math.log2(cand.count + 1) * 0.065);
      const score = minDist * weight;
      if (score > bestScore) {
        bestScore = score;
        best = cand;
      }
    }

    if (!best) break;
    accentsRgb.push(best);
    chosenAll.push(best);
  }

  // Combine all dominant and distinct accent shades together and sort by hue
  const combinedRgb: WeightedRgb[] = [...dominantRgb, ...accentsRgb];
  combinedRgb.sort((a, b) => {
    const ha = rgbToHue(a.r, a.g, a.b);
    const hb = rgbToHue(b.r, b.g, b.b);
    const aNeutral = ha.s < 0.12 ? 1 : 0;
    const bNeutral = hb.s < 0.12 ? 1 : 0;
    if (aNeutral !== bNeutral) return aNeutral - bNeutral;
    if (aNeutral === 1) return hb.l - ha.l;
    const hueDiff = ha.h - hb.h;
    if (Math.abs(hueDiff) > 0.015) return hueDiff;
    return hb.l - ha.l;
  });

  const seen = new Set<string>();
  const colors: string[] = [];
  for (const c of combinedRgb) {
    const hex = toHex(c.r, c.g, c.b);
    if (!seen.has(hex)) {
      seen.add(hex);
      colors.push(hex);
    }
  }

  return { colors };
}

const paletteCache = new Map<string, ExtractedPalette>();

export function loadExtractedPalette(imageUrl: string): Promise<ExtractedPalette> {
  const cached = paletteCache.get(imageUrl);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const maxSide = 160;
        const nw = img.naturalWidth || maxSide;
        const nh = img.naturalHeight || maxSide;
        const scale = Math.min(1, maxSide / Math.max(nw, nh));
        const w = Math.max(1, Math.round(nw * scale));
        const h = Math.max(1, Math.round(nh * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const { data } = ctx.getImageData(0, 0, w, h);
        const palette = extractColorsFromRgba(data);
        paletteCache.set(imageUrl, palette);
        resolve(palette);
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('Failed to load illustration'));
    img.src = imageUrl;
  });
}
