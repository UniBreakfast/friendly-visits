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

export type PuzzleCutStyle = 'classic' | 'circles' | 'triangles';

export interface PurchasedPuzzle {
  id: string;
  memoryId: string;
  pieces: number;
  cols: number;
  rows: number;
  purchasedAt: number;
  completedCount: number;
  cutSeed?: string;
  cutStyle?: PuzzleCutStyle;
  actualPieces?: number;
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

export function makePuzzleId(
  memoryId: string,
  pieces: number,
  cutStyle: PuzzleCutStyle = 'classic'
): string {
  if (cutStyle === 'circles') return `${memoryId}__${pieces}__circles`;
  if (cutStyle === 'triangles') return `${memoryId}__${pieces}__triangles`;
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
    const cutStyle: PuzzleCutStyle =
      raw.cutStyle === 'circles'
        ? 'circles'
        : raw.cutStyle === 'triangles'
          ? 'triangles'
          : 'classic';
    const id = makePuzzleId(canonicalMemoryId, grid.pieces, cutStyle);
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
      ...(cutStyle !== 'classic' ? { cutStyle } : {}),
      ...(typeof raw.actualPieces === 'number' &&
      Number.isInteger(raw.actualPieces) &&
      raw.actualPieces > 0
        ? { actualPieces: raw.actualPieces }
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
  cutSeed?: string,
  cutStyle: PuzzleCutStyle = 'classic'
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
  const normalizedCutStyle: PuzzleCutStyle =
    cutStyle === 'circles'
      ? 'circles'
      : cutStyle === 'triangles'
        ? 'triangles'
        : 'classic';
  const id = makePuzzleId(memoryId, grid.pieces, normalizedCutStyle);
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
    ...(normalizedCutStyle !== 'classic' ? { cutStyle: normalizedCutStyle } : {}),
  };
  if (normalizedCutStyle !== 'classic') {
    puzzle.actualPieces = getExactPuzzlePieceCount(puzzle);
  }
  return {
    ok: true,
    puzzle,
    nextStars: stars - cost,
    nextPurchasedPuzzles: [puzzle, ...purchasedPuzzles],
  };
}

export function getExactPuzzlePieceCount(
  puzzle: Pick<
    PurchasedPuzzle,
    'id' | 'memoryId' | 'pieces' | 'cutStyle' | 'cutSeed' | 'actualPieces'
  >
): number {
  if (
    typeof puzzle.actualPieces === 'number' &&
    Number.isInteger(puzzle.actualPieces) &&
    puzzle.actualPieces > 0
  ) {
    return puzzle.actualPieces;
  }
  const cutStyle: PuzzleCutStyle = puzzle.cutStyle ?? 'classic';
  if (cutStyle !== 'circles' && cutStyle !== 'triangles') {
    return puzzle.pieces;
  }
  const memory = getMemoryItemById(puzzle.memoryId);
  const w = 400;
  const h = memory?.aspect === 'landscape' ? 300 : 400;
  const seed = puzzle.cutSeed ?? puzzle.id;
  if (cutStyle === 'circles') {
    return generateCirclePuzzleLayout(w, h, puzzle.pieces, seed).pieces.length;
  }
  return generateTrianglePuzzleLayout(
    w,
    h,
    getTriangleLineCountForPieces(puzzle.pieces),
    seed
  ).pieces.length;
}

export function setPuzzleActualPieces(
  purchasedPuzzles: readonly PurchasedPuzzle[],
  puzzleId: string,
  actualPieces: number
): PurchasedPuzzle[] {
  if (!Number.isInteger(actualPieces) || actualPieces <= 0) {
    return purchasedPuzzles as PurchasedPuzzle[];
  }
  let changed = false;
  const next = purchasedPuzzles.map((p) => {
    if (p.id !== puzzleId || p.actualPieces === actualPieces) return p;
    changed = true;
    return { ...p, actualPieces };
  });
  return changed ? next : (purchasedPuzzles as PurchasedPuzzle[]);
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

// ---------- Deterministic Overlapping-Circle Puzzle Cut ----------

export interface CircleSeamDef {
  a: number;
  b: number;
  path: string;
}

export interface CirclePieceDef {
  id: number;
  origX: number;
  origY: number;
  w: number;
  h: number;
  path: string;
  outerBorderPath: string | null;
  areaRatio: number;
  neighbors: number[];
}

export interface CirclePuzzleLayout {
  pieces: CirclePieceDef[];
  seamPaths: CircleSeamDef[];
  minAreaRatio: number;
}

interface CircleDef {
  cx: number;
  cy: number;
  r: number;
  r2: number;
}

interface GeomHalfEdge {
  id: number;
  from: number;
  to: number;
  twin: number; // -1 for exterior side of board border
  kind: 'line' | 'arc';
  cx: number;
  cy: number;
  r: number;
  theta1: number;
  dTheta: number; // > 0 CW (screen coords +y down), < 0 CCW
  angle: number; // outgoing tangent angle at `from` in (-pi, pi]
  curvature: number; // signed curvature toward right face (+1/r CW, -1/r CCW, 0 line)
  length: number;
  isBorder: boolean;
  faceId: number;
}

const TWO_PI = Math.PI * 2;
const CARDINAL_ANGLES = [0, Math.PI / 2, Math.PI, Math.PI * 1.5] as const;

function normAnglePos(a: number): number {
  let out = a % TWO_PI;
  if (out < 0) out += TWO_PI;
  return out;
}

function normAngleSigned(a: number): number {
  let out = ((a + Math.PI) % TWO_PI);
  if (out <= 0) out += TWO_PI;
  return out - Math.PI;
}

function halfEdgeSignedArea(e: GeomHalfEdge, verts: readonly Pt[]): number {
  const [x1, y1] = verts[e.from];
  const [x2, y2] = verts[e.to];
  if (e.kind === 'line') {
    return 0.5 * (x1 * y2 - x2 * y1);
  }
  return 0.5 * (e.r * e.r * e.dTheta + e.cx * (y2 - y1) - e.cy * (x2 - x1));
}

function edgeCmd(e: GeomHalfEdge, verts: readonly Pt[]): string {
  const [x2, y2] = verts[e.to];
  if (e.kind === 'line') {
    return `L ${x2.toFixed(3)} ${y2.toFixed(3)}`;
  }
  const largeArc = Math.abs(e.dTheta) > Math.PI ? 1 : 0;
  const sweep = e.dTheta > 0 ? 1 : 0;
  const rStr = e.r.toFixed(3);
  return `A ${rStr} ${rStr} 0 ${largeArc} ${sweep} ${x2.toFixed(3)} ${y2.toFixed(3)}`;
}

function formatHalfEdgeChain(chain: readonly GeomHalfEdge[], verts: readonly Pt[], closed: boolean): string {
  if (chain.length === 0) return '';
  const [x0, y0] = verts[chain[0].from];
  const parts: string[] = [`M ${x0.toFixed(3)} ${y0.toFixed(3)}`];
  for (let i = 0; i < chain.length; i++) {
    parts.push(edgeCmd(chain[i], verts));
  }
  if (closed) parts.push('Z');
  return parts.join(' ');
}

function extendBoundsByHalfEdge(
  e: GeomHalfEdge,
  verts: readonly Pt[],
  bounds: { minX: number; minY: number; maxX: number; maxY: number }
): void {
  const record = (x: number, y: number) => {
    if (x < bounds.minX) bounds.minX = x;
    if (y < bounds.minY) bounds.minY = y;
    if (x > bounds.maxX) bounds.maxX = x;
    if (y > bounds.maxY) bounds.maxY = y;
  };
  record(verts[e.from][0], verts[e.from][1]);
  record(verts[e.to][0], verts[e.to][1]);
  if (e.kind === 'arc') {
    const tA = e.theta1;
    const tB = e.theta1 + e.dTheta;
    const lo = Math.min(tA, tB);
    const hi = Math.max(tA, tB);
    for (let i = 0; i < CARDINAL_ANGLES.length; i++) {
      const alpha = CARDINAL_ANGLES[i];
      const k = Math.floor((lo - alpha) / TWO_PI) + 1;
      const cand = alpha + k * TWO_PI;
      if (cand > lo + 1e-9 && cand < hi - 1e-9) {
        record(e.cx + e.r * Math.cos(alpha), e.cy + e.r * Math.sin(alpha));
      }
    }
  }
}

function circleRectIntersections(c: CircleDef, safeW: number, safeH: number): Pt[] {
  const pts: Pt[] = [];
  const eps = 1e-7;
  // Top (y = 0) & Bottom (y = safeH)
  for (const yEdge of [0, safeH]) {
    const dy = yEdge - c.cy;
    const rem = c.r2 - dy * dy;
    if (rem > eps) {
      const dx = Math.sqrt(rem);
      for (const x of [c.cx - dx, c.cx + dx]) {
        if (x > eps && x < safeW - eps) pts.push([x, yEdge]);
      }
    }
  }
  // Left (x = 0) & Right (x = safeW)
  for (const xEdge of [0, safeW]) {
    const dx = xEdge - c.cx;
    const rem = c.r2 - dx * dx;
    if (rem > eps) {
      const dy = Math.sqrt(rem);
      for (const y of [c.cy - dy, c.cy + dy]) {
        if (y > eps && y < safeH - eps) pts.push([xEdge, y]);
      }
    }
  }
  return pts;
}

function circleCircleIntersections(a: CircleDef, b: CircleDef): Pt[] {
  const dx = b.cx - a.cx;
  const dy = b.cy - a.cy;
  const d = Math.hypot(dx, dy);
  if (d >= a.r + b.r || d <= Math.abs(a.r - b.r) || d < 1e-9) return [];
  const distAlong = (a.r2 - b.r2 + d * d) / (2 * d);
  const h2 = a.r2 - distAlong * distAlong;
  if (h2 <= 0) return [];
  const h = Math.sqrt(h2);
  const mx = a.cx + (distAlong * dx) / d;
  const my = a.cy + (distAlong * dy) / d;
  const rx = (-dy * h) / d;
  const ry = (dx * h) / d;
  return [
    [mx + rx, my + ry],
    [mx - rx, my - ry],
  ];
}

function isPointInsideOuterCycle(px: number, py: number, cycle: readonly GeomHalfEdge[], verts: readonly Pt[]): boolean {
  let winding = 0;
  const addSeg = (ax: number, ay: number, bx: number, by: number) => {
    const ux = ax - px;
    const uy = ay - py;
    const vx = bx - px;
    const vy = by - py;
    winding += Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  };
  for (let i = 0; i < cycle.length; i++) {
    const e = cycle[i];
    if (e.kind === 'line') {
      const a = verts[e.from];
      const b = verts[e.to];
      addSeg(a[0], a[1], b[0], b[1]);
    } else {
      const steps = Math.max(2, Math.ceil(Math.abs(e.dTheta) / 0.12));
      let prevX = e.cx + e.r * Math.cos(e.theta1);
      let prevY = e.cy + e.r * Math.sin(e.theta1);
      for (let s = 1; s <= steps; s++) {
        const ang = e.theta1 + (e.dTheta * s) / steps;
        const nextX = e.cx + e.r * Math.cos(ang);
        const nextY = e.cy + e.r * Math.sin(ang);
        addSeg(prevX, prevY, nextX, nextY);
        prevX = nextX;
        prevY = nextY;
      }
    }
  }
  return winding > Math.PI;
}

function findBestNeighborToMerge(
  adj: Map<number, Map<number, number>>,
  label: number,
  areas: readonly number[]
): number {
  const neighbors = adj.get(label);
  if (!neighbors) return -1;
  let best = -1;
  let bestArea = Infinity;
  let bestLen = -1;
  for (const [nb, len] of neighbors.entries()) {
    const nbArea = areas[nb] ?? 0;
    if (nbArea <= 0) continue;
    const areaEps = Number.isFinite(bestArea)
      ? Math.max(1e-6, Math.max(bestArea, nbArea) * 1e-4)
      : 0;
    if (
      best === -1 ||
      nbArea < bestArea - areaEps ||
      (Math.abs(nbArea - bestArea) <= areaEps && (len > bestLen || (len === bestLen && nb < best)))
    ) {
      best = nb;
      bestArea = nbArea;
      bestLen = len;
    }
  }
  return best;
}

function mergeAdjacency(
  areas: number[],
  adj: Map<number, Map<number, number>>,
  fromLabel: number,
  toLabel: number
): void {
  areas[toLabel] += areas[fromLabel];
  areas[fromLabel] = 0;

  const fromMap = adj.get(fromLabel);
  let toMap = adj.get(toLabel);
  if (!toMap) {
    toMap = new Map<number, number>();
    adj.set(toLabel, toMap);
  }
  toMap.delete(fromLabel);
  if (fromMap) {
    for (const [nb, len] of fromMap.entries()) {
      const nbMap = adj.get(nb);
      if (nbMap) nbMap.delete(fromLabel);
      if (nb === toLabel) continue;
      toMap.set(nb, (toMap.get(nb) ?? 0) + len);
      if (nbMap) nbMap.set(toLabel, (nbMap.get(toLabel) ?? 0) + len);
    }
  }
  adj.delete(fromLabel);
}

function buildCircleArrangementLayout(
  safeW: number,
  safeH: number,
  circles: readonly CircleDef[],
  minAreaRatio: number,
  maxPieces: number
): CirclePuzzleLayout | null {
  const minDim = Math.min(safeW, safeH);
  const totalBoardArea = safeW * safeH;
  const minAreaAbs = minAreaRatio * totalBoardArea;
  const vertEps = Math.max(1e-3, minDim * 0.0012);
  const insideEps = Math.max(1e-4, minDim * 0.0002);

  const verts: Pt[] = [];
  const getOrAddVert = (x: number, y: number): number => {
    for (let i = 0; i < verts.length; i++) {
      if (Math.hypot(verts[i][0] - x, verts[i][1] - y) <= vertEps) {
        return i;
      }
    }
    const id = verts.length;
    verts.push([x, y]);
    return id;
  };

  // Pre-seed the 4 board corners in CW order (top-left, top-right, bottom-right, bottom-left)
  getOrAddVert(0, 0);
  getOrAddVert(safeW, 0);
  getOrAddVert(safeW, safeH);
  getOrAddVert(0, safeH);

  const halfEdges: GeomHalfEdge[] = [];
  const outgoing: number[][] = [];
  const ensureVertBucket = (vid: number) => {
    while (outgoing.length <= vid) outgoing.push([]);
  };

  const addLineSegment = (v1: number, v2: number, isBorder: boolean): void => {
    if (v1 === v2) return;
    const p1 = verts[v1];
    const p2 = verts[v2];
    const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    if (len <= vertEps * 0.5) return;
    const fwdId = halfEdges.length;
    const angleFwd = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]);
    const revId = isBorder ? -1 : fwdId + 1;
    halfEdges.push({
      id: fwdId,
      from: v1,
      to: v2,
      twin: revId,
      kind: 'line',
      cx: 0,
      cy: 0,
      r: 0,
      theta1: 0,
      dTheta: 0,
      angle: angleFwd,
      curvature: 0,
      length: len,
      isBorder,
      faceId: -1,
    });
    ensureVertBucket(v1);
    ensureVertBucket(v2);
    outgoing[v1].push(fwdId);

    if (!isBorder) {
      halfEdges.push({
        id: revId,
        from: v2,
        to: v1,
        twin: fwdId,
        kind: 'line',
        cx: 0,
        cy: 0,
        r: 0,
        theta1: 0,
        dTheta: 0,
        angle: Math.atan2(p1[1] - p2[1], p1[0] - p2[0]),
        curvature: 0,
        length: len,
        isBorder: false,
        faceId: -1,
      });
      outgoing[v2].push(revId);
    }
  };

