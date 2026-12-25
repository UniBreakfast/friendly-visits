import type { DifficultyLevel } from './engine';
import { SYLLABLE_TARGET_KINDS, type SyllableTargetKind } from './syllables';

export type TaskAvailability = 'explorer_only' | 'always';
export type LetterPoolMode = 'auto' | 'basic' | 'all';
export type AutoOption<T extends number> = 'auto' | T;

export interface LetterTaskSettings {
  chooseLetterEnabled: boolean;
  pickPicturesEnabled: boolean;
  choiceCount: AutoOption<2 | 3 | 4 | 5 | 6>;
  pictureTargetCount: AutoOption<2 | 3>;
  pool: LetterPoolMode;
}

export interface PackCountTaskSettings {
  enabled: boolean;
  minNumber: AutoOption<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9>;
  maxNumber: AutoOption<2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10>;
  extraTreats: 1 | 2 | 3 | 4;
}

export interface HostPrepTaskSettings {
  clearExtrasEnabled: boolean;
  setTableEnabled: boolean;
  availability: TaskAvailability;
  topics: {
    letter: boolean;
    number: boolean;
  };
  totalCards: 4 | 6 | 8;
}

export interface SyllablesTaskSettings {
  enabled: boolean;
  availability: TaskAvailability;
  kinds: Record<SyllableTargetKind, boolean>;
  distractorCount: AutoOption<0 | 1 | 2 | 3>;
}

export interface DoorTaskSettings {
  knocksEnabled: boolean;
  numberMatchEnabled: boolean;
  numberChoiceCount: AutoOption<2 | 3 | 4 | 5 | 6>;
}

export type CompareModeSetting = 'auto' | 'tap_plate' | 'signs' | 'both';
export type MissingPositionSetting = 'random' | 'left' | 'middle' | 'right';

export interface CompareTaskSettings {
  enabled: boolean;
  availability: TaskAvailability;
  mode: CompareModeSetting;
  allowEqual: boolean;
  minNumber: AutoOption<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9>;
  maxNumber: AutoOption<2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10>;
}

export interface MissingNumberTaskSettings {
  enabled: boolean;
  availability: TaskAvailability;
  step: 'auto' | 1 | 2;
  position: MissingPositionSetting;
  minNumber: AutoOption<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8>;
  maxNumber: AutoOption<3 | 4 | 5 | 6 | 7 | 8 | 9 | 10>;
  choiceCount: AutoOption<2 | 3 | 4 | 5 | 6>;
}

export interface FairShareTaskSettings {
  enabled: boolean;
  availability: TaskAvailability;
  plateCount: 'auto' | 2 | 3;
  maxTotal: AutoOption<4 | 6 | 8 | 9 | 10 | 12>;
  allowRemainder: boolean;
}

/**
 * Extensible configuration for all visit task types.
 * Future task types can be added as new top-level sections here and registered
 * in TASK_GROUP_REGISTRY.
 */
export type StagesPerVisitOption = AutoOption<1 | 2 | 3 | 4 | 5 | 6>;

export interface TaskSettings {
  stagesPerVisit: StagesPerVisitOption;
  letter: LetterTaskSettings;
  packCount: PackCountTaskSettings;
  compare: CompareTaskSettings;
  missingNumber: MissingNumberTaskSettings;
  fairShare: FairShareTaskSettings;
  hostPrep: HostPrepTaskSettings;
  syllables: SyllablesTaskSettings;
  door: DoorTaskSettings;
}

export type TaskGroupId = Exclude<keyof TaskSettings, 'stagesPerVisit'>;

export interface TaskGroupDefinition {
  id: TaskGroupId;
  title: string;
  subtitle: string;
  stageLabel: string;
}

