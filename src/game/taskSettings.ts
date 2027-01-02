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
  strictKnockCount: boolean;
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

export type SyllableCountModeSetting = 'auto' | 'choose_number' | 'clap';

export interface SyllableCountTaskSettings {
  enabled: boolean;
  availability: TaskAvailability;
  mode: SyllableCountModeSetting;
  maxSyllables: AutoOption<3 | 4 | 5>;
  themes: {
    alphabet: boolean;
    animal: boolean;
    treat: boolean;
  };
}

export interface WordAnagramTaskSettings {
  enabled: boolean;
  availability: TaskAvailability;
  maxWordLength: AutoOption<3 | 4 | 5 | 6>;
  distractorCount: 0 | 1 | 2;
  showHintOutline: boolean;
}

export interface ReadMatchTaskSettings {
  enabled: boolean;
  availability: TaskAvailability;
  maxWordLength: AutoOption<4 | 5 | 6 | 8 | 10>;
  choiceCount: AutoOption<3 | 4 | 5 | 6>;
  allowHintAudio: boolean;
  showSyllableSplit: boolean;
}

export type MissingLetterPositionSetting = 'random' | 'start' | 'middle' | 'end';

export interface MissingLetterTaskSettings {
  enabled: boolean;
  availability: TaskAvailability;
  position: MissingLetterPositionSetting;
  choiceCount: AutoOption<3 | 4 | 5 | 6>;
  maxWordLength: AutoOption<4 | 5 | 6 | 8 | 10>;
  pool: LetterPoolMode;
}

export type LetterCaseDirectionSetting = 'auto' | 'upper_to_lower' | 'lower_to_upper' | 'both';
export type LetterCaseModeSetting = 'auto' | 'single' | 'pairs';

export interface LetterCaseTaskSettings {
  enabled: boolean;
  availability: TaskAvailability;
  direction: LetterCaseDirectionSetting;
  mode: LetterCaseModeSetting;
  choiceCount: AutoOption<3 | 4 | 5 | 6>;
  pool: LetterPoolMode;
  variedFonts: boolean;
  allowItalic: boolean;
}

export type HearLetterModeSetting = 'auto' | 'letter' | 'word';

export interface HearLetterTaskSettings {
  enabled: boolean;
  availability: TaskAvailability;
  mode: HearLetterModeSetting;
  choiceCount: AutoOption<3 | 4 | 5 | 6>;
  pool: LetterPoolMode;
}

export type VowelConsonantModeSetting = 'auto' | 'letter' | 'word';

export interface VowelConsonantTaskSettings {
  enabled: boolean;
  availability: TaskAvailability;
  mode: VowelConsonantModeSetting;
  cardCount: 4 | 6 | 8;
  showColorHint: boolean;
}

export type AddSubtractOperationSetting = 'auto' | 'add' | 'sub' | 'both';

export interface AddSubtractTaskSettings {
  enabled: boolean;
  availability: TaskAvailability;
  operation: AddSubtractOperationSetting;
  maxResult: AutoOption<5 | 6 | 7 | 8 | 9 | 10>;
  showEquation: boolean;
  choiceCount: AutoOption<3 | 4 | 5 | 6>;
}

export type OddOneOutDifficultySetting = 'auto' | 'simple' | 'property';

export interface OddOneOutTaskSettings {
  enabled: boolean;
  availability: TaskAvailability;
  cardCount: AutoOption<3 | 4 | 5>;
  difficulty: OddOneOutDifficultySetting;
}

/**
 * Extensible configuration for all visit task types.
 * Future task types can be added as new top-level sections here and registered
 * in TASK_GROUP_REGISTRY.
 */
export type StagesPerVisitOption = AutoOption<1 | 2 | 3 | 4 | 5 | 6>;
export type BlitzEveryNVisitsOption = 0 | 3 | 4 | 5 | 6 | 8 | 10;