  const addCircleArc = (c: CircleDef, v1: number, v2: number, theta1: number, dTheta: number): void => {
    if (v1 === v2 || Math.abs(dTheta) < 1e-6) return;
    const len = c.r * Math.abs(dTheta);
    if (len <= vertEps * 0.5) return;
    const fwdId = halfEdges.length;
    const revId = fwdId + 1;
    const theta2 = theta1 + dTheta;
    halfEdges.push({
      id: fwdId,
      from: v1,
      to: v2,
      twin: revId,
      kind: 'arc',
      cx: c.cx,
      cy: c.cy,
      r: c.r,
      theta1,
      dTheta,
      angle: normAngleSigned(theta1 + Math.PI / 2),
      curvature: 1 / c.r,
      length: len,
      isBorder: false,
      faceId: -1,
    });
    halfEdges.push({
      id: revId,
      from: v2,
      to: v1,
      twin: fwdId,
      kind: 'arc',
      cx: c.cx,
      cy: c.cy,
      r: c.r,
      theta1: theta2,
      dTheta: -dTheta,
      angle: normAngleSigned(theta2 - Math.PI / 2),
      curvature: -1 / c.r,
      length: len,
      isBorder: false,
      faceId: -1,
    });
    ensureVertBucket(v1);
    ensureVertBucket(v2);
    outgoing[v1].push(fwdId);
    outgoing[v2].push(revId);
  };

  // 1. Split the 4 CW board edges by all circle intersections
  const borderParams: number[][] = [[0, 1], [0, 1], [0, 1], [0, 1]];
  const borderPointAt = (side: number, t: number): Pt => {
    if (side === 0) return [t * safeW, 0];
    if (side === 1) return [safeW, t * safeH];
    if (side === 2) return [(1 - t) * safeW, safeH];
    return [0, (1 - t) * safeH];
  };

  const circleAngles: number[][] = circles.map(() => []);

