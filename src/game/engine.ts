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
import { SyllableChallenge, SYLLABLE_TARGET_KINDS, createSyllableChallenge } from './syllables';
import {
  AddSubtractChallenge,
  CompareChallenge,
  EDIBLE_TREAT_IDS,
  FairShareChallenge,
  MissingNumberChallenge,
  createAddSubtractChallenge,
  createCompareChallenge,
  createFairShareChallenge,
  createMissingNumberChallenge,
} from './mathTasks';
import {
  HearLetterChallenge,
  LetterCaseChallenge,
  MissingLetterChallenge,
  ReadMatchChallenge,
  SyllableCountChallenge,
  VowelConsonantChallenge,
  WordAnagramChallenge,
  createHearLetterChallenge,
  createLetterCaseChallenge,
  createMissingLetterChallenge,
  createReadMatchChallenge,
  createSyllableCountChallenge,
  createVowelConsonantChallenge,
  createWordAnagramChallenge,
} from './literacyTasks';
import {
  OddOneOutChallenge,
  createOddOneOutChallenge,
} from './logicTasks';
import {
  TaskSettings,
  createDefaultTaskSettings,
  isAddSubtractActiveForDifficulty,
  isCompareActiveForDifficulty,
  isFairShareActiveForDifficulty,
  isHearLetterActiveForDifficulty,
  isHostPrepActiveForDifficulty,
  isLetterCaseActiveForDifficulty,
  isMissingLetterActiveForDifficulty,
  isMissingNumberActiveForDifficulty,
  isOddOneOutActiveForDifficulty,
  isReadMatchActiveForDifficulty,
  isSyllableCountActiveForDifficulty,
  isSyllablesActiveForDifficulty,
  isVowelConsonantActiveForDifficulty,
  isWordAnagramActiveForDifficulty,
  normalizeTaskSettings,
} from './taskSettings';
import type { IntroductionEvent } from './introductions';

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
  completedVisitPairs?: string[];
  unlockedMemoryIds: string[];
  purchasedPuzzles: PurchasedPuzzle[];
  purchasedColoringKeys?: string[];
  uiScale: UiScaleOption;
  taskSettings: TaskSettings;
  seenIntroductionKeys?: string[];
  hasSeenOpeningIntro?: boolean;
  pendingIntroduction?: IntroductionEvent | null;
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
  skipLetterStep?: boolean;
  skipPackCountStep?: boolean;
  skipDoorStep?: boolean;
  strictDoorKnocks?: boolean;
  mathTaskType?: 'compare' | 'missing_number' | 'fair_share' | 'add_subtract' | null;
  compareChallenge?: CompareChallenge | null;
  missingNumberChallenge?: MissingNumberChallenge | null;
  fairShareChallenge?: FairShareChallenge | null;
  addSubtractChallenge?: AddSubtractChallenge | null;
  literacyTaskType?:
    | 'missing_letter'
    | 'letter_case'
    | 'hear_letter'
    | 'vowel_consonant'
    | 'syllable_count'
    | 'word_anagram'
    | 'read_match'
    | null;
  missingLetterChallenge?: MissingLetterChallenge | null;
  letterCaseChallenge?: LetterCaseChallenge | null;
  hearLetterChallenge?: HearLetterChallenge | null;
  vowelConsonantChallenge?: VowelConsonantChallenge | null;
  syllableCountChallenge?: SyllableCountChallenge | null;
  wordAnagramChallenge?: WordAnagramChallenge | null;
  readMatchChallenge?: ReadMatchChallenge | null;
  logicTaskType?: 'odd_one_out' | null;
  oddOneOutChallenge?: OddOneOutChallenge | null;
  stagePlan?: VisitStageSlot[];
  isBlitz?: boolean;
  blitzKind?: VisitStageKind;
}

export type VisitStageKind =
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
  | 'knock_door';

export interface VisitStageSlot {
  id: string;
  kind: VisitStageKind;
  compareChallenge?: CompareChallenge;
  missingNumberChallenge?: MissingNumberChallenge;
  fairShareChallenge?: FairShareChallenge;
  addSubtractChallenge?: AddSubtractChallenge;
  missingLetterChallenge?: MissingLetterChallenge;
  letterCaseChallenge?: LetterCaseChallenge;
  hearLetterChallenge?: HearLetterChallenge;
  vowelConsonantChallenge?: VowelConsonantChallenge;
  syllableCountChallenge?: SyllableCountChallenge;
  wordAnagramChallenge?: WordAnagramChallenge;
  readMatchChallenge?: ReadMatchChallenge;
  oddOneOutChallenge?: OddOneOutChallenge;
  hostPrep?: HostPrepChallenge;
  syllableChallenge?: SyllableChallenge;
}

const RANDOMIZABLE_STAGE_KINDS = new Set<VisitStageKind>([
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
]);

const BLITZ_EXCLUDED_KINDS = new Set<VisitStageKind>([
  'pack_letter',
  'pack_count',
  'knock_door',
  'host_prep',
  'syllables',
]);

