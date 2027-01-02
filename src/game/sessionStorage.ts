import { ANIMALS, AnimalId } from './data';
import {
  PackingTrayState,
  PlayerProgress,
  VisitMission,
  createPackingTrayState,
} from './engine';
import { PiecePosition } from './puzzles';
import type { FairShareState } from './mathTasks';

const SESSION_STORAGE_KEY = 'zviryata_v_gosti_session_v1';
const VISIT_DRAFT_STORAGE_KEY = 'zviryata_v_gosti_visit_draft_v1';
const PUZZLE_DRAFTS_STORAGE_KEY = 'zviryata_v_gosti_puzzle_drafts_v1';

const MAX_PUZZLE_DRAFTS = 10;
const VALID_ANIMAL_IDS = new Set<string>(ANIMALS.map((a) => a.id));
const VALID_VISIT_STEPS = new Set<string>([
  'remember',
  'pack_letter',
  'pack_count',
  'compare',
  'missing_number',
  'fair_share',
  'add_subtract',
  'missing_letter',
  'letter_case',
  'hear_letter',
  'vowel_consonant',
  'syllable_count',
  'word_anagram',
  'read_match',
  'odd_one_out',
  'host_prep',
  'syllables',
  'knock_door',
  'celebrate',
]);

export type PersistedScreenState = 'title' | 'playing';

export type PersistedVisitStep =
  | 'remember'
  | 'pack_letter'
  | 'pack_count'
  | 'compare'
  | 'missing_number'
  | 'fair_share'
  | 'add_subtract'
  | 'missing_letter'
  | 'letter_case'
  | 'hear_letter'
  | 'vowel_consonant'
  | 'syllable_count'
  | 'word_anagram'
  | 'read_match'
  | 'odd_one_out'
  | 'host_prep'
  | 'syllables'
  | 'knock_door'
  | 'celebrate';

export interface AppSessionState {
  screen: PersistedScreenState;
  selectedGuestId: AnimalId;
  selectedHostId: AnimalId;
  activeMission: VisitMission | null;
  newlyUnlockedAnimalId: AnimalId | null;
  showGallery: boolean;
  activePuzzleId: string | null;
}

export interface VisitDraftState {
  missionId: string;
  step: PersistedVisitStep;
  activeStageIndex?: number;
  completedStageIds?: string[];
  packingTray: PackingTrayState;
  selectedPictureIds: string[];
  letterChallengeDone: boolean;
  mathTaskDone?: boolean;
  fairShareState?: FairShareState | null;
  literacyTaskDone?: boolean;
  logicTaskDone?: boolean;
  sortedVowelConsonantIds?: string[];
  syllableCountClaps?: number;
  placedAnagramIds?: string[];
  hostPrepIds: string[];
  hostPrepDone: boolean;
  placedSyllableIds: string[];
  syllablesDone: boolean;
  knockCount: number;
  doorOpened: boolean;
  mistakesCount: number;
  chosenStoryId: string | null;
  celebrated: boolean;
}

export interface PuzzleDraftState {
  puzzleId: string;
  tableW: number;
  tableH: number;
  cellW: number;
  cellH: number;
  positions: PiecePosition[];
  groupIds: number[];
  groupOrder: number[];
  showHint: boolean;
  updatedAt: number;
}

function isValidAnimalId(value: unknown): value is AnimalId {
  return typeof value === 'string' && VALID_ANIMAL_IDS.has(value);
}

function isValidVisitMission(value: unknown): value is VisitMission {
  if (!value || typeof value !== 'object') return false;
  const m = value as Partial<VisitMission>;
  return (
    typeof m.id === 'string' &&
    m.id.length > 0 &&
    isValidAnimalId(m.guestId) &&
    isValidAnimalId(m.hostId) &&
    (m.difficulty === 'toddler' || m.difficulty === 'explorer') &&
    typeof m.targetLetter === 'string' &&
    typeof m.targetLetterWord === 'string' &&
    typeof m.targetLetterImageUrl === 'string' &&
    typeof m.letterChallengeType === 'string' &&
    Array.isArray(m.letterChoices) &&
    Array.isArray(m.letterPictureOptions) &&
    typeof m.letterPictureTargetCount === 'number' &&
    typeof m.targetCount === 'number' &&
    m.targetCount > 0 &&
    typeof m.treatId === 'string' &&
    typeof m.trayTotalCount === 'number' &&
    m.trayTotalCount > 0 &&
    typeof m.doorChallengeType === 'string' &&
    Array.isArray(m.doorNumberChoices) &&
    typeof m.returnGiftVisual === 'string' &&
    typeof m.returnGiftTitle === 'string' &&
    typeof m.sceneStyle === 'string'
  );
}