  for (let i = 0; i < circles.length; i++) {
    const c = circles[i];
    const rectPts = circleRectIntersections(c, safeW, safeH);
    for (const pt of rectPts) {
      const [px, py] = pt;
      if (Math.abs(py) < 1e-6) borderParams[0].push(px / safeW);
      else if (Math.abs(px - safeW) < 1e-6) borderParams[1].push(py / safeH);
      else if (Math.abs(py - safeH) < 1e-6) borderParams[2].push(1 - px / safeW);
      else if (Math.abs(px) < 1e-6) borderParams[3].push(1 - py / safeH);
      circleAngles[i].push(normAnglePos(Math.atan2(py - c.cy, px - c.cx)));
    }
  }

  for (let i = 0; i < circles.length; i++) {
    for (let j = i + 1; j < circles.length; j++) {
      const pts = circleCircleIntersections(circles[i], circles[j]);
      for (const [px, py] of pts) {
        if (px > -insideEps && px < safeW + insideEps && py > -insideEps && py < safeH + insideEps) {
          circleAngles[i].push(normAnglePos(Math.atan2(py - circles[i].cy, px - circles[i].cx)));
          circleAngles[j].push(normAnglePos(Math.atan2(py - circles[j].cy, px - circles[j].cx)));
        }
      }
    }
  }

  // Emit board boundary segments
  for (let side = 0; side < 4; side++) {
    const sorted = borderParams[side].sort((a, b) => a - b);
    const deduped: number[] = [sorted[0]];
    for (let k = 1; k < sorted.length; k++) {
      if (sorted[k] - deduped[deduped.length - 1] > 1e-5) {
        deduped.push(sorted[k]);
      }
    }
    if (deduped[deduped.length - 1] < 1) deduped[deduped.length - 1] = 1;
    for (let k = 0; k < deduped.length - 1; k++) {
      const p1 = borderPointAt(side, deduped[k]);
      const p2 = borderPointAt(side, deduped[k + 1]);
      addLineSegment(getOrAddVert(p1[0], p1[1]), getOrAddVert(p2[0], p2[1]), true);
    }
  }

  // Emit circle arcs clipped strictly to the board interior
  for (let i = 0; i < circles.length; i++) {
    const c = circles[i];
    const raw = circleAngles[i];
    if (raw.length === 0) {
      // Full floating circle strictly inside the board? Split into 2 exact semicircles.
      if (c.cx - c.r > insideEps && c.cx + c.r < safeW - insideEps && c.cy - c.r > insideEps && c.cy + c.r < safeH - insideEps) {
        const v0 = getOrAddVert(c.cx + c.r, c.cy);
        const v1 = getOrAddVert(c.cx - c.r, c.cy);
        addCircleArc(c, v0, v1, 0, Math.PI);
        addCircleArc(c, v1, v0, Math.PI, Math.PI);
      }
      continue;
    }

    raw.sort((a, b) => a - b);
    const unique: number[] = [];
    for (let k = 0; k < raw.length; k++) {
      if (unique.length === 0 || raw[k] - unique[unique.length - 1] > 1e-5) {
        unique.push(raw[k]);
      }
    }
    if (unique.length >= 2 && TWO_PI - unique[unique.length - 1] + unique[0] <= 1e-5) {
      unique.pop();
    }
    if (unique.length === 1) {
      // Single tangency point (rare fallback): split into 2 semicircles
      const t0 = unique[0];
      const t1 = t0 + Math.PI;
      const midX = c.cx + c.r * Math.cos(t0 + Math.PI / 2);
      const midY = c.cy + c.r * Math.sin(t0 + Math.PI / 2);
      if (midX > 0 && midX < safeW && midY > 0 && midY < safeH) {
        const v0 = getOrAddVert(c.cx + c.r * Math.cos(t0), c.cy + c.r * Math.sin(t0));
        const v1 = getOrAddVert(c.cx + c.r * Math.cos(t1), c.cy + c.r * Math.sin(t1));
        addCircleArc(c, v0, v1, t0, Math.PI);
        addCircleArc(c, v1, v0, t1, Math.PI);
      }
      continue;
    }

    for (let k = 0; k < unique.length; k++) {
      const t1 = unique[k];
      const t2 = k + 1 < unique.length ? unique[k + 1] : unique[0] + TWO_PI;
      const dTheta = t2 - t1;
      if (dTheta <= 1e-5) continue;
      const midTheta = t1 + dTheta * 0.5;
      const mx = c.cx + c.r * Math.cos(midTheta);
      const my = c.cy + c.r * Math.sin(midTheta);
      if (mx <= insideEps || mx >= safeW - insideEps || my <= insideEps || my >= safeH - insideEps) {
        continue;
      }
      const p1x = c.cx + c.r * Math.cos(t1);
      const p1y = c.cy + c.r * Math.sin(t1);
      const p2x = c.cx + c.r * Math.cos(t2);
      const p2y = c.cy + c.r * Math.sin(t2);
      const v1 = getOrAddVert(p1x, p1y);
      const v2 = getOrAddVert(p2x, p2y);
      if (dTheta > Math.PI * 1.98) {
        const midV = getOrAddVert(mx, my);
        addCircleArc(c, v1, midV, t1, dTheta * 0.5);
        addCircleArc(c, midV, v2, midTheta, dTheta * 0.5);
      } else {
        addCircleArc(c, v1, v2, t1, dTheta);
      }
    }
  }

  // Sort outgoing half-edges at each vertex by ascending (tangentAngle, curvature)
  for (let v = 0; v < outgoing.length; v++) {
    outgoing[v].sort((aId, bId) => {
      const a = halfEdges[aId];
      const b = halfEdges[bId];
      const diff = a.angle - b.angle;
      if (Math.abs(diff) > 1e-7) return diff;
      return a.curvature - b.curvature;
    });
  }

  // 2. Trace all right-side face cycles via DCEL turn rule
  const visited = new Uint8Array(halfEdges.length);
  const cycles: { edges: GeomHalfEdge[]; area: number }[] = [];

  for (let startId = 0; startId < halfEdges.length; startId++) {
    if (visited[startId]) continue;
    const cycle: GeomHalfEdge[] = [];
    let curId = startId;
    let safety = halfEdges.length + 4;
    let closedOk = false;

    while (safety-- > 0) {
      if (visited[curId]) {
        closedOk = curId === startId;
        break;
      }
      visited[curId] = 1;
      const cur = halfEdges[curId];
      cycle.push(cur);

      const list = outgoing[cur.to];
      if (!list || list.length === 0) break;

      if (cur.twin === -1) {
        // Exterior board border: arriving at a corner or circle-border intersection.
        // Sweep CCW from the reverse arrival vector (-dir) to hug the board interior on the right.
        const backAngle = normAngleSigned(cur.angle + Math.PI);
        let bestIdx = 0;
        let bestDelta = Infinity;
        for (let i = 0; i < list.length; i++) {
          const cand = halfEdges[list[i]];
          // CCW delta from backAngle to cand.angle in (0, 2pi]
          let delta = backAngle - cand.angle;
          if (delta <= 1e-9) delta += TWO_PI;
          if (delta < bestDelta) {
            bestDelta = delta;
            bestIdx = i;
          }
        }
        curId = list[bestIdx];
      } else {
        const twinIdx = list.indexOf(cur.twin);
        if (twinIdx === -1) break;
        const nextIdx = (twinIdx - 1 + list.length) % list.length;
        curId = list[nextIdx];
      }
    }

    if (!closedOk || cycle.length === 0) return null;
    let area = 0;
    for (let i = 0; i < cycle.length; i++) {
      area += halfEdgeSignedArea(cycle[i], verts);
    }
    cycles.push({ edges: cycle, area });
  }

  // 3. Separate CW outer faces (area > 0) and CCW hole cycles (area < 0)
  const outerFaces: { id: number; edges: GeomHalfEdge[]; outerArea: number; netArea: number }[] = [];
  const holes: { edges: GeomHalfEdge[]; area: number }[] = [];

  for (const c of cycles) {
    if (c.area > 1e-4) {
      const fid = outerFaces.length;
      for (const e of c.edges) e.faceId = fid;
      outerFaces.push({ id: fid, edges: c.edges, outerArea: c.area, netArea: c.area });
    } else if (c.area < -1e-4) {
      holes.push({ edges: c.edges, area: Math.abs(c.area) });
    }
  }
  if (outerFaces.length === 0) return null;

  // Assign each hole to its smallest enclosing outer face
  for (const hole of holes) {
    const sample = hole.edges[0];
    let sx: number;
    let sy: number;
    if (sample.kind === 'line') {
      const a = verts[sample.from];
      const b = verts[sample.to];
      const mx = (a[0] + b[0]) * 0.5;
      const my = (a[1] + b[1]) * 0.5;
      const len = Math.max(1e-6, Math.hypot(b[0] - a[0], b[1] - a[1]));
      // Right normal in screen coords (+y down) is (-dy, dx)
      sx = mx - ((b[1] - a[1]) / len) * insideEps;
      sy = my + ((b[0] - a[0]) / len) * insideEps;
    } else {
      const midTheta = sample.theta1 + sample.dTheta * 0.5;
      const shift = sample.dTheta > 0 ? -insideEps : insideEps;
      sx = sample.cx + (sample.r + shift) * Math.cos(midTheta);
      sy = sample.cy + (sample.r + shift) * Math.sin(midTheta);
    }

    let bestFace = -1;
    let bestArea = Infinity;
    for (const face of outerFaces) {
      if (face.outerArea <= hole.area - 1e-4) continue;
      if (face.outerArea < bestArea && isPointInsideOuterCycle(sx, sy, face.edges, verts)) {
        bestArea = face.outerArea;
        bestFace = face.id;
      }
    }
    if (bestFace === -1) return null;
    outerFaces[bestFace].netArea -= hole.area;
    for (const e of hole.edges) e.faceId = bestFace;
  }