function getSlotChallengeSignature(slot: VisitStageSlot): string {
  switch (slot.kind) {
    case 'compare': {
      const c = slot.compareChallenge;
      return c ? `compare|${c.mode}|${c.questionKind}|${c.leftCount}|${c.rightCount}|${c.treatId}` : 'compare';
    }
    case 'missing_number': {
      const m = slot.missingNumberChallenge;
      return m ? `missing|${m.step}|${m.position}|${m.sequence.join(',')}` : 'missing';
    }
    case 'fair_share': {
      const f = slot.fairShareChallenge;
      return f ? `fair|${f.plateCount}|${f.totalCount}|${f.treatId}|${f.allowRemainder}` : 'fair';
    }
    case 'add_subtract': {
      const a = slot.addSubtractChallenge;
      return a ? `addsub|${a.operation}|${a.firstCount}|${a.secondCount}|${a.treatId}` : 'addsub';
    }
    case 'missing_letter': {
      const ml = slot.missingLetterChallenge;
      return ml ? `misslet|${ml.word}|${ml.missingIndex}` : 'misslet';
    }
    case 'letter_case': {
      const lc = slot.letterCaseChallenge;
      if (!lc) return 'letcase';
      if (lc.mode === 'pairs') {
        const pairLetters = lc.pairs.map((p) => p.letter).sort().join(',');
        return `letcase|pairs|${lc.direction}|${pairLetters}`;
      }
      return `letcase|single|${lc.direction}|${lc.targetLetter}`;
    }
    case 'hear_letter': {
      const hl = slot.hearLetterChallenge;
      return hl ? `hearlet|${hl.mode}|${hl.targetLetter}|${hl.targetWord ?? ''}` : 'hearlet';
    }
    case 'vowel_consonant': {
      const vc = slot.vowelConsonantChallenge;
      return vc ? `vc|${vc.mode}|${vc.cards.map((c) => c.letter).sort().join(',')}` : 'vc';
    }
    case 'syllable_count': {
      const sc = slot.syllableCountChallenge;
      return sc ? `sylcount|${sc.mode}|${sc.theme}|${sc.word}` : 'sylcount';
    }
    case 'word_anagram': {
      const wa = slot.wordAnagramChallenge;
      return wa ? `anagram|${wa.word}` : 'anagram';
    }
    case 'read_match': {
      const rm = slot.readMatchChallenge;
      return rm ? `readmatch|${rm.targetWord}` : 'readmatch';
    }
    case 'odd_one_out': {
      const o = slot.oddOneOutChallenge;
      return o ? `ooo|${o.categoryId}|${o.cards.find((c) => c.isOdd)?.word ?? ''}` : 'ooo';
    }
    case 'host_prep': {
      const h = slot.hostPrep;
      return h ? `host|${h.mode}|${h.topic}|${h.guestTreatId}|${h.items.map((i) => i.id).join(',')}` : 'host';
    }
    case 'syllables': {
      const s = slot.syllableChallenge;
      return s ? `syl|${s.kind}|${s.displayTitle}` : 'syl';
    }
    default:
      return slot.kind;
  }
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
    completedVisitPairs: [],
    unlockedMemoryIds: [],
    purchasedPuzzles: [],
    purchasedColoringKeys: [],
    uiScale: 'auto',
    taskSettings: createDefaultTaskSettings(),
    seenIntroductionKeys: [],
    hasSeenOpeningIntro: false,
    pendingIntroduction: null,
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
  receivedGiftVisuals: GiftVisualId[] = [],
  taskSettings?: TaskSettings
): VisitMission {
  const settings = taskSettings
    ? normalizeTaskSettings(taskSettings)
    : createDefaultTaskSettings();

  const host = getAnimalById(hostId);
  const effectiveGuestId: AnimalId =
    guestId === hostId
      ? (ANIMALS.find((a) => a.id !== hostId)?.id ?? 'bunny')
      : guestId;

  const treat = getTreatForAnimalVisit(host, hostTreatTurn);

  // Pick a Ukrainian letter to memorize:
  // Toddler mode favors crisp starting letters; explorer mode cycles across all 33 Ukrainian letters
  // (including И and Ь, which use "words containing this letter" challenges).
  const resolvedPool =
    settings.letter.pool === 'auto'
      ? difficulty === 'toddler'
        ? 'basic'
        : 'all'
      : settings.letter.pool;
  const letterPool =
    resolvedPool === 'basic'
      ? UKRAINIAN_ALPHABET.filter(
          (l) => l.tier === 'toddler' && getLetterMatchMode(l.letter) === 'starts_with'
        )
      : UKRAINIAN_ALPHABET;

  const treatLetterInPool = letterPool.some((l) => l.letter === treat.letter);
  const useTreatLetter =
    visitsCompleted % 2 === 0 &&
    (settings.letter.pool === 'auto' || treatLetterInPool);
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
      ? '/src/assets/images/items/honey.webp'
      : matchingTreatVariant
        ? matchingTreatVariant.imageUrl
        : useTreatLetter
          ? chosenLetterInfo.imageUrl
          : chosenVariant.imageUrl;

  const letterChoiceCount =
    settings.letter.choiceCount === 'auto'
      ? difficulty === 'toddler'
        ? 3
        : 4
      : settings.letter.choiceCount;

  const distractors = shuffleWithRng(
    letterPool.filter((l) => l.letter !== targetLetter).map((l) => l.letter),
    rng
  ).slice(0, Math.max(0, letterChoiceCount - 1));

  const letterChoices = shuffleWithRng([targetLetter, ...distractors], rng);

  const chooseLetterOn = settings.letter.chooseLetterEnabled;
  const pickPicturesOn = settings.letter.pickPicturesEnabled;
  let skipLetterStep = !chooseLetterOn && !pickPicturesOn;
  const letterChallengeType: LetterChallengeType =
    chooseLetterOn && pickPicturesOn
      ? visitsCompleted % 2 === 1
        ? 'pick_pictures'
        : 'choose_letter'
      : pickPicturesOn
        ? 'pick_pictures'
        : 'choose_letter';
  const letterPictureTargetCount: 2 | 3 =
    settings.letter.pictureTargetCount === 'auto'
      ? rng() < 0.5
        ? 2
        : 3
      : settings.letter.pictureTargetCount;
  const letterPictureOptions = createLetterPictureChallenge(
    targetLetter,
    letterPictureTargetCount,
    rng
  );

  // Target count: 1..5 for 3-year-olds (with progressive ramp), 2..10 for 4-year-olds,
  // or user-configured min/max bounds from Control Panel.
  const autoMinCount = difficulty === 'toddler' ? 1 : 2;
  const autoMaxCount =
    difficulty === 'toddler'
      ? Math.min(5, 3 + Math.floor(visitsCompleted / 2))
      : Math.min(10, 5 + Math.floor(visitsCompleted / 2));

  let minCount: number =
    settings.packCount.minNumber === 'auto' ? autoMinCount : settings.packCount.minNumber;
  let maxCount: number =
    settings.packCount.maxNumber === 'auto' ? autoMaxCount : settings.packCount.maxNumber;
  if (minCount > maxCount) {
    if (settings.packCount.minNumber === 'auto') {
      minCount = maxCount;
    } else {
      maxCount = minCount;
    }
  }

  const targetCount = minCount + Math.floor(rng() * (maxCount - minCount + 1));
  const useDefaultTray =
    settings.packCount.extraTreats === 2 &&
    settings.packCount.minNumber === 'auto' &&
    settings.packCount.maxNumber === 'auto';
  const trayTotalCount = useDefaultTray
    ? difficulty === 'toddler'
      ? Math.max(6, targetCount + 2)
      : Math.max(10, targetCount + 2)
    : Math.min(12, Math.max(targetCount + settings.packCount.extraTreats, 2));

  let skipPackCountStep = !settings.packCount.enabled;

  // Alternate door challenge between knocking exact count & recognizing remembered numeral
  const knocksOn = settings.door.knocksEnabled;
  const numberMatchOn = settings.door.numberMatchEnabled;
  let skipDoorStep = !knocksOn && !numberMatchOn;
  const doorChallengeType: DoorChallengeType =
    knocksOn && numberMatchOn
      ? visitsCompleted % 2 === 0
        ? 'knocks'
        : 'number_match'
      : numberMatchOn
        ? 'number_match'
        : 'knocks';

  const doorChoiceCount =
    settings.door.numberChoiceCount === 'auto'
      ? difficulty === 'toddler'
        ? 3
        : 4
      : settings.door.numberChoiceCount;
  const defaultMaxDigit = difficulty === 'toddler' ? 5 : 10;
  const minDigit = settings.packCount.minNumber === 'auto' ? 1 : minCount;
  const maxDigit =
    settings.packCount.maxNumber === 'auto'
      ? Math.max(defaultMaxDigit, targetCount)
      : maxCount;
  const primaryDigits: number[] = [];
  for (let d = minDigit; d <= maxDigit; d++) {
    if (d !== targetCount) primaryDigits.push(d);
  }
  const neededDoorDistractors = Math.max(0, doorChoiceCount - 1);
  const pickedDoorDistractors = shuffleWithRng(primaryDigits, rng).slice(
    0,
    neededDoorDistractors
  );
  if (pickedDoorDistractors.length < neededDoorDistractors) {
    const usedDigits = new Set<number>([targetCount, ...pickedDoorDistractors]);
    const extraDigits: number[] = [];
    for (let d = 1; d <= 10; d++) {
      if (!usedDigits.has(d)) extraDigits.push(d);
    }
    pickedDoorDistractors.push(
      ...shuffleWithRng(extraDigits, rng).slice(
        0,
        neededDoorDistractors - pickedDoorDistractors.length
      )
    );
  }
  const numberChoices = shuffleWithRng([targetCount, ...pickedDoorDistractors], rng);

  const returnGiftVisual = pickReturnGiftVisual(
    host,
    visitsCompleted,
    receivedGiftVisuals,
    rng
  );
  const returnTreat = getTreatById(returnGiftVisual);

  const hostPrepAllowed = isHostPrepActiveForDifficulty(settings, difficulty);
  const syllablesAllowed = isSyllablesActiveForDifficulty(settings, difficulty);

  const allowedHostPrepModes: HostPrepMode[] = [];
  if (settings.hostPrep.clearExtrasEnabled) allowedHostPrepModes.push('clear_extras');
  if (settings.hostPrep.setTableEnabled) allowedHostPrepModes.push('set_table');
  const allowedHostPrepTopics: HostPrepTopic[] = [];
  if (settings.hostPrep.topics.letter) allowedHostPrepTopics.push('letter');
  if (settings.hostPrep.topics.number) allowedHostPrepTopics.push('number');

  const hostPrep = hostPrepAllowed
    ? createHostPrepChallenge(effectiveGuestId, targetCount, visitsCompleted, rng, guestTreatTurn, {
        allowedModes: allowedHostPrepModes,
        allowedTopics: allowedHostPrepTopics,
        totalCards: settings.hostPrep.totalCards,
      })
    : null;

  const sceneStyle = pickVisitSceneStyle(
    Boolean(getVisitSceneImageUrl(effectiveGuestId, hostId)),
    rng
  );

  const enabledSyllableKinds = SYLLABLE_TARGET_KINDS.filter(
    (kind) => settings.syllables.kinds[kind]
  );
  const forcedSyllableKind =
    enabledSyllableKinds.length > 0 && enabledSyllableKinds.length < SYLLABLE_TARGET_KINDS.length
      ? enabledSyllableKinds[Math.floor(rng() * enabledSyllableKinds.length)]
      : undefined;
  const distractorOverride =
    settings.syllables.distractorCount === 'auto'
      ? undefined
      : settings.syllables.distractorCount;

  // Step 4 alternates between hostPrep (Стіл) and syllable assembly (Склади) when both are active
  const syllableChallenge = syllablesAllowed
    ? createSyllableChallenge(
        effectiveGuestId,
        hostId,
        treat.id,
        returnGiftVisual,
        rng,
        forcedSyllableKind,
        distractorOverride
      )
    : null;
  const explorerStep4Type: 'host_prep' | 'syllables' | null =
    hostPrepAllowed && syllablesAllowed
      ? rng() < 0.5
        ? 'syllables'
        : 'host_prep'
      : syllablesAllowed
        ? 'syllables'
        : hostPrepAllowed
          ? 'host_prep'
          : null;

  // Optional math (B1–B4), literacy (A1–A3, A5–A7, A9), or logic (V1) challenge step in auto mode.
  // Pick at most one extra bonus step so auto visits stay brisk and kid-friendly.
  const eligibleBonusTasks: Array<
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
  > = [];
  if (isCompareActiveForDifficulty(settings, difficulty)) eligibleBonusTasks.push('compare');
  if (isMissingNumberActiveForDifficulty(settings, difficulty)) eligibleBonusTasks.push('missing_number');
  if (isFairShareActiveForDifficulty(settings, difficulty)) eligibleBonusTasks.push('fair_share');
  if (isAddSubtractActiveForDifficulty(settings, difficulty)) eligibleBonusTasks.push('add_subtract');
  if (isMissingLetterActiveForDifficulty(settings, difficulty)) eligibleBonusTasks.push('missing_letter');
  if (isLetterCaseActiveForDifficulty(settings, difficulty)) eligibleBonusTasks.push('letter_case');
  if (isHearLetterActiveForDifficulty(settings, difficulty)) eligibleBonusTasks.push('hear_letter');
  if (isVowelConsonantActiveForDifficulty(settings, difficulty)) eligibleBonusTasks.push('vowel_consonant');
  if (isSyllableCountActiveForDifficulty(settings, difficulty)) eligibleBonusTasks.push('syllable_count');
  if (isWordAnagramActiveForDifficulty(settings, difficulty)) eligibleBonusTasks.push('word_anagram');
  if (isReadMatchActiveForDifficulty(settings, difficulty)) eligibleBonusTasks.push('read_match');
  if (isOddOneOutActiveForDifficulty(settings, difficulty)) eligibleBonusTasks.push('odd_one_out');

  const pickedBonusTask =
    eligibleBonusTasks.length > 0
      ? eligibleBonusTasks[Math.floor(rng() * eligibleBonusTasks.length)] ?? eligibleBonusTasks[0]
      : null;

  const mathTaskType: 'compare' | 'missing_number' | 'fair_share' | 'add_subtract' | null =
    pickedBonusTask === 'compare' ||
    pickedBonusTask === 'missing_number' ||
    pickedBonusTask === 'fair_share' ||
    pickedBonusTask === 'add_subtract'
      ? pickedBonusTask
      : null;
  const literacyTaskType:
    | 'missing_letter'
    | 'letter_case'
    | 'hear_letter'
    | 'vowel_consonant'
    | 'syllable_count'
    | 'word_anagram'
    | 'read_match'
    | null =
    pickedBonusTask === 'missing_letter' ||
    pickedBonusTask === 'letter_case' ||
    pickedBonusTask === 'hear_letter' ||
    pickedBonusTask === 'vowel_consonant' ||
    pickedBonusTask === 'syllable_count' ||
    pickedBonusTask === 'word_anagram' ||
    pickedBonusTask === 'read_match'
      ? pickedBonusTask
      : null;
  const logicTaskType: 'odd_one_out' | null =
    pickedBonusTask === 'odd_one_out' ? 'odd_one_out' : null;

  let compareChallenge: CompareChallenge | null = null;
  let missingNumberChallenge: MissingNumberChallenge | null = null;
  let fairShareChallenge: FairShareChallenge | null = null;
  let addSubtractChallenge: AddSubtractChallenge | null = null;
  let missingLetterChallenge: MissingLetterChallenge | null = null;
  let letterCaseChallenge: LetterCaseChallenge | null = null;
  let hearLetterChallenge: HearLetterChallenge | null = null;
  let vowelConsonantChallenge: VowelConsonantChallenge | null = null;
  let syllableCountChallenge: SyllableCountChallenge | null = null;
  let wordAnagramChallenge: WordAnagramChallenge | null = null;
  let readMatchChallenge: ReadMatchChallenge | null = null;
  let oddOneOutChallenge: OddOneOutChallenge | null = null;

  const createConfiguredMissingLetter = (): MissingLetterChallenge => {
    const resolvedMaxLen =
      settings.missingLetter.maxWordLength === 'auto'
        ? difficulty === 'toddler'
          ? 5
          : 7
        : settings.missingLetter.maxWordLength;
    const resolvedChoices =
      settings.missingLetter.choiceCount === 'auto'
        ? difficulty === 'toddler'
          ? 3
          : 4
        : settings.missingLetter.choiceCount;
    const resolvedMlPool: 'basic' | 'all' =
      settings.missingLetter.pool === 'auto'
        ? difficulty === 'toddler'
          ? 'basic'
          : 'all'
        : settings.missingLetter.pool;
    return createMissingLetterChallenge(rng, {
      position: settings.missingLetter.position,
      choiceCount: resolvedChoices,
      maxWordLength: resolvedMaxLen,
      pool: resolvedMlPool,
    });
  };

  const createConfiguredLetterCase = (): LetterCaseChallenge => {
    const resolvedDir: 'upper_to_lower' | 'lower_to_upper' =
      settings.letterCase.direction === 'auto' || settings.letterCase.direction === 'both'
        ? rng() < 0.5
          ? 'upper_to_lower'
          : 'lower_to_upper'
        : settings.letterCase.direction;
    const resolvedMode: 'single' | 'pairs' =
      settings.letterCase.mode === 'auto'
        ? difficulty === 'explorer' && rng() < 0.45
          ? 'pairs'
          : 'single'
        : settings.letterCase.mode;
    const resolvedChoices =
      settings.letterCase.choiceCount === 'auto'
        ? difficulty === 'toddler'
          ? 3
          : 4
        : settings.letterCase.choiceCount;
    const resolvedLcPool: 'basic' | 'all' =
      settings.letterCase.pool === 'auto'
        ? difficulty === 'toddler'
          ? 'basic'
          : 'all'
        : settings.letterCase.pool;
    return createLetterCaseChallenge(rng, {
      direction: resolvedDir,
      mode: resolvedMode,
      choiceCount: resolvedChoices,
      pool: resolvedLcPool,
      variedFonts: settings.letterCase.variedFonts,
      allowItalic: settings.letterCase.allowItalic,
    });
  };

  const createConfiguredHearLetter = (): HearLetterChallenge => {
    const resolvedMode: 'letter' | 'word' =
      settings.hearLetter.mode === 'auto'
        ? rng() < 0.65
          ? 'letter'
          : 'word'
        : settings.hearLetter.mode;
    const resolvedChoices =
      settings.hearLetter.choiceCount === 'auto'
        ? difficulty === 'toddler'
          ? 3
          : 4
        : settings.hearLetter.choiceCount;
    const resolvedHlPool: 'basic' | 'all' =
      settings.hearLetter.pool === 'auto'
        ? difficulty === 'toddler'
          ? 'basic'
          : 'all'
        : settings.hearLetter.pool;
    return createHearLetterChallenge(rng, {
      mode: resolvedMode,
      choiceCount: resolvedChoices,
      pool: resolvedHlPool,
    });
  };

  const createConfiguredSyllableCount = (): SyllableCountChallenge => {
    const resolvedMode =
      settings.syllableCount.mode === 'auto'
        ? difficulty === 'explorer' && visitsCompleted % 2 === 1
          ? 'clap'
          : 'choose_number'
        : settings.syllableCount.mode;
    const resolvedMax =
      settings.syllableCount.maxSyllables === 'auto'
        ? difficulty === 'toddler'
          ? 3
          : 4
        : settings.syllableCount.maxSyllables;
    return createSyllableCountChallenge(rng, {
      mode: resolvedMode,
      maxSyllables: resolvedMax,
      themes: settings.syllableCount.themes,
    });
  };

  const createConfiguredWordAnagram = (): WordAnagramChallenge => {
    const resolvedMaxLen =
      settings.wordAnagram.maxWordLength === 'auto'
        ? difficulty === 'toddler'
          ? 4
          : 5
        : settings.wordAnagram.maxWordLength;
    return createWordAnagramChallenge(rng, {
      maxWordLength: resolvedMaxLen,
      distractorCount: settings.wordAnagram.distractorCount,
      showHintOutline: settings.wordAnagram.showHintOutline,
    });
  };

  const createConfiguredReadMatch = (): ReadMatchChallenge => {
    const resolvedMaxLen =
      settings.readMatch.maxWordLength === 'auto'
        ? difficulty === 'toddler'
          ? 5
          : 6
        : settings.readMatch.maxWordLength;
    const resolvedChoices =
      settings.readMatch.choiceCount === 'auto'
        ? difficulty === 'toddler'
          ? 3
          : 4
        : settings.readMatch.choiceCount;
    return createReadMatchChallenge(rng, {
      maxWordLength: resolvedMaxLen,
      choiceCount: resolvedChoices,
      allowHintAudio: settings.readMatch.allowHintAudio,
      showSyllableSplit: settings.readMatch.showSyllableSplit,
    });
  };

  const createConfiguredAddSubtract = (preferRandomTreat: boolean): AddSubtractChallenge => {
    const resolvedOp: 'add' | 'sub' =
      settings.addSubtract.operation === 'auto' || settings.addSubtract.operation === 'both'
        ? rng() < 0.5
          ? 'add'
          : 'sub'
        : settings.addSubtract.operation;
    const resolvedMax =
      settings.addSubtract.maxResult === 'auto'
        ? difficulty === 'toddler'
          ? 5
          : 10
        : settings.addSubtract.maxResult;
    const resolvedChoices =
      settings.addSubtract.choiceCount === 'auto'
        ? difficulty === 'toddler'
          ? 3
          : 4
        : settings.addSubtract.choiceCount;
    return createAddSubtractChallenge(rng, {
      operation: resolvedOp,
      maxResult: resolvedMax,
      showEquation: settings.addSubtract.showEquation,
      choiceCount: resolvedChoices,
      treatId: !preferRandomTreat && EDIBLE_TREAT_IDS.includes(treat.id) ? treat.id : undefined,
    });
  };

  const createConfiguredVowelConsonant = (): VowelConsonantChallenge => {
    const resolvedMode: 'letter' | 'word' =
      settings.vowelConsonant.mode === 'auto'
        ? rng() < 0.55
          ? 'letter'
          : 'word'
        : settings.vowelConsonant.mode;
    return createVowelConsonantChallenge(rng, {
      mode: resolvedMode,
      cardCount: settings.vowelConsonant.cardCount,
      showColorHint: settings.vowelConsonant.showColorHint,
    });
  };

  const createConfiguredOddOneOut = (): OddOneOutChallenge => {
    const resolvedCount: 3 | 4 | 5 =
      settings.oddOneOut.cardCount === 'auto'
        ? difficulty === 'toddler'
          ? 3
          : 4
        : settings.oddOneOut.cardCount;
    const resolvedDiff: 'simple' | 'property' =
      settings.oddOneOut.difficulty === 'auto'
        ? difficulty === 'explorer' && rng() < 0.45
          ? 'property'
          : 'simple'
        : settings.oddOneOut.difficulty;
    return createOddOneOutChallenge(rng, {
      cardCount: resolvedCount,
      difficulty: resolvedDiff,
    });
  };

  if (mathTaskType === 'compare') {
    const resolvedMode =
      settings.compare.mode === 'auto'
        ? difficulty === 'toddler'
          ? 'tap_plate'
          : visitsCompleted % 2 === 0
            ? 'tap_plate'
            : 'signs'
        : settings.compare.mode === 'both'
          ? rng() < 0.5
            ? 'tap_plate'
            : 'signs'
          : settings.compare.mode;
    compareChallenge = createCompareChallenge(effectiveGuestId, hostId, rng, {
      minNumber: settings.compare.minNumber === 'auto' ? 1 : settings.compare.minNumber,
      maxNumber:
        settings.compare.maxNumber === 'auto'
          ? difficulty === 'toddler'
            ? 5
            : 10
          : settings.compare.maxNumber,
      mode: resolvedMode,
      allowEqual: settings.compare.allowEqual,
      treatId: EDIBLE_TREAT_IDS.includes(treat.id) ? treat.id : undefined,
    });
  } else if (mathTaskType === 'missing_number') {
    const resolvedStep: 1 | 2 =
      settings.missingNumber.step === 'auto'
        ? difficulty === 'explorer' && rng() < 0.35
          ? 2
          : 1
        : settings.missingNumber.step;
    missingNumberChallenge = createMissingNumberChallenge(rng, {
      minNumber:
        settings.missingNumber.minNumber === 'auto' ? 1 : settings.missingNumber.minNumber,
      maxNumber:
        settings.missingNumber.maxNumber === 'auto'
          ? difficulty === 'toddler'
            ? 5
            : 10
          : settings.missingNumber.maxNumber,
      step: resolvedStep,
      position: settings.missingNumber.position,
      choiceCount:
        settings.missingNumber.choiceCount === 'auto'
          ? difficulty === 'toddler'
            ? 3
            : 4
          : settings.missingNumber.choiceCount,
    });
  } else if (mathTaskType === 'fair_share') {
    const resolvedPlates: 2 | 3 =
      settings.fairShare.plateCount === 'auto'
        ? difficulty === 'explorer' && rng() < 0.35
          ? 3
          : 2
        : settings.fairShare.plateCount;
    const resolvedMaxTotal =
      settings.fairShare.maxTotal === 'auto'
        ? difficulty === 'toddler'
          ? 6
          : resolvedPlates === 3
            ? 9
            : 10
        : settings.fairShare.maxTotal;
    fairShareChallenge = createFairShareChallenge(effectiveGuestId, hostId, rng, {
      plateCount: resolvedPlates,
      maxTotal: resolvedMaxTotal,
      allowRemainder: settings.fairShare.allowRemainder,
      treatId: EDIBLE_TREAT_IDS.includes(treat.id) ? treat.id : undefined,
    });
  } else if (mathTaskType === 'add_subtract') {
    addSubtractChallenge = createConfiguredAddSubtract(false);
  } else if (literacyTaskType === 'missing_letter') {
    missingLetterChallenge = createConfiguredMissingLetter();
  } else if (literacyTaskType === 'letter_case') {
    letterCaseChallenge = createConfiguredLetterCase();
  } else if (literacyTaskType === 'hear_letter') {
    hearLetterChallenge = createConfiguredHearLetter();
  } else if (literacyTaskType === 'vowel_consonant') {
    vowelConsonantChallenge = createConfiguredVowelConsonant();
  } else if (literacyTaskType === 'syllable_count') {
    syllableCountChallenge = createConfiguredSyllableCount();
  } else if (literacyTaskType === 'word_anagram') {
    wordAnagramChallenge = createConfiguredWordAnagram();
  } else if (literacyTaskType === 'read_match') {
    readMatchChallenge = createConfiguredReadMatch();
  } else if (logicTaskType === 'odd_one_out') {
    oddOneOutChallenge = createConfiguredOddOneOut();
  }

  // Determine whether this visit is a Blitz visit (every Nth visit: doubled stages of one random non-recall task kind)
  const isBlitzScheduled =
    settings.blitzEveryNVisits > 0 &&
    (visitsCompleted + 1) % settings.blitzEveryNVisits === 0;

  const eligibleNonDoor: VisitStageKind[] = [];
  if (!skipLetterStep) eligibleNonDoor.push('pack_letter');
  if (!skipPackCountStep) eligibleNonDoor.push('pack_count');
  if (isCompareActiveForDifficulty(settings, difficulty)) eligibleNonDoor.push('compare');
  if (isMissingNumberActiveForDifficulty(settings, difficulty)) eligibleNonDoor.push('missing_number');
  if (isFairShareActiveForDifficulty(settings, difficulty)) eligibleNonDoor.push('fair_share');
  if (isAddSubtractActiveForDifficulty(settings, difficulty)) eligibleNonDoor.push('add_subtract');
  if (isMissingLetterActiveForDifficulty(settings, difficulty)) eligibleNonDoor.push('missing_letter');
  if (isLetterCaseActiveForDifficulty(settings, difficulty)) eligibleNonDoor.push('letter_case');
  if (isHearLetterActiveForDifficulty(settings, difficulty)) eligibleNonDoor.push('hear_letter');
  if (isVowelConsonantActiveForDifficulty(settings, difficulty)) eligibleNonDoor.push('vowel_consonant');
  if (isSyllableCountActiveForDifficulty(settings, difficulty)) eligibleNonDoor.push('syllable_count');
  if (isWordAnagramActiveForDifficulty(settings, difficulty)) eligibleNonDoor.push('word_anagram');
  if (isReadMatchActiveForDifficulty(settings, difficulty)) eligibleNonDoor.push('read_match');
  if (isOddOneOutActiveForDifficulty(settings, difficulty)) eligibleNonDoor.push('odd_one_out');
  if (hostPrepAllowed) eligibleNonDoor.push('host_prep');
  if (syllablesAllowed) eligibleNonDoor.push('syllables');

  const blitzCandidates = eligibleNonDoor.filter((k) => !BLITZ_EXCLUDED_KINDS.has(k));
  const shouldBuildBlitz = isBlitzScheduled && blitzCandidates.length > 0;

  // Dynamic randomized stage plan when stagesPerVisit is explicitly configured (1..6) OR on a Blitz visit
  let stagePlan: VisitStageSlot[] | undefined;
  let isBlitz = false;
  let blitzKind: VisitStageKind | undefined;
  if (settings.stagesPerVisit !== 'auto' || shouldBuildBlitz) {
    const requestedCount =
      settings.stagesPerVisit !== 'auto'
        ? settings.stagesPerVisit
        : difficulty === 'explorer'
          ? 4
          : 3;
    const includeDoor = !skipDoorStep;

    const buildCompareSlot = (id: string): VisitStageSlot => {
      const resolvedMode =
        settings.compare.mode === 'auto'
          ? difficulty === 'toddler'
            ? 'tap_plate'
            : rng() < 0.5
              ? 'tap_plate'
              : 'signs'
          : settings.compare.mode === 'both'
            ? rng() < 0.5
              ? 'tap_plate'
              : 'signs'
            : settings.compare.mode;
      return {
        id,
        kind: 'compare',
        compareChallenge: createCompareChallenge(effectiveGuestId, hostId, rng, {
          minNumber: settings.compare.minNumber === 'auto' ? 1 : settings.compare.minNumber,
          maxNumber:
            settings.compare.maxNumber === 'auto'
              ? difficulty === 'toddler'
                ? 5
                : 10
              : settings.compare.maxNumber,
          mode: resolvedMode,
          allowEqual: settings.compare.allowEqual,
          // Pick a fresh edible treat across repeats when more than one compare slot exists
          treatId: undefined,
        }),
      };
    };

    const buildMissingNumberSlot = (id: string): VisitStageSlot => {
      const resolvedStep: 1 | 2 =
        settings.missingNumber.step === 'auto'
          ? difficulty === 'explorer' && rng() < 0.35
            ? 2
            : 1
          : settings.missingNumber.step;
      return {
        id,
        kind: 'missing_number',
        missingNumberChallenge: createMissingNumberChallenge(rng, {
          minNumber:
            settings.missingNumber.minNumber === 'auto' ? 1 : settings.missingNumber.minNumber,
          maxNumber:
            settings.missingNumber.maxNumber === 'auto'
              ? difficulty === 'toddler'
                ? 5
                : 10
              : settings.missingNumber.maxNumber,
          step: resolvedStep,
          position: settings.missingNumber.position,
          choiceCount:
            settings.missingNumber.choiceCount === 'auto'
              ? difficulty === 'toddler'
                ? 3
                : 4
              : settings.missingNumber.choiceCount,
        }),
      };
    };

    const buildFairShareSlot = (id: string): VisitStageSlot => {
      const resolvedPlates: 2 | 3 =
        settings.fairShare.plateCount === 'auto'
          ? difficulty === 'explorer' && rng() < 0.35
            ? 3
            : 2
          : settings.fairShare.plateCount;
      const resolvedMaxTotal =
        settings.fairShare.maxTotal === 'auto'
          ? difficulty === 'toddler'
            ? 6
            : resolvedPlates === 3
              ? 9
              : 10
          : settings.fairShare.maxTotal;
      return {
        id,
        kind: 'fair_share',
        fairShareChallenge: createFairShareChallenge(effectiveGuestId, hostId, rng, {
          plateCount: resolvedPlates,
          maxTotal: resolvedMaxTotal,
          allowRemainder: settings.fairShare.allowRemainder,
          treatId: undefined,
        }),
      };
    };

    const buildHostPrepSlot = (id: string): VisitStageSlot => ({
      id,
      kind: 'host_prep',
      hostPrep: createHostPrepChallenge(
        effectiveGuestId,
        targetCount,
        visitsCompleted + Math.floor(rng() * 6),
        rng,
        guestTreatTurn + Math.floor(rng() * 2),
        {
          allowedModes: allowedHostPrepModes,
          allowedTopics: allowedHostPrepTopics,
          totalCards: settings.hostPrep.totalCards,
        }
      ),
    });

    const buildSyllableSlot = (id: string): VisitStageSlot => {
      const pickKind =
        enabledSyllableKinds.length > 0
          ? enabledSyllableKinds[Math.floor(rng() * enabledSyllableKinds.length)]
          : undefined;
      return {
        id,
        kind: 'syllables',
        syllableChallenge: createSyllableChallenge(
          effectiveGuestId,
          hostId,
          treat.id,
          returnGiftVisual,
          rng,
          pickKind,
          distractorOverride
        ),
      };
    };

    const buildSlot = (kind: VisitStageKind, id: string): VisitStageSlot => {
      switch (kind) {
        case 'compare':
          return buildCompareSlot(id);
        case 'missing_number':
          return buildMissingNumberSlot(id);
        case 'fair_share':
          return buildFairShareSlot(id);
        case 'add_subtract':
          return { id, kind: 'add_subtract', addSubtractChallenge: createConfiguredAddSubtract(true) };
        case 'missing_letter':
          return { id, kind: 'missing_letter', missingLetterChallenge: createConfiguredMissingLetter() };
        case 'letter_case':
          return { id, kind: 'letter_case', letterCaseChallenge: createConfiguredLetterCase() };
        case 'hear_letter':
          return { id, kind: 'hear_letter', hearLetterChallenge: createConfiguredHearLetter() };
        case 'vowel_consonant':
          return { id, kind: 'vowel_consonant', vowelConsonantChallenge: createConfiguredVowelConsonant() };
        case 'syllable_count':
          return { id, kind: 'syllable_count', syllableCountChallenge: createConfiguredSyllableCount() };
        case 'word_anagram':
          return { id, kind: 'word_anagram', wordAnagramChallenge: createConfiguredWordAnagram() };
        case 'read_match':
          return { id, kind: 'read_match', readMatchChallenge: createConfiguredReadMatch() };
        case 'odd_one_out':
          return { id, kind: 'odd_one_out', oddOneOutChallenge: createConfiguredOddOneOut() };
        case 'host_prep':
          return buildHostPrepSlot(id);
        case 'syllables':
          return buildSyllableSlot(id);
        default:
          return { id, kind };
      }
    };

    const plan: VisitStageSlot[] = [];

    if (shouldBuildBlitz) {
      isBlitz = true;
      const chosenKind =
        blitzCandidates[Math.floor(rng() * blitzCandidates.length)] ?? blitzCandidates[0];
      blitzKind = chosenKind;
      const targetBlitzCount = Math.max(2, requestedCount * 2);
      const usedSignatures = new Set<string>();

      for (let slotIdx = 0; slotIdx < targetBlitzCount; slotIdx++) {
        let candidate: VisitStageSlot | null = null;
        for (let attempt = 0; attempt < 28; attempt++) {
          const built = buildSlot(chosenKind, `blitz-${slotIdx}`);
          const sig = getSlotChallengeSignature(built);
          if (!usedSignatures.has(sig)) {
            usedSignatures.add(sig);
            candidate = built;
            break;
          }
        }
        if (!candidate) {
          // Pool of unique variations exhausted for this task type
          break;
        }
        plan.push(candidate);
      }

      // Safety net if pool somehow returned nothing
      if (plan.length === 0) {
        plan.push(buildSlot(chosenKind, 'blitz-0'));
      }
    } else if (includeDoor && eligibleNonDoor.length === 0) {
      // Never repeat identical door knocks multiple times in a row
      plan.push({ id: 'slot-0', kind: 'knock_door' });
    } else {
      const targetNonDoorCount = includeDoor ? Math.max(0, requestedCount - 1) : requestedCount;
      const firstPass = shuffleWithRng(eligibleNonDoor, rng);

      for (let slotIdx = 0; slotIdx < targetNonDoorCount; slotIdx++) {
        const prevSlot = plan[plan.length - 1];
        const prevKind = prevSlot?.kind ?? null;
        const prevSig = prevSlot ? getSlotChallengeSignature(prevSlot) : null;

        let chosenKind: VisitStageKind | null = null;
        if (slotIdx < firstPass.length) {
          chosenKind = firstPass[slotIdx];
        } else if (eligibleNonDoor.length >= 2) {
          const pool = eligibleNonDoor.filter((k) => k !== prevKind);
          chosenKind = pool[Math.floor(rng() * pool.length)] ?? eligibleNonDoor[0];
        } else if (eligibleNonDoor.length === 1) {
          const onlyKind = eligibleNonDoor[0];
          if (RANDOMIZABLE_STAGE_KINDS.has(onlyKind)) {
            chosenKind = onlyKind;
          } else {
            // Fixed mission task (pack_letter / pack_count) — don't repeat identically back-to-back
            break;
          }
        }

        if (!chosenKind) break;

        let nextSlot = buildSlot(chosenKind, `slot-${plan.length}`);
        if (prevSlot && prevSlot.kind === chosenKind && RANDOMIZABLE_STAGE_KINDS.has(chosenKind)) {
          let attempt = 0;
          while (getSlotChallengeSignature(nextSlot) === prevSig && attempt < 8) {
            nextSlot = buildSlot(chosenKind, `slot-${plan.length}`);
            attempt += 1;
          }
          // Skip adding if after retries the task is completely identical to the previous slot
          if (getSlotChallengeSignature(nextSlot) === prevSig) {
            continue;
          }
        }

        plan.push(nextSlot);
      }

      if (includeDoor) {
        plan.push({ id: `slot-${plan.length}`, kind: 'knock_door' });
      }
    }

    if (plan.length === 0) {
      plan.push({ id: 'slot-0', kind: 'pack_count' });
    }

    stagePlan = plan;
    skipLetterStep = !plan.some((s) => s.kind === 'pack_letter');
    skipPackCountStep = !plan.some((s) => s.kind === 'pack_count');
    skipDoorStep = !plan.some((s) => s.kind === 'knock_door');

    // Mirror first matching challenge onto legacy top-level fields for compatibility
    const firstCompare = plan.find((s) => s.kind === 'compare')?.compareChallenge ?? null;
    const firstMissing = plan.find((s) => s.kind === 'missing_number')?.missingNumberChallenge ?? null;
    const firstFair = plan.find((s) => s.kind === 'fair_share')?.fairShareChallenge ?? null;
    const firstAddSub = plan.find((s) => s.kind === 'add_subtract')?.addSubtractChallenge ?? null;
    const firstMissingLetter = plan.find((s) => s.kind === 'missing_letter')?.missingLetterChallenge ?? null;
    const firstLetterCase = plan.find((s) => s.kind === 'letter_case')?.letterCaseChallenge ?? null;
    const firstHearLetter = plan.find((s) => s.kind === 'hear_letter')?.hearLetterChallenge ?? null;
    const firstVowelConsonant = plan.find((s) => s.kind === 'vowel_consonant')?.vowelConsonantChallenge ?? null;
    const firstSylCount = plan.find((s) => s.kind === 'syllable_count')?.syllableCountChallenge ?? null;
    const firstAnagram = plan.find((s) => s.kind === 'word_anagram')?.wordAnagramChallenge ?? null;
    const firstReadMatch = plan.find((s) => s.kind === 'read_match')?.readMatchChallenge ?? null;
    const firstOddOneOut = plan.find((s) => s.kind === 'odd_one_out')?.oddOneOutChallenge ?? null;
    compareChallenge = firstCompare;
    missingNumberChallenge = firstMissing;
    fairShareChallenge = firstFair;
    addSubtractChallenge = firstAddSub;
    missingLetterChallenge = firstMissingLetter;
    letterCaseChallenge = firstLetterCase;
    hearLetterChallenge = firstHearLetter;
    vowelConsonantChallenge = firstVowelConsonant;
    syllableCountChallenge = firstSylCount;
    wordAnagramChallenge = firstAnagram;
    readMatchChallenge = firstReadMatch;
    oddOneOutChallenge = firstOddOneOut;
  }

  // Safety guard: never generate a mission with zero active stages
  if (
    !stagePlan &&
    skipLetterStep &&
    skipPackCountStep &&
    mathTaskType === null &&
    literacyTaskType === null &&
    logicTaskType === null &&
    explorerStep4Type === null &&
    skipDoorStep
  ) {
    skipPackCountStep = false;
  }

  const firstPlanHostPrep = stagePlan?.find((s) => s.kind === 'host_prep')?.hostPrep;
  const firstPlanSyllables = stagePlan?.find((s) => s.kind === 'syllables')?.syllableChallenge;
  const firstPlanMathKind = stagePlan?.find(
    (s): s is VisitStageSlot & { kind: 'compare' | 'missing_number' | 'fair_share' | 'add_subtract' } =>
      s.kind === 'compare' || s.kind === 'missing_number' || s.kind === 'fair_share' || s.kind === 'add_subtract'
  )?.kind;
  const firstPlanLiteracyKind = stagePlan?.find(
    (
      s
    ): s is VisitStageSlot & {
      kind:
        | 'missing_letter'
        | 'letter_case'
        | 'hear_letter'
        | 'vowel_consonant'
        | 'syllable_count'
        | 'word_anagram'
        | 'read_match';
    } =>
      s.kind === 'missing_letter' ||
      s.kind === 'letter_case' ||
      s.kind === 'hear_letter' ||
      s.kind === 'vowel_consonant' ||
      s.kind === 'syllable_count' ||
      s.kind === 'word_anagram' ||
      s.kind === 'read_match'
  )?.kind;
  const firstPlanLogicKind = stagePlan?.find(
    (s): s is VisitStageSlot & { kind: 'odd_one_out' } => s.kind === 'odd_one_out'
  )?.kind;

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
    hostPrep: stagePlan ? (firstPlanHostPrep ?? null) : hostPrep,
    explorerStep4Type: stagePlan
      ? firstPlanSyllables
        ? 'syllables'
        : firstPlanHostPrep
          ? 'host_prep'
          : null
      : explorerStep4Type,
    syllableChallenge: stagePlan ? (firstPlanSyllables ?? null) : syllableChallenge,
    doorChallengeType,
    doorNumberChoices: numberChoices,
    returnGiftVisual,
    returnGiftTitle: returnTreat.giftTitle,
    sceneStyle,
    ...(skipLetterStep ? { skipLetterStep: true } : {}),
    ...(skipPackCountStep ? { skipPackCountStep: true } : {}),
    ...(skipDoorStep ? { skipDoorStep: true } : {}),
    ...(settings.door.strictKnockCount ? { strictDoorKnocks: true } : {}),
    ...(stagePlan
      ? {
          stagePlan,
          ...(isBlitz ? { isBlitz: true, blitzKind } : {}),
          ...(firstPlanMathKind
            ? {
                mathTaskType: firstPlanMathKind,
                compareChallenge,
                missingNumberChallenge,
                fairShareChallenge,
                addSubtractChallenge,
              }
            : {}),
          ...(firstPlanLiteracyKind
            ? {
                literacyTaskType: firstPlanLiteracyKind,
                missingLetterChallenge,
                letterCaseChallenge,
                hearLetterChallenge,
                vowelConsonantChallenge,
                syllableCountChallenge,
                wordAnagramChallenge,
                readMatchChallenge,
              }
            : {}),
          ...(firstPlanLogicKind
            ? {
                logicTaskType: firstPlanLogicKind,
                oddOneOutChallenge,
              }
            : {}),
        }
      : {
          ...(mathTaskType
            ? {
                mathTaskType,
                compareChallenge,
                missingNumberChallenge,
                fairShareChallenge,
                addSubtractChallenge,
              }
            : {}),
          ...(literacyTaskType
            ? {
                literacyTaskType,
                missingLetterChallenge,
                letterCaseChallenge,
                hearLetterChallenge,
                vowelConsonantChallenge,
                syllableCountChallenge,
                wordAnagramChallenge,
                readMatchChallenge,
              }
            : {}),
          ...(logicTaskType
            ? {
                logicTaskType,
                oddOneOutChallenge,
              }
            : {}),
        }),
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

export interface HostPrepOptions {
  allowedModes?: HostPrepMode[];
  allowedTopics?: HostPrepTopic[];
  totalCards?: number;
}

export function createHostPrepChallenge(
  guestId: AnimalId,
  guestMissionCount: number,
  visitsCompleted: number,
  rng: () => number = Math.random,
  guestTreatTurn: number = 0,
  options?: HostPrepOptions
): HostPrepChallenge {
  const guest = getAnimalById(guestId);
  const guestTreat = getTreatForAnimalVisit(guest, guestTreatTurn);

  const defaultMode: HostPrepMode = visitsCompleted % 2 === 0 ? 'clear_extras' : 'set_table';
  const allowedModes =
    options?.allowedModes && options.allowedModes.length > 0 ? options.allowedModes : null;
  const mode: HostPrepMode = allowedModes
    ? allowedModes.includes(defaultMode)
      ? defaultMode
      : allowedModes[0]
    : defaultMode;

  const defaultTopic: HostPrepTopic =
    visitsCompleted % 4 === 1 || visitsCompleted % 4 === 2 ? 'number' : 'letter';
  const allowedTopics =
    options?.allowedTopics && options.allowedTopics.length > 0 ? options.allowedTopics : null;
  const topic: HostPrepTopic = allowedTopics
    ? allowedTopics.includes(defaultTopic)
      ? defaultTopic
      : allowedTopics[0]
    : defaultTopic;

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
  const totalItems =
    typeof options?.totalCards === 'number' && options.totalCards >= 4 && options.totalCards <= 10
      ? Math.round(options.totalCards)
      : 6;
  const neededCount =
    totalItems <= 4 ? 2 : visitsCompleted % 3 === 0 ? 3 : 2;
  const distractorCount = Math.max(1, totalItems - neededCount);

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
  knockCount: number,
  options?: { strict?: boolean; settled?: boolean }
): { status: 'waiting' | 'opened' | 'too_many' | 'too_few'; message: string } {
  const strict = Boolean(options?.strict ?? mission.strictDoorKnocks);
  if (!strict) {
    if (knockCount >= mission.targetCount) {
      return {
        status: 'opened',
        message: 'Тук-тук! Двері відчиняються!',
      };
    }
    return {
      status: 'waiting',
      message: `Стук ${knockCount} із ${mission.targetCount}`,
    };
  }
  if (knockCount > mission.targetCount) {
    return {
      status: 'too_many',
      message: 'Ой, забагато стуків! Трошки почекай і постукай знову.',
    };
  }
  if (options?.settled) {
    if (knockCount === mission.targetCount) {
      return {
        status: 'opened',
        message: 'Тук-тук! Двері відчиняються!',
      };
    }
    return {
      status: 'too_few',
      message: 'Постукай ще трошки!',
    };
  }
  return {
    status: 'waiting',
    message: `Стуків: ${knockCount}`,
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

export function makeVisitPairKey(guestId: AnimalId, hostId: AnimalId): string {
  return `${guestId}_${hostId}`;
}

export function applyVisitCompletion(
  progress: PlayerProgress,
  mission: VisitMission,
  now: number = Date.now()
): {
  nextProgress: PlayerProgress;
  newlyUnlockedAnimalId: AnimalId | null;
  starsEarned: number;
} {
  const nextVisits = progress.visitsCompleted + 1;
  const starsEarned = mission.isBlitz ? 2 : 1;
  const nextStars = progress.stars + starsEarned;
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

  const pairKey = makeVisitPairKey(mission.guestId, mission.hostId);
  const prevPairs = progress.completedVisitPairs ?? [];
  const nextCompletedVisitPairs = prevPairs.includes(pairKey)
    ? prevPairs
    : [...prevPairs, pairKey];

  return {
    nextProgress: {
      ...progress,
      visitsCompleted: nextVisits,
      stars: nextStars,
      unlockedAnimals: updatedUnlocked,
      giftShelf: [receivedEntry, givenEntry, ...progress.giftShelf],
      completedVisitPairs: nextCompletedVisitPairs,
    },
    newlyUnlockedAnimalId,
    starsEarned,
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
  now: number = Date.now(),
  allColoringKeys?: readonly string[]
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

  const allVisitPairs: string[] = [];
  for (const guest of ANIMALS) {
    for (const host of ANIMALS) {
      if (guest.id === host.id) continue;
      allVisitPairs.push(makeVisitPairKey(guest.id, host.id));
    }
  }

  return {
    ...progress,
    stars: 300,
    visitsCompleted,
    unlockedAnimals,
    giftShelf: [...progress.giftShelf, ...addedGifts],
    readStoryIds,
    completedVisitPairs: Array.from(
      new Set([...(progress.completedVisitPairs ?? []), ...allVisitPairs])
    ),
    unlockedMemoryIds: unlockMemoryIds(progress.unlockedMemoryIds, getAllMemoryIds()),
    purchasedColoringKeys: allColoringKeys
      ? Array.from(new Set([...(progress.purchasedColoringKeys ?? []), ...allColoringKeys]))
      : (progress.purchasedColoringKeys ?? []),
  };
}

