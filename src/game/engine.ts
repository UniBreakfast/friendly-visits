import { getAllMemoryIds, PurchasedPuzzle, unlockMemoryIds } from './puzzles';
import {
  ANIMALS,
  AnimalCharacter,
  AnimalId,
  COUNTING_OBJECTS,
  CountingObjectInfo,
  GiftVisualId,
  RETURN_GIFT_NAMES,
  TREATS,
  UKRAINIAN_ALPHABET,
  getAnimalById,
  getLetterInfo,
  getLetterVariant,
  getLetterVariants,
  getTreatById,
  getTreatForAnimalVisit,
  getVisitSceneImageUrl,
  inflectByGender,
} from './data';
import { spokenLetterLabel } from '../utils/sound';
import { SyllableChallenge, createSyllableChallenge } from './syllables';

export type DifficultyLevel = 'toddler' | 'explorer';
export type DoorChallengeType = 'knocks' | 'number_match';
export type LetterChallengeType = 'choose_letter' | 'pick_pictures';
export type LetterMatchMode = 'starts_with' | 'contains';
export type HostPrepMode = 'clear_extras' | 'set_table';
export type HostPrepTopic = 'letter' | 'number';
export type VisitSceneStyle = 'custom_interior' | 'cottage_overlay';
export type UiScaleOption = 'auto' | 0.75 | 0.85 | 1 | 1.15;

export const UI_SCALE_CHOICES: ReadonlyArray<{ value: UiScaleOption; label: string }> = [
  { value: 'auto', label: 'Авто' },
  { value: 0.75, label: '75%' },
  { value: 0.85, label: '85%' },
  { value: 1, label: '100%' },
  { value: 1.15, label: '115%' },
];

export function normalizeUiScale(value: unknown): UiScaleOption {
  if (value === 'auto') return 'auto';
  if (value === 0.75 || value === 0.85 || value === 1 || value === 1.15) {
    return value;
  }
  return 'auto';
}

export interface LetterPictureOption {
  id: string;
  word: string;
  letter: string;
  imageUrl: string;
  isTarget: boolean;
}

export interface HostPrepItem {
  id: string;
  label: string;
  isNeeded: boolean;
}

export interface HostPrepChallenge {
  mode: HostPrepMode;
  topic: HostPrepTopic;
  guestTreatId: GiftVisualId;
  guestTreatWord: string;
  guestTreatAccusativeWord: string;
  guestTreatLetter: string;
  preparedCount: number;
  targetLabel: string;
  neededCount: number;
  items: HostPrepItem[];
}

export interface CollectedGiftEntry {
  id: string;
  direction: 'given' | 'received';
  giftVisual: GiftVisualId;
  title: string;
  count: number;
  letter: string;
  partnerAnimalId: AnimalId;
  timestamp: number;
}

export interface PlayerProgress {
  difficulty: DifficultyLevel;
  visitsCompleted: number;
  stars: number;
  animalOrder: AnimalId[];
  unlockedAnimals: AnimalId[];
  giftShelf: CollectedGiftEntry[];
  readStoryIds: string[];
  unlockedMemoryIds: string[];
  purchasedPuzzles: PurchasedPuzzle[];
  uiScale: UiScaleOption;
}

export interface VisitMission {
  id: string;
  guestId: AnimalId;
  hostId: AnimalId;
  difficulty: DifficultyLevel;
  targetLetter: string;
  targetLetterWord: string;
  targetLetterImageUrl: string;
  letterChallengeType: LetterChallengeType;
  letterChoices: string[];
  letterPictureOptions: LetterPictureOption[];
  letterPictureTargetCount: number;
  targetCount: number;
  treatId: GiftVisualId;
  trayTotalCount: number;
  hostPrep: HostPrepChallenge | null;
  explorerStep4Type: 'host_prep' | 'syllables' | null;
  syllableChallenge: SyllableChallenge | null;
  doorChallengeType: DoorChallengeType;
  doorNumberChoices: number[];
  returnGiftVisual: GiftVisualId;
  returnGiftTitle: string;
  sceneStyle: VisitSceneStyle;
}

export function getUnlockThresholdForPosition(position: number): number {
  return position < 2 ? 0 : (position - 1) * 2;
}

export function createRandomAnimalOrder(rng: () => number = Math.random): AnimalId[] {
  return shuffleWithRng(
    ANIMALS.map((a) => a.id),
    rng
  );
}

export function getNextAlphabetVariantMap(
  currentMap: Record<string, number>,
  letter: string,
  variantCount: number = 3
): { nextMap: Record<string, number>; variantIndex: number } {
  const safeCount = Math.max(1, variantCount);
  const existing = currentMap[letter];
  const variantIndex = existing === undefined ? 0 : (existing + 1) % safeCount;
  return {
    nextMap: { ...currentMap, [letter]: variantIndex },
    variantIndex,
  };
}

export function shouldSpeakNumberSelection(currentNumber: number, clickedNumber: number): boolean {
  return currentNumber !== clickedNumber;
}

export function createInitialProgress(
  difficulty: DifficultyLevel = 'toddler',
  rng: () => number = Math.random
): PlayerProgress {
  const animalOrder = createRandomAnimalOrder(rng);
  return {
    difficulty,
    visitsCompleted: 0,
    stars: 0,
    animalOrder,
    unlockedAnimals: getUnlockedAnimalsForVisits(0, animalOrder),
    giftShelf: [],
    readStoryIds: [],
    unlockedMemoryIds: [],
    purchasedPuzzles: [],
    uiScale: 'auto',
  };
}