export const TASK_GROUP_REGISTRY: ReadonlyArray<TaskGroupDefinition> = [
  {
    id: 'letter',
    title: 'Літери',
    subtitle: 'Впізнавання літери та пошук картинок',
    stageLabel: 'Літера',
  },
  {
    id: 'packCount',
    title: 'Лічба (кошик)',
    subtitle: 'Збирання потрібної кількості гостинців',
    stageLabel: 'Лічба',
  },
  {
    id: 'compare',
    title: 'Більше чи менше',
    subtitle: 'Порівняння двох тарілок або знаки < = >',
    stageLabel: 'Порівняй',
  },
  {
    id: 'missingNumber',
    title: 'Сусіди числа',
    subtitle: 'Пошук пропущеного числа на доріжці',
    stageLabel: 'Сусіди',
  },
  {
    id: 'fairShare',
    title: 'Поділи порівну',
    subtitle: 'Розкладання смаколиків між друзями',
    stageLabel: 'Поділи',
  },
  {
    id: 'hostPrep',
    title: 'Приготування столу',
    subtitle: 'Прибрати зайві або вибрати потрібні картки',
    stageLabel: 'Стіл',
  },
  {
    id: 'syllables',
    title: 'Складання зі складів',
    subtitle: 'Збирання слів і назв зі складів',
    stageLabel: 'Склади',
  },
  {
    id: 'door',
    title: 'Двері у гості',
    subtitle: 'Стукіт у двері та вибір числа',
    stageLabel: 'У гості',
  },
];

export const SYLLABLE_KIND_LABELS: Record<SyllableTargetKind, string> = {
  house: 'Хатинка',
  guest: 'Гість',
  host: 'Господар',
  treat: 'Гостинець',
  return_gift: 'Подарунок',
};

export const LETTER_CHOICE_COUNT_OPTIONS: ReadonlyArray<AutoOption<2 | 3 | 4 | 5 | 6>> = [
  'auto',
  2,
  3,
  4,
  5,
  6,
];

export const PICTURE_TARGET_COUNT_OPTIONS: ReadonlyArray<AutoOption<2 | 3>> = ['auto', 2, 3];

export const EXTRA_TREATS_OPTIONS: ReadonlyArray<1 | 2 | 3 | 4> = [1, 2, 3, 4];

export const HOST_PREP_CARD_COUNT_OPTIONS: ReadonlyArray<4 | 6 | 8> = [4, 6, 8];

export const SYLLABLE_DISTRACTOR_OPTIONS: ReadonlyArray<AutoOption<0 | 1 | 2 | 3>> = [
  'auto',
  0,
  1,
  2,
  3,
];

export const STAGES_PER_VISIT_OPTIONS: ReadonlyArray<StagesPerVisitOption> = [
  'auto',
  1,
  2,
  3,
  4,
  5,
  6,
];

export function createDefaultTaskSettings(): TaskSettings {
  return {
    stagesPerVisit: 'auto',
    letter: {
      chooseLetterEnabled: true,
      pickPicturesEnabled: true,
      choiceCount: 'auto',
      pictureTargetCount: 'auto',
      pool: 'auto',
    },
    packCount: {
      enabled: true,
      minNumber: 'auto',
      maxNumber: 'auto',
      extraTreats: 2,
    },
    compare: {
      enabled: true,
      availability: 'always',
      mode: 'auto',
      allowEqual: true,
      minNumber: 'auto',
      maxNumber: 'auto',
    },
    missingNumber: {
      enabled: true,
      availability: 'explorer_only',
      step: 1,
      position: 'random',
      minNumber: 'auto',
      maxNumber: 'auto',
      choiceCount: 'auto',
    },
    fairShare: {
      enabled: true,
      availability: 'explorer_only',
      plateCount: 'auto',
      maxTotal: 'auto',
      allowRemainder: false,
    },
    hostPrep: {
      clearExtrasEnabled: true,
      setTableEnabled: true,
      availability: 'explorer_only',
      topics: {
        letter: true,
        number: true,
      },
      totalCards: 6,
    },
    syllables: {
      enabled: true,
      availability: 'explorer_only',
      kinds: {
        house: true,
        guest: true,
        host: true,
        treat: true,
        return_gift: true,
      },
      distractorCount: 'auto',
    },
    door: {
      knocksEnabled: true,
      numberMatchEnabled: true,
      numberChoiceCount: 'auto',
    },
  };
}

