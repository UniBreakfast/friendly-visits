import {
  ANIMALS,
  AnimalId,
  TREATS,
  UKRAINIAN_ALPHABET,
  VISIT_SCENE_IMAGES,
  getAnimalById,
  getLetterVariants,
} from './data';
import { ANIMAL_STORIES } from './stories';
import { STORY_ILLUSTRATIONS } from './storyIllustrations';

export const PUZZLE_STAR_COST = 3;
export const SMALL_PUZZLE_STAR_COST = 2;

export type MemoryCategory = 'cottage' | 'visit' | 'story' | 'other';
export type MemorySizeTier = 'small' | 'large';

export interface MemoryItem {
  id: string;
  category: MemoryCategory;
  title: string;
  subtitle: string;
  imageUrl: string;
  aspect: 'square' | 'landscape';
  sizeTier: MemorySizeTier;
}

export interface PuzzleDifficultyOption {
  pieces: number;
  cols: number;
  rows: number;
  label: string;
}

export const SQUARE_SMALL_PUZZLE_OPTIONS: readonly PuzzleDifficultyOption[] = [
  { pieces: 4, cols: 2, rows: 2, label: '2×2' },
  { pieces: 9, cols: 3, rows: 3, label: '3×3' },
  { pieces: 16, cols: 4, rows: 4, label: '4×4' },
  { pieces: 25, cols: 5, rows: 5, label: '5×5' },
] as const;

export const SQUARE_LARGE_PUZZLE_OPTIONS: readonly PuzzleDifficultyOption[] = [
  { pieces: 4, cols: 2, rows: 2, label: '2×2' },
  { pieces: 9, cols: 3, rows: 3, label: '3×3' },
  { pieces: 16, cols: 4, rows: 4, label: '4×4' },
  { pieces: 25, cols: 5, rows: 5, label: '5×5' },
  { pieces: 36, cols: 6, rows: 6, label: '6×6' },
] as const;

export const LANDSCAPE_PUZZLE_OPTIONS: readonly PuzzleDifficultyOption[] = [
  { pieces: 6, cols: 3, rows: 2, label: '3×2' },
  { pieces: 12, cols: 4, rows: 3, label: '4×3' },
  { pieces: 20, cols: 5, rows: 4, label: '5×4' },
  { pieces: 24, cols: 6, rows: 4, label: '6×4' },
  { pieces: 48, cols: 8, rows: 6, label: '8×6' },
] as const;

export const ALL_PUZZLE_DIFFICULTY_OPTIONS: readonly PuzzleDifficultyOption[] = [
  ...SQUARE_LARGE_PUZZLE_OPTIONS,
  ...LANDSCAPE_PUZZLE_OPTIONS,
] as const;

const PUZZLE_OPTION_BY_PIECES = new Map<number, PuzzleDifficultyOption>(
  ALL_PUZZLE_DIFFICULTY_OPTIONS.map((opt) => [opt.pieces, opt])
);

export const VALID_PUZZLE_PIECE_COUNTS = new Set<number>(PUZZLE_OPTION_BY_PIECES.keys());

export interface PurchasedPuzzle {
  id: string;
  memoryId: string;
  pieces: number;
  cols: number;
  rows: number;
  purchasedAt: number;
  completedCount: number;
}

export function makeCottageMemoryId(animalId: AnimalId): string {
  return `cottage:${animalId}`;
}

export function makeVisitMemoryId(guestId: AnimalId, hostId: AnimalId): string {
  return `visit:${guestId}_${hostId}`;
}

export function makeStoryMemoryId(storyId: string): string {
  return `story:${storyId}`;
}

export function makeOtherAnimalMemoryId(animalId: AnimalId): string {
  return `other:animal:${animalId}`;
}

export function makeOtherItemMemoryId(slug: string): string {
  return `other:item:${slug}`;
}

export function makeOtherAlphabetMemoryId(slug: string): string {
  return `other:alphabet:${slug}`;
}

export function makePuzzleId(memoryId: string, pieces: number): string {
  return `${memoryId}__${pieces}`;
}

