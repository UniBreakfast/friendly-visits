import {
  COLORING_PAGES,
  COTTAGE_COLORING_PAGES,
  getColoringPageKey,
} from '../game/coloringPages';
import { ANIMALS, AnimalId } from '../game/data';
import type { GiftShelfFilter, PlayerProgress, VisitMission } from '../game/engine';
import {
  MemoryCategory,
  PurchasedPuzzle,
  getMemoryItemById,
} from '../game/puzzles';
import { ANIMAL_STORIES, AnimalStory } from '../game/stories';

export const ALL_GALLERY_CATEGORIES: readonly MemoryCategory[] = [
  'cottage',
  'visit',
  'story',
  'meeting',
  'other',
];
export const INITIAL_GALLERY_CATEGORIES: readonly MemoryCategory[] = [
  'cottage',
  'visit',
  'story',
  'meeting',
];

const VALID_CATEGORIES = new Set<string>(ALL_GALLERY_CATEGORIES);
const VALID_ANIMAL_IDS = new Set<string>(ANIMALS.map((a) => a.id));
const VALID_GIFT_FILTERS = new Set<string>(['all', 'received', 'given']);
const VALID_ALPHABET_TABS = new Set<string>(['letters', 'numbers']);

const VALID_COLORING_PAGE_KEYS = new Set<string>(
  [...COLORING_PAGES, ...COTTAGE_COLORING_PAGES].map((p) => getColoringPageKey(p))
);

export type AlphabetTab = 'letters' | 'numbers';

export interface GalleryRouteFilters {
  showOnlyPuzzles: boolean;
  selectedCategories: MemoryCategory[];
}

export type AppRoute =
  | { type: 'title' }
  | { type: 'village' }
  | { type: 'gallery'; puzzles: boolean; cats: MemoryCategory[] }
  | { type: 'coloring'; pageKey: string | null }
  | { type: 'album'; filter: GiftShelfFilter; authorId: AnimalId | null }
  | { type: 'alphabet'; tab: AlphabetTab }
  | { type: 'puzzle'; puzzleId: string }
  | { type: 'music' }
  | { type: 'music_room' }
  | { type: 'visit' }
  | { type: 'knowledge' }
  | { type: 'story'; storyId: string };

export interface ResolvedRouteState {
  screen: 'title' | 'playing';
  showGallery: boolean;
  galleryFilters: GalleryRouteFilters;
  showKnowledge: boolean;
  showColoring: boolean;
  coloringPageKey: string | null;
  showGiftAlbum: boolean;
  albumFilter: GiftShelfFilter;
  albumAuthorId: AnimalId | null;
  showAlphabet: boolean;
  alphabetTab: AlphabetTab;
  showMusicLab: boolean;
  showMusicRoom: boolean;
  activePuzzle: PurchasedPuzzle | null;
  activeMission: VisitMission | null;
  standaloneStory: AnimalStory | null;
  didFallback: boolean;
}

export function createDefaultGalleryFilters(): GalleryRouteFilters {
  return {
    showOnlyPuzzles: false,
    selectedCategories: [...INITIAL_GALLERY_CATEGORIES],
  };
}

function safeDecodeSegment(raw: string): string | null {
  try {
    return decodeURIComponent(raw);
  } catch {
    return null;
  }
}

function normalizePathname(pathname: string): string {
  if (!pathname) return '/';
  const collapsed = pathname.replace(/\/+/g, '/');
  if (collapsed.length > 1 && collapsed.endsWith('/')) {
    return collapsed.slice(0, -1);
  }
  return collapsed;
}

function normalizeCategories(cats: readonly string[]): MemoryCategory[] {
  const seen = new Set<MemoryCategory>();
  for (const c of cats) {
    if (VALID_CATEGORIES.has(c)) {
      seen.add(c as MemoryCategory);
    }
  }
  return ALL_GALLERY_CATEGORIES.filter((cat) => seen.has(cat));
}