function asBool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function asAvailability(value: unknown, fallback: TaskAvailability): TaskAvailability {
  return value === 'always' || value === 'explorer_only' ? value : fallback;
}

function asPoolMode(value: unknown, fallback: LetterPoolMode): LetterPoolMode {
  return value === 'auto' || value === 'basic' || value === 'all' ? value : fallback;
}

function asAutoInt<T extends number>(
  value: unknown,
  min: number,
  max: number,
  fallback: AutoOption<T>
): AutoOption<T> {
  if (value === 'auto') return 'auto';
  if (typeof value === 'number' && Number.isFinite(value)) {
    const rounded = Math.round(value);
    if (rounded >= min && rounded <= max) {
      return rounded as T;
    }
  }
  return fallback;
}

function asAllowedInt<T extends number>(
  value: unknown,
  allowed: readonly T[],
  fallback: T
): T {
  if (typeof value === 'number' && allowed.includes(value as T)) {
    return value as T;
  }
  return fallback;
}

export function normalizeTaskSettings(raw: unknown): TaskSettings {
  const defaults = createDefaultTaskSettings();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }

  const rawRecord = raw as Record<string, unknown>;
  const stagesPerVisit = asAutoInt<1 | 2 | 3 | 4 | 5 | 6>(
    rawRecord.stagesPerVisit,
    1,
    6,
    defaults.stagesPerVisit
  );
  const obj = raw as Partial<Record<TaskGroupId, Record<string, unknown>>>;
  const rawLetter = obj.letter ?? {};
  const rawPackCount = obj.packCount ?? {};
  const rawCompare = obj.compare ?? {};
  const rawMissingNumber = obj.missingNumber ?? {};
  const rawFairShare = obj.fairShare ?? {};
  const rawHostPrep = obj.hostPrep ?? {};
  const rawTopics =
    rawHostPrep.topics && typeof rawHostPrep.topics === 'object'
      ? (rawHostPrep.topics as Record<string, unknown>)
      : {};
  const rawSyllables = obj.syllables ?? {};
  const rawKinds =
    rawSyllables.kinds && typeof rawSyllables.kinds === 'object'
      ? (rawSyllables.kinds as Record<string, unknown>)
      : {};
  const rawDoor = obj.door ?? {};

  const letter: LetterTaskSettings = {
    chooseLetterEnabled: asBool(rawLetter.chooseLetterEnabled, defaults.letter.chooseLetterEnabled),
    pickPicturesEnabled: asBool(rawLetter.pickPicturesEnabled, defaults.letter.pickPicturesEnabled),
    choiceCount: asAutoInt<2 | 3 | 4 | 5 | 6>(rawLetter.choiceCount, 2, 6, defaults.letter.choiceCount),
    pictureTargetCount: asAutoInt<2 | 3>(
      rawLetter.pictureTargetCount,
      2,
      3,
      defaults.letter.pictureTargetCount
    ),
    pool: asPoolMode(rawLetter.pool, defaults.letter.pool),
  };

  let minNumber = asAutoInt<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9>(
    rawPackCount.minNumber,
    1,
    9,
    defaults.packCount.minNumber
  );
  let maxNumber = asAutoInt<2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10>(
    rawPackCount.maxNumber,
    2,
    10,
    defaults.packCount.maxNumber
  );
  if (minNumber !== 'auto' && maxNumber !== 'auto' && minNumber > maxNumber) {
    maxNumber = Math.min(10, Math.max(2, minNumber)) as PackCountTaskSettings['maxNumber'];
    if (minNumber > (maxNumber as number)) {
      minNumber = maxNumber as PackCountTaskSettings['minNumber'];
    }
  }

  const packCount: PackCountTaskSettings = {
    enabled: asBool(rawPackCount.enabled, defaults.packCount.enabled),
    minNumber,
    maxNumber,
    extraTreats: asAllowedInt<1 | 2 | 3 | 4>(
      rawPackCount.extraTreats,
      EXTRA_TREATS_OPTIONS,
      defaults.packCount.extraTreats
    ),
  };

  let cmpMin = asAutoInt<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9>(
    rawCompare.minNumber,
    1,
    9,
    defaults.compare.minNumber
  );
  let cmpMax = asAutoInt<2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10>(
    rawCompare.maxNumber,
    2,
    10,
    defaults.compare.maxNumber
  );
  if (cmpMin !== 'auto' && cmpMax !== 'auto' && cmpMin >= cmpMax) {
    cmpMax = Math.min(10, cmpMin + 1) as CompareTaskSettings['maxNumber'];
    if (cmpMin >= (cmpMax as number)) {
      cmpMin = Math.max(1, (cmpMax as number) - 1) as CompareTaskSettings['minNumber'];
    }
  }
  const rawCmpMode = rawCompare.mode;
  const compareMode: CompareModeSetting =
    rawCmpMode === 'auto' ||
    rawCmpMode === 'tap_plate' ||
    rawCmpMode === 'signs' ||
    rawCmpMode === 'both'
      ? rawCmpMode
      : defaults.compare.mode;
  const compare: CompareTaskSettings = {
    enabled: asBool(rawCompare.enabled, defaults.compare.enabled),
    availability: asAvailability(rawCompare.availability, defaults.compare.availability),
    mode: compareMode,
    allowEqual: asBool(rawCompare.allowEqual, defaults.compare.allowEqual),
    minNumber: cmpMin,
    maxNumber: cmpMax,
  };

  let mnMin = asAutoInt<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8>(
    rawMissingNumber.minNumber,
    1,
    8,
    defaults.missingNumber.minNumber
  );
  let mnMax = asAutoInt<3 | 4 | 5 | 6 | 7 | 8 | 9 | 10>(
    rawMissingNumber.maxNumber,
    3,
    10,
    defaults.missingNumber.maxNumber
  );
  if (mnMin !== 'auto' && mnMax !== 'auto' && mnMin + 2 > mnMax) {
    mnMax = Math.min(10, mnMin + 2) as MissingNumberTaskSettings['maxNumber'];
    if (mnMin + 2 > (mnMax as number)) {
      mnMin = Math.max(1, (mnMax as number) - 2) as MissingNumberTaskSettings['minNumber'];
    }
  }
  const rawMnStep = rawMissingNumber.step;
  const mnStep: MissingNumberTaskSettings['step'] =
    rawMnStep === 'auto' || rawMnStep === 1 || rawMnStep === 2
      ? rawMnStep
      : defaults.missingNumber.step;
  const rawMnPos = rawMissingNumber.position;
  const mnPos: MissingPositionSetting =
    rawMnPos === 'random' || rawMnPos === 'left' || rawMnPos === 'middle' || rawMnPos === 'right'
      ? rawMnPos
      : defaults.missingNumber.position;
  const missingNumber: MissingNumberTaskSettings = {
    enabled: asBool(rawMissingNumber.enabled, defaults.missingNumber.enabled),
    availability: asAvailability(
      rawMissingNumber.availability,
      defaults.missingNumber.availability
    ),
    step: mnStep,
    position: mnPos,
    minNumber: mnMin,
    maxNumber: mnMax,
    choiceCount: asAutoInt<2 | 3 | 4 | 5 | 6>(
      rawMissingNumber.choiceCount,
      2,
      6,
      defaults.missingNumber.choiceCount
    ),
  };

  const rawFsPlates = rawFairShare.plateCount;
  const fsPlates: FairShareTaskSettings['plateCount'] =
    rawFsPlates === 'auto' || rawFsPlates === 2 || rawFsPlates === 3
      ? rawFsPlates
      : defaults.fairShare.plateCount;
  const rawFsMax = rawFairShare.maxTotal;
  const allowedFsMax: ReadonlyArray<4 | 6 | 8 | 9 | 10 | 12> = [4, 6, 8, 9, 10, 12];
  const fsMaxTotal: FairShareTaskSettings['maxTotal'] =
    rawFsMax === 'auto'
      ? 'auto'
      : typeof rawFsMax === 'number' && allowedFsMax.includes(rawFsMax as 4 | 6 | 8 | 9 | 10 | 12)
        ? (rawFsMax as 4 | 6 | 8 | 9 | 10 | 12)
        : defaults.fairShare.maxTotal;
  const fairShare: FairShareTaskSettings = {
    enabled: asBool(rawFairShare.enabled, defaults.fairShare.enabled),
    availability: asAvailability(rawFairShare.availability, defaults.fairShare.availability),
    plateCount: fsPlates,
    maxTotal: fsMaxTotal,
    allowRemainder: asBool(rawFairShare.allowRemainder, defaults.fairShare.allowRemainder),
  };

  const topicLetter = asBool(rawTopics.letter, defaults.hostPrep.topics.letter);
  const topicNumber = asBool(rawTopics.number, defaults.hostPrep.topics.number);
  const hostPrep: HostPrepTaskSettings = {
    clearExtrasEnabled: asBool(rawHostPrep.clearExtrasEnabled, defaults.hostPrep.clearExtrasEnabled),
    setTableEnabled: asBool(rawHostPrep.setTableEnabled, defaults.hostPrep.setTableEnabled),
    availability: asAvailability(rawHostPrep.availability, defaults.hostPrep.availability),
    topics: {
      letter: topicLetter || !topicNumber,
      number: topicNumber,
    },
    totalCards: asAllowedInt<4 | 6 | 8>(
      rawHostPrep.totalCards,
      HOST_PREP_CARD_COUNT_OPTIONS,
      defaults.hostPrep.totalCards
    ),
  };

  const normalizedKinds: Record<SyllableTargetKind, boolean> = {
    house: asBool(rawKinds.house, defaults.syllables.kinds.house),
    guest: asBool(rawKinds.guest, defaults.syllables.kinds.guest),
    host: asBool(rawKinds.host, defaults.syllables.kinds.host),
    treat: asBool(rawKinds.treat, defaults.syllables.kinds.treat),
    return_gift: asBool(rawKinds.return_gift, defaults.syllables.kinds.return_gift),
  };
  if (!SYLLABLE_TARGET_KINDS.some((kind) => normalizedKinds[kind])) {
    normalizedKinds.house = true;
  }

  const syllables: SyllablesTaskSettings = {
    enabled: asBool(rawSyllables.enabled, defaults.syllables.enabled),
    availability: asAvailability(rawSyllables.availability, defaults.syllables.availability),
    kinds: normalizedKinds,
    distractorCount: asAutoInt<0 | 1 | 2 | 3>(
      rawSyllables.distractorCount,
      0,
      3,
      defaults.syllables.distractorCount
    ),
  };

  const door: DoorTaskSettings = {
    knocksEnabled: asBool(rawDoor.knocksEnabled, defaults.door.knocksEnabled),
    numberMatchEnabled: asBool(rawDoor.numberMatchEnabled, defaults.door.numberMatchEnabled),
    numberChoiceCount: asAutoInt<2 | 3 | 4 | 5 | 6>(
      rawDoor.numberChoiceCount,
      2,
      6,
      defaults.door.numberChoiceCount
    ),
  };

  const normalized: TaskSettings = {
    stagesPerVisit,
    letter,
    packCount,
    compare,
    missingNumber,
    fairShare,
    hostPrep,
    syllables,
    door,
  };

  // Guarantee at least one task can run even if stored data was manually corrupted
  if (countActiveTasksForDifficulty(normalized, 'toddler') === 0 && countActiveTasksForDifficulty(normalized, 'explorer') === 0) {
    normalized.packCount.enabled = true;
  }

  return normalized;
}