export function getPuzzleOptionsForMemory(memory: MemoryItem): readonly PuzzleDifficultyOption[] {
  if (memory.aspect === 'landscape') return LANDSCAPE_PUZZLE_OPTIONS;
  return memory.sizeTier === 'small'
    ? SQUARE_SMALL_PUZZLE_OPTIONS
    : SQUARE_LARGE_PUZZLE_OPTIONS;
}

export function getPuzzleGrid(pieces: number): PuzzleDifficultyOption {
  return PUZZLE_OPTION_BY_PIECES.get(pieces) ?? SQUARE_SMALL_PUZZLE_OPTIONS[0];
}

export function getPuzzleStarCost(memory: MemoryItem): number {
  return memory.sizeTier === 'small' ? SMALL_PUZZLE_STAR_COST : PUZZLE_STAR_COST;
}

export function isOptionAllowedForMemory(memory: MemoryItem, pieces: number): boolean {
  return getPuzzleOptionsForMemory(memory).some((opt) => opt.pieces === pieces);
}

let cachedMemories: MemoryItem[] | null = null;
let cachedMemoryMap: Map<string, MemoryItem> | null = null;
let cachedImageUrlToMemoryId: Map<string, string> | null = null;

function extractFileSlug(imageUrl: string): string {
  const filename = imageUrl.split('/').pop() ?? imageUrl;
  return filename.replace(/\.[^.]+$/, '');
}

function buildMemoryCatalog(): void {
  const items: MemoryItem[] = [];
  const urlToId = new Map<string, string>();
  const register = (item: MemoryItem) => {
    items.push(item);
    if (!urlToId.has(item.imageUrl)) {
      urlToId.set(item.imageUrl, item.id);
    }
  };

  // 1. Cottages (9, square, 1024×1024)
  for (const animal of ANIMALS) {
    register({
      id: makeCottageMemoryId(animal.id),
      category: 'cottage',
      title: animal.houseName,
      subtitle: `Хатинка ${animal.genitiveName} · №${animal.houseNumber}`,
      imageUrl: animal.cottageImageUrl,
      aspect: 'square',
      sizeTier: 'large',
    });
  }

  // 2. Visits (72, square, 1024×1024)
  for (const [pairKey, imageUrl] of Object.entries(VISIT_SCENE_IMAGES)) {
    if (!imageUrl) continue;
    const [guestId, hostId] = pairKey.split('_') as [AnimalId, AnimalId];
    const guest = getAnimalById(guestId);
    const host = getAnimalById(hostId);
    register({
      id: makeVisitMemoryId(guestId, hostId),
      category: 'visit',
      title: `${guest.shortName} у гостях у ${host.genitiveName}`,
      subtitle: host.houseName,
      imageUrl,
      aspect: 'square',
      sizeTier: 'large',
    });
  }

  // 3. Stories (113 true landscape watercolor illustrations in /stories/)
  for (const story of ANIMAL_STORIES) {
    const spec = STORY_ILLUSTRATIONS[story.id];
    if (!spec || !spec.imageUrl.includes('/stories/')) continue;
    const author = getAnimalById(story.narratorId);
    register({
      id: makeStoryMemoryId(story.id),
      category: 'story',
      title: story.title,
      subtitle: `Історія · ${author.shortName}`,
      imageUrl: spec.imageUrl,
      aspect: 'landscape',
      sizeTier: 'large',
    });
  }

  // 4. Other — Animals (9, square, 1024×1024)
  for (const animal of ANIMALS) {
    if (!animal.imageUrl) continue;
    register({
      id: makeOtherAnimalMemoryId(animal.id),
      category: 'other',
      title: animal.name,
      subtitle: 'Лісовий друг',
      imageUrl: animal.imageUrl,
      aspect: 'square',
      sizeTier: 'large',
    });
  }

  // 5. Other — Items / Treats (27 unique files in /items/, square, 512×512)
  const seenItemUrls = new Set<string>();
  for (const treat of TREATS) {
    const candidateUrl = `/src/assets/images/items/${treat.id}.jpg`;
    if (seenItemUrls.has(candidateUrl)) continue;
    // Only register items that have a dedicated file (check via known list below or story/alphabet usage)
    seenItemUrls.add(candidateUrl);
    if (!ITEM_FILE_SLUGS.has(treat.id)) continue;
    register({
      id: makeOtherItemMemoryId(treat.id),
      category: 'other',
      title: treat.treatWord,
      subtitle: treat.giftTitle,
      imageUrl: candidateUrl,
      aspect: 'square',
      sizeTier: 'small',
    });
  }

  // 6. Other — Alphabet (70 unique files in /alphabet/, square, 512×512)
  const seenAlphaUrls = new Set<string>();
  for (const entry of UKRAINIAN_ALPHABET) {
    for (const variant of getLetterVariants(entry)) {
      if (!variant.imageUrl.includes('/alphabet/')) continue;
      if (seenAlphaUrls.has(variant.imageUrl)) continue;
      seenAlphaUrls.add(variant.imageUrl);
      const slug = extractFileSlug(variant.imageUrl);
      register({
        id: makeOtherAlphabetMemoryId(slug),
        category: 'other',
        title: variant.word,
        subtitle: `Літера ${entry.letter}`,
        imageUrl: variant.imageUrl,
        aspect: 'square',
        sizeTier: 'small',
      });
    }
  }

  cachedMemories = items;
  cachedMemoryMap = new Map(items.map((item) => [item.id, item]));
  cachedImageUrlToMemoryId = urlToId;
}