function isValidPackingTray(value: unknown, fallbackTotal: number): PackingTrayState {
  if (!value || typeof value !== 'object') {
    return createPackingTrayState(fallbackTotal);
  }
  const t = value as Partial<PackingTrayState>;
  if (!Array.isArray(t.traySlots) || !Array.isArray(t.basketSlots)) {
    return createPackingTrayState(fallbackTotal);
  }
  if (t.traySlots.length !== fallbackTotal || t.basketSlots.length !== fallbackTotal) {
    return createPackingTrayState(fallbackTotal);
  }
  const validTray = t.traySlots.every((slot) => typeof slot === 'boolean');
  const validBasket = t.basketSlots.every(
    (slot) => slot === null || (typeof slot === 'number' && Number.isInteger(slot) && slot >= 0 && slot < fallbackTotal)
  );
  if (!validTray || !validBasket) {
    return createPackingTrayState(fallbackTotal);
  }
  return {
    traySlots: [...t.traySlots],
    basketSlots: [...t.basketSlots],
  };
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function getLocalStorage(): Storage | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  return window.localStorage;
}

export function normalizeAppSession(
  raw: unknown,
  progress: PlayerProgress
): AppSessionState | null {
  if (!raw || typeof raw !== 'object') return null;
  const parsed = raw as Record<string, unknown>;
  const unlockedSet = new Set<AnimalId>(progress.unlockedAnimals);

  const screen: PersistedScreenState =
    parsed.screen === 'playing' || parsed.screen === 'paused' ? 'playing' : 'title';

  const fallbackGuest = progress.unlockedAnimals[0] ?? 'bunny';
  const fallbackHost = progress.unlockedAnimals[1] ?? progress.unlockedAnimals[0] ?? 'bear';

  let selectedGuestId: AnimalId =
    isValidAnimalId(parsed.selectedGuestId) && unlockedSet.has(parsed.selectedGuestId)
      ? parsed.selectedGuestId
      : fallbackGuest;
  let selectedHostId: AnimalId =
    isValidAnimalId(parsed.selectedHostId) && unlockedSet.has(parsed.selectedHostId)
      ? parsed.selectedHostId
      : fallbackHost;
  if (selectedGuestId === selectedHostId) {
    selectedHostId = progress.unlockedAnimals.find((id) => id !== selectedGuestId) ?? fallbackHost;
  }

  const activeMission = isValidVisitMission(parsed.activeMission) ? parsed.activeMission : null;
  const newlyUnlockedAnimalId =
    isValidAnimalId(parsed.newlyUnlockedAnimalId) ? parsed.newlyUnlockedAnimalId : null;
  const showGallery = parsed.showGallery === true;
  const activePuzzleId =
    typeof parsed.activePuzzleId === 'string' &&
    progress.purchasedPuzzles.some((p) => p.id === parsed.activePuzzleId)
      ? parsed.activePuzzleId
      : null;

  return {
    screen,
    selectedGuestId,
    selectedHostId,
    activeMission,
    newlyUnlockedAnimalId,
    showGallery,
    activePuzzleId,
  };
}

export function loadAppSession(progress: PlayerProgress): AppSessionState | null {
  const storage = getLocalStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    return normalizeAppSession(JSON.parse(raw), progress);
  } catch {
    return null;
  }
}