export interface TaskSettings {
  stagesPerVisit: StagesPerVisitOption;
  blitzEveryNVisits: BlitzEveryNVisitsOption;
  letter: LetterTaskSettings;
  packCount: PackCountTaskSettings;
  compare: CompareTaskSettings;
  missingNumber: MissingNumberTaskSettings;
  fairShare: FairShareTaskSettings;
  addSubtract: AddSubtractTaskSettings;
  missingLetter: MissingLetterTaskSettings;
  letterCase: LetterCaseTaskSettings;
  hearLetter: HearLetterTaskSettings;
  vowelConsonant: VowelConsonantTaskSettings;
  syllableCount: SyllableCountTaskSettings;
  wordAnagram: WordAnagramTaskSettings;
  readMatch: ReadMatchTaskSettings;
  oddOneOut: OddOneOutTaskSettings;
  hostPrep: HostPrepTaskSettings;
  syllables: SyllablesTaskSettings;
  door: DoorTaskSettings;
}

export type TaskGroupId = Exclude<keyof TaskSettings, 'stagesPerVisit' | 'blitzEveryNVisits'>;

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
    id: 'addSubtract',
    title: 'Додавання і віднімання',
    subtitle: 'Наочні задачки на смаколиках (+ і −)',
    stageLabel: 'Задачка',
  },
  {
    id: 'missingLetter',
    title: 'Яка літера сховалася',
    subtitle: 'Пошук пропущеної літери у слові',
    stageLabel: 'Пропуск',
  },
  {
    id: 'letterCase',
    title: 'Велика і мала сестрички',
    subtitle: 'Пари регістру в різних шрифтах',
    stageLabel: 'Пара',
  },
  {
    id: 'hearLetter',
    title: 'Почуй літеру',
    subtitle: 'Розпізнавання літери чи слова на слух',
    stageLabel: 'На слух',
  },
  {
    id: 'vowelConsonant',
    title: 'Голосні та приголосні',
    subtitle: 'Сортування літер або слів у два кошики',
    stageLabel: 'Звуки',
  },
  {
    id: 'syllableCount',
    title: 'Порахуй склади',
    subtitle: 'Вибір кількості складів або плескіт',
    stageLabel: 'Склади №',
  },
  {
    id: 'wordAnagram',
    title: 'Слово з літер',
    subtitle: 'Збирання коротких слів з розсипаних літер',
    stageLabel: 'Анаграма',
  },
  {
    id: 'readMatch',
    title: 'Прочитай слово',
    subtitle: 'Самостійне читання й пошук картинки',
    stageLabel: 'Читання',
  },
  {
    id: 'oddOneOut',
    title: 'Що зайве?',
    subtitle: 'Пошук картинки з іншої групи чи ознаки',
    stageLabel: 'Зайве',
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

export const BLITZ_INTERVAL_OPTIONS: ReadonlyArray<BlitzEveryNVisitsOption> = [
  0,
  3,
  4,
  5,
  6,
  8,
  10,
];

export function createDefaultTaskSettings(): TaskSettings {
  return {
    stagesPerVisit: 'auto',
    blitzEveryNVisits: 5,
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
    addSubtract: {
      enabled: true,
      availability: 'explorer_only',
      operation: 'auto',
      maxResult: 'auto',
      showEquation: true,
      choiceCount: 'auto',
    },
    missingLetter: {
      enabled: true,
      availability: 'explorer_only',
      position: 'random',
      choiceCount: 'auto',
      maxWordLength: 'auto',
      pool: 'auto',
    },
    letterCase: {
      enabled: true,
      availability: 'always',
      direction: 'auto',
      mode: 'auto',
      choiceCount: 'auto',
      pool: 'auto',
      variedFonts: true,
      allowItalic: true,
    },
    hearLetter: {
      enabled: true,
      availability: 'always',
      mode: 'auto',
      choiceCount: 'auto',
      pool: 'auto',
    },
    vowelConsonant: {
      enabled: true,
      availability: 'explorer_only',
      mode: 'auto',
      cardCount: 6,
      showColorHint: true,
    },
    syllableCount: {
      enabled: true,
      availability: 'explorer_only',
      mode: 'auto',
      maxSyllables: 'auto',
      themes: {
        alphabet: true,
        animal: true,
        treat: true,
      },
    },
    wordAnagram: {
      enabled: true,
      availability: 'explorer_only',
      maxWordLength: 'auto',
      distractorCount: 0,
      showHintOutline: true,
    },
    readMatch: {
      enabled: true,
      availability: 'explorer_only',
      maxWordLength: 'auto',
      choiceCount: 'auto',
      allowHintAudio: true,
      showSyllableSplit: false,
    },
    oddOneOut: {
      enabled: true,
      availability: 'always',
      cardCount: 'auto',
      difficulty: 'auto',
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
      strictKnockCount: false,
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
  const blitzEveryNVisits = asAllowedInt<BlitzEveryNVisitsOption>(
    rawRecord.blitzEveryNVisits,
    BLITZ_INTERVAL_OPTIONS,
    defaults.blitzEveryNVisits
  );
  const obj = raw as Partial<Record<TaskGroupId, Record<string, unknown>>>;
  const rawLetter = obj.letter ?? {};
  const rawPackCount = obj.packCount ?? {};
  const rawCompare = obj.compare ?? {};
  const rawMissingNumber = obj.missingNumber ?? {};
  const rawFairShare = obj.fairShare ?? {};
  const rawAddSubtract = obj.addSubtract ?? {};
  const rawMissingLetter = obj.missingLetter ?? {};
  const rawLetterCase = obj.letterCase ?? {};
  const rawHearLetter = obj.hearLetter ?? {};
  const rawVowelConsonant = obj.vowelConsonant ?? {};
  const rawSyllableCount = obj.syllableCount ?? {};
  const rawScThemes =
    rawSyllableCount.themes && typeof rawSyllableCount.themes === 'object'
      ? (rawSyllableCount.themes as Record<string, unknown>)
      : {};
  const rawWordAnagram = obj.wordAnagram ?? {};
  const rawReadMatch = obj.readMatch ?? {};
  const rawOddOneOut = obj.oddOneOut ?? {};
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

  const rawAsOp = rawAddSubtract.operation;
  const asOp: AddSubtractOperationSetting =
    rawAsOp === 'auto' || rawAsOp === 'add' || rawAsOp === 'sub' || rawAsOp === 'both'
      ? rawAsOp
      : defaults.addSubtract.operation;
  const addSubtract: AddSubtractTaskSettings = {
    enabled: asBool(rawAddSubtract.enabled, defaults.addSubtract.enabled),
    availability: asAvailability(rawAddSubtract.availability, defaults.addSubtract.availability),
    operation: asOp,
    maxResult: asAutoInt<5 | 6 | 7 | 8 | 9 | 10>(
      rawAddSubtract.maxResult,
      5,
      10,
      defaults.addSubtract.maxResult
    ),
    showEquation: asBool(rawAddSubtract.showEquation, defaults.addSubtract.showEquation),
    choiceCount: asAutoInt<3 | 4 | 5 | 6>(
      rawAddSubtract.choiceCount,
      3,
      6,
      defaults.addSubtract.choiceCount
    ),
  };

  const allowedWordMax: ReadonlyArray<4 | 5 | 6 | 8 | 10> = [4, 5, 6, 8, 10];
  const rawMlPos = rawMissingLetter.position;
  const mlPos: MissingLetterPositionSetting =
    rawMlPos === 'random' || rawMlPos === 'start' || rawMlPos === 'middle' || rawMlPos === 'end'
      ? rawMlPos
      : defaults.missingLetter.position;
  const rawMlMax = rawMissingLetter.maxWordLength;
  const mlMaxLen: MissingLetterTaskSettings['maxWordLength'] =
    rawMlMax === 'auto'
      ? 'auto'
      : typeof rawMlMax === 'number' && allowedWordMax.includes(rawMlMax as 4 | 5 | 6 | 8 | 10)
        ? (rawMlMax as 4 | 5 | 6 | 8 | 10)
        : defaults.missingLetter.maxWordLength;
  const missingLetter: MissingLetterTaskSettings = {
    enabled: asBool(rawMissingLetter.enabled, defaults.missingLetter.enabled),
    availability: asAvailability(
      rawMissingLetter.availability,
      defaults.missingLetter.availability
    ),
    position: mlPos,
    choiceCount: asAutoInt<3 | 4 | 5 | 6>(
      rawMissingLetter.choiceCount,
      3,
      6,
      defaults.missingLetter.choiceCount
    ),
    maxWordLength: mlMaxLen,
    pool: asPoolMode(rawMissingLetter.pool, defaults.missingLetter.pool),
  };

  const rawLcDir = rawLetterCase.direction;
  const lcDir: LetterCaseDirectionSetting =
    rawLcDir === 'auto' ||
    rawLcDir === 'upper_to_lower' ||
    rawLcDir === 'lower_to_upper' ||
    rawLcDir === 'both'
      ? rawLcDir
      : defaults.letterCase.direction;
  const rawLcMode = rawLetterCase.mode;
  const lcMode: LetterCaseModeSetting =
    rawLcMode === 'auto' || rawLcMode === 'single' || rawLcMode === 'pairs'
      ? rawLcMode
      : defaults.letterCase.mode;
  const letterCase: LetterCaseTaskSettings = {
    enabled: asBool(rawLetterCase.enabled, defaults.letterCase.enabled),
    availability: asAvailability(rawLetterCase.availability, defaults.letterCase.availability),
    direction: lcDir,
    mode: lcMode,
    choiceCount: asAutoInt<3 | 4 | 5 | 6>(
      rawLetterCase.choiceCount,
      3,
      6,
      defaults.letterCase.choiceCount
    ),
    pool: asPoolMode(rawLetterCase.pool, defaults.letterCase.pool),
    variedFonts: asBool(rawLetterCase.variedFonts, defaults.letterCase.variedFonts),
    allowItalic: asBool(rawLetterCase.allowItalic, defaults.letterCase.allowItalic),
  };

  const rawHlMode = rawHearLetter.mode;
  const hlMode: HearLetterModeSetting =
    rawHlMode === 'auto' || rawHlMode === 'letter' || rawHlMode === 'word'
      ? rawHlMode
      : defaults.hearLetter.mode;
  const hearLetter: HearLetterTaskSettings = {
    enabled: asBool(rawHearLetter.enabled, defaults.hearLetter.enabled),
    availability: asAvailability(rawHearLetter.availability, defaults.hearLetter.availability),
    mode: hlMode,
    choiceCount: asAutoInt<3 | 4 | 5 | 6>(
      rawHearLetter.choiceCount,
      3,
      6,
      defaults.hearLetter.choiceCount
    ),
    pool: asPoolMode(rawHearLetter.pool, defaults.hearLetter.pool),
  };

  const rawVcMode = rawVowelConsonant.mode;
  const vcMode: VowelConsonantModeSetting =
    rawVcMode === 'auto' || rawVcMode === 'letter' || rawVcMode === 'word'
      ? rawVcMode
      : defaults.vowelConsonant.mode;
  const vowelConsonant: VowelConsonantTaskSettings = {
    enabled: asBool(rawVowelConsonant.enabled, defaults.vowelConsonant.enabled),
    availability: asAvailability(
      rawVowelConsonant.availability,
      defaults.vowelConsonant.availability
    ),
    mode: vcMode,
    cardCount: asAllowedInt<4 | 6 | 8>(
      rawVowelConsonant.cardCount,
      [4, 6, 8],
      defaults.vowelConsonant.cardCount
    ),
    showColorHint: asBool(rawVowelConsonant.showColorHint, defaults.vowelConsonant.showColorHint),
  };

  const rawScMode = rawSyllableCount.mode;
  const scMode: SyllableCountModeSetting =
    rawScMode === 'auto' || rawScMode === 'choose_number' || rawScMode === 'clap'
      ? rawScMode
      : defaults.syllableCount.mode;
  const scAlpha = asBool(rawScThemes.alphabet, defaults.syllableCount.themes.alphabet);
  const scAnimal = asBool(rawScThemes.animal, defaults.syllableCount.themes.animal);
  const scTreat = asBool(rawScThemes.treat, defaults.syllableCount.themes.treat);
  const syllableCount: SyllableCountTaskSettings = {
    enabled: asBool(rawSyllableCount.enabled, defaults.syllableCount.enabled),
    availability: asAvailability(
      rawSyllableCount.availability,
      defaults.syllableCount.availability
    ),
    mode: scMode,
    maxSyllables: asAutoInt<3 | 4 | 5>(
      rawSyllableCount.maxSyllables,
      3,
      5,
      defaults.syllableCount.maxSyllables
    ),
    themes: {
      alphabet: scAlpha || (!scAnimal && !scTreat),
      animal: scAnimal,
      treat: scTreat,
    },
  };

  const wordAnagram: WordAnagramTaskSettings = {
    enabled: asBool(rawWordAnagram.enabled, defaults.wordAnagram.enabled),
    availability: asAvailability(rawWordAnagram.availability, defaults.wordAnagram.availability),
    maxWordLength: asAutoInt<3 | 4 | 5 | 6>(
      rawWordAnagram.maxWordLength,
      3,
      6,
      defaults.wordAnagram.maxWordLength
    ),
    distractorCount: asAllowedInt<0 | 1 | 2>(
      rawWordAnagram.distractorCount,
      [0, 1, 2],
      defaults.wordAnagram.distractorCount
    ),
    showHintOutline: asBool(
      rawWordAnagram.showHintOutline,
      defaults.wordAnagram.showHintOutline
    ),
  };

  const allowedRmMax: ReadonlyArray<4 | 5 | 6 | 8 | 10> = [4, 5, 6, 8, 10];
  const rawRmMax = rawReadMatch.maxWordLength;
  const rmMaxLen: ReadMatchTaskSettings['maxWordLength'] =
    rawRmMax === 'auto'
      ? 'auto'
      : typeof rawRmMax === 'number' && allowedRmMax.includes(rawRmMax as 4 | 5 | 6 | 8 | 10)
        ? (rawRmMax as 4 | 5 | 6 | 8 | 10)
        : defaults.readMatch.maxWordLength;
  const readMatch: ReadMatchTaskSettings = {
    enabled: asBool(rawReadMatch.enabled, defaults.readMatch.enabled),
    availability: asAvailability(rawReadMatch.availability, defaults.readMatch.availability),
    maxWordLength: rmMaxLen,
    choiceCount: asAutoInt<3 | 4 | 5 | 6>(
      rawReadMatch.choiceCount,
      3,
      6,
      defaults.readMatch.choiceCount
    ),
    allowHintAudio: asBool(rawReadMatch.allowHintAudio, defaults.readMatch.allowHintAudio),
    showSyllableSplit: asBool(
      rawReadMatch.showSyllableSplit,
      defaults.readMatch.showSyllableSplit
    ),
  };

  const rawOooDiff = rawOddOneOut.difficulty;
  const oooDiff: OddOneOutDifficultySetting =
    rawOooDiff === 'auto' || rawOooDiff === 'simple' || rawOooDiff === 'property'
      ? rawOooDiff
      : defaults.oddOneOut.difficulty;
  const oddOneOut: OddOneOutTaskSettings = {
    enabled: asBool(rawOddOneOut.enabled, defaults.oddOneOut.enabled),
    availability: asAvailability(rawOddOneOut.availability, defaults.oddOneOut.availability),
    cardCount: asAutoInt<3 | 4 | 5>(
      rawOddOneOut.cardCount,
      3,
      5,
      defaults.oddOneOut.cardCount
    ),
    difficulty: oooDiff,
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
    strictKnockCount: asBool(rawDoor.strictKnockCount, defaults.door.strictKnockCount),
  };

  const normalized: TaskSettings = {
    stagesPerVisit,
    blitzEveryNVisits,
    letter,
    packCount,
    compare,
    missingNumber,
    fairShare,
    addSubtract,
    missingLetter,
    letterCase,
    hearLetter,
    vowelConsonant,
    syllableCount,
    wordAnagram,
    readMatch,
    oddOneOut,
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

export function isSyllableCountActiveForDifficulty(
  settings: TaskSettings,
  difficulty: DifficultyLevel
): boolean {
  const available = settings.syllableCount.availability === 'always' || difficulty === 'explorer';
  const hasTheme =
    settings.syllableCount.themes.alphabet ||
    settings.syllableCount.themes.animal ||
    settings.syllableCount.themes.treat;
  return available && settings.syllableCount.enabled && hasTheme;
}

export function isWordAnagramActiveForDifficulty(
  settings: TaskSettings,
  difficulty: DifficultyLevel
): boolean {
  const available = settings.wordAnagram.availability === 'always' || difficulty === 'explorer';
  return available && settings.wordAnagram.enabled;
}

export function isReadMatchActiveForDifficulty(
  settings: TaskSettings,
  difficulty: DifficultyLevel
): boolean {
  const available = settings.readMatch.availability === 'always' || difficulty === 'explorer';
  return available && settings.readMatch.enabled;
}

export function isMissingLetterActiveForDifficulty(
  settings: TaskSettings,
  difficulty: DifficultyLevel
): boolean {
  const available = settings.missingLetter.availability === 'always' || difficulty === 'explorer';
  return available && settings.missingLetter.enabled;
}

export function isLetterCaseActiveForDifficulty(
  settings: TaskSettings,
  difficulty: DifficultyLevel
): boolean {
  const available = settings.letterCase.availability === 'always' || difficulty === 'explorer';
  return available && settings.letterCase.enabled;
}

export function isHearLetterActiveForDifficulty(
  settings: TaskSettings,
  difficulty: DifficultyLevel
): boolean {
  const available = settings.hearLetter.availability === 'always' || difficulty === 'explorer';
  return available && settings.hearLetter.enabled;
}

export function isVowelConsonantActiveForDifficulty(
  settings: TaskSettings,
  difficulty: DifficultyLevel
): boolean {
  const available = settings.vowelConsonant.availability === 'always' || difficulty === 'explorer';
  return available && settings.vowelConsonant.enabled;
}

export function isAddSubtractActiveForDifficulty(
  settings: TaskSettings,
  difficulty: DifficultyLevel
): boolean {
  const available = settings.addSubtract.availability === 'always' || difficulty === 'explorer';
  return available && settings.addSubtract.enabled;
}

export function isOddOneOutActiveForDifficulty(
  settings: TaskSettings,
  difficulty: DifficultyLevel
): boolean {
  const available = settings.oddOneOut.availability === 'always' || difficulty === 'explorer';
  return available && settings.oddOneOut.enabled;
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
  if (isAddSubtractActiveForDifficulty(settings, difficulty)) count += 1;
  if (isMissingLetterActiveForDifficulty(settings, difficulty)) count += 1;
  if (isLetterCaseActiveForDifficulty(settings, difficulty)) count += 1;
  if (isHearLetterActiveForDifficulty(settings, difficulty)) count += 1;
  if (isVowelConsonantActiveForDifficulty(settings, difficulty)) count += 1;
  if (isSyllableCountActiveForDifficulty(settings, difficulty)) count += 1;
  if (isWordAnagramActiveForDifficulty(settings, difficulty)) count += 1;
  if (isReadMatchActiveForDifficulty(settings, difficulty)) count += 1;
  if (isOddOneOutActiveForDifficulty(settings, difficulty)) count += 1;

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
  if (settings.addSubtract.availability === 'always' && settings.addSubtract.enabled) count += 1;
  if (settings.missingLetter.availability === 'always' && settings.missingLetter.enabled) count += 1;
  if (settings.letterCase.availability === 'always' && settings.letterCase.enabled) count += 1;
  if (settings.hearLetter.availability === 'always' && settings.hearLetter.enabled) count += 1;
  if (settings.vowelConsonant.availability === 'always' && settings.vowelConsonant.enabled) count += 1;
  if (
    settings.syllableCount.availability === 'always' &&
    settings.syllableCount.enabled &&
    (settings.syllableCount.themes.alphabet ||
      settings.syllableCount.themes.animal ||
      settings.syllableCount.themes.treat)
  ) {
    count += 1;
  }
  if (settings.wordAnagram.availability === 'always' && settings.wordAnagram.enabled) count += 1;
  if (settings.readMatch.availability === 'always' && settings.readMatch.enabled) count += 1;
  if (settings.oddOneOut.availability === 'always' && settings.oddOneOut.enabled) count += 1;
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

export function enableAllTasks(settings: TaskSettings): TaskSettings {
  return {
    ...settings,
    letter: {
      ...settings.letter,
      chooseLetterEnabled: true,
      pickPicturesEnabled: true,
    },
    packCount: {
      ...settings.packCount,
      enabled: true,
    },
    compare: {
      ...settings.compare,
      enabled: true,
    },
    missingNumber: {
      ...settings.missingNumber,
      enabled: true,
    },
    fairShare: {
      ...settings.fairShare,
      enabled: true,
    },
    addSubtract: {
      ...settings.addSubtract,
      enabled: true,
    },
    missingLetter: {
      ...settings.missingLetter,
      enabled: true,
    },
    letterCase: {
      ...settings.letterCase,
      enabled: true,
    },
    hearLetter: {
      ...settings.hearLetter,
      enabled: true,
    },
    vowelConsonant: {
      ...settings.vowelConsonant,
      enabled: true,
    },
    syllableCount: {
      ...settings.syllableCount,
      enabled: true,
    },
    wordAnagram: {
      ...settings.wordAnagram,
      enabled: true,
    },
    readMatch: {
      ...settings.readMatch,
      enabled: true,
    },
    oddOneOut: {
      ...settings.oddOneOut,
      enabled: true,
    },
    hostPrep: {
      ...settings.hostPrep,
      clearExtrasEnabled: true,
      setTableEnabled: true,
    },
    syllables: {
      ...settings.syllables,
      enabled: true,
    },
    door: {
      ...settings.door,
      knocksEnabled: true,
      numberMatchEnabled: true,
    },
  };
}

export function disableAllTasksExceptDoorKnocks(settings: TaskSettings): TaskSettings {
  return {
    ...settings,
    letter: {
      ...settings.letter,
      chooseLetterEnabled: false,
      pickPicturesEnabled: false,
    },
    packCount: {
      ...settings.packCount,
      enabled: false,
    },
    compare: {
      ...settings.compare,
      enabled: false,
    },
    missingNumber: {
      ...settings.missingNumber,
      enabled: false,
    },
    fairShare: {
      ...settings.fairShare,
      enabled: false,
    },
    addSubtract: {
      ...settings.addSubtract,
      enabled: false,
    },
    missingLetter: {
      ...settings.missingLetter,
      enabled: false,
    },
    letterCase: {
      ...settings.letterCase,
      enabled: false,
    },
    hearLetter: {
      ...settings.hearLetter,
      enabled: false,
    },
    vowelConsonant: {
      ...settings.vowelConsonant,
      enabled: false,
    },
    syllableCount: {
      ...settings.syllableCount,
      enabled: false,
    },
    wordAnagram: {
      ...settings.wordAnagram,
      enabled: false,
    },
    readMatch: {
      ...settings.readMatch,
      enabled: false,
    },
    oddOneOut: {
      ...settings.oddOneOut,
      enabled: false,
    },
    hostPrep: {
      ...settings.hostPrep,
      clearExtrasEnabled: false,
      setTableEnabled: false,
    },
    syllables: {
      ...settings.syllables,
      enabled: false,
    },
    door: {
      ...settings.door,
      knocksEnabled: true,
      numberMatchEnabled: false,
    },
  };
}

export function areAllTasksEnabled(settings: TaskSettings): boolean {
  return (
    settings.letter.chooseLetterEnabled &&
    settings.letter.pickPicturesEnabled &&
    settings.packCount.enabled &&
    settings.compare.enabled &&
    settings.missingNumber.enabled &&
    settings.fairShare.enabled &&
    settings.addSubtract.enabled &&
    settings.missingLetter.enabled &&
    settings.letterCase.enabled &&
    settings.hearLetter.enabled &&
    settings.vowelConsonant.enabled &&
    settings.syllableCount.enabled &&
    settings.wordAnagram.enabled &&
    settings.readMatch.enabled &&
    settings.oddOneOut.enabled &&
    settings.hostPrep.clearExtrasEnabled &&
    settings.hostPrep.setTableEnabled &&
    settings.syllables.enabled &&
    settings.door.knocksEnabled &&
    settings.door.numberMatchEnabled
  );
}

export function areOnlyDoorKnocksEnabled(settings: TaskSettings): boolean {
  return (
    !settings.letter.chooseLetterEnabled &&
    !settings.letter.pickPicturesEnabled &&
    !settings.packCount.enabled &&
    !settings.compare.enabled &&
    !settings.missingNumber.enabled &&
    !settings.fairShare.enabled &&
    !settings.addSubtract.enabled &&
    !settings.missingLetter.enabled &&
    !settings.letterCase.enabled &&
    !settings.hearLetter.enabled &&
    !settings.vowelConsonant.enabled &&
    !settings.syllableCount.enabled &&
    !settings.wordAnagram.enabled &&
    !settings.readMatch.enabled &&
    !settings.oddOneOut.enabled &&
    !settings.hostPrep.clearExtrasEnabled &&
    !settings.hostPrep.setTableEnabled &&
    !settings.syllables.enabled &&
    settings.door.knocksEnabled &&
    !settings.door.numberMatchEnabled
  );
}