export function selectUkrainianPluralForm(
  count: number,
  forms: [string, string, string]
): string {
  const abs = Math.abs(count) % 100;
  const lastDigit = abs % 10;
  if (abs >= 11 && abs <= 19) {
    return forms[2];
  }
  if (lastDigit === 1) {
    return forms[0];
  }
  if (lastDigit >= 2 && lastDigit <= 4) {
    return forms[1];
  }
  return forms[2];
}

export function formatUkrainianPlural(count: number, forms: [string, string, string]): string {
  return `${count} ${selectUkrainianPluralForm(count, forms)}`;
}

export function splitIntoBalancedRows<T>(items: readonly T[], maxPerRow: number): T[][] {
  if (items.length === 0) return [];
  const safeMax = Math.max(1, Math.floor(maxPerRow));
  const rowCount = Math.ceil(items.length / safeMax);
  const baseSize = Math.floor(items.length / rowCount);
  const extraCount = items.length % rowCount;

  const rows: T[][] = [];
  let cursor = 0;
  for (let r = 0; r < rowCount; r++) {
    const size = baseSize + (r < extraCount ? 1 : 0);
    rows.push(items.slice(cursor, cursor + size));
    cursor += size;
  }
  return rows;
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getUnlockedAnimalsForVisits(
  visitsCompleted: number,
  animalOrder: AnimalId[] = ANIMALS.map((a) => a.id)
): AnimalId[] {
  return animalOrder.filter((_, idx) => visitsCompleted >= getUnlockThresholdForPosition(idx));
}

export function getNextLockedAnimal(
  visitsCompleted: number,
  animalOrder: AnimalId[] = ANIMALS.map((a) => a.id)
): {
  animalId: AnimalId;
  name: string;
  remainingVisits: number;
  unlockThreshold: number;
} | null {
  const lockedIdx = animalOrder.findIndex(
    (_, idx) => visitsCompleted < getUnlockThresholdForPosition(idx)
  );
  if (lockedIdx === -1) return null;
  const locked = getAnimalById(animalOrder[lockedIdx]);
  const unlockThreshold = getUnlockThresholdForPosition(lockedIdx);
  return {
    animalId: locked.id,
    name: locked.name,
    remainingVisits: unlockThreshold - visitsCompleted,
    unlockThreshold,
  };
}

export function getAnimalTreatTurnCount(
  giftShelf: CollectedGiftEntry[],
  animalId: AnimalId
): number {
  return giftShelf.filter((entry) => entry.direction === 'given' && entry.partnerAnimalId === animalId)
    .length;
}

export function pickRandomNextHost(
  unlockedAnimals: AnimalId[],
  nextGuestId: AnimalId,
  rng: () => number = Math.random
): AnimalId {
  const candidates = unlockedAnimals.filter((id) => id !== nextGuestId);
  if (candidates.length === 0) return nextGuestId;
  return candidates[Math.floor(rng() * candidates.length)] ?? candidates[0];
}

export function pickRandomInitialVisitPair(
  unlockedAnimals: AnimalId[],
  rng: () => number = Math.random
): { guestId: AnimalId; hostId: AnimalId } {
  const uniqueUnlocked = Array.from(new Set(unlockedAnimals));
  if (uniqueUnlocked.length === 0) {
    return { guestId: 'bunny', hostId: 'bear' };
  }
  if (uniqueUnlocked.length === 1) {
    const only = uniqueUnlocked[0];
    const fallbackHost = ANIMALS.find((a) => a.id !== only)?.id ?? only;
    return { guestId: only, hostId: fallbackHost };
  }
  const guestIdx = Math.floor(rng() * uniqueUnlocked.length);
  const guestId = uniqueUnlocked[guestIdx] ?? uniqueUnlocked[0];
  const hostId = pickRandomNextHost(uniqueUnlocked, guestId, rng);
  return { guestId, hostId };
}

export function selectGuestShiftingPreviousToHost(
  prevPair: { guestId: AnimalId; hostId: AnimalId },
  nextGuestId: AnimalId,
  unlockedAnimals: AnimalId[]
): { guestId: AnimalId; hostId: AnimalId } {
  if (nextGuestId === prevPair.guestId) {
    const safeHost =
      prevPair.hostId !== nextGuestId
        ? prevPair.hostId
        : (unlockedAnimals.find((id) => id !== nextGuestId) ??
          ANIMALS.find((a) => a.id !== nextGuestId)?.id ??
          prevPair.hostId);
    return { guestId: nextGuestId, hostId: safeHost };
  }

  return {
    guestId: nextGuestId,
    hostId: prevPair.guestId,
  };
}

export function pickVisitSceneStyle(
  hasCustomInterior: boolean,
  rng: () => number = Math.random
): VisitSceneStyle {
  if (!hasCustomInterior) return 'cottage_overlay';
  return rng() < 0.5 ? 'custom_interior' : 'cottage_overlay';
}

export function pickReturnGiftVisual(
  host: AnimalCharacter,
  visitsCompleted: number,
  alreadyReceivedVisuals: GiftVisualId[] = [],
  rng: () => number = Math.random
): GiftVisualId {
  const receivedSet = new Set(alreadyReceivedVisuals);
  const unseenHostGifts = host.returnGiftIds.filter((id) => !receivedSet.has(id));
  if (unseenHostGifts.length > 0) {
    return unseenHostGifts[Math.floor(rng() * unseenHostGifts.length)] ?? unseenHostGifts[0];
  }

  const unseenGlobalGifts = TREATS.map((t) => t.id).filter((id) => !receivedSet.has(id));
  if (unseenGlobalGifts.length > 0) {
    return unseenGlobalGifts[Math.floor(rng() * unseenGlobalGifts.length)] ?? unseenGlobalGifts[0];
  }

  const pool = host.returnGiftIds;
  if (pool.length === 0) return TREATS[0].id;
  const idx = (visitsCompleted + Math.floor(rng() * pool.length)) % pool.length;
  return pool[idx] ?? pool[0];
}

export function getCelebrateSpeechChunks(
  host: Pick<AnimalCharacter, 'shortName' | 'gender'>,
  returnGiftTitle: string
): string[] {
  const gladWord = inflectByGender(host.gender, { m: 'радий', f: 'рада', n: 'раде' });
  const trimmedTitle = returnGiftTitle.trim();
  const formattedGift = trimmedTitle
    ? `${trimmedTitle.charAt(0).toLowerCase()}${trimmedTitle.slice(1)}`
    : 'подарунок';
  return [
    'Ура!',
    `${host.shortName} дуже ${gladWord} подарунку!`,
    'І дарує тобі сюрприз!',
    `Це ${formattedGift}!`,
  ];
}

export function createVisitMission(
  guestId: AnimalId,
  hostId: AnimalId,
  difficulty: DifficultyLevel,
  visitsCompleted: number,
  rng: () => number = Math.random,
  hostTreatTurn: number = 0,
  guestTreatTurn: number = 0,
  receivedGiftVisuals: GiftVisualId[] = []
): VisitMission {
  const host = getAnimalById(hostId);
  const effectiveGuestId: AnimalId =
    guestId === hostId
      ? (ANIMALS.find((a) => a.id !== hostId)?.id ?? 'bunny')
      : guestId;

  const treat = getTreatForAnimalVisit(host, hostTreatTurn);

  // Pick a Ukrainian letter to memorize:
  // Toddler mode favors crisp starting letters; explorer mode cycles across all 33 Ukrainian letters
  // (including И and Ь, which use "words containing this letter" challenges).
  const letterPool =
    difficulty === 'toddler'
      ? UKRAINIAN_ALPHABET.filter((l) => l.tier === 'toddler' && getLetterMatchMode(l.letter) === 'starts_with')
      : UKRAINIAN_ALPHABET;

  const useTreatLetter = visitsCompleted % 2 === 0;
  const chosenLetterInfo = useTreatLetter
    ? getLetterInfo(treat.letter)
    : letterPool[Math.floor(rng() * letterPool.length)];

  const targetLetter = chosenLetterInfo.letter;
  const allLetterVariants = getLetterVariants(chosenLetterInfo);
  const variantIdx = Math.min(
    allLetterVariants.length - 1,
    Math.floor(rng() * allLetterVariants.length)
  );
  const chosenVariant = getLetterVariant(chosenLetterInfo, variantIdx);
  const matchingTreatVariant = useTreatLetter
    ? allLetterVariants.find((v) => v.word === treat.treatWord)
    : undefined;

  const targetLetterWord =
    useTreatLetter && treat.id === 'honey' && targetLetter === 'М'
      ? 'Медок'
      : matchingTreatVariant
        ? matchingTreatVariant.word
        : useTreatLetter
          ? chosenLetterInfo.word
          : chosenVariant.word;

  const targetLetterImageUrl =
    useTreatLetter && treat.id === 'honey' && targetLetter === 'М'
      ? '/src/assets/images/items/honey.jpg'
      : matchingTreatVariant
        ? matchingTreatVariant.imageUrl
        : useTreatLetter
          ? chosenLetterInfo.imageUrl
          : chosenVariant.imageUrl;

  const choiceCount = difficulty === 'toddler' ? 3 : 4;

  const distractors = shuffleWithRng(
    letterPool.filter((l) => l.letter !== targetLetter).map((l) => l.letter),
    rng
  ).slice(0, choiceCount - 1);

  const letterChoices = shuffleWithRng([targetLetter, ...distractors], rng);

  const letterChallengeType: LetterChallengeType =
    visitsCompleted % 2 === 1 ? 'pick_pictures' : 'choose_letter';
  const letterPictureTargetCount: 2 | 3 = rng() < 0.5 ? 2 : 3;
  const letterPictureOptions = createLetterPictureChallenge(
    targetLetter,
    letterPictureTargetCount,
    rng
  );

  // Target count: 1..5 for 3-year-olds (with progressive ramp), 2..10 for 4-year-olds
  const minCount = difficulty === 'toddler' ? 1 : 2;
  const maxCount =
    difficulty === 'toddler'
      ? Math.min(5, 3 + Math.floor(visitsCompleted / 2))
      : Math.min(10, 5 + Math.floor(visitsCompleted / 2));

  const targetCount = minCount + Math.floor(rng() * (maxCount - minCount + 1));
  const trayTotalCount = difficulty === 'toddler' ? Math.max(6, targetCount + 2) : Math.max(10, targetCount + 2);

  // Alternate door challenge between knocking exact count & recognizing remembered numeral
  const doorChallengeType: DoorChallengeType = visitsCompleted % 2 === 0 ? 'knocks' : 'number_match';
  const maxDigit = difficulty === 'toddler' ? 5 : 10;
  const digitCandidates: number[] = [];
  for (let d = 1; d <= maxDigit; d++) {
    if (d !== targetCount) digitCandidates.push(d);
  }
  const numberChoices = shuffleWithRng(
    [targetCount, ...shuffleWithRng(digitCandidates, rng).slice(0, choiceCount - 1)],
    rng
  );

  const returnGiftVisual = pickReturnGiftVisual(
    host,
    visitsCompleted,
    receivedGiftVisuals,
    rng
  );
  const returnTreat = getTreatById(returnGiftVisual);

  const hostPrep =
    difficulty === 'explorer'
      ? createHostPrepChallenge(effectiveGuestId, targetCount, visitsCompleted, rng, guestTreatTurn)
      : null;

  const sceneStyle = pickVisitSceneStyle(
    Boolean(getVisitSceneImageUrl(effectiveGuestId, hostId)),
    rng
  );

  // Explorer (4+) Step 4 randomly alternates between hostPrep (Стіл) and syllable assembly (Склади)
  const syllableChallenge =
    difficulty === 'explorer'
      ? createSyllableChallenge(effectiveGuestId, hostId, treat.id, returnGiftVisual, rng)
      : null;
  const explorerStep4Type: 'host_prep' | 'syllables' | null =
    difficulty === 'explorer' ? (rng() < 0.5 ? 'syllables' : 'host_prep') : null;

  return {
    id: `visit-${Date.now()}-${Math.floor(rng() * 10000)}`,
    guestId: effectiveGuestId,
    hostId,
    difficulty,
    targetLetter,
    targetLetterWord,
    targetLetterImageUrl,
    letterChallengeType,
    letterChoices,
    letterPictureOptions,
    letterPictureTargetCount,
    targetCount,
    treatId: treat.id,
    trayTotalCount,
    hostPrep,
    explorerStep4Type,
    syllableChallenge,
    doorChallengeType,
    doorNumberChoices: numberChoices,
    returnGiftVisual,
    returnGiftTitle: returnTreat.giftTitle,
    sceneStyle,
  };
}

export function getLetterMatchMode(letter: string): LetterMatchMode {
  const upper = letter.toUpperCase();
  return upper === 'И' || upper === 'Ь' ? 'contains' : 'starts_with';
}

export function wordContainsLetter(word: string, letter: string): boolean {
  return word.toUpperCase().includes(letter.toUpperCase());
}

export function createLetterPictureChallenge(
  targetLetter: string,
  targetCount: 2 | 3 = 2,
  rng: () => number = Math.random
): LetterPictureOption[] {
  const safeTargetCount = Math.max(2, Math.min(3, targetCount));
  const matchMode = getLetterMatchMode(targetLetter);
  const targetInfo = getLetterInfo(targetLetter);
  const targetVariants = shuffleWithRng(getLetterVariants(targetInfo), rng).slice(0, safeTargetCount);

  const usedWords = new Set(targetVariants.map((v) => v.word));
  const usedImages = new Set(targetVariants.map((v) => v.imageUrl));

  const distractorLetters = shuffleWithRng(
    UKRAINIAN_ALPHABET.filter(
      (entry) => entry.letter !== targetLetter && entry.letter !== 'Ь' && entry.letter !== 'И'
    ),
    rng
  );

  const distractorPool: Omit<LetterPictureOption, 'id'>[] = [];
  const neededDistractors = 6 - safeTargetCount;

  for (const entry of distractorLetters) {
    if (distractorPool.length >= neededDistractors) break;
    const variants = shuffleWithRng(getLetterVariants(entry), rng);
    const chosen = variants.find((v) => {
      if (usedWords.has(v.word) || usedImages.has(v.imageUrl)) return false;
      if (matchMode === 'contains') {
        return !wordContainsLetter(v.word, targetLetter);
      }
      return v.word.charAt(0).toUpperCase() !== targetLetter.toUpperCase();
    });
    if (chosen) {
      usedWords.add(chosen.word);
      usedImages.add(chosen.imageUrl);
      distractorPool.push({
        word: chosen.word,
        letter: entry.letter,
        imageUrl: chosen.imageUrl,
        isTarget: false,
      });
    }
  }

  const combined: Omit<LetterPictureOption, 'id'>[] = [
    ...targetVariants.map((v) => ({
      word: v.word,
      letter: targetLetter,
      imageUrl: v.imageUrl,
      isTarget: true,
    })),
    ...distractorPool,
  ];

  return shuffleWithRng(combined, rng).map((entry, idx) => ({
    ...entry,
    id: `pic-${idx}`,
  }));
}

export function createHostPrepChallenge(
  guestId: AnimalId,
  guestMissionCount: number,
  visitsCompleted: number,
  rng: () => number = Math.random,
  guestTreatTurn: number = 0
): HostPrepChallenge {
  const guest = getAnimalById(guestId);
  const guestTreat = getTreatForAnimalVisit(guest, guestTreatTurn);

  const mode: HostPrepMode = visitsCompleted % 2 === 0 ? 'clear_extras' : 'set_table';
  const topic: HostPrepTopic =
    visitsCompleted % 4 === 1 || visitsCompleted % 4 === 2 ? 'number' : 'letter';

  // Pick a visual treat count (2..9) strictly different from guestMissionCount so host prep is independent
  const maxPrepared = Math.min(9, 5 + Math.floor(visitsCompleted / 2));
  const countCandidates: number[] = [];
  for (let n = 2; n <= maxPrepared; n++) {
    if (n !== guestMissionCount) countCandidates.push(n);
  }
  const fallbackCandidates = countCandidates.length > 0 ? countCandidates : [2, 3, 4].filter((n) => n !== guestMissionCount);
  const preparedCount =
    fallbackCandidates[Math.floor(rng() * fallbackCandidates.length)] ?? (guestMissionCount === 2 ? 3 : 2);

  const targetLabel = topic === 'letter' ? guestTreat.letter : String(preparedCount);
  const neededCount = visitsCompleted % 3 === 0 ? 3 : 2;
  const totalItems = 6;
  const distractorCount = totalItems - neededCount;

  const distractorLabels: string[] =
    topic === 'letter'
      ? shuffleWithRng(
          UKRAINIAN_ALPHABET.filter(
            (l) => l.letter !== 'Ь' && l.letter !== 'И' && l.letter !== guestTreat.letter
          ).map((l) => l.letter),
          rng
        ).slice(0, distractorCount)
      : shuffleWithRng(
          Array.from({ length: 10 }, (_, idx) => idx + 1)
            .filter((n) => n !== preparedCount)
            .map((n) => String(n)),
          rng
        ).slice(0, distractorCount);

  const rawItems = [
    ...Array.from({ length: neededCount }, () => ({ label: targetLabel, isNeeded: true })),
    ...distractorLabels.map((label) => ({ label, isNeeded: false })),
  ];

  const items: HostPrepItem[] = shuffleWithRng(rawItems, rng).map((entry, idx) => ({
    id: `prep-${idx}`,
    label: entry.label,
    isNeeded: entry.isNeeded,
  }));

  return {
    mode,
    topic,
    guestTreatId: guestTreat.id,
    guestTreatWord: guestTreat.treatWord,
    guestTreatAccusativeWord: guestTreat.accusativeTreatWord,
    guestTreatLetter: guestTreat.letter,
    preparedCount,
    targetLabel,
    neededCount,
    items,
  };
}

export function evaluateLetterChoice(
  mission: VisitMission,
  chosenLetter: string
): { correct: boolean; message: string } {
  if (chosenLetter === mission.targetLetter) {
    return {
      correct: true,
      message: `Чудово! Це справді літера ${mission.targetLetter}!`,
    };
  }
  return {
    correct: false,
    message: `Це літера ${chosenLetter}. Спробуй згадати літеру з листівочки!`,
  };
}

export function evaluateLetterPictureTap(
  options: LetterPictureOption[],
  targetCount: number,
  selectedIds: string[],
  tappedId: string
): {
  accepted: boolean;
  completed: boolean;
  nextIds: string[];
  tappedOption: LetterPictureOption | null;
  message: string;
  spokenChunks: string[];
} {
  const option = options.find((entry) => entry.id === tappedId) ?? null;
  if (!option || selectedIds.includes(tappedId)) {
    return {
      accepted: false,
      completed: false,
      nextIds: selectedIds,
      tappedOption: option,
      message: '',
      spokenChunks: [],
    };
  }

  const targetLetter = options.find((entry) => entry.isTarget)?.letter ?? '';
  const matchMode = getLetterMatchMode(targetLetter);

  if (option.isTarget) {
    const nextIds = [...selectedIds, tappedId];
    const completed = nextIds.length >= targetCount;
    const remaining = Math.max(0, targetCount - nextIds.length);
    const completedMessage =
      matchMode === 'contains'
        ? option.letter === 'Ь'
          ? 'Чудово! Усі малюнки з м’яким знаком (Ь) знайдено!'
          : `Чудово! Усі малюнки з літерою ${option.letter} знайдено!`
        : `Чудово! Усі малюнки на літеру ${option.letter} знайдено!`;
    const completedSpoken =
      matchMode === 'contains'
        ? option.letter === 'Ь'
          ? 'Усі малюнки з м’яким знаком знайдено!'
          : `Усі малюнки з літерою ${spokenLetterLabel(option.letter)} знайдено!`
        : `Усі малюнки на літеру ${spokenLetterLabel(option.letter)} знайдено!`;

    return {
      accepted: true,
      completed,
      nextIds,
      tappedOption: option,
      message: completed ? completedMessage : `Так! ${option.word}! Знайди ще ${remaining}!`,
      spokenChunks: completed ? ['Молодець!', completedSpoken] : [option.word],
    };
  }

  if (matchMode === 'contains') {
    const isSoftSign = targetLetter === 'Ь';
    return {
      accepted: false,
      completed: false,
      nextIds: selectedIds,
      tappedOption: option,
      message: isSoftSign
        ? `У слові «${option.word}» немає м’якого знака (Ь). Шукаймо слова з Ь!`
        : `У слові «${option.word}» немає літери ${targetLetter}. Шукаймо слова з літерою ${targetLetter}!`,
      spokenChunks: isSoftSign
        ? [`У слові ${option.word} немає м’якого знака.`, 'Шукаймо слова з м’яким знаком!']
        : [
            `У слові ${option.word} немає літери ${spokenLetterLabel(targetLetter)}.`,
            `Шукаймо слова з літерою ${spokenLetterLabel(targetLetter)}!`,
          ],
    };
  }

  return {
    accepted: false,
    completed: false,
    nextIds: selectedIds,
    tappedOption: option,
    message: `Це ${option.word} — на літеру ${option.letter}. Шукаймо слова на літеру ${targetLetter}!`,
    spokenChunks: [
      `Це ${option.word}, на літеру ${spokenLetterLabel(option.letter)}.`,
      `Шукаймо слова на літеру ${spokenLetterLabel(targetLetter)}!`,
    ],
  };
}

export interface PackingTrayState {
  traySlots: boolean[];
  basketSlots: (number | null)[];
}

export function createPackingTrayState(totalCount: number): PackingTrayState {
  const safeTotal = Math.max(0, Math.round(totalCount));
  return {
    traySlots: Array.from({ length: safeTotal }, () => true),
    basketSlots: Array.from({ length: safeTotal }, () => null),
  };
}

export function getBasketTreatCount(state: PackingTrayState): number {
  return state.basketSlots.filter((slot) => slot !== null).length;
}

export function moveTrayTreatToBasket(
  state: PackingTrayState,
  trayIndex: number
): { nextState: PackingTrayState; moved: boolean; basketCount: number } {
  if (
    trayIndex < 0 ||
    trayIndex >= state.traySlots.length ||
    !state.traySlots[trayIndex]
  ) {
    return {
      nextState: state,
      moved: false,
      basketCount: getBasketTreatCount(state),
    };
  }

  const targetBasketIndex = state.basketSlots.findIndex((slot) => slot === null);
  if (targetBasketIndex === -1) {
    return {
      nextState: state,
      moved: false,
      basketCount: getBasketTreatCount(state),
    };
  }

  const nextTraySlots = [...state.traySlots];
  nextTraySlots[trayIndex] = false;

  const nextBasketSlots = [...state.basketSlots];
  nextBasketSlots[targetBasketIndex] = trayIndex;

  const nextState: PackingTrayState = {
    traySlots: nextTraySlots,
    basketSlots: nextBasketSlots,
  };

  return {
    nextState,
    moved: true,
    basketCount: getBasketTreatCount(nextState),
  };
}

export function returnBasketTreatToTray(
  state: PackingTrayState,
  basketIndex: number
): { nextState: PackingTrayState; moved: boolean; basketCount: number } {
  if (basketIndex < 0 || basketIndex >= state.basketSlots.length) {
    return {
      nextState: state,
      moved: false,
      basketCount: getBasketTreatCount(state),
    };
  }

  const originTrayIndex = state.basketSlots[basketIndex];
  if (originTrayIndex === null) {
    return {
      nextState: state,
      moved: false,
      basketCount: getBasketTreatCount(state),
    };
  }

  const nextTraySlots = [...state.traySlots];
  if (
    originTrayIndex >= 0 &&
    originTrayIndex < nextTraySlots.length &&
    !nextTraySlots[originTrayIndex]
  ) {
    nextTraySlots[originTrayIndex] = true;
  } else {
    const firstEmptyTrayIndex = nextTraySlots.findIndex((filled) => !filled);
    if (firstEmptyTrayIndex !== -1) {
      nextTraySlots[firstEmptyTrayIndex] = true;
    }
  }

  const nextBasketSlots = [...state.basketSlots];
  nextBasketSlots[basketIndex] = null;

  const nextState: PackingTrayState = {
    traySlots: nextTraySlots,
    basketSlots: nextBasketSlots,
  };

  return {
    nextState,
    moved: true,
    basketCount: getBasketTreatCount(nextState),
  };
}

export function evaluateBasketCount(
  mission: VisitMission,
  currentCount: number
): { status: 'exact' | 'too_few' | 'too_many'; delta: number; message: string } {
  if (currentCount === mission.targetCount) {
    return {
      status: 'exact',
      delta: 0,
      message: `Супер! У кошику рівно ${mission.targetCount}!`,
    };
  }
  if (currentCount < mission.targetCount) {
    const need = mission.targetCount - currentCount;
    return {
      status: 'too_few',
      delta: need,
      message: `Зараз ${currentCount}. Поклади ще ${need}!`,
    };
  }
  const extra = currentCount - mission.targetCount;
  return {
    status: 'too_many',
    delta: extra,
    message: `Трохи забагато! Забери ${extra} з кошика.`,
  };
}

export function evaluateDoorKnock(
  mission: VisitMission,
  knockCount: number
): { status: 'waiting' | 'opened' | 'overshot'; message: string } {
  if (knockCount === mission.targetCount) {
    return {
      status: 'opened',
      message: 'Тук-тук! Двері відчиняються!',
    };
  }
  if (knockCount < mission.targetCount) {
    return {
      status: 'waiting',
      message: `Стук ${knockCount} із ${mission.targetCount}`,
    };
  }
  return {
    status: 'overshot',
    message: 'Ой, забагато стуків! Спробуймо ще разок!',
  };
}

export function evaluateHostPrepTap(
  challenge: HostPrepChallenge,
  itemId: string,
  activeIds: string[]
): {
  accepted: boolean;
  completed: boolean;
  nextIds: string[];
  message: string;
} {
  const item = challenge.items.find((entry) => entry.id === itemId);
  if (!item || activeIds.includes(itemId)) {
    return {
      accepted: false,
      completed: false,
      nextIds: activeIds,
      message: '',
    };
  }

  if (challenge.mode === 'clear_extras') {
    if (!item.isNeeded) {
      const nextIds = [...activeIds, itemId];
      const totalExtras = challenge.items.filter((entry) => !entry.isNeeded).length;
      const remaining = totalExtras - nextIds.length;
      const completed = remaining <= 0;
      return {
        accepted: true,
        completed,
        nextIds,
        message: completed
          ? 'Чудово! На столі залишилося тільки потрібне!'
          : `Зайве прибрано! Залишилося ще ${remaining}.`,
      };
    }

    const hintSubject =
      challenge.topic === 'letter' ? 'Ця літера потрібна' : 'Це число потрібне';
    return {
      accepted: false,
      completed: false,
      nextIds: activeIds,
      message: `${hintSubject} для гостя! Залиш на столі!`,
    };
  }

  // set_table mode: choose needed cards to place on the festive table
  if (item.isNeeded) {
    const nextIds = [...activeIds, itemId];
    const completed = nextIds.length >= challenge.neededCount;
    return {
      accepted: true,
      completed,
      nextIds,
      message: completed
        ? 'Стіл чудово накрито до приходу гостя!'
        : `Гарно! На столі вже ${nextIds.length} із ${challenge.neededCount}.`,
    };
  }

  return {
    accepted: false,
    completed: false,
    nextIds: activeIds,
    message:
      challenge.topic === 'letter'
        ? 'Ой, це інша літера! Поглянь, на яку літеру починається частування!'
        : 'Ой, це інше число! Порахуй частування для гостя!',
  };
}

export function applyVisitCompletion(
  progress: PlayerProgress,
  mission: VisitMission,
  now: number = Date.now()
): {
  nextProgress: PlayerProgress;
  newlyUnlockedAnimalId: AnimalId | null;
} {
  const nextVisits = progress.visitsCompleted + 1;
  const nextStars = progress.stars + 1;
  const order = progress.animalOrder?.length ? progress.animalOrder : ANIMALS.map((a) => a.id);
  const updatedUnlocked = getUnlockedAnimalsForVisits(nextVisits, order);
  const newlyUnlockedAnimalId =
    updatedUnlocked.find((id) => !progress.unlockedAnimals.includes(id)) ?? null;

  const treat = getTreatById(mission.treatId);

  const givenEntry: CollectedGiftEntry = {
    id: `${mission.id}-given`,
    direction: 'given',
    giftVisual: mission.treatId,
    title: formatUkrainianPlural(mission.targetCount, treat.plurals),
    count: mission.targetCount,
    letter: mission.targetLetter,
    partnerAnimalId: mission.hostId,
    timestamp: now,
  };

  const receivedEntry: CollectedGiftEntry = {
    id: `${mission.id}-received`,
    direction: 'received',
    giftVisual: mission.returnGiftVisual,
    title: mission.returnGiftTitle,
    count: 1,
    letter: treat.letter,
    partnerAnimalId: mission.hostId,
    timestamp: now + 1,
  };

  return {
    nextProgress: {
      ...progress,
      visitsCompleted: nextVisits,
      stars: nextStars,
      unlockedAnimals: updatedUnlocked,
      giftShelf: [receivedEntry, givenEntry, ...progress.giftShelf],
    },
    newlyUnlockedAnimalId,
  };
}

export type GiftShelfFilter = 'all' | 'received' | 'given';

export interface AggregatedGiftItem {
  giftVisual: GiftVisualId;
  totalCount: number;
  receivedCount: number;
  givenCount: number;
  title: string;
  receivedPartnerIds: AnimalId[];
  givenPartnerIds: AnimalId[];
  latestTimestamp: number;
}

export function aggregateGiftShelf(
  giftShelf: CollectedGiftEntry[],
  filter: GiftShelfFilter = 'all'
): AggregatedGiftItem[] {
  const filtered = giftShelf.filter((entry) =>
    filter === 'all' ? true : entry.direction === filter
  );

  const byVisual = new Map<GiftVisualId, AggregatedGiftItem>();

  for (const entry of filtered) {
    const count = Number.isFinite(entry.count) && entry.count > 0 ? entry.count : 1;
    const treat = getTreatById(entry.giftVisual);
    const existing = byVisual.get(entry.giftVisual);

    if (!existing) {
      byVisual.set(entry.giftVisual, {
        giftVisual: entry.giftVisual,
        totalCount: count,
        receivedCount: entry.direction === 'received' ? count : 0,
        givenCount: entry.direction === 'given' ? count : 0,
        title: formatUkrainianPlural(count, treat.plurals),
        receivedPartnerIds: entry.direction === 'received' ? [entry.partnerAnimalId] : [],
        givenPartnerIds: entry.direction === 'given' ? [entry.partnerAnimalId] : [],
        latestTimestamp: entry.timestamp,
      });
    } else {
      existing.totalCount += count;
      if (entry.direction === 'received') {
        existing.receivedCount += count;
        if (!existing.receivedPartnerIds.includes(entry.partnerAnimalId)) {
          existing.receivedPartnerIds.push(entry.partnerAnimalId);
        }
      } else {
        existing.givenCount += count;
        if (!existing.givenPartnerIds.includes(entry.partnerAnimalId)) {
          existing.givenPartnerIds.push(entry.partnerAnimalId);
        }
      }
      if (entry.timestamp > existing.latestTimestamp) {
        existing.latestTimestamp = entry.timestamp;
      }
      existing.title = formatUkrainianPlural(existing.totalCount, treat.plurals);
    }
  }

  return Array.from(byVisual.values()).sort((a, b) => b.latestTimestamp - a.latestTimestamp);
}

export type NumberVisualVariant = 'simple' | 'addition' | 'subtraction';

export interface NumberIllustration {
  target: number;
  variant: NumberVisualVariant;
  expression: string | null;
  firstGroupCount: number;
  firstItem: CountingObjectInfo;
  secondGroupCount: number;
  secondItem: CountingObjectInfo | null;
}

export function createNumberIllustration(
  target: number,
  rng: () => number = Math.random
): NumberIllustration {
  const safeTarget = Math.max(1, Math.min(10, Math.round(target)));
  const availableVariants: NumberVisualVariant[] =
    safeTarget >= 2 ? ['simple', 'addition', 'subtraction'] : ['simple', 'subtraction'];
  const variant = availableVariants[Math.floor(rng() * availableVariants.length)] ?? 'simple';

  const pool = shuffleWithRng(COUNTING_OBJECTS, rng);
  const firstItem = pool[0] ?? COUNTING_OBJECTS[0];

  if (variant === 'addition' && safeTarget >= 2) {
    const a = 1 + Math.floor(rng() * (safeTarget - 1));
    const b = safeTarget - a;
    const secondItem = pool.find((item) => item.id !== firstItem.id) ?? COUNTING_OBJECTS[1];
    return {
      target: safeTarget,
      variant: 'addition',
      expression: `${a} + ${b}`,
      firstGroupCount: a,
      firstItem,
      secondGroupCount: b,
      secondItem,
    };
  }

  if (variant === 'subtraction') {
    const maxExtra = Math.max(1, Math.min(4, 12 - safeTarget));
    const removed = 1 + Math.floor(rng() * maxExtra);
    const total = safeTarget + removed;
    return {
      target: safeTarget,
      variant: 'subtraction',
      expression: `${total} - ${removed}`,
      firstGroupCount: safeTarget,
      firstItem,
      secondGroupCount: removed,
      secondItem: null,
    };
  }

  return {
    target: safeTarget,
    variant: 'simple',
    expression: null,
    firstGroupCount: safeTarget,
    firstItem,
    secondGroupCount: 0,
    secondItem: null,
  };
}

export const SECRET_UNLOCK_SCALE_SEQUENCE: readonly UiScaleOption[] = [
  1.15,
  0.75,
  1.15,
  0.85,
  1.15,
  1,
  1.15,
  'auto',
];

export function recordSecretUnlockScaleTap(
  history: readonly UiScaleOption[],
  nextScale: UiScaleOption
): { nextHistory: UiScaleOption[]; unlocked: boolean } {
  const updated = [...history, nextScale].slice(-SECRET_UNLOCK_SCALE_SEQUENCE.length);
  const unlocked =
    updated.length === SECRET_UNLOCK_SCALE_SEQUENCE.length &&
    SECRET_UNLOCK_SCALE_SEQUENCE.every((step, idx) => updated[idx] === step);
  return {
    nextHistory: unlocked ? [] : updated,
    unlocked,
  };
}

export function unlockAllAnimalsAndStories(
  progress: PlayerProgress,
  allStoryIds: readonly string[],
  now: number = Date.now()
): PlayerProgress {
  const minVisitsForAllAnimals = getUnlockThresholdForPosition(ANIMALS.length - 1);
  const visitsCompleted = Math.max(progress.visitsCompleted, minVisitsForAllAnimals);
  const unlockedAnimals = getUnlockedAnimalsForVisits(visitsCompleted, progress.animalOrder);

  const seenStories = new Set<string>(progress.readStoryIds);
  const readStoryIds = [...progress.readStoryIds];
  for (const id of allStoryIds) {
    if (!seenStories.has(id)) {
      seenStories.add(id);
      readStoryIds.push(id);
    }
  }

  const hasGivenVisual = new Set<GiftVisualId>(
    progress.giftShelf.filter((e) => e.direction === 'given').map((e) => e.giftVisual)
  );
  const hasReceivedVisual = new Set<GiftVisualId>(
    progress.giftShelf.filter((e) => e.direction === 'received').map((e) => e.giftVisual)
  );

  const addedGifts: CollectedGiftEntry[] = [];
  let offset = 0;

  // Ensure every animal's return gifts (and every treat/gift visual in TREATS) appear under received
  for (const animal of ANIMALS) {
    for (const giftId of animal.returnGiftIds) {
      if (hasReceivedVisual.has(giftId)) continue;
      hasReceivedVisual.add(giftId);
      const treat = getTreatById(giftId);
      addedGifts.push({
        id: `secret-received-${giftId}`,
        direction: 'received',
        giftVisual: giftId,
        title: RETURN_GIFT_NAMES[giftId] ?? treat.giftTitle,
        count: 1,
        letter: treat.letter,
        partnerAnimalId: animal.id,
        timestamp: now - offset,
      });
      offset += 1;
    }
  }

  for (const treat of TREATS) {
    if (!hasReceivedVisual.has(treat.id)) {
      hasReceivedVisual.add(treat.id);
      addedGifts.push({
        id: `secret-received-${treat.id}`,
        direction: 'received',
        giftVisual: treat.id,
        title: RETURN_GIFT_NAMES[treat.id] ?? treat.giftTitle,
        count: 1,
        letter: treat.letter,
        partnerAnimalId: ANIMALS[0].id,
        timestamp: now - offset,
      });
      offset += 1;
    }
  }

  // Ensure every animal's favorite treats appear under given
  for (const animal of ANIMALS) {
    for (const treatId of animal.favoriteTreatIds) {
      if (hasGivenVisual.has(treatId)) continue;
      hasGivenVisual.add(treatId);
      const treat = getTreatById(treatId);
      addedGifts.push({
        id: `secret-given-${treatId}`,
        direction: 'given',
        giftVisual: treatId,
        title: formatUkrainianPlural(1, treat.plurals),
        count: 1,
        letter: treat.letter,
        partnerAnimalId: animal.id,
        timestamp: now - offset,
      });
      offset += 1;
    }
  }

  return {
    ...progress,
    stars: 300,
    visitsCompleted,
    unlockedAnimals,
    giftShelf: [...progress.giftShelf, ...addedGifts],
    readStoryIds,
    unlockedMemoryIds: unlockMemoryIds(progress.unlockedMemoryIds, getAllMemoryIds()),
  };
}