function arraysEqual(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

/**
 * Parses a browser pathname + query string into a typed AppRoute.
 * Returns null for unrecognized paths.
 */
export function parseAppRoute(pathname: string, search = ''): AppRoute | null {
  const normalized = normalizePathname(pathname);
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);

  if (normalized === '/') {
    return { type: 'title' };
  }
  if (normalized === '/village') {
    return { type: 'village' };
  }
  if (normalized === '/gallery') {
    const puzzlesParam = params.get('puzzles');
    const puzzles = puzzlesParam === '1' || puzzlesParam === 'true';
    const hasCatsParam = params.has('cats');
    let cats: MemoryCategory[];
    if (hasCatsParam) {
      const rawCats = (params.get('cats') ?? '')
        .split(',')
        .map((token) => token.trim())
        .filter(Boolean);
      cats = normalizeCategories(rawCats);
    } else {
      cats = puzzles ? [] : [...INITIAL_GALLERY_CATEGORIES];
    }
    return { type: 'gallery', puzzles, cats };
  }
  if (normalized === '/coloring') {
    return { type: 'coloring', pageKey: null };
  }
  if (normalized.startsWith('/coloring/')) {
    const segment = normalized.slice('/coloring/'.length);
    if (!segment || segment.includes('/')) return null;
    const pageKey = safeDecodeSegment(segment);
    if (!pageKey) return null;
    return { type: 'coloring', pageKey };
  }
  if (normalized === '/album') {
    const rawFilter = params.get('filter') ?? 'all';
    const filter: GiftShelfFilter = VALID_GIFT_FILTERS.has(rawFilter)
      ? (rawFilter as GiftShelfFilter)
      : 'all';
    const rawAuthor = params.get('author');
    const authorId: AnimalId | null =
      rawAuthor && VALID_ANIMAL_IDS.has(rawAuthor) ? (rawAuthor as AnimalId) : null;
    return { type: 'album', filter, authorId };
  }
  if (normalized === '/alphabet') {
    const rawTab = params.get('tab') ?? 'letters';
    const tab: AlphabetTab = VALID_ALPHABET_TABS.has(rawTab)
      ? (rawTab as AlphabetTab)
      : 'letters';
    return { type: 'alphabet', tab };
  }
  if (normalized.startsWith('/puzzle/')) {
    const segment = normalized.slice('/puzzle/'.length);
    if (!segment || segment.includes('/')) return null;
    const puzzleId = safeDecodeSegment(segment);
    if (!puzzleId) return null;
    return { type: 'puzzle', puzzleId };
  }
  if (normalized === '/music') {
    return { type: 'music' };
  }
  if (normalized === '/music-room') {
    return { type: 'music_room' };
  }
  if (normalized === '/visit') {
    return { type: 'visit' };
  }
  if (normalized === '/knowledge') {
    return { type: 'knowledge' };
  }
  if (normalized.startsWith('/story/')) {
    const segment = normalized.slice('/story/'.length);
    if (!segment || segment.includes('/')) return null;
    const storyId = safeDecodeSegment(segment);
    if (!storyId) return null;
    return { type: 'story', storyId };
  }

  return null;
}

/**
 * Formats an AppRoute into a canonical relative URL (path + optional query string).
 */
export function formatAppRoute(route: AppRoute): string {
  switch (route.type) {
    case 'title':
      return '/';
    case 'village':
      return '/village';
    case 'gallery': {
      const params = new URLSearchParams();
      const normalizedCats = normalizeCategories(route.cats);
      if (route.puzzles) {
        params.set('puzzles', '1');
        if (normalizedCats.length > 0) {
          params.set('cats', normalizedCats.join(','));
        }
      } else if (!arraysEqual(normalizedCats, INITIAL_GALLERY_CATEGORIES)) {
        params.set('cats', normalizedCats.join(','));
      }
      const qs = params.toString();
      return qs ? `/gallery?${qs}` : '/gallery';
    }
    case 'coloring':
      return route.pageKey
        ? `/coloring/${encodeURIComponent(route.pageKey)}`
        : '/coloring';
    case 'album': {
      const params = new URLSearchParams();
      if (route.filter !== 'all') {
        params.set('filter', route.filter);
      }
      if (route.authorId) {
        params.set('author', route.authorId);
      }
      const qs = params.toString();
      return qs ? `/album?${qs}` : '/album';
    }
    case 'alphabet':
      return route.tab === 'numbers' ? '/alphabet?tab=numbers' : '/alphabet';
    case 'puzzle':
      return `/puzzle/${encodeURIComponent(route.puzzleId)}`;
    case 'music':
      return '/music';
    case 'music_room':
      return '/music-room';
    case 'visit':
      return '/visit';
    case 'knowledge':
      return '/knowledge';
    case 'story':
      return `/story/${encodeURIComponent(route.storyId)}`;
  }
}