  // Verify exact full-board area coverage
  const netSum = outerFaces.reduce((sum, f) => sum + f.netArea, 0);
  if (Math.abs(netSum - totalBoardArea) > totalBoardArea * 0.01) {
    return null;
  }

  // 4. Merge tiny faces (< minAreaAbs) and cap total region count (<= maxPieces)
  const faceAreas = outerFaces.map((f) => Math.max(0, f.netArea));
  const faceRoot = outerFaces.map((f) => f.id);
  const findRoot = (id: number): number => {
    let cur = id;
    while (faceRoot[cur] !== cur) cur = faceRoot[cur];
    let p = id;
    while (faceRoot[p] !== cur) {
      const next = faceRoot[p];
      faceRoot[p] = cur;
      p = next;
    }
    return cur;
  };

  const adj = new Map<number, Map<number, number>>();
  const bumpAdj = (a: number, b: number, len: number) => {
    let ma = adj.get(a);
    if (!ma) {
      ma = new Map<number, number>();
      adj.set(a, ma);
    }
    ma.set(b, (ma.get(b) ?? 0) + len);
    let mb = adj.get(b);
    if (!mb) {
      mb = new Map<number, number>();
      adj.set(b, mb);
    }
    mb.set(a, (mb.get(a) ?? 0) + len);
  };

  for (let i = 0; i < halfEdges.length; i++) {
    const e = halfEdges[i];
    if (e.twin === -1 || e.id > e.twin) continue;
    const fa = e.faceId;
    const fb = halfEdges[e.twin].faceId;
    if (fa >= 0 && fb >= 0 && fa !== fb) {
      bumpAdj(fa, fb, e.length);
    }
  }

  let merged = true;
  while (merged) {
    merged = false;
    let smallest = -1;
    let smallestArea = minAreaAbs;
    for (let id = 0; id < faceAreas.length; id++) {
      if (faceAreas[id] > 0 && faceAreas[id] < smallestArea) {
        smallestArea = faceAreas[id];
        smallest = id;
      }
    }
    if (smallest !== -1) {
      const target = findBestNeighborToMerge(adj, smallest, faceAreas);
      if (target !== -1) {
        faceRoot[smallest] = target;
        mergeAdjacency(faceAreas, adj, smallest, target);
        merged = true;
      }
    }
  }

  const countAlive = () => {
    let c = 0;
    for (let id = 0; id < faceAreas.length; id++) if (faceAreas[id] > 0) c++;
    return c;
  };
  while (countAlive() > maxPieces) {
    let smallest = -1;
    let smallestArea = Infinity;
    for (let id = 0; id < faceAreas.length; id++) {
      if (faceAreas[id] > 0 && faceAreas[id] < smallestArea) {
        smallestArea = faceAreas[id];
        smallest = id;
      }
    }
    if (smallest === -1) break;
    const target = findBestNeighborToMerge(adj, smallest, faceAreas);
    if (target === -1) break;
    faceRoot[smallest] = target;
    mergeAdjacency(faceAreas, adj, smallest, target);
  }

  // Remap surviving faces to [0 .. pieceCount - 1]
  const remap = new Map<number, number>();
  const finalAreas: number[] = [];
  for (let id = 0; id < faceAreas.length; id++) {
    if (faceAreas[id] <= 0) continue;
    remap.set(id, finalAreas.length);
    finalAreas.push(faceAreas[id]);
  }
  const pieceCount = finalAreas.length;
  if (pieceCount === 0) return null;

  const pieceOfEdge = (e: GeomHalfEdge): number => {
    if (e.faceId < 0) return -1;
    return remap.get(findRoot(e.faceId)) ?? -1;
  };

  // 5. Build canonical seam paths (chained smoothly between each neighbor pair)
  const neighborSets: Set<number>[] = Array.from({ length: pieceCount }, () => new Set<number>());
  const seamEdgesByPair = new Map<string, { a: number; b: number; edges: GeomHalfEdge[] }>();

  for (let i = 0; i < halfEdges.length; i++) {
    const e = halfEdges[i];
    if (e.twin === -1) continue;
    const pa = pieceOfEdge(e);
    const pb = pieceOfEdge(halfEdges[e.twin]);
    if (pa < 0 || pb < 0 || pa === pb) continue;
    if (pa > pb) continue; // emit canonical direction once (smaller piece on right)
    neighborSets[pa].add(pb);
    neighborSets[pb].add(pa);
    const key = `${pa}|${pb}`;
    let bucket = seamEdgesByPair.get(key);
    if (!bucket) {
      bucket = { a: pa, b: pb, edges: [] };
      seamEdgesByPair.set(key, bucket);
    }
    bucket.edges.push(e);
  }

  const canonicalSeams: CircleSeamDef[] = [];
  for (const { a, b, edges } of seamEdgesByPair.values()) {
    const used = new Uint8Array(edges.length);
    const outByV = new Map<number, number[]>();
    const inCount = new Map<number, number>();
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      const list = outByV.get(e.from);
      if (list) list.push(i);
      else outByV.set(e.from, [i]);
      inCount.set(e.to, (inCount.get(e.to) ?? 0) + 1);
    }

    const emitSeamFrom = (startIdx: number) => {
      const chain: GeomHalfEdge[] = [];
      let curIdx = startIdx;
      let closed = false;
      while (curIdx !== -1 && !used[curIdx]) {
        used[curIdx] = 1;
        const cur = edges[curIdx];
        chain.push(cur);
        if (cur.to === edges[startIdx].from) {
          closed = true;
          break;
        }
        const nextList = outByV.get(cur.to) ?? [];
        let nextIdx = -1;
        for (const cand of nextList) {
          if (!used[cand]) {
            nextIdx = cand;
            break;
          }
        }
        curIdx = nextIdx;
      }
      if (chain.length > 0) {
        canonicalSeams.push({ a, b, path: formatHalfEdgeChain(chain, verts, closed) });
      }
    };