export function isCompareActiveForDifficulty(
  settings: TaskSettings,
  difficulty: DifficultyLevel
): boolean {
  const available = settings.compare.availability === 'always' || difficulty === 'explorer';
  return available && settings.compare.enabled;
}

export function isMissingNumberActiveForDifficulty(
  settings: TaskSettings,
  difficulty: DifficultyLevel
): boolean {
  const available = settings.missingNumber.availability === 'always' || difficulty === 'explorer';
  return available && settings.missingNumber.enabled;
}

export function isFairShareActiveForDifficulty(
  settings: TaskSettings,
  difficulty: DifficultyLevel
): boolean {
  const available = settings.fairShare.availability === 'always' || difficulty === 'explorer';
  return available && settings.fairShare.enabled;
}

export function isHostPrepActiveForDifficulty(
  settings: TaskSettings,
  difficulty: DifficultyLevel
): boolean {
  const available = settings.hostPrep.availability === 'always' || difficulty === 'explorer';
  const hasMode = settings.hostPrep.clearExtrasEnabled || settings.hostPrep.setTableEnabled;
  const hasTopic = settings.hostPrep.topics.letter || settings.hostPrep.topics.number;
  return available && hasMode && hasTopic;
}

export function isSyllablesActiveForDifficulty(
  settings: TaskSettings,
  difficulty: DifficultyLevel
): boolean {
  const available = settings.syllables.availability === 'always' || difficulty === 'explorer';
  const hasKind = SYLLABLE_TARGET_KINDS.some((kind) => settings.syllables.kinds[kind]);
  return available && settings.syllables.enabled && hasKind;
}