const ITEM_FILE_SLUGS = new Set<string>([
  'apple',
  'balloon',
  'bell',
  'berry',
  'book',
  'bun',
  'cabbage',
  'carrot',
  'cherry',
  'cocoa',
  'compass',
  'cookie',
  'donut',
  'hazelnut',
  'honey',
  'kite',
  'lantern',
  'music_box',
  'nut',
  'pear',
  'pie',
  'pinwheel',
  'raspberry',
  'scarf',
  'star',
  'umbrella',
  'wreath',
]);

export function getAllMemoryItems(): MemoryItem[] {
  if (!cachedMemories) buildMemoryCatalog();
  return cachedMemories!;
}

export function getMemoryItemById(memoryId: string): MemoryItem | null {
  if (!cachedMemoryMap) buildMemoryCatalog();
  return cachedMemoryMap!.get(memoryId) ?? null;
}

export function getMemoryIdByImageUrl(imageUrl: string | undefined | null): string | null {
  if (!imageUrl) return null;
  if (!cachedImageUrlToMemoryId) buildMemoryCatalog();
  return cachedImageUrlToMemoryId!.get(imageUrl) ?? null;
}

/**
 * Resolves the canonical memory ID for a story illustration.
 * True landscape illustrations in /stories/ return `story:<storyId>`.
 * Reused small square illustrations in /items/ or /alphabet/ map to their `other:...` ID
 * so they appear only in the «Інші» tab and never in «Історії».
 */
export function getStoryDisplayMemoryId(storyId: string): string | null {
  const spec = STORY_ILLUSTRATIONS[storyId];
  if (!spec) return null;
  if (spec.imageUrl.includes('/stories/')) {
    return makeStoryMemoryId(storyId);
  }
  return getMemoryIdByImageUrl(spec.imageUrl);
}

export function getAllMemoryIds(): string[] {
  return getAllMemoryItems().map((item) => item.id);
}

export function isValidMemoryId(memoryId: string): boolean {
  return getMemoryItemById(memoryId) !== null;
}

export function resolveCanonicalMemoryId(memoryId: string): string | null {
  if (isValidMemoryId(memoryId)) return memoryId;
  if (memoryId.startsWith('story:')) {
    const storyId = memoryId.slice('story:'.length);
    return getStoryDisplayMemoryId(storyId);
  }
  return null;
}

export function unlockMemoryIds(
  existingIds: readonly string[],
  newIds: readonly string[]
): string[] {
  const seen = new Set<string>(existingIds);
  let changed = false;
  const next = [...existingIds];
  for (const rawId of newIds) {
    const id = resolveCanonicalMemoryId(rawId);
    if (id && !seen.has(id)) {
      seen.add(id);
      next.push(id);
      changed = true;
    }
  }
  return changed ? next : (existingIds as string[]);
}