    // Start open chains at vertices with no incoming seam edge of the same pair
    for (let i = 0; i < edges.length; i++) {
      if (!used[i] && (inCount.get(edges[i].from) ?? 0) === 0) {
        emitSeamFrom(i);
      }
    }
    // Remaining unused edges belong to closed loops (e.g., nested circle islands)
    for (let i = 0; i < edges.length; i++) {
      if (!used[i]) emitSeamFrom(i);
    }
  }

  // 6. Stitch each surviving piece's oriented boundary loops and outer board borders
  const pieceBoundaryEdges: GeomHalfEdge[][] = Array.from({ length: pieceCount }, () => []);
  const pieceBorderEdges: GeomHalfEdge[][] = Array.from({ length: pieceCount }, () => []);

  for (let i = 0; i < halfEdges.length; i++) {
    const e = halfEdges[i];
    const pRight = pieceOfEdge(e);
    if (pRight < 0) continue;
    const pLeft = e.twin === -1 ? -1 : pieceOfEdge(halfEdges[e.twin]);
    if (pLeft === pRight) continue; // internal merged edge vanishes cleanly
    pieceBoundaryEdges[pRight].push(e);
    if (pLeft === -1) pieceBorderEdges[pRight].push(e);
  }

  const pieces: CirclePieceDef[] = [];
  for (let pid = 0; pid < pieceCount; pid++) {
    const myEdges = pieceBoundaryEdges[pid];
    const used = new Uint8Array(myEdges.length);
    const outByV = new Map<number, number[]>();
    for (let i = 0; i < myEdges.length; i++) {
      const list = outByV.get(myEdges[i].from);
      if (list) list.push(i);
      else outByV.set(myEdges[i].from, [i]);
    }

    const bounds = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
    const subpaths: string[] = [];

    for (let i = 0; i < myEdges.length; i++) {
      if (used[i]) continue;
      const chain: GeomHalfEdge[] = [];
      let curIdx = i;
      const startV = myEdges[i].from;
      let safety = myEdges.length + 2;

      while (curIdx !== -1 && !used[curIdx] && safety-- > 0) {
        used[curIdx] = 1;
        const cur = myEdges[curIdx];
        chain.push(cur);
        extendBoundsByHalfEdge(cur, verts, bounds);
        if (cur.to === startV) break;

        const nextList = outByV.get(cur.to) ?? [];
        const unusedNext = nextList.filter((idx) => !used[idx]);
        if (unusedNext.length === 0) break;
        if (unusedNext.length === 1) {
          curIdx = unusedNext[0];
        } else {
          // Pinch vertex (rare): pick the tightest right turn so loops never cross
          const backAngle = normAngleSigned(cur.angle + Math.PI);
          let bestIdx = unusedNext[0];
          let bestDelta = Infinity;
          for (const candIdx of unusedNext) {
            const cand = myEdges[candIdx];
            let delta = backAngle - cand.angle;
            if (delta <= 1e-9) delta += TWO_PI;
            if (delta < bestDelta) {
              bestDelta = delta;
              bestIdx = candIdx;
            }
          }
          curIdx = bestIdx;
        }
      }

      if (chain.length > 0) {
        subpaths.push(formatHalfEdgeChain(chain, verts, true));
      }
    }

    // Build outer border stroke path (open chains along the rectangle frame)
    const bEdges = pieceBorderEdges[pid];
    const bUsed = new Uint8Array(bEdges.length);
    const bOut = new Map<number, number[]>();
    const bIn = new Map<number, number>();
    for (let i = 0; i < bEdges.length; i++) {
      const list = bOut.get(bEdges[i].from);
      if (list) list.push(i);
      else bOut.set(bEdges[i].from, [i]);
      bIn.set(bEdges[i].to, (bIn.get(bEdges[i].to) ?? 0) + 1);
    }
    const borderParts: string[] = [];
    const emitBorderFrom = (startIdx: number) => {
      const chain: GeomHalfEdge[] = [];
      let curIdx = startIdx;
      let closed = false;
      while (curIdx !== -1 && !bUsed[curIdx]) {
        bUsed[curIdx] = 1;
        const cur = bEdges[curIdx];
        chain.push(cur);
        if (cur.to === bEdges[startIdx].from) {
          closed = true;
          break;
        }
        const nextList = bOut.get(cur.to) ?? [];
        curIdx = nextList.find((idx) => !bUsed[idx]) ?? -1;
      }
      if (chain.length > 0) {
        borderParts.push(formatHalfEdgeChain(chain, verts, closed));
      }
    };
    for (let i = 0; i < bEdges.length; i++) {
      if (!bUsed[i] && (bIn.get(bEdges[i].from) ?? 0) === 0) emitBorderFrom(i);
    }
    for (let i = 0; i < bEdges.length; i++) {
      if (!bUsed[i]) emitBorderFrom(i);
    }

    if (!Number.isFinite(bounds.minX)) {
      bounds.minX = 0;
      bounds.minY = 0;
      bounds.maxX = safeW;
      bounds.maxY = safeH;
    }

    pieces.push({
      id: pid,
      origX: bounds.minX,
      origY: bounds.minY,
      w: Math.max(1, bounds.maxX - bounds.minX),
      h: Math.max(1, bounds.maxY - bounds.minY),
      path: subpaths.join(' '),
      outerBorderPath: borderParts.length > 0 ? borderParts.join(' ') : null,
      areaRatio: finalAreas[pid] / totalBoardArea,
      neighbors: Array.from(neighborSets[pid]).sort((x, y) => x - y),
    });
  }

  return {
    pieces,
    seamPaths: canonicalSeams,
    minAreaRatio,
  };
}

/**
 * Generates a deterministic overlapping-circle puzzle cut inside [0..boardW] x [0..boardH]
 * using an exact analytic planar arrangement so every curved edge is a razor-sharp SVG
 * circular arc (`A rx ry ...`) with zero staircasing. Tiny regions below `minAreaRatio`
 * are merged into the neighbor sharing their longest exact border.
 */
export function generateCirclePuzzleLayout(
  boardW: number,
  boardH: number,
  targetPieces: number,
  seedStr: string
): CirclePuzzleLayout {
  const safeW = Math.max(1, boardW);
  const safeH = Math.max(1, boardH);
  const minDim = Math.min(safeW, safeH);

  // Enforce a clear minimum piece area so tiny slivers never occur, while still
  // keeping enough distinct pieces close to what the cut selector promises.
  const minAreaRatio = Math.max(0.0085, 1 / Math.max(targetPieces * 3.0, 7));
  const maxPieces = Math.max(targetPieces + 2, Math.ceil(targetPieces * 1.25));
  const desiredMin = Math.max(2, Math.floor(targetPieces * 0.8));
  const baseCircles = Math.max(2, Math.min(14, Math.round(Math.sqrt(targetPieces) * 1.45)));

  const nearTangencyTol = Math.max(1, minDim * 0.01);
  const nearTripleTol = Math.max(1, minDim * 0.008);
  const corners: Pt[] = [
    [0, 0],
    [safeW, 0],
    [safeW, safeH],
    [0, safeH],
  ];

  let bestLayout: CirclePuzzleLayout | null = null;

  for (let attempt = 0; attempt < 8; attempt++) {
    let state = hashSeed(`${seedStr}#circles#${attempt}`) || 1;
    const nextUnit = (): number => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    const nextRange = (lo: number, hi: number): number => lo + nextUnit() * (hi - lo);

    const circleCount = Math.min(16, baseCircles + (attempt >= 3 ? attempt - 2 : 0));
    const circles: CircleDef[] = [];
    const existingVerts: Pt[] = [...corners];

    // Spread circle centers across an aspect-matched stratified grid so circles
    // cover the board evenly instead of clumping, and shrink the radius range as
    // circleCount grows so cuts stay balanced on both small and dense puzzles.
    let cols = Math.max(1, Math.round(Math.sqrt(circleCount * (safeW / safeH))));
    let rows = Math.max(1, Math.ceil(circleCount / cols));
    while (cols * rows < circleCount) {
      if (safeW / cols >= safeH / rows) cols++;
      else rows++;
    }
    const cellW = safeW / cols;
    const cellH = safeH / rows;
    const minCenterSpacing = Math.min(cellW, cellH) * 0.42;
    const countT = Math.max(0, Math.min(1, (circleCount - 2) / 12));
    const minRadiusRatio = 0.24 - 0.08 * countT; // 0.24 (few circles) -> 0.16 (many)
    const maxRadiusRatio = 0.48 - 0.20 * countT; // 0.48 (few circles) -> 0.28 (many)

    const cellIndices: number[] = [];
    for (let idx = 0; idx < cols * rows; idx++) cellIndices.push(idx);
    for (let idx = cellIndices.length - 1; idx > 0; idx--) {
      const swap = Math.floor(nextUnit() * (idx + 1));
      [cellIndices[idx], cellIndices[swap]] = [cellIndices[swap], cellIndices[idx]];
    }

    for (let i = 0; i < circleCount; i++) {
      let accepted: CircleDef | null = null;
      let acceptedPts: Pt[] = [];
      const cellIdx = cellIndices[i % cellIndices.length];
      const cellCol = cellIdx % cols;
      const cellRow = Math.floor(cellIdx / cols);
      const cellCenterX = (cellCol + 0.5) * cellW;
      const cellCenterY = (cellRow + 0.5) * cellH;

      for (let retry = 0; retry < 20; retry++) {
        const useFallbackFullBoard = retry >= 16;
        const spread = retry < 12 ? 0.78 : 1.15;
        const cx = useFallbackFullBoard
          ? nextRange(-0.04, 1.04) * safeW
          : Math.max(-0.06 * safeW, Math.min(1.06 * safeW, cellCenterX + nextRange(-0.5, 0.5) * cellW * spread));
        const cy = useFallbackFullBoard
          ? nextRange(-0.04, 1.04) * safeH
          : Math.max(-0.06 * safeH, Math.min(1.06 * safeH, cellCenterY + nextRange(-0.5, 0.5) * cellH * spread));
        const r = nextRange(minRadiusRatio, maxRadiusRatio) * minDim;
        const cand: CircleDef = { cx, cy, r, r2: r * r };

        // Keep centers reasonably spaced apart on primary retries
        if (retry < 10 && circles.some((o) => Math.hypot(cx - o.cx, cy - o.cy) < minCenterSpacing)) {
          continue;
        }

        // Must neither miss the board nor swallow the entire board rectangle
        const closestX = Math.max(0, Math.min(safeW, cx));
        const closestY = Math.max(0, Math.min(safeH, cy));
        if (Math.hypot(cx - closestX, cy - closestY) >= r - nearTangencyTol) continue;
        const allCornersInside = corners.every(([kx, ky]) => Math.hypot(cx - kx, cy - ky) < r + nearTangencyTol);
        if (allCornersInside) continue;

        // Avoid near-tangency with the 4 board edges
        const edgeDists = [Math.abs(cy), Math.abs(safeH - cy), Math.abs(cx), Math.abs(safeW - cx)];
        if (edgeDists.some((d) => Math.abs(d - r) < nearTangencyTol)) continue;

        // Avoid near-tangency / coincidence with existing circles
        let badCircle = false;
        const newPts: Pt[] = [...circleRectIntersections(cand, safeW, safeH)];
        for (const other of circles) {
          const d = Math.hypot(cx - other.cx, cy - other.cy);
          if (
            d < nearTangencyTol ||
            Math.abs(d - (r + other.r)) < nearTangencyTol ||
            Math.abs(d - Math.abs(r - other.r)) < nearTangencyTol
          ) {
            badCircle = true;
            break;
          }
          const cPts = circleCircleIntersections(cand, other);
          for (const [px, py] of cPts) {
            if (px > -1e-3 && px < safeW + 1e-3 && py > -1e-3 && py < safeH + 1e-3) {
              newPts.push([px, py]);
            }
          }
        }
        if (badCircle) continue;

        // Avoid near-triple intersections and intersections hugging existing corners/vertices
        let badVert = false;
        for (let a = 0; a < newPts.length && !badVert; a++) {
          const [ax, ay] = newPts[a];
          for (let b = 0; b < existingVerts.length; b++) {
            if (Math.hypot(ax - existingVerts[b][0], ay - existingVerts[b][1]) < nearTripleTol) {
              badVert = true;
              break;
            }
          }
          for (let b = a + 1; b < newPts.length; b++) {
            if (Math.hypot(ax - newPts[b][0], ay - newPts[b][1]) < nearTripleTol) {
              badVert = true;
              break;
            }
          }
        }
        if (badVert) continue;

        accepted = cand;
        acceptedPts = newPts;
        break;
      }

      if (accepted) {
        circles.push(accepted);
        existingVerts.push(...acceptedPts);
      }
    }

    const layout = buildCircleArrangementLayout(safeW, safeH, circles, minAreaRatio, maxPieces);
    if (!layout) continue;

    if (!bestLayout || layout.pieces.length > bestLayout.pieces.length) {
      bestLayout = layout;
    }
    if (layout.pieces.length >= desiredMin && layout.pieces.length <= maxPieces) {
      return layout;
    }
  }

  if (bestLayout) return bestLayout;

  // Ultimate fallback: whole board as a single smooth rectangle piece
  const fullPath = `M 0.000 0.000 L ${safeW.toFixed(3)} 0.000 L ${safeW.toFixed(3)} ${safeH.toFixed(3)} L 0.000 ${safeH.toFixed(3)} Z`;
  return {
    pieces: [
      {
        id: 0,
        origX: 0,
        origY: 0,
        w: safeW,
        h: safeH,
        path: fullPath,
        outerBorderPath: fullPath,
        areaRatio: 1,
        neighbors: [],
      },
    ],
    seamPaths: [],
    minAreaRatio,
  };
}

