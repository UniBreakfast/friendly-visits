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
import { MEETING_ILLUSTRATION_URLS, splitIntroductionPairKey } from './introductions';

export const PUZZLE_STAR_COST = 3;
export const SMALL_PUZZLE_STAR_COST = 2;

export type MemoryCategory = 'cottage' | 'visit' | 'story' | 'meeting' | 'other';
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
  cutSeed?: string;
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

export function makeMeetingMemoryId(pairKey: string): string {
  return `meeting:${pairKey}`;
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
    const candidateUrl = `/src/assets/images/items/${treat.id}.webp`;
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

  // 7. Meetings — Illustrated outdoor first-meeting scenes (landscape)
  for (const [pairKey, imageUrl] of Object.entries(MEETING_ILLUSTRATION_URLS)) {
    const [aId, bId] = splitIntroductionPairKey(pairKey);
    const a = getAnimalById(aId);
    const b = getAnimalById(bId);
    register({
      id: makeMeetingMemoryId(pairKey),
      category: 'meeting',
      title: `${a.shortName} і ${b.shortName}`,
      subtitle: 'Перша зустріч на природі',
      imageUrl,
      aspect: 'landscape',
      sizeTier: 'large',
    });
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
      ...(typeof raw.cutSeed === 'string' && raw.cutSeed.trim().length > 0
        ? { cutSeed: raw.cutSeed }
        : {}),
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

function generatePuzzleCutSeed(puzzleId: string, now: number): string {
  const rand = Math.floor(Math.random() * 0xffffffff).toString(36);
  return `${puzzleId}:${now.toString(36)}:${rand}`;
}

export function tryPurchasePuzzle(
  stars: number,
  purchasedPuzzles: readonly PurchasedPuzzle[],
  memoryId: string,
  pieces: number,
  now: number = Date.now(),
  cutSeed?: string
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
    cutSeed: cutSeed && cutSeed.trim().length > 0 ? cutSeed : generatePuzzleCutSeed(id, now),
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

export interface JigsawEdgeProfile {
  /** +1 protrudes toward canonical outward normal (+y for horizontal seam, +x for vertical seam), -1 indents opposite, 0 flat border. */
  sign: EdgeSign;
  /** Offset of tab center along the seam as a fraction of seam length (typically [-0.10, +0.10]). */
  centerShift: number;
  /** Multiplier for tab bulb width (typically [0.84, 1.16]). */
  widthScale: number;
  /** Multiplier for tab neck width (typically [0.76, 1.24]). */
  neckScale: number;
  /** Multiplier for tab depth (typically [0.80, 1.10], clamped so max |v| <= 0.205 * min(w, h)). */
  depthScale: number;
  /** Horizontal/vertical skew of the tab tip relative to its base, as fraction of tabW (typically [-0.16, +0.16]). */
  skew: number;
  /** Gentle bow of the first shoulder segment, as fraction of min(w, h) (typically [-0.030, +0.030]). */
  wave1: number;
  /** Gentle bow of the second shoulder segment, as fraction of min(w, h) (typically [-0.030, +0.030]). */
  wave2: number;
  /** Small perpendicular offset where the first side of the neck meets the seam, as fraction of min(w, h). */
  shoulder1: number;
  /** Small perpendicular offset where the second side of the neck meets the seam, as fraction of min(w, h). */
  shoulder2: number;
}

export interface JigsawEdges {
  top: EdgeSign;
  right: EdgeSign;
  bottom: EdgeSign;
  left: EdgeSign;
  profiles?: {
    top: JigsawEdgeProfile;
    right: JigsawEdgeProfile;
    bottom: JigsawEdgeProfile;
    left: JigsawEdgeProfile;
  };
}

function flatEdgeProfile(): JigsawEdgeProfile {
  return {
    sign: 0,
    centerShift: 0,
    widthScale: 1,
    neckScale: 1,
    depthScale: 1,
    skew: 0,
    wave1: 0,
    wave2: 0,
    shoulder1: 0,
    shoulder2: 0,
  };
}

function defaultEdgeProfile(sign: EdgeSign): JigsawEdgeProfile {
  return {
    sign,
    centerShift: 0,
    widthScale: 1,
    neckScale: 1,
    depthScale: 1,
    skew: 0,
    wave1: 0,
    wave2: 0,
    shoulder1: 0,
    shoulder2: 0,
  };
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
  const nextUnit = (): number => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const nextRange = (min: number, max: number): number => min + nextUnit() * (max - min);
  const nextSign = (): EdgeSign => (nextUnit() < 0.5 ? 1 : -1);

  const nextProfile = (): JigsawEdgeProfile => {
    const sign = nextSign();
    return {
      sign,
      centerShift: nextRange(-0.1, 0.1),
      widthScale: nextRange(0.84, 1.16),
      neckScale: nextRange(0.76, 1.24),
      depthScale: nextRange(0.8, 1.1),
      skew: nextRange(-0.16, 0.16),
      wave1: nextRange(-0.03, 0.03),
      wave2: nextRange(-0.03, 0.03),
      shoulder1: nextRange(-0.02, 0.02),
      shoulder2: nextRange(-0.02, 0.02),
    };
  };

  const grid: JigsawEdges[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const topProfile =
        r === 0 ? flatEdgeProfile() : grid[(r - 1) * cols + c].profiles!.bottom;
      const leftProfile =
        c === 0 ? flatEdgeProfile() : grid[r * cols + (c - 1)].profiles!.right;
      const rightProfile = c === cols - 1 ? flatEdgeProfile() : nextProfile();
      const bottomProfile = r === rows - 1 ? flatEdgeProfile() : nextProfile();

      const top: EdgeSign = topProfile.sign === 0 ? 0 : ((-topProfile.sign) as EdgeSign);
      const left: EdgeSign = leftProfile.sign === 0 ? 0 : ((-leftProfile.sign) as EdgeSign);
      const right: EdgeSign = rightProfile.sign;
      const bottom: EdgeSign = bottomProfile.sign;

      grid.push({
        top,
        right,
        bottom,
        left,
        profiles: {
          top: topProfile,
          right: rightProfile,
          bottom: bottomProfile,
          left: leftProfile,
        },
      });
    }
  }
  return grid;
}

type Pt = [number, number];
type CubicSeg = [Pt, Pt, Pt, Pt];

/**
 * Builds the 4 canonical cubic Bezier segments along u in [0, length] with
 * perpendicular offset v relative to the grid line. Both neighboring pieces and
 * the seam highlight share these exact control points (simply reversing segment
 * and point order when traversed backward) so seams always match pixel-for-pixel.
 */
function buildCanonicalSeamBeziers(
  length: number,
  minCellDim: number,
  profile: JigsawEdgeProfile
): CubicSeg[] {
  const baseTabW = minCellDim * 0.215;
  const tabW = baseTabW * profile.widthScale;
  const neckW = tabW * 0.47 * profile.neckScale;
  // Cap total protrusion at 0.205 * minCellDim so organic tabs stay cleanly inside existing padding
  const maxDepth = minCellDim * 0.205;
  const rawDepth = baseTabW * 0.85 * profile.depthScale;
  const depth = Math.min(rawDepth, maxDepth) * profile.sign;
  const skew = tabW * profile.skew;

  const halfNeckSpan = neckW * 1.12;
  const rawMx = length * (0.5 + profile.centerShift);
  const minMargin = Math.max(length * 0.14, halfNeckSpan + minCellDim * 0.04);
  const mx = Math.min(length - minMargin, Math.max(minMargin, rawMx));

  const p1u = Math.max(length * 0.1, mx - halfNeckSpan);
  const p2u = Math.min(length * 0.9, mx + halfNeckSpan);
  const shoulderV1 = profile.shoulder1 * minCellDim;
  const shoulderV2 = profile.shoulder2 * minCellDim;
  const waveV1 = profile.wave1 * minCellDim;
  const waveV2 = profile.wave2 * minCellDim;

  const p0: Pt = [0, 0];
  const p1: Pt = [p1u, shoulderV1];
  const pTop: Pt = [mx + skew, depth];
  const p2: Pt = [p2u, shoulderV2];
  const p3: Pt = [length, 0];

  const s1c1: Pt = [p1u * 0.34, waveV1];
  const s1c2: Pt = [p1u * 0.72, shoulderV1 * 0.65 - waveV1 * 0.25];

  const t1c1: Pt = [mx - neckW * 0.5 + skew * 0.2, shoulderV1];
  const t1c2: Pt = [mx - tabW * 0.86 + skew * 0.85, depth * 0.86];

  const t2c1: Pt = [mx + tabW * 0.86 + skew * 0.85, depth * 0.86];
  const t2c2: Pt = [mx + neckW * 0.5 + skew * 0.2, shoulderV2];

  const rightSpan = length - p2u;
  const s2c1: Pt = [p2u + rightSpan * 0.28, shoulderV2 * 0.65 - waveV2 * 0.25];
  const s2c2: Pt = [p2u + rightSpan * 0.66, waveV2];

  return [
    [p0, s1c1, s1c2, p1],
    [p1, t1c1, t1c2, pTop],
    [pTop, t2c1, t2c2, p2],
    [p2, s2c1, s2c2, p3],
  ];
}

function emitEdgePath(
  originX: number,
  originY: number,
  orientation: 'horizontal' | 'vertical',
  length: number,
  minCellDim: number,
  profile: JigsawEdgeProfile,
  reverse: boolean
): string {
  const f = (n: number) => n.toFixed(2);
  const mapPt = ([u, v]: Pt): string => {
    const px = orientation === 'horizontal' ? originX + u : originX + v;
    const py = orientation === 'horizontal' ? originY + v : originY + u;
    return `${f(px)} ${f(py)}`;
  };

  if (profile.sign === 0) {
    const endPt: Pt = reverse ? [0, 0] : [length, 0];
    return `L ${mapPt(endPt)}`;
  }

  const segs = buildCanonicalSeamBeziers(length, minCellDim, profile);
  const ordered = reverse ? [...segs].reverse() : segs;
  return ordered
    .map((seg) => {
      const [, c1, c2, end] = reverse ? ([seg[3], seg[2], seg[1], seg[0]] as CubicSeg) : seg;
      return `C ${mapPt(c1)}, ${mapPt(c2)}, ${mapPt(end)}`;
    })
    .join(' ');
}

/**
 * Generates an SVG path for a classic cardboard-style jigsaw piece occupying
 * rectangle (x, y, w, h) with organic, slightly varied edges shared identically
 * by adjacent neighbors.
 */
export function buildJigsawPiecePath(
  x: number,
  y: number,
  w: number,
  h: number,
  edges: JigsawEdges
): string {
  const f = (n: number) => n.toFixed(2);
  const minDim = Math.min(w, h);
  const topProfile = edges.profiles?.top ?? defaultEdgeProfile((-edges.top) as EdgeSign);
  const rightProfile = edges.profiles?.right ?? defaultEdgeProfile(edges.right);
  const bottomProfile = edges.profiles?.bottom ?? defaultEdgeProfile(edges.bottom);
  const leftProfile = edges.profiles?.left ?? defaultEdgeProfile((-edges.left) as EdgeSign);

  return [
    `M ${f(x)} ${f(y)}`,
    emitEdgePath(x, y, 'horizontal', w, minDim, topProfile, false),
    emitEdgePath(x + w, y, 'vertical', h, minDim, rightProfile, false),
    emitEdgePath(x, y + h, 'horizontal', w, minDim, bottomProfile, true),
    emitEdgePath(x, y, 'vertical', h, minDim, leftProfile, true),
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
  sign: EdgeSign,
  profile?: JigsawEdgeProfile
): string {
  const f = (n: number) => n.toFixed(2);
  const minDim = Math.min(w, h);
  const activeProfile = profile ?? defaultEdgeProfile(sign);
  if (side === 'right') {
    return `M ${f(x + w)} ${f(y)} ${emitEdgePath(x + w, y, 'vertical', h, minDim, activeProfile, false)}`;
  }
  return `M ${f(x + w)} ${f(y + h)} ${emitEdgePath(x, y + h, 'horizontal', w, minDim, activeProfile, true)}`;
}

/**
 * Finds the topmost visible piece under tabletop point (px, py) by scanning
 * `groupOrder` from top to bottom and delegating exact silhouette testing to
 * `isPointInPiece(pieceId, localX, localY)` in board coordinates.
 */
export function findTopPieceAtPoint(
  px: number,
  py: number,
  groupOrder: readonly number[],
  groupedPieces: ReadonlyMap<number, readonly number[]>,
  positions: readonly PiecePosition[],
  pieceGeoms: readonly { origX: number; origY: number }[],
  cellW: number,
  cellH: number,
  isPointInPiece: (pieceId: number, localX: number, localY: number) => boolean
): number | null {
  const tabMargin = Math.min(cellW, cellH) * 0.25 + 3;
  for (let gi = groupOrder.length - 1; gi >= 0; gi--) {
    const gId = groupOrder[gi];
    const memberIds = groupedPieces.get(gId);
    if (!memberIds || memberIds.length === 0) continue;

    for (let mi = memberIds.length - 1; mi >= 0; mi--) {
      const id = memberIds[mi];
      const pos = positions[id];
      if (
        px < pos.x - tabMargin ||
        px > pos.x + cellW + tabMargin ||
        py < pos.y - tabMargin ||
        py > pos.y + cellH + tabMargin
      ) {
        continue;
      }
      const g = pieceGeoms[id];
      const localX = px - pos.x + g.origX;
      const localY = py - pos.y + g.origY;
      if (isPointInPiece(id, localX, localY)) {
        return id;
      }
    }
  }
  return null;
}

/**
 * When at most `maxSingles` unattached single-piece groups remain on the board,
 * moves them to the very top layers of `groupOrder` (preserving their relative
 * order) so they can never get trapped underneath large assembled clusters.
 */
export function keepLastSinglePiecesOnTop(
  groupOrder: readonly number[],
  groupIds: readonly number[],
  maxSingles: number = 3
): number[] {
  if (groupOrder.length <= 1 || maxSingles <= 0) {
    return [...groupOrder];
  }

  const counts = new Map<number, number>();
  for (let i = 0; i < groupIds.length; i++) {
    const gId = groupIds[i];
    counts.set(gId, (counts.get(gId) ?? 0) + 1);
  }

  const singles: number[] = [];
  const assembled: number[] = [];
  for (let i = 0; i < groupOrder.length; i++) {
    const gId = groupOrder[i];
    if (counts.get(gId) === 1) singles.push(gId);
    else assembled.push(gId);
  }

  if (singles.length === 0 || singles.length > maxSingles || assembled.length === 0) {
    return [...groupOrder];
  }

  return [...assembled, ...singles];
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
  snapRadius: number,
  excludedGroupIds?: ReadonlySet<number>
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
      const neighborGroupId = groupIds[neighborId];
      if (neighborGroupId === draggedGroupId || excludedGroupIds?.has(neighborGroupId)) continue;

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
        if (targetGroup === draggedGroupId || excludedGroupIds?.has(targetGroup)) continue;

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

/**
 * When the hint ghost projection is visible, checks whether any piece in
 * `draggedGroupId` is close enough to its expected board position. If so,
 * shifts the dragged group into exact alignment on the projection and merges
 * any neighboring groups that are already aligned within tolerance.
 */
export function snapGroupToBoardOrigin(
  positions: readonly PiecePosition[],
  groupIds: readonly number[],
  draggedGroupId: number,
  cols: number,
  rows: number,
  cellW: number,
  cellH: number,
  boardOriginX: number,
  boardOriginY: number,
  snapRadius: number,
  excludedGroupIds?: ReadonlySet<number>
): SnapResult {
  let bestDist = Infinity;
  let bestShiftX = 0;
  let bestShiftY = 0;
  let found = false;

  for (let id = 0; id < positions.length; id++) {
    if (groupIds[id] !== draggedGroupId) continue;
    const r = Math.floor(id / cols);
    const c = id % cols;
    const targetX = boardOriginX + c * cellW;
    const targetY = boardOriginY + r * cellH;
    const shiftX = targetX - positions[id].x;
    const shiftY = targetY - positions[id].y;
    const dist = Math.hypot(shiftX, shiftY);

    if (dist <= snapRadius && dist < bestDist) {
      bestDist = dist;
      bestShiftX = shiftX;
      bestShiftY = shiftY;
      found = true;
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

  // Merge with any already-aligned neighboring groups touching the snapped projection position
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ] as const;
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
        if (targetGroup === draggedGroupId || excludedGroupIds?.has(targetGroup)) continue;

        const b = nextPositions[neighborId];
        const err = Math.hypot(b.x - (a.x + dc * cellW), b.y - (a.y + dr * cellH));
        if (err <= alignTol) {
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
    snapped: true,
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