export function normalizeUnlockedMemoryIds(
  saved: unknown,
  readStoryIds: readonly string[]
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  if (Array.isArray(saved)) {
    for (const rawId of saved) {
      if (typeof rawId !== 'string') continue;
      const id = resolveCanonicalMemoryId(rawId);
      if (id && !seen.has(id)) {
        seen.add(id);
        out.push(id);
      }
    }
  }
  // Backfill already-read story illustrations (reused small images route to «Інші»)
  for (const storyId of readStoryIds) {
    const memId = getStoryDisplayMemoryId(storyId);
    if (memId && !seen.has(memId)) {
      seen.add(memId);
      out.push(memId);
    }
  }
  return out;
}

export function normalizePurchasedPuzzles(saved: unknown): PurchasedPuzzle[] {
  if (!Array.isArray(saved)) return [];
  const seen = new Set<string>();
  const out: PurchasedPuzzle[] = [];
  for (const entry of saved) {
    if (!entry || typeof entry !== 'object') continue;
    const raw = entry as Partial<PurchasedPuzzle>;
    if (typeof raw.memoryId !== 'string') continue;
    const canonicalMemoryId = resolveCanonicalMemoryId(raw.memoryId);
    if (!canonicalMemoryId) continue;
    if (typeof raw.pieces !== 'number' || !VALID_PUZZLE_PIECE_COUNTS.has(raw.pieces)) continue;
    const grid = getPuzzleGrid(raw.pieces);
    const id = makePuzzleId(canonicalMemoryId, grid.pieces);
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({
      id,
      memoryId: canonicalMemoryId,
      pieces: grid.pieces,
      cols: grid.cols,
      rows: grid.rows,
      purchasedAt: typeof raw.purchasedAt === 'number' ? raw.purchasedAt : Date.now(),
      completedCount:
        typeof raw.completedCount === 'number' && raw.completedCount >= 0
          ? Math.floor(raw.completedCount)
          : 0,
    });
  }
  return out;
}

export interface PurchasePuzzleResult {
  ok: boolean;
  reason?: 'already_owned' | 'not_enough_stars' | 'invalid_memory' | 'invalid_grid';
  puzzle?: PurchasedPuzzle;
  nextStars: number;
  nextPurchasedPuzzles: PurchasedPuzzle[];
}

export function tryPurchasePuzzle(
  stars: number,
  purchasedPuzzles: readonly PurchasedPuzzle[],
  memoryId: string,
  pieces: number,
  now: number = Date.now()
): PurchasePuzzleResult {
  const memory = getMemoryItemById(memoryId);
  if (!memory) {
    return {
      ok: false,
      reason: 'invalid_memory',
      nextStars: stars,
      nextPurchasedPuzzles: [...purchasedPuzzles],
    };
  }
  const grid = getPuzzleOptionsForMemory(memory).find((opt) => opt.pieces === pieces);
  if (!grid) {
    return {
      ok: false,
      reason: 'invalid_grid',
      nextStars: stars,
      nextPurchasedPuzzles: [...purchasedPuzzles],
    };
  }
  const id = makePuzzleId(memoryId, grid.pieces);
  const existing = purchasedPuzzles.find((p) => p.id === id);
  if (existing) {
    return {
      ok: false,
      reason: 'already_owned',
      puzzle: existing,
      nextStars: stars,
      nextPurchasedPuzzles: [...purchasedPuzzles],
    };
  }
  const cost = getPuzzleStarCost(memory);
  if (stars < cost) {
    return {
      ok: false,
      reason: 'not_enough_stars',
      nextStars: stars,
      nextPurchasedPuzzles: [...purchasedPuzzles],
    };
  }
  const puzzle: PurchasedPuzzle = {
    id,
    memoryId,
    pieces: grid.pieces,
    cols: grid.cols,
    rows: grid.rows,
    purchasedAt: now,
    completedCount: 0,
  };
  return {
    ok: true,
    puzzle,
    nextStars: stars - cost,
    nextPurchasedPuzzles: [puzzle, ...purchasedPuzzles],
  };
}

export function incrementPuzzleCompleted(
  purchasedPuzzles: readonly PurchasedPuzzle[],
  puzzleId: string
): PurchasedPuzzle[] {
  return purchasedPuzzles.map((p) =>
    p.id === puzzleId ? { ...p, completedCount: p.completedCount + 1 } : p
  );
}