// ---------- Deterministic Mirrored Equilateral-Triangle Puzzle Cut ----------

export function getTriangleLineCountForPieces(pieces: number): number {
  if (pieces <= 6) return 1;
  if (pieces <= 12) return 2;
  if (pieces <= 20) return 3;
  if (pieces <= 25) return 4;
  return 5;
}

function clipPolygonToHalfPlane(
  poly: readonly Pt[],
  inside: (p: Pt) => boolean,
  intersect: (a: Pt, b: Pt) => Pt
): Pt[] {
  if (poly.length === 0) return [];
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const cur = poly[i];
    const next = poly[(i + 1) % poly.length];
    const curIn = inside(cur);
    const nextIn = inside(next);
    if (curIn && nextIn) {
      out.push(next);
    } else if (curIn && !nextIn) {
      out.push(intersect(cur, next));
    } else if (!curIn && nextIn) {
      out.push(intersect(cur, next));
      out.push(next);
    }
  }
  return out;
}

function clipPolygonToRect(poly: readonly Pt[], w: number, h: number): Pt[] {
  let out: Pt[] = [...poly];
  out = clipPolygonToHalfPlane(
    out,
    (p) => p[0] >= 0,
    (a, b) => [0, a[1] + ((0 - a[0]) / (b[0] - a[0])) * (b[1] - a[1])]
  );
  out = clipPolygonToHalfPlane(
    out,
    (p) => p[0] <= w,
    (a, b) => [w, a[1] + ((w - a[0]) / (b[0] - a[0])) * (b[1] - a[1])]
  );
  out = clipPolygonToHalfPlane(
    out,
    (p) => p[1] >= 0,
    (a, b) => [a[0] + ((0 - a[1]) / (b[1] - a[1])) * (b[0] - a[0]), 0]
  );
  out = clipPolygonToHalfPlane(
    out,
    (p) => p[1] <= h,
    (a, b) => [a[0] + ((h - a[1]) / (b[1] - a[1])) * (b[0] - a[0]), h]
  );
  return out;
}

function polygonSignedArea(poly: readonly Pt[]): number {
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s * 0.5;
}

/**
 * Generates a deterministic equilateral-triangle puzzle cut inside [0..boardW] x [0..boardH].
 * Picks a random angle, places `lineCount` (1..5) equally spaced parallel lines across the
 * image, and fills each strip with equilateral triangles mirrored across consecutive strips
 * so every 6 adjacent triangles (3 from each of two neighboring strips) form a regular hexagon.
 * Tiny corner chips below `minAreaRatio` are merged into their longest-border neighbor.
 */