export function saveAppSession(session: AppSessionState): void {
  const storage = getLocalStorage();
  if (!storage) return;
  try {
    storage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAppSession(): void {
  const storage = getLocalStorage();
  if (!storage) return;
  try {
    storage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadVisitDraft(mission: VisitMission): VisitDraftState | null {
  const storage = getLocalStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(VISIT_DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<VisitDraftState>;
    if (!parsed || parsed.missionId !== mission.id) return null;
    if (typeof parsed.step !== 'string' || !VALID_VISIT_STEPS.has(parsed.step)) return null;

    return {
      missionId: mission.id,
      step: parsed.step as PersistedVisitStep,
      activeStageIndex:
        typeof parsed.activeStageIndex === 'number' &&
        Number.isInteger(parsed.activeStageIndex) &&
        parsed.activeStageIndex >= 0
          ? parsed.activeStageIndex
          : 0,
      completedStageIds: isStringArray(parsed.completedStageIds) ? parsed.completedStageIds : [],
      packingTray: isValidPackingTray(parsed.packingTray, mission.trayTotalCount),
      selectedPictureIds: isStringArray(parsed.selectedPictureIds) ? parsed.selectedPictureIds : [],
      letterChallengeDone: parsed.letterChallengeDone === true,
      mathTaskDone: parsed.mathTaskDone === true,
      fairShareState:
        parsed.fairShareState &&
        Array.isArray(parsed.fairShareState.itemLocations) &&
        parsed.fairShareState.itemLocations.every(
          (loc) => loc === 'table' || (typeof loc === 'number' && Number.isInteger(loc) && loc >= 0 && loc < 3)
        )
          ? { itemLocations: [...parsed.fairShareState.itemLocations] }
          : null,
      literacyTaskDone: parsed.literacyTaskDone === true,
      logicTaskDone: parsed.logicTaskDone === true,
      sortedVowelConsonantIds: isStringArray(parsed.sortedVowelConsonantIds)
        ? parsed.sortedVowelConsonantIds
        : [],
      syllableCountClaps:
        typeof parsed.syllableCountClaps === 'number' && parsed.syllableCountClaps >= 0
          ? Math.floor(parsed.syllableCountClaps)
          : 0,
      placedAnagramIds: isStringArray(parsed.placedAnagramIds) ? parsed.placedAnagramIds : [],
      hostPrepIds: isStringArray(parsed.hostPrepIds) ? parsed.hostPrepIds : [],
      hostPrepDone: parsed.hostPrepDone === true,
      placedSyllableIds: isStringArray(parsed.placedSyllableIds) ? parsed.placedSyllableIds : [],
      syllablesDone: parsed.syllablesDone === true,
      knockCount:
        typeof parsed.knockCount === 'number' && parsed.knockCount >= 0
          ? Math.floor(parsed.knockCount)
          : 0,
      doorOpened: parsed.doorOpened === true,
      mistakesCount:
        typeof parsed.mistakesCount === 'number' && parsed.mistakesCount >= 0
          ? Math.floor(parsed.mistakesCount)
          : 0,
      chosenStoryId: typeof parsed.chosenStoryId === 'string' ? parsed.chosenStoryId : null,
      celebrated: parsed.celebrated === true,
    };
  } catch {
    return null;
  }
}

export function saveVisitDraft(draft: VisitDraftState): void {
  const storage = getLocalStorage();
  if (!storage) return;
  try {
    storage.setItem(VISIT_DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearVisitDraft(): void {
  const storage = getLocalStorage();
  if (!storage) return;
  try {
    storage.removeItem(VISIT_DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function readPuzzleDraftsMap(): Record<string, PuzzleDraftState> {
  const storage = getLocalStorage();
  if (!storage) return {};
  try {
    const raw = storage.getItem(PUZZLE_DRAFTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, PuzzleDraftState>;
  } catch {
    return {};
  }
}

function writePuzzleDraftsMap(map: Record<string, PuzzleDraftState>): void {
  const storage = getLocalStorage();
  if (!storage) return;
  try {
    const entries = Object.values(map)
      .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0))
      .slice(0, MAX_PUZZLE_DRAFTS);
    const trimmed: Record<string, PuzzleDraftState> = {};
    for (const entry of entries) {
      trimmed[entry.puzzleId] = entry;
    }
    storage.setItem(PUZZLE_DRAFTS_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors
  }
}

function normalizePuzzleDraft(
  puzzleId: string,
  draft: PuzzleDraftState | undefined,
  expectedPieces?: number
): PuzzleDraftState | null {
  if (!draft || draft.puzzleId !== puzzleId) return null;
  if (
    !Number.isFinite(draft.tableW) ||
    draft.tableW <= 0 ||
    !Number.isFinite(draft.tableH) ||
    draft.tableH <= 0 ||
    !Number.isFinite(draft.cellW) ||
    draft.cellW <= 0 ||
    !Number.isFinite(draft.cellH) ||
    draft.cellH <= 0
  ) {
    return null;
  }
  if (!Array.isArray(draft.positions) || draft.positions.length === 0) {
    return null;
  }
  const pieceCount = expectedPieces ?? draft.positions.length;
  if (
    pieceCount <= 0 ||
    draft.positions.length !== pieceCount ||
    !Array.isArray(draft.groupIds) ||
    draft.groupIds.length !== pieceCount ||
    !Array.isArray(draft.groupOrder) ||
    draft.groupOrder.length === 0 ||
    draft.groupOrder.length > pieceCount
  ) {
    return null;
  }
  const validPositions = draft.positions.every(
    (p) => p && typeof p.x === 'number' && Number.isFinite(p.x) && typeof p.y === 'number' && Number.isFinite(p.y)
  );
  const validGroupIds = draft.groupIds.every(
    (id) => typeof id === 'number' && Number.isInteger(id) && id >= 0 && id < pieceCount
  );
  const validGroupOrder = draft.groupOrder.every(
    (id) => typeof id === 'number' && Number.isInteger(id) && id >= 0 && id < pieceCount
  );
  if (!validPositions || !validGroupIds || !validGroupOrder) {
    return null;
  }
  const activeGroups = new Set<number>(draft.groupIds);
  const normalizedGroupOrder: number[] = [];
  const seenGroups = new Set<number>();
  for (const id of draft.groupOrder) {
    if (activeGroups.has(id) && !seenGroups.has(id)) {
      seenGroups.add(id);
      normalizedGroupOrder.push(id);
    }
  }
  for (const id of activeGroups) {
    if (!seenGroups.has(id)) {
      seenGroups.add(id);
      normalizedGroupOrder.push(id);
    }
  }
  return {
    puzzleId,
    tableW: draft.tableW,
    tableH: draft.tableH,
    cellW: draft.cellW,
    cellH: draft.cellH,
    positions: draft.positions.map((p) => ({ x: p.x, y: p.y })),
    groupIds: [...draft.groupIds],
    groupOrder: normalizedGroupOrder,
    showHint: draft.showHint === true,
    updatedAt: typeof draft.updatedAt === 'number' ? draft.updatedAt : Date.now(),
  };
}

export function loadPuzzleDraft(puzzleId: string, expectedPieces: number): PuzzleDraftState | null {
  const map = readPuzzleDraftsMap();
  return normalizePuzzleDraft(puzzleId, map[puzzleId], expectedPieces);
}

export function loadAnyPuzzleDraft(puzzleId: string): PuzzleDraftState | null {
  const map = readPuzzleDraftsMap();
  return normalizePuzzleDraft(puzzleId, map[puzzleId]);
}

export function savePuzzleDraft(draft: PuzzleDraftState): void {
  const map = readPuzzleDraftsMap();
  map[draft.puzzleId] = {
    ...draft,
    updatedAt: Date.now(),
  };
  writePuzzleDraftsMap(map);
}

export function clearPuzzleDraft(puzzleId: string): void {
  const map = readPuzzleDraftsMap();
  if (!(puzzleId in map)) return;
  delete map[puzzleId];
  writePuzzleDraftsMap(map);
}

export function clearAllPuzzleDrafts(): void {
  const storage = getLocalStorage();
  if (!storage) return;
  try {
    storage.removeItem(PUZZLE_DRAFTS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