// ---------- Deterministic Interlocking Jigsaw Geometry ----------

export type EdgeSign = -1 | 0 | 1;

export interface JigsawEdges {
  top: EdgeSign;
  right: EdgeSign;
  bottom: EdgeSign;
  left: EdgeSign;
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function generateJigsawEdges(cols: number, rows: number, seedStr: string): JigsawEdges[] {
  let state = hashSeed(seedStr) || 1;
  const nextSign = (): EdgeSign => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return (state & 1) === 0 ? 1 : -1;
  };

  const grid: JigsawEdges[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const top: EdgeSign = r === 0 ? 0 : ((-grid[(r - 1) * cols + c].bottom) as EdgeSign);
      const left: EdgeSign = c === 0 ? 0 : ((-grid[r * cols + (c - 1)].right) as EdgeSign);
      const right: EdgeSign = c === cols - 1 ? 0 : nextSign();
      const bottom: EdgeSign = r === rows - 1 ? 0 : nextSign();
      grid.push({ top, right, bottom, left });
    }
  }
  return grid;
}

function drawHorizontalJigsawEdge(
  x1: number,
  y1: number,
  x2: number,
  sign: EdgeSign,
  outwardSign: 1 | -1,
  w: number,
  h: number
): string {
  const f = (n: number) => n.toFixed(2);
  if (sign === 0) return `L ${f(x2)} ${f(y1)}`;
  const tabW = Math.min(w, h) * 0.22;
  const neckW = tabW * 0.48;
  const tabD = tabW * 0.85;
  const dir = x2 >= x1 ? 1 : -1;
  const mx = (x1 + x2) / 2;
  const depth = tabD * sign * outwardSign;
  const p1x = mx - dir * neckW * 1.1;
  const p2x = mx - dir * neckW * 0.55;
  const p3x = mx - dir * tabW * 0.82;
  const p4x = mx + dir * tabW * 0.82;
  const p5x = mx + dir * neckW * 0.55;
  const p6x = mx + dir * neckW * 1.1;
  return [
    `L ${f(p1x)} ${f(y1)}`,
    `C ${f(p2x)} ${f(y1)}, ${f(p3x)} ${f(y1 + depth * 0.85)}, ${f(mx)} ${f(y1 + depth)}`,
    `C ${f(p4x)} ${f(y1 + depth * 0.85)}, ${f(p5x)} ${f(y1)}, ${f(p6x)} ${f(y1)}`,
    `L ${f(x2)} ${f(y1)}`,
  ].join(' ');
}

function drawVerticalJigsawEdge(
  x1: number,
  y1: number,
  y2: number,
  sign: EdgeSign,
  outwardSign: 1 | -1,
  w: number,
  h: number
): string {
  const f = (n: number) => n.toFixed(2);
  if (sign === 0) return `L ${f(x1)} ${f(y2)}`;
  const tabW = Math.min(w, h) * 0.22;
  const neckW = tabW * 0.48;
  const tabD = tabW * 0.85;
  const dir = y2 >= y1 ? 1 : -1;
  const my = (y1 + y2) / 2;
  const depth = tabD * sign * outwardSign;
  const p1y = my - dir * neckW * 1.1;
  const p2y = my - dir * neckW * 0.55;
  const p3y = my - dir * tabW * 0.82;
  const p4y = my + dir * tabW * 0.82;
  const p5y = my + dir * neckW * 0.55;
  const p6y = my + dir * neckW * 1.1;
  return [
    `L ${f(x1)} ${f(p1y)}`,
    `C ${f(x1)} ${f(p2y)}, ${f(x1 + depth * 0.85)} ${f(p3y)}, ${f(x1 + depth)} ${f(my)}`,
    `C ${f(x1 + depth * 0.85)} ${f(p4y)}, ${f(x1)} ${f(p5y)}, ${f(x1)} ${f(p6y)}`,
    `L ${f(x1)} ${f(y2)}`,
  ].join(' ');
}

/**
 * Generates an SVG path for a classic jigsaw piece occupying rectangle (x, y, w, h)
 * with smooth rounded tabs protruding outward (+1) or indented inward (-1).
 */
