import { ANIMALS, AnimalId } from './data';
import {
  DifficultyLevel,
  PlayerProgress,
  createInitialProgress,
  createRandomAnimalOrder,
  getUnlockedAnimalsForVisits,
  makeVisitPairKey,
  normalizeUiScale,
} from './engine';

import { normalizePurchasedColoringKeys } from './coloringPages';
import { normalizePendingIntroduction } from './introductions';
import { normalizePurchasedPuzzles, normalizeUnlockedMemoryIds } from './puzzles';
import { ANIMAL_STORIES } from './stories';
import { normalizeTaskSettings } from './taskSettings';

const STORAGE_KEY = 'zviryata_v_gosti_progress_v1';

const VALID_ANIMAL_IDS = new Set<string>(ANIMALS.map((a) => a.id));
const VALID_STORY_IDS = new Set<string>(ANIMAL_STORIES.map((s) => s.id));

function normalizeReadStoryIds(savedIds: unknown): string[] {
  if (!Array.isArray(savedIds)) return [];
  const seen = new Set<string>();
  const normalized: string[] = [];
  for (const id of savedIds) {
    if (typeof id === 'string' && VALID_STORY_IDS.has(id) && !seen.has(id)) {
      seen.add(id);
      normalized.push(id);
    }
  }
  return normalized;
}

const STORY_BY_ID = new Map(ANIMAL_STORIES.map((s) => [s.id, s]));

function isValidVisitPairKey(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const parts = value.split('_');
  if (parts.length !== 2) return false;
  const [guestId, hostId] = parts;
  return (
    guestId !== hostId &&
    VALID_ANIMAL_IDS.has(guestId) &&
    VALID_ANIMAL_IDS.has(hostId)
  );
}

function normalizeCompletedVisitPairs(
  savedPairs: unknown,
  unlockedMemoryIds: readonly string[],
  readStoryIds: readonly string[]
): string[] {
  const seen = new Set<string>();
  const normalized: string[] = [];
  const add = (key: string) => {
    if (isValidVisitPairKey(key) && !seen.has(key)) {
      seen.add(key);
      normalized.push(key);
    }
  };

  if (Array.isArray(savedPairs)) {
    for (const entry of savedPairs) {
      if (isValidVisitPairKey(entry)) add(entry);
    }
  } else {
    // Legacy save migration: infer completed visits from recorded visit memories and read stories
    for (const memId of unlockedMemoryIds) {
      if (memId.startsWith('visit:')) {
        add(memId.slice('visit:'.length));
      }
    }
    for (const storyId of readStoryIds) {
      const story = STORY_BY_ID.get(storyId);
      if (story) {
        add(makeVisitPairKey(story.guestId, story.hostId));
      }
    }
  }

  return normalized;
}

function normalizeAnimalOrder(savedOrder: unknown): AnimalId[] {
  const seen = new Set<AnimalId>();
  const normalized: AnimalId[] = [];
  if (Array.isArray(savedOrder)) {
    for (const item of savedOrder) {
      if (typeof item === 'string' && VALID_ANIMAL_IDS.has(item)) {
        const id = item as AnimalId;
        if (!seen.has(id)) {
          seen.add(id);
          normalized.push(id);
        }
      }
    }
  }
  const remaining = ANIMALS.map((a) => a.id).filter((id) => !seen.has(id));
  if (remaining.length > 0) {
    const shuffledRemaining = createRandomAnimalOrder().filter((id) => remaining.includes(id));
    normalized.push(...shuffledRemaining);
  }
  return normalized;
}

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialProgress();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const difficulty: DifficultyLevel =
      parsed.difficulty === 'explorer' ? 'explorer' : 'toddler';
    const visitsCompleted =
      typeof parsed.visitsCompleted === 'number' && parsed.visitsCompleted >= 0
        ? Math.floor(parsed.visitsCompleted)
        : 0;
    const stars =
      typeof parsed.stars === 'number' && parsed.stars >= 0
        ? Math.floor(parsed.stars)
        : visitsCompleted;
    const giftShelf = Array.isArray(parsed.giftShelf) ? parsed.giftShelf.slice(0, 200) : [];
    const readStoryIds = normalizeReadStoryIds(parsed.readStoryIds);
    const unlockedMemoryIds = normalizeUnlockedMemoryIds(parsed.unlockedMemoryIds, readStoryIds);
    const completedVisitPairs = normalizeCompletedVisitPairs(
      parsed.completedVisitPairs,
      unlockedMemoryIds,
      readStoryIds
    );
    const purchasedPuzzles = normalizePurchasedPuzzles(parsed.purchasedPuzzles);
    const purchasedColoringKeys = normalizePurchasedColoringKeys(parsed.purchasedColoringKeys);
    const uiScale = normalizeUiScale(parsed.uiScale);
    const taskSettings = normalizeTaskSettings(parsed.taskSettings);

    // Re-randomize animal order on fresh start (0 completed visits) as well as restart
    const animalOrder =
      visitsCompleted === 0 && giftShelf.length === 0 && readStoryIds.length === 0
        ? createRandomAnimalOrder()
        : normalizeAnimalOrder(parsed.animalOrder);
    const unlockedAnimals = getUnlockedAnimalsForVisits(visitsCompleted, animalOrder);
    const seenIntroductionKeys = Array.isArray(parsed.seenIntroductionKeys)
      ? Array.from(
          new Set(
            parsed.seenIntroductionKeys.filter((k): k is string => typeof k === 'string' && k.length > 0)
          )
        )
      : [];
    const hasSeenOpeningIntro =
      typeof parsed.hasSeenOpeningIntro === 'boolean'
        ? parsed.hasSeenOpeningIntro
        : visitsCompleted > 0 || giftShelf.length > 0 || readStoryIds.length > 0;
    const pendingIntroduction = normalizePendingIntroduction(parsed.pendingIntroduction);

    return {
      difficulty,
      visitsCompleted,
      stars,
      animalOrder,
      unlockedAnimals,
      giftShelf,
      readStoryIds,
      completedVisitPairs,
      unlockedMemoryIds,
      purchasedPuzzles,
      purchasedColoringKeys,
      uiScale,
      taskSettings,
      seenIntroductionKeys,
      hasSeenOpeningIntro,
      pendingIntroduction,
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetProgress(difficulty: DifficultyLevel = 'toddler'): PlayerProgress {
  const existing = loadProgress();
  const initial: PlayerProgress = {
    ...createInitialProgress(difficulty),
    uiScale: existing.uiScale,
    taskSettings: existing.taskSettings,
  };
  saveProgress(initial);
  return initial;
}