export function countActiveTasksForDifficulty(
  settings: TaskSettings,
  difficulty: DifficultyLevel
): number {
  let count = 0;
  if (settings.letter.chooseLetterEnabled) count += 1;
  if (settings.letter.pickPicturesEnabled) count += 1;
  if (settings.packCount.enabled) count += 1;
  if (isCompareActiveForDifficulty(settings, difficulty)) count += 1;
  if (isMissingNumberActiveForDifficulty(settings, difficulty)) count += 1;
  if (isFairShareActiveForDifficulty(settings, difficulty)) count += 1;

  const hostPrepAvailable = settings.hostPrep.availability === 'always' || difficulty === 'explorer';
  if (hostPrepAvailable && (settings.hostPrep.topics.letter || settings.hostPrep.topics.number)) {
    if (settings.hostPrep.clearExtrasEnabled) count += 1;
    if (settings.hostPrep.setTableEnabled) count += 1;
  }

  if (isSyllablesActiveForDifficulty(settings, difficulty)) count += 1;
  if (settings.door.knocksEnabled) count += 1;
  if (settings.door.numberMatchEnabled) count += 1;
  return count;
}

export function countAlwaysAvailableTasks(settings: TaskSettings): number {
  let count = 0;
  if (settings.letter.chooseLetterEnabled) count += 1;
  if (settings.letter.pickPicturesEnabled) count += 1;
  if (settings.packCount.enabled) count += 1;
  if (settings.compare.availability === 'always' && settings.compare.enabled) count += 1;
  if (settings.missingNumber.availability === 'always' && settings.missingNumber.enabled) count += 1;
  if (settings.fairShare.availability === 'always' && settings.fairShare.enabled) count += 1;
  if (
    settings.hostPrep.availability === 'always' &&
    (settings.hostPrep.topics.letter || settings.hostPrep.topics.number)
  ) {
    if (settings.hostPrep.clearExtrasEnabled) count += 1;
    if (settings.hostPrep.setTableEnabled) count += 1;
  }
  if (
    settings.syllables.availability === 'always' &&
    settings.syllables.enabled &&
    SYLLABLE_TARGET_KINDS.some((kind) => settings.syllables.kinds[kind])
  ) {
    count += 1;
  }
  if (settings.door.knocksEnabled) count += 1;
  if (settings.door.numberMatchEnabled) count += 1;
  return count;
}

export function isTaskSettingsDefault(settings: TaskSettings): boolean {
  return JSON.stringify(settings) === JSON.stringify(createDefaultTaskSettings());
}