export function buildJigsawPiecePath(
  x: number,
  y: number,
  w: number,
  h: number,
  edges: JigsawEdges
): string {
  const f = (n: number) => n.toFixed(2);
  return [
    `M ${f(x)} ${f(y)}`,
    drawHorizontalJigsawEdge(x, y, x + w, edges.top, -1, w, h),
    drawVerticalJigsawEdge(x + w, y, y + h, edges.right, 1, w, h),
    drawHorizontalJigsawEdge(x + w, y + h, x, edges.bottom, 1, w, h),
    drawVerticalJigsawEdge(x, y + h, y, edges.left, -1, w, h),
    'Z',
  ].join(' ');
}

/**
 * Generates an open SVG path for a single shared interior seam between piece (x, y, w, h)
 * and its right or bottom neighbor, matching `buildJigsawPiecePath` exactly.
 */
export function buildJigsawSeamPath(
  x: number,
  y: number,
  w: number,
  h: number,
  side: 'right' | 'bottom',
  sign: EdgeSign
): string {
  const f = (n: number) => n.toFixed(2);
  if (side === 'right') {
    return `M ${f(x + w)} ${f(y)} ${drawVerticalJigsawEdge(x + w, y, y + h, sign, 1, w, h)}`;
  }
  return `M ${f(x + w)} ${f(y + h)} ${drawHorizontalJigsawEdge(x + w, y + h, x, sign, 1, w, h)}`;
}

