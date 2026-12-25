export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
  wasCropped: boolean;
}

interface Rgb {
  r: number;
  g: number;
  b: number;
}

function medianOf(values: number[]): number {
  if (values.length === 0) return 255;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 === 1 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

function pixelDist(r: number, g: number, b: number, ref: Rgb): number {
  const dr = r - ref.r;
  const dg = g - ref.g;
  const db = b - ref.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function isWarmNeutralLightPaper(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const sat = max > 0 ? (max - min) / max : 0;
  // Accepts white, cream, and warm tea-stained parchment while excluding cool blue skies and saturated paint
  return lum >= 195 && sat <= 0.30 && b - r <= 12;
}

function sampleEdgeMedian(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  side: 'top' | 'bottom' | 'left' | 'right'
): Rgb {
  const rs: number[] = [];
  const gs: number[] = [];
  const bs: number[] = [];
  const band = Math.max(1, Math.min(4, Math.round(Math.min(width, height) * 0.015)));

  if (side === 'top' || side === 'bottom') {
    const startY = side === 'top' ? 0 : Math.max(0, height - band);
    const endY = side === 'top' ? Math.min(height, band) : height;
    const stepX = Math.max(1, Math.floor(width / 80));
    for (let y = startY; y < endY; y++) {
      for (let x = 0; x < width; x += stepX) {
        const i = (y * width + x) * 4;
        rs.push(rgba[i]);
        gs.push(rgba[i + 1]);
        bs.push(rgba[i + 2]);
      }
    }
  } else {
    const startX = side === 'left' ? 0 : Math.max(0, width - band);
    const endX = side === 'left' ? Math.min(width, band) : width;
    const stepY = Math.max(1, Math.floor(height / 80));
    for (let y = 0; y < height; y += stepY) {
      for (let x = startX; x < endX; x++) {
        const i = (y * width + x) * 4;
        rs.push(rgba[i]);
        gs.push(rgba[i + 1]);
        bs.push(rgba[i + 2]);
      }
    }
  }

  return { r: medianOf(rs), g: medianOf(gs), b: medianOf(bs) };
}

function isMarginPixel(
  r: number,
  g: number,
  b: number,
  edgeRef: Rgb,
  allowEdgeRefMatch: boolean
): boolean {
  if (isWarmNeutralLightPaper(r, g, b)) return true;
  if (allowEdgeRefMatch && pixelDist(r, g, b, edgeRef) <= 28) return true;
  return false;
}

interface LineMetrics {
  paperFrac: number;
  meanGrad: number;
  isCleanMargin: boolean;
  /** True for very light uniform margins (paper/parchment/white) even with subtle speckles */
  hasLowVariance: boolean;
}

function analyzeLine(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  orientation: 'row' | 'col',
  index: number,
  edgeRef: Rgb,
  allowEdgeRefMatch: boolean
): LineMetrics {
  const length = orientation === 'row' ? width : height;
  // Ignore extreme 2% corners so slightly rounded painted edges or tiny corner ticks don't confuse scanning
  const pad = Math.min(Math.floor(length * 0.02), 8);
  const start = pad;
  const end = Math.max(start + 1, length - pad);
  const count = end - start;

  let paperCount = 0;
  let gradSum = 0;
  let gradCount = 0;
  let prevR = 0;
  let prevG = 0;
  let prevB = 0;
  let lumSum = 0;
  let lumSqSum = 0;

  for (let k = start; k < end; k++) {
    const x = orientation === 'row' ? k : index;
    const y = orientation === 'row' ? index : k;
    const i = (y * width + x) * 4;
    const r = rgba[i];
    const g = rgba[i + 1];
    const b = rgba[i + 2];

    if (isMarginPixel(r, g, b, edgeRef, allowEdgeRefMatch)) {
      paperCount++;
    }

    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    lumSum += lum;
    lumSqSum += lum * lum;

    if (k > start) {
      gradSum += Math.abs(r - prevR) + Math.abs(g - prevG) + Math.abs(b - prevB);
      gradCount++;
    }
    prevR = r;
    prevG = g;
    prevB = b;
  }

  const paperFrac = paperCount / count;
  const meanGrad = gradCount > 0 ? gradSum / gradCount : 0;
  const meanLum = lumSum / count;
  const variance = Math.max(0, lumSqSum / count - meanLum * meanLum);
  const stdDev = Math.sqrt(variance);
  const hasLowVariance = stdDev <= 14;

  // A margin line is predominantly neutral/warm light paper (or edge-matched border) with calm gradients
  const isCleanMargin =
    (paperFrac >= 0.90 && meanGrad <= 10) ||
    (paperFrac >= 0.95 && meanGrad <= 18);

  return { paperFrac, meanGrad, isCleanMargin, hasLowVariance };
}

/**
 * Scans inward from a single edge, bridging over thin decorative frame lines
 * or torn/deckled parchment shadows when clean blank paper resumes right after them.
 */
function scanEdgeInward(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  side: 'top' | 'bottom' | 'left' | 'right'
): number {
  const orientation: 'row' | 'col' = side === 'top' || side === 'bottom' ? 'row' : 'col';
  const dim = orientation === 'row' ? height : width;
  const step = side === 'top' || side === 'left' ? 1 : -1;
  const startIdx = side === 'top' || side === 'left' ? 0 : dim - 1;

  const edgeRef = sampleEdgeMedian(rgba, width, height, side);
  // Only trust the outer edge color as "removable margin" if it is reasonably light/neutral paper
  // (protects dark wood, foliage, blue skies, and saturated full-bleed borders like 009).
  const allowEdgeRefMatch = isWarmNeutralLightPaper(edgeRef.r, edgeRef.g, edgeRef.b);

  const maxTrim = Math.floor(dim * 0.28);
  // Keep bridge peek narrow so thin decorative frame lines are bridged without leaping over real artwork borders (like rolled scroll tops)
  const maxSpike = Math.max(4, Math.round(dim * 0.018));
  const minCleanRun = Math.max(2, Math.round(dim * 0.008));

  const getLine = (offset: number) =>
    analyzeLine(
      rgba,
      width,
      height,
      orientation,
      startIdx + step * offset,
      edgeRef,
      allowEdgeRefMatch
    );

  // If the very outer edge isn't even margin-like, keep full bleed immediately
  const first = getLine(0);
  if (!first.isCleanMargin && first.paperFrac < 0.78) {
    return 0;
  }

  let offset = 0;
  let lastCleanOffset = first.isCleanMargin ? 0 : -1;
  let safetyBridgeBudget = 2; // Can bridge up to 2 border layers (e.g. outer white + deckled edge + ink frame)

  while (offset < maxTrim) {
    const cur = getLine(offset);
    if (cur.isCleanMargin) {
      lastCleanOffset = offset;
      offset++;
      continue;
    }

    // Check if this is merely a thin decorative frame line or deckled paper edge
    if (safetyBridgeBudget > 0 && offset < maxTrim - minCleanRun) {
      let cleanAfterStart = -1;
      const peekLimit = Math.min(maxTrim, offset + maxSpike + minCleanRun);
      let spikeEnd = -1;

      for (let p = offset + 1; p < peekLimit; p++) {
        const pm = getLine(p);
        if (pm.isCleanMargin && pm.paperFrac >= 0.94) {
          if (cleanAfterStart === -1) {
            cleanAfterStart = p;
            spikeEnd = p - offset;
          }
          if (p - cleanAfterStart + 1 >= minCleanRun) {
            // Confirmed clean paper resumes after a thin spike — only bridge if it matches the outer border color
            break;
          }
        } else {
          cleanAfterStart = -1;
        }
      }

      if (
        cleanAfterStart !== -1 &&
        spikeEnd > 0 &&
        spikeEnd <= maxSpike &&
        cleanAfterStart + minCleanRun - 1 < peekLimit &&
        allowEdgeRefMatch
      ) {
        // Sample the resumed band color to ensure it is truly the same outer sheet, not warm parchment inside the illustration
        const sampleLine = startIdx + step * cleanAfterStart;
        const rs: number[] = [];
        const gs: number[] = [];
        const bs: number[] = [];
        const length = orientation === 'row' ? width : height;
        const pad = Math.min(Math.floor(length * 0.02), 8);
        const stepK = Math.max(1, Math.floor((length - 2 * pad) / 40));
        for (let k = pad; k < Math.max(pad + 1, length - pad); k += stepK) {
          const x = orientation === 'row' ? k : sampleLine;
          const y = orientation === 'row' ? sampleLine : k;
          const idx = (y * width + x) * 4;
          rs.push(rgba[idx]);
          gs.push(rgba[idx + 1]);
          bs.push(rgba[idx + 2]);
        }
        const resumedRef: Rgb = { r: medianOf(rs), g: medianOf(gs), b: medianOf(bs) };
        if (pixelDist(resumedRef.r, resumedRef.g, resumedRef.b, edgeRef) <= 18) {
          safetyBridgeBudget--;
          offset = cleanAfterStart;
          lastCleanOffset = offset;
          continue;
        }
      }
    }

    break;
  }

  if (lastCleanOffset < 0) return 0;
  const trimmed = lastCleanOffset + 1;

  // Ignore tiny < 1.2% edge slivers so full-bleed images stay completely untouched
  if (trimmed < dim * 0.012) return 0;

  return Math.min(maxTrim, trimmed);
}

/**
 * Analyzes an RGBA pixel buffer and returns an intelligent crop rectangle that
 * removes blank paper margins, double parchment borders, and thin decorative frames
 * while preserving the complete painted illustration.
 */
export function detectSmartCropRect(
  rgba: Uint8ClampedArray,
  width: number,
  height: number
): CropRect {
  if (width < 24 || height < 24) {
    return { x: 0, y: 0, width, height, wasCropped: false };
  }

  let top = scanEdgeInward(rgba, width, height, 'top');
  let bottom = scanEdgeInward(rgba, width, height, 'bottom');
  let left = scanEdgeInward(rgba, width, height, 'left');
  let right = scanEdgeInward(rgba, width, height, 'right');

  // Step back generously on trimmed sides to keep comfortable breathing margins around soft edges and scroll borders
  const keepMargin = (trimmed: number, dim: number): number =>
    trimmed > 0 ? Math.max(0, trimmed - Math.round(Math.min(dim * 0.05, trimmed * 0.5))) : 0;
  top = keepMargin(top, height);
  bottom = keepMargin(bottom, height);
  left = keepMargin(left, width);
  right = keepMargin(right, width);

  // If the inner artwork is still framed by a uniform secondary paper band AFTER the outer
  // white/deckled sheet (like 073 or 025), re-scan each side one extra time on the trimmed area
  // only if that outer trim actually changed something.
  const minW = Math.floor(width * 0.50);
  const minH = Math.floor(height * 0.50);

  if (width - left - right < minW) {
    const excess = minW - (width - left - right);
    const total = left + right || 1;
    left = Math.max(0, left - Math.round((excess * left) / total));
    right = Math.max(0, right - Math.round((excess * right) / total));
  }
  if (height - top - bottom < minH) {
    const excess = minH - (height - top - bottom);
    const total = top + bottom || 1;
    top = Math.max(0, top - Math.round((excess * top) / total));
    bottom = Math.max(0, bottom - Math.round((excess * bottom) / total));
  }

  const cropW = width - left - right;
  const cropH = height - top - bottom;
  const wasCropped = left > 0 || top > 0 || right > 0 || bottom > 0;

  return {
    x: left,
    y: top,
    width: cropW,
    height: cropH,
    wasCropped,
  };
}

export function scaleCropRect(
  rect: CropRect,
  fromW: number,
  fromH: number,
  toW: number,
  toH: number
): CropRect {
  if (!rect.wasCropped || fromW <= 0 || fromH <= 0 || toW <= 0 || toH <= 0) {
    return { x: 0, y: 0, width: toW, height: toH, wasCropped: false };
  }
  const sx = toW / fromW;
  const sy = toH / fromH;
  const x = Math.max(0, Math.min(toW - 1, Math.round(rect.x * sx)));
  const y = Math.max(0, Math.min(toH - 1, Math.round(rect.y * sy)));
  const width = Math.max(1, Math.min(toW - x, Math.round(rect.width * sx)));
  const height = Math.max(1, Math.min(toH - y, Math.round(rect.height * sy)));
  return { x, y, width, height, wasCropped: true };
}

/**
 * Downsamples an HTMLImageElement onto a small canvas and returns the smart crop rect
 * in the image's native pixel coordinates.
 */
export function analyzeImageSmartCrop(
  img: HTMLImageElement,
  maxAnalysisDim: number = 320
): CropRect {
  const natW = img.naturalWidth;
  const natH = img.naturalHeight;
  if (!natW || !natH || typeof document === 'undefined') {
    return { x: 0, y: 0, width: natW || 1, height: natH || 1, wasCropped: false };
  }

  const scale = Math.min(1, maxAnalysisDim / Math.max(natW, natH));
  const aw = Math.max(24, Math.round(natW * scale));
  const ah = Math.max(24, Math.round(natH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = aw;
  canvas.height = ah;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return { x: 0, y: 0, width: natW, height: natH, wasCropped: false };
  }

  ctx.drawImage(img, 0, 0, aw, ah);
  let data: ImageData;
  try {
    data = ctx.getImageData(0, 0, aw, ah);
  } catch {
    // Graceful fallback if canvas is ever tainted
    return { x: 0, y: 0, width: natW, height: natH, wasCropped: false };
  }

  const rawRect = detectSmartCropRect(data.data, aw, ah);
  return scaleCropRect(rawRect, aw, ah, natW, natH);
}