export function isValidColoringPageKey(pageKey: string): boolean {
  return VALID_COLORING_PAGE_KEYS.has(pageKey);
}

/**
 * Validates a parsed deep-link route against current player progress and active session.
 * When a target is invalid, unknown, or not unlocked yet, falls back cleanly to /village.
 */
export function resolveInitialRoute(
  route: AppRoute | null,
  progress: PlayerProgress,
  savedActiveMission: VisitMission | null
): ResolvedRouteState {
  const base: ResolvedRouteState = {
    screen: 'playing',
    showGallery: false,
    galleryFilters: createDefaultGalleryFilters(),
    showKnowledge: false,
    showColoring: false,
    coloringPageKey: null,
    showGiftAlbum: false,
    albumFilter: 'all',
    albumAuthorId: null,
    showAlphabet: false,
    alphabetTab: 'letters',
    showMusicLab: false,
    showMusicRoom: false,
    activePuzzle: null,
    activeMission: null,
    standaloneStory: null,
    didFallback: false,
  };

  if (!route) {
    return { ...base, didFallback: true };
  }

  switch (route.type) {
    case 'title':
      return { ...base, screen: 'title' };
    case 'village':
      return base;
    case 'gallery':
      return {
        ...base,
        showGallery: true,
        galleryFilters: {
          showOnlyPuzzles: route.puzzles,
          selectedCategories: normalizeCategories(route.cats),
        },
      };
    case 'coloring':
      if (
        route.pageKey !== null &&
        (!VALID_COLORING_PAGE_KEYS.has(route.pageKey) ||
          !(progress.purchasedColoringKeys ?? []).includes(route.pageKey))
      ) {
        return { ...base, didFallback: true };
      }
      return {
        ...base,
        showColoring: true,
        coloringPageKey: route.pageKey,
      };
    case 'album':
      if (route.authorId && !progress.unlockedAnimals.includes(route.authorId)) {
        return { ...base, didFallback: true };
      }
      return {
        ...base,
        showGiftAlbum: true,
        albumFilter: route.filter,
        albumAuthorId: route.authorId,
      };
    case 'alphabet':
      return {
        ...base,
        showAlphabet: true,
        alphabetTab: route.tab,
      };
    case 'puzzle': {
      const puzzle =
        progress.purchasedPuzzles.find((p) => p.id === route.puzzleId) ?? null;
      if (!puzzle || !getMemoryItemById(puzzle.memoryId)) {
        return { ...base, didFallback: true };
      }
      return {
        ...base,
        activePuzzle: puzzle,
      };
    }
    case 'music':
      return {
        ...base,
        showMusicLab: true,
      };
    case 'music_room':
      return {
        ...base,
        showMusicRoom: true,
      };
    case 'visit':
      if (!savedActiveMission) {
        return { ...base, didFallback: true };
      }
      return {
        ...base,
        activeMission: savedActiveMission,
      };
    case 'knowledge':
      return {
        ...base,
        showKnowledge: true,
      };
    case 'story': {
      const story = ANIMAL_STORIES.find((s) => s.id === route.storyId) ?? null;
      if (!story || !progress.readStoryIds.includes(story.id)) {
        return { ...base, didFallback: true };
      }
      return {
        ...base,
        standaloneStory: story,
      };
    }
  }
}

/**
 * Replaces the visible browser URL without adding a history entry or erasing
 * backNavigation's `{ __fvApp, __fvDepth }` marker stored in `history.state`.
 */
export function replaceUrlPreservingState(pathWithSearch: string): void {
  if (typeof window === 'undefined') return;
  const current = `${window.location.pathname}${window.location.search}`;
  if (current === pathWithSearch) return;
  try {
    window.history.replaceState(window.history.state, '', pathWithSearch);
  } catch {
    // Ignore browsers/iframes that restrict history.replaceState
  }
}