export function shufflePuzzlePieces(count: number, rng: () => number = Math.random): number[] {
  const arr = Array.from({ length: count }, (_, i) => i);
  if (count <= 1) return arr;
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  const isSolved = arr.every((val, idx) => val === idx);
  if (isSolved) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

// ---------- Free-Form Tabletop Jigsaw Snapping & Clustering ----------

export interface PiecePosition {
  x: number;
  y: number;
}

export interface SnapResult {
  snapped: boolean;
  positions: PiecePosition[];
  groupIds: number[];
  mergedGroupCount: number;
}

/**
 * Scatters all pieces across a single unified surface with balanced spacing so
 * pieces are immediately visible, easy to grab, and do not start already solved.
 */
export function createInitialScatteredPositions(
  cols: number,
  rows: number,
  tableW: number,
  tableH: number,
  cellW: number,
  cellH: number,
  padding: number,
  rng: () => number = Math.random
): PiecePosition[] {
  const count = cols * rows;
  const maxX = Math.max(padding, tableW - padding - cellW);
  const maxY = Math.max(padding, tableH - padding - cellH);
  const usableW = Math.max(0, maxX - padding);
  const usableH = Math.max(0, maxY - padding);

  // Pick a balanced scatter grid matching table aspect ratio so pieces don't pile in one corner
  const tableAspect = tableW / Math.max(1, tableH);
  let scatterCols = Math.max(2, Math.ceil(Math.sqrt(count * tableAspect)));
  let scatterRows = Math.max(1, Math.ceil(count / scatterCols));
  while (scatterCols * scatterRows < count) scatterCols++;

  const slotW = usableW / Math.max(1, scatterCols - 1);
  const slotH = usableH / Math.max(1, scatterRows - 1);

  const slots: PiecePosition[] = [];
  for (let sr = 0; sr < scatterRows; sr++) {
    for (let sc = 0; sc < scatterCols; sc++) {
      if (slots.length >= count) break;
      const baseX = scatterCols === 1 ? padding + usableW / 2 : padding + sc * slotW;
      const baseY = scatterRows === 1 ? padding + usableH / 2 : padding + sr * slotH;
      slots.push({ x: baseX, y: baseY });
    }
  }

  const order = shufflePuzzlePieces(count, rng);
  const jitterX = Math.min(cellW * 0.2, slotW * 0.18);
  const jitterY = Math.min(cellH * 0.2, slotH * 0.18);

  const positions: PiecePosition[] = new Array(count);
  for (let pieceId = 0; pieceId < count; pieceId++) {
    const slot = slots[order[pieceId]];
    const jx = (rng() - 0.5) * 2 * jitterX;
    const jy = (rng() - 0.5) * 2 * jitterY;
    positions[pieceId] = {
      x: Math.min(maxX, Math.max(padding, slot.x + jx)),
      y: Math.min(maxY, Math.max(padding, slot.y + jy)),
    };
  }

  return positions;
}

/**
 * Checks whether any piece in `draggedGroupId` is close enough to a matching
 * orthogonal neighbor in another group. If so, shifts the dragged group into
 * exact alignment and merges all matching groups that touch after the snap.
 */
export function snapAndMergeGroup(
  positions: readonly PiecePosition[],
  groupIds: readonly number[],
  draggedGroupId: number,
  cols: number,
  rows: number,
  cellW: number,
  cellH: number,
  snapRadius: number
): SnapResult {
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ] as const;

  let bestDist = Infinity;
  let bestShiftX = 0;
  let bestShiftY = 0;
  let found = false;

  for (let id = 0; id < positions.length; id++) {
    if (groupIds[id] !== draggedGroupId) continue;
    const r = Math.floor(id / cols);
    const c = id % cols;
    const a = positions[id];

    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      const neighborId = nr * cols + nc;
      if (groupIds[neighborId] === draggedGroupId) continue;

      const b = positions[neighborId];
      const idealDx = dc * cellW;
      const idealDy = dr * cellH;
      const shiftX = b.x - idealDx - a.x;
      const shiftY = b.y - idealDy - a.y;
      const dist = Math.hypot(shiftX, shiftY);

      if (dist <= snapRadius && dist < bestDist) {
        bestDist = dist;
        bestShiftX = shiftX;
        bestShiftY = shiftY;
        found = true;
      }
    }
  }

  if (!found) {
    return {
      snapped: false,
      positions: [...positions],
      groupIds: [...groupIds],
      mergedGroupCount: 0,
    };
  }

  const nextPositions = positions.map((p, idx) =>
    groupIds[idx] === draggedGroupId ? { x: p.x + bestShiftX, y: p.y + bestShiftY } : p
  );

  // Merge dragged group with ANY neighboring group now aligned within tight tolerance
  const nextGroupIds = [...groupIds];
  const mergedTargets = new Set<number>();
  const alignTol = Math.max(2, Math.min(cellW, cellH) * 0.04);

  let changed = true;
  while (changed) {
    changed = false;
    for (let id = 0; id < nextPositions.length; id++) {
      if (nextGroupIds[id] !== draggedGroupId) continue;
      const r = Math.floor(id / cols);
      const c = id % cols;
      const a = nextPositions[id];

      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        const neighborId = nr * cols + nc;
        const targetGroup = nextGroupIds[neighborId];
        if (targetGroup === draggedGroupId) continue;

        const b = nextPositions[neighborId];
        const err = Math.hypot(b.x - (a.x + dc * cellW), b.y - (a.y + dr * cellH));
        if (err <= alignTol) {
          // Align the entire absorbed group precisely onto the reference piece to prevent drift
          const gShiftX = a.x + dc * cellW - b.x;
          const gShiftY = a.y + dr * cellH - b.y;
          for (let k = 0; k < nextGroupIds.length; k++) {
            if (nextGroupIds[k] === targetGroup) {
              nextGroupIds[k] = draggedGroupId;
              nextPositions[k] = {
                x: nextPositions[k].x + gShiftX,
                y: nextPositions[k].y + gShiftY,
              };
            }
          }
          mergedTargets.add(targetGroup);
          changed = true;
        }
      }
    }
  }

  return {
    snapped: mergedTargets.size > 0,
    positions: nextPositions,
    groupIds: nextGroupIds,
    mergedGroupCount: mergedTargets.size,
  };
}

export function countUniqueGroups(groupIds: readonly number[]): number {
  return new Set(groupIds).size;
}

export function centerPositionsInTable(
  positions: readonly PiecePosition[],
  tableW: number,
  tableH: number,
  cellW: number,
  cellH: number
): PiecePosition[] {
  if (positions.length === 0) return [];
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of positions) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x + cellW > maxX) maxX = p.x + cellW;
    if (p.y + cellH > maxY) maxY = p.y + cellH;
  }
  const shiftX = (tableW - (maxX - minX)) / 2 - minX;
  const shiftY = (tableH - (maxY - minY)) / 2 - minY;
  return positions.map((p) => ({ x: p.x + shiftX, y: p.y + shiftY }));
}