export function generateTrianglePuzzleLayout(
  boardW: number,
  boardH: number,
  lineCount: number,
  seedStr: string
): CirclePuzzleLayout {
  const safeW = Math.max(1, boardW);
  const safeH = Math.max(1, boardH);
  const minDim = Math.min(safeW, safeH);
  const totalBoardArea = safeW * safeH;
  const lines = Math.max(1, Math.min(5, Math.round(lineCount)));

  let state = hashSeed(`${seedStr}#triangles#${lines}`) || 1;
  const nextUnit = (): number => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const theta = nextUnit() * Math.PI;
  const ux = Math.cos(theta);
  const uy = Math.sin(theta);
  const vx = -Math.sin(theta);
  const vy = Math.cos(theta);

  const cx = safeW * 0.5;
  const cy = safeH * 0.5;
  const uHalf = (safeW * Math.abs(ux) + safeH * Math.abs(uy)) * 0.5;
  const vHalf = (safeW * Math.abs(vx) + safeH * Math.abs(vy)) * 0.5;

  const stripH = (vHalf * 2) / (lines + 1);
  const side = (stripH * 2) / Math.sqrt(3);
  const fullTriArea = (stripH * side) * 0.5;
  const minAreaRatio = Math.max(0.008, Math.min(0.065, (0.35 * fullTriArea) / totalBoardArea));
  const minAreaAbs = totalBoardArea * minAreaRatio;
  const uPhase = nextUnit() * side;

  const toBoard = (u: number, v: number): Pt => [cx + u * ux + v * vx, cy + u * uy + v * vy];

  const vertEps = Math.max(1e-3, minDim * 0.0005);
  const verts: Pt[] = [];
  const getOrAddVert = (x: number, y: number): number => {
    const cxp = Math.max(0, Math.min(safeW, x));
    const cyp = Math.max(0, Math.min(safeH, y));
    for (let i = 0; i < verts.length; i++) {
      if (Math.hypot(verts[i][0] - cxp, verts[i][1] - cyp) <= vertEps) {
        return i;
      }
    }
    const id = verts.length;
    verts.push([cxp, cyp]);
    return id;
  };

  const halfEdges: GeomHalfEdge[] = [];
  const halfEdgeByDirected = new Map<string, number>();
  const faceAreas: number[] = [];

  const mMin = Math.floor((-uHalf - uPhase) / side) - 2;
  const mMax = Math.ceil((uHalf - uPhase) / side) + 2;

  const pushTri = (rawPts: readonly Pt[]) => {
    const clipped = clipPolygonToRect(rawPts, safeW, safeH);
    if (clipped.length < 3) return;
    let area = polygonSignedArea(clipped);
    if (Math.abs(area) <= 1e-3) return;
    const oriented = area > 0 ? clipped : [...clipped].reverse();
    area = Math.abs(area);

    const vIds: number[] = [];
    for (let i = 0; i < oriented.length; i++) {
      const vid = getOrAddVert(oriented[i][0], oriented[i][1]);
      if (vIds.length === 0 || vIds[vIds.length - 1] !== vid) {
        vIds.push(vid);
      }
    }
    if (vIds.length >= 2 && vIds[0] === vIds[vIds.length - 1]) vIds.pop();
    if (vIds.length < 3) return;

    const fid = faceAreas.length;
    faceAreas.push(area);

    for (let i = 0; i < vIds.length; i++) {
      const from = vIds[i];
      const to = vIds[(i + 1) % vIds.length];
      const p1 = verts[from];
      const p2 = verts[to];
      const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      const revKey = `${to}|${from}`;
      const twinId = halfEdgeByDirected.get(revKey) ?? -1;
      const eid = halfEdges.length;
      halfEdges.push({
        id: eid,
        from,
        to,
        twin: twinId,
        kind: 'line',
        cx: 0,
        cy: 0,
        r: 0,
        theta1: 0,
        dTheta: 0,
        angle: Math.atan2(p2[1] - p1[1], p2[0] - p1[0]),
        curvature: 0,
        length: len,
        isBorder: false,
        faceId: fid,
      });
      if (twinId !== -1) {
        halfEdges[twinId].twin = eid;
      }
      halfEdgeByDirected.set(`${from}|${to}`, eid);
    }
  };

  for (let k = 0; k <= lines; k++) {
    const v0 = -vHalf + k * stripH;
    const v1 = v0 + stripH;
    const mirrored = k % 2 === 1;
    for (let m = mMin; m <= mMax; m++) {
      if (!mirrored) {
        const a0 = uPhase + m * side;
        const a1 = uPhase + (m + 1) * side;
        const b0 = uPhase + (m + 0.5) * side;
        const b1 = uPhase + (m + 1.5) * side;
        pushTri([toBoard(a0, v0), toBoard(a1, v0), toBoard(b0, v1)]);
        pushTri([toBoard(a1, v0), toBoard(b1, v1), toBoard(b0, v1)]);
      } else {
        const b0 = uPhase + (m + 0.5) * side;
        const b1 = uPhase + (m + 1.5) * side;
        const c0 = uPhase + m * side;
        const c1 = uPhase + (m + 1) * side;
        pushTri([toBoard(b0, v0), toBoard(b1, v0), toBoard(c1, v1)]);
        pushTri([toBoard(b0, v0), toBoard(c1, v1), toBoard(c0, v1)]);
      }
    }
  }

  // Merge tiny edge chips (< minAreaAbs) into their longest-border neighbor
  const faceRoot = faceAreas.map((_, i) => i);
  const findRoot = (id: number): number => {
    let cur = id;
    while (faceRoot[cur] !== cur) cur = faceRoot[cur];
    let p = id;
    while (faceRoot[p] !== cur) {
      const next = faceRoot[p];
      faceRoot[p] = cur;
      p = next;
    }
    return cur;
  };

  const adj = new Map<number, Map<number, number>>();
  const bumpAdj = (a: number, b: number, len: number) => {
    let ma = adj.get(a);
    if (!ma) {
      ma = new Map<number, number>();
      adj.set(a, ma);
    }
    ma.set(b, (ma.get(b) ?? 0) + len);
    let mb = adj.get(b);
    if (!mb) {
      mb = new Map<number, number>();
      adj.set(b, mb);
    }
    mb.set(a, (mb.get(a) ?? 0) + len);
  };

  for (let i = 0; i < halfEdges.length; i++) {
    const e = halfEdges[i];
    if (e.twin === -1 || e.id > e.twin) continue;
    const fa = e.faceId;
    const fb = halfEdges[e.twin].faceId;
    if (fa !== fb) bumpAdj(fa, fb, e.length);
  }

  let merged = true;
  while (merged) {
    merged = false;
    let smallest = -1;
    let smallestArea = minAreaAbs;
    for (let id = 0; id < faceAreas.length; id++) {
      if (faceAreas[id] > 0 && faceAreas[id] < smallestArea) {
        smallestArea = faceAreas[id];
        smallest = id;
      }
    }
    if (smallest !== -1) {
      const target = findBestNeighborToMerge(adj, smallest, faceAreas);
      if (target !== -1) {
        faceRoot[smallest] = target;
        mergeAdjacency(faceAreas, adj, smallest, target);
        merged = true;
      }
    }
  }

  const remap = new Map<number, number>();
  const finalAreas: number[] = [];
  for (let id = 0; id < faceAreas.length; id++) {
    if (faceAreas[id] <= 0) continue;
    remap.set(id, finalAreas.length);
    finalAreas.push(faceAreas[id]);
  }
  const pieceCount = finalAreas.length;
  const pieceOfEdge = (e: GeomHalfEdge): number => remap.get(findRoot(e.faceId)) ?? -1;

  // Build canonical seam paths between neighboring pieces
  const neighborSets: Set<number>[] = Array.from({ length: pieceCount }, () => new Set<number>());
  const seamEdgesByPair = new Map<string, { a: number; b: number; edges: GeomHalfEdge[] }>();
  for (let i = 0; i < halfEdges.length; i++) {
    const e = halfEdges[i];
    if (e.twin === -1) continue;
    const pa = pieceOfEdge(e);
    const pb = pieceOfEdge(halfEdges[e.twin]);
    if (pa < 0 || pb < 0 || pa === pb || pa > pb) continue;
    neighborSets[pa].add(pb);
    neighborSets[pb].add(pa);
    const key = `${pa}|${pb}`;
    let bucket = seamEdgesByPair.get(key);
    if (!bucket) {
      bucket = { a: pa, b: pb, edges: [] };
      seamEdgesByPair.set(key, bucket);
    }
    bucket.edges.push(e);
  }

  const canonicalSeams: CircleSeamDef[] = [];
  for (const { a, b, edges } of seamEdgesByPair.values()) {
    const used = new Uint8Array(edges.length);
    const outByV = new Map<number, number[]>();
    const inCount = new Map<number, number>();
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      const list = outByV.get(e.from);
      if (list) list.push(i);
      else outByV.set(e.from, [i]);
      inCount.set(e.to, (inCount.get(e.to) ?? 0) + 1);
    }
    const emitFrom = (startIdx: number) => {
      const chain: GeomHalfEdge[] = [];
      let curIdx = startIdx;
      let closed = false;
      while (curIdx !== -1 && !used[curIdx]) {
        used[curIdx] = 1;
        const cur = edges[curIdx];
        chain.push(cur);
        if (cur.to === edges[startIdx].from) {
          closed = true;
          break;
        }
        curIdx = (outByV.get(cur.to) ?? []).find((idx) => !used[idx]) ?? -1;
      }
      if (chain.length > 0) {
        canonicalSeams.push({ a, b, path: formatHalfEdgeChain(chain, verts, closed) });
      }
    };
    for (let i = 0; i < edges.length; i++) {
      if (!used[i] && (inCount.get(edges[i].from) ?? 0) === 0) emitFrom(i);
    }
    for (let i = 0; i < edges.length; i++) {
      if (!used[i]) emitFrom(i);
    }
  }

  // Stitch piece closed boundary loops & outer board borders
  const pieceBoundaryEdges: GeomHalfEdge[][] = Array.from({ length: pieceCount }, () => []);
  const pieceBorderEdges: GeomHalfEdge[][] = Array.from({ length: pieceCount }, () => []);
  for (let i = 0; i < halfEdges.length; i++) {
    const e = halfEdges[i];
    const pRight = pieceOfEdge(e);
    if (pRight < 0) continue;
    const pLeft = e.twin === -1 ? -1 : pieceOfEdge(halfEdges[e.twin]);
    if (pLeft === pRight) continue;
    pieceBoundaryEdges[pRight].push(e);
    if (pLeft === -1) pieceBorderEdges[pRight].push(e);
  }

  const pieces: CirclePieceDef[] = [];
  for (let pid = 0; pid < pieceCount; pid++) {
    const myEdges = pieceBoundaryEdges[pid];
    const used = new Uint8Array(myEdges.length);
    const outByV = new Map<number, number[]>();
    for (let i = 0; i < myEdges.length; i++) {
      const list = outByV.get(myEdges[i].from);
      if (list) list.push(i);
      else outByV.set(myEdges[i].from, [i]);
    }
    const bounds = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
    const subpaths: string[] = [];

    for (let i = 0; i < myEdges.length; i++) {
      if (used[i]) continue;
      const chain: GeomHalfEdge[] = [];
      let curIdx = i;
      const startV = myEdges[i].from;
      let safety = myEdges.length + 2;
      while (curIdx !== -1 && !used[curIdx] && safety-- > 0) {
        used[curIdx] = 1;
        const cur = myEdges[curIdx];
        chain.push(cur);
        extendBoundsByHalfEdge(cur, verts, bounds);
        if (cur.to === startV) break;
        const unusedNext = (outByV.get(cur.to) ?? []).filter((idx) => !used[idx]);
        if (unusedNext.length === 0) break;
        if (unusedNext.length === 1) {
          curIdx = unusedNext[0];
        } else {
          const backAngle = normAngleSigned(cur.angle + Math.PI);
          let bestIdx = unusedNext[0];
          let bestDelta = Infinity;
          for (const candIdx of unusedNext) {
            let delta = backAngle - myEdges[candIdx].angle;
            if (delta <= 1e-9) delta += TWO_PI;
            if (delta < bestDelta) {
              bestDelta = delta;
              bestIdx = candIdx;
            }
          }
          curIdx = bestIdx;
        }
      }
      if (chain.length > 0) subpaths.push(formatHalfEdgeChain(chain, verts, true));
    }

    const bEdges = pieceBorderEdges[pid];
    const bUsed = new Uint8Array(bEdges.length);
    const bOut = new Map<number, number[]>();
    const bIn = new Map<number, number>();
    for (let i = 0; i < bEdges.length; i++) {
      const list = bOut.get(bEdges[i].from);
      if (list) list.push(i);
      else bOut.set(bEdges[i].from, [i]);
      bIn.set(bEdges[i].to, (bIn.get(bEdges[i].to) ?? 0) + 1);
    }
    const borderParts: string[] = [];
    const emitBorderFrom = (startIdx: number) => {
      const chain: GeomHalfEdge[] = [];
      let curIdx = startIdx;
      let closed = false;
      while (curIdx !== -1 && !bUsed[curIdx]) {
        bUsed[curIdx] = 1;
        const cur = bEdges[curIdx];
        chain.push(cur);
        if (cur.to === bEdges[startIdx].from) {
          closed = true;
          break;
        }
        curIdx = (bOut.get(cur.to) ?? []).find((idx) => !bUsed[idx]) ?? -1;
      }
      if (chain.length > 0) borderParts.push(formatHalfEdgeChain(chain, verts, closed));
    };
    for (let i = 0; i < bEdges.length; i++) {
      if (!bUsed[i] && (bIn.get(bEdges[i].from) ?? 0) === 0) emitBorderFrom(i);
    }
    for (let i = 0; i < bEdges.length; i++) {
      if (!bUsed[i]) emitBorderFrom(i);
    }

    pieces.push({
      id: pid,
      origX: bounds.minX,
      origY: bounds.minY,
      w: Math.max(1, bounds.maxX - bounds.minX),
      h: Math.max(1, bounds.maxY - bounds.minY),
      path: subpaths.join(' '),
      outerBorderPath: borderParts.length > 0 ? borderParts.join(' ') : null,
      areaRatio: finalAreas[pid] / totalBoardArea,
      neighbors: Array.from(neighborSets[pid]).sort((x, y) => x - y),
    });
  }

  return {
    pieces,
    seamPaths: canonicalSeams,
    minAreaRatio,
  };
}

export interface VariablePieceSpec {
  id: number;
  origX: number;
  origY: number;
  w: number;
  h: number;
  neighbors: readonly number[];
}

export function createInitialScatteredPositionsForSpecs(
  specs: readonly VariablePieceSpec[],
  tableW: number,
  tableH: number,
  padding: number
): PiecePosition[] {
  const n = specs.length;
  if (n === 0) return [];
  const slots = Array.from({ length: n }, (_, i) => i);
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  const estCols = Math.max(1, Math.ceil(Math.sqrt((n * tableW) / Math.max(1, tableH))));
  const estRows = Math.max(1, Math.ceil(n / estCols));
  const avgW = specs.reduce((s, p) => s + p.w, 0) / n;
  const avgH = specs.reduce((s, p) => s + p.h, 0) / n;
  const slotW = Math.max(1, (tableW - padding * 2) / estCols);
  const slotH = Math.max(1, (tableH - padding * 2) / estRows);

  return specs.map((spec, idx) => {
    const slot = slots[idx];
    const sr = Math.floor(slot / estCols);
    const sc = slot % estCols;
    const baseX = padding + sc * slotW + (slotW - spec.w) / 2;
    const baseY = padding + sr * slotH + (slotH - spec.h) / 2;
    const jitterX = (Math.random() - 0.5) * Math.min(slotW, avgW) * 0.25;
    const jitterY = (Math.random() - 0.5) * Math.min(slotH, avgH) * 0.25;
    const maxX = Math.max(padding, tableW - padding - spec.w);
    const maxY = Math.max(padding, tableH - padding - spec.h);
    return {
      x: Math.min(Math.max(padding, baseX + jitterX), maxX),
      y: Math.min(Math.max(padding, baseY + jitterY), maxY),
    };
  });
}

export function snapAndMergeGroupByNeighbors(
  positions: readonly PiecePosition[],
  groupIds: readonly number[],
  draggedGroupId: number,
  specs: readonly VariablePieceSpec[],
  snapTolerance: number,
  excludedGroupIds?: ReadonlySet<number>
): SnapResult {
  const nextPositions = positions.map((p) => ({ x: p.x, y: p.y }));
  const nextGroupIds = [...groupIds];
  const mergedTargets = new Set<number>();

  let bestErr = Infinity;
  let bestShiftX = 0;
  let bestShiftY = 0;
  let foundSeed = false;

  for (let id = 0; id < specs.length; id++) {
    if (nextGroupIds[id] !== draggedGroupId) continue;
    const aPos = nextPositions[id];
    const aSpec = specs[id];
    for (const nbId of aSpec.neighbors) {
      const targetGroup = nextGroupIds[nbId];
      if (targetGroup === draggedGroupId || excludedGroupIds?.has(targetGroup)) continue;
      const bPos = nextPositions[nbId];
      const bSpec = specs[nbId];
      const idealDx = bSpec.origX - aSpec.origX;
      const idealDy = bSpec.origY - aSpec.origY;
      const shiftX = bPos.x - idealDx - aPos.x;
      const shiftY = bPos.y - idealDy - aPos.y;
      const err = Math.hypot(shiftX, shiftY);
      if (err <= snapTolerance && err < bestErr) {
        bestErr = err;
        bestShiftX = shiftX;
        bestShiftY = shiftY;
        foundSeed = true;
      }
    }
  }

  if (!foundSeed) {
    return { snapped: false, positions: nextPositions, groupIds: nextGroupIds, mergedGroupCount: 0 };
  }

  for (let k = 0; k < nextGroupIds.length; k++) {
    if (nextGroupIds[k] === draggedGroupId) {
      nextPositions[k] = {
        x: nextPositions[k].x + bestShiftX,
        y: nextPositions[k].y + bestShiftY,
      };
    }
  }

  const alignTol = Math.max(2, snapTolerance * 0.25);
  let changed = true;
  while (changed) {
    changed = false;
    for (let id = 0; id < specs.length; id++) {
      if (nextGroupIds[id] !== draggedGroupId) continue;
      const aPos = nextPositions[id];
      const aSpec = specs[id];
      for (const nbId of aSpec.neighbors) {
        const targetGroup = nextGroupIds[nbId];
        if (targetGroup === draggedGroupId || excludedGroupIds?.has(targetGroup)) continue;
        const bPos = nextPositions[nbId];
        const bSpec = specs[nbId];
        const idealDx = bSpec.origX - aSpec.origX;
        const idealDy = bSpec.origY - aSpec.origY;
        const err = Math.hypot(bPos.x - (aPos.x + idealDx), bPos.y - (aPos.y + idealDy));
        if (err <= alignTol) {
          const gShiftX = aPos.x + idealDx - bPos.x;
          const gShiftY = aPos.y + idealDy - bPos.y;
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

export function snapGroupToBoardOriginBySpecs(
  positions: readonly PiecePosition[],
  groupIds: readonly number[],
  draggedGroupId: number,
  specs: readonly VariablePieceSpec[],
  boardOriginX: number,
  boardOriginY: number,
  snapTolerance: number,
  excludedGroupIds?: ReadonlySet<number>
): SnapResult {
  const nextPositions = positions.map((p) => ({ x: p.x, y: p.y }));
  const nextGroupIds = [...groupIds];

  const anchorIdx = nextGroupIds.findIndex((g) => g === draggedGroupId);
  if (anchorIdx === -1) {
    return { snapped: false, positions: nextPositions, groupIds: nextGroupIds, mergedGroupCount: 0 };
  }
  const anchorSpec = specs[anchorIdx];
  const shiftX = boardOriginX + anchorSpec.origX - nextPositions[anchorIdx].x;
  const shiftY = boardOriginY + anchorSpec.origY - nextPositions[anchorIdx].y;
  if (Math.hypot(shiftX, shiftY) > snapTolerance) {
    return { snapped: false, positions: nextPositions, groupIds: nextGroupIds, mergedGroupCount: 0 };
  }

  for (let k = 0; k < nextGroupIds.length; k++) {
    if (nextGroupIds[k] === draggedGroupId) {
      nextPositions[k] = {
        x: nextPositions[k].x + shiftX,
        y: nextPositions[k].y + shiftY,
      };
    }
  }

  const alignTol = Math.max(2, snapTolerance * 0.25);
  const mergedTargets = new Set<number>();
  let changed = true;
  while (changed) {
    changed = false;
    for (let id = 0; id < specs.length; id++) {
      if (nextGroupIds[id] !== draggedGroupId) continue;
      const aPos = nextPositions[id];
      const aSpec = specs[id];
      for (const nbId of aSpec.neighbors) {
        const targetGroup = nextGroupIds[nbId];
        if (targetGroup === draggedGroupId || excludedGroupIds?.has(targetGroup)) continue;
        const bPos = nextPositions[nbId];
        const bSpec = specs[nbId];
        const idealDx = bSpec.origX - aSpec.origX;
        const idealDy = bSpec.origY - aSpec.origY;
        const err = Math.hypot(bPos.x - (aPos.x + idealDx), bPos.y - (aPos.y + idealDy));
        if (err <= alignTol) {
          const gShiftX = aPos.x + idealDx - bPos.x;
          const gShiftY = aPos.y + idealDy - bPos.y;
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

