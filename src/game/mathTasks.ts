import { AnimalId, GiftVisualId } from './data';

export type CompareMode = 'tap_plate' | 'signs';
export type CompareQuestionKind = 'more' | 'less';
export type CompareRelation = 'left_more' | 'right_more' | 'equal';
export type CompareChoice = 'left' | 'right' | 'equal';

export interface CompareChallenge {
  leftCount: number;
  rightCount: number;
  treatId: GiftVisualId;
  mode: CompareMode;
  questionKind: CompareQuestionKind;
  allowEqual: boolean;
  correctRelation: CompareRelation;
  spokenPrompt: string;
}

export type MissingNumberPosition = 'left' | 'middle' | 'right';

export interface MissingNumberChallenge {
  sequence: Array<number | null>;
  missingIndex: 0 | 1 | 2;
  answer: number;
  step: 1 | 2;
  position: MissingNumberPosition;
  choices: number[];
  spokenPrompt: string;
}

export interface FairShareChallenge {
  treatId: GiftVisualId;
  totalCount: number;
  plateCount: 2 | 3;
  perPlate: number;
  expectedRemainder: number;
  allowRemainder: boolean;
  helperAnimalIds: AnimalId[];
  spokenPrompt: string;
}

export interface FairShareState {
  itemLocations: Array<'table' | number>;
}

export interface MathEvaluationResult {
  correct: boolean;
  message: string;
  spokenChunks: string[];
}

function shuffleWithRng<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function clampInt(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

export const EDIBLE_TREAT_IDS: readonly GiftVisualId[] = [
  'carrot',
  'honey',
  'berry',
  'apple',
  'donut',
  'cheese',
  'cake',
  'candy',
  'cabbage',
  'raspberry',
  'pie',
  'pear',
  'hazelnut',
  'cookie',
  'bun',
  'cocoa',
  'cherry',
  'icecream',
];

function pickRandomTreatId(fallbackTreatId: GiftVisualId, rng: () => number): GiftVisualId {
  const safeFallback = EDIBLE_TREAT_IDS.includes(fallbackTreatId) ? fallbackTreatId : 'apple';
  return EDIBLE_TREAT_IDS[Math.floor(rng() * EDIBLE_TREAT_IDS.length)] ?? safeFallback;
}

/* ============================================================================
 * B1. «Більше, менше чи порівну?»
 * ============================================================================ */

export interface CompareChallengeOptions {
  minNumber: number;
  maxNumber: number;
  mode: CompareMode;
  allowEqual: boolean;
  questionKind?: CompareQuestionKind;
  treatId?: GiftVisualId;
}

export function createCompareChallenge(
  guestId: AnimalId,
  hostId: AnimalId,
  rng: () => number = Math.random,
  options: CompareChallengeOptions
): CompareChallenge {
  const safeMin = clampInt(options.minNumber, 1, 9);
  const safeMax = clampInt(Math.max(safeMin + 1, options.maxNumber), 2, 10);
  const span = safeMax - safeMin + 1;

  const shouldBeEqual = options.allowEqual && rng() < 0.25;
  let leftCount = safeMin + Math.floor(rng() * span);
  let rightCount = leftCount;

  if (!shouldBeEqual) {
    const candidates: number[] = [];
    for (let n = safeMin; n <= safeMax; n++) {
      if (n !== leftCount) candidates.push(n);
    }
    rightCount = candidates[Math.floor(rng() * candidates.length)] ?? (leftCount < safeMax ? leftCount + 1 : leftCount - 1);
  }

  const correctRelation: CompareRelation =
    leftCount > rightCount ? 'left_more' : leftCount < rightCount ? 'right_more' : 'equal';

  const questionKind: CompareQuestionKind =
    options.questionKind ?? (rng() < 0.5 ? 'more' : 'less');

  const treatId =
    options.treatId && EDIBLE_TREAT_IDS.includes(options.treatId)
      ? options.treatId
      : pickRandomTreatId('apple', rng);

  const spokenPrompt =
    options.mode === 'signs'
      ? 'Порівняй кількість смаколиків! Обери потрібний знак!'
      : questionKind === 'more'
        ? options.allowEqual
          ? 'У кого більше смаколиків? А може, порівну?'
          : 'У кого більше смаколиків?'
        : options.allowEqual
          ? 'У кого менше смаколиків? А може, порівну?'
          : 'У кого менше смаколиків?';

  return {
    leftCount,
    rightCount,
    treatId,
    mode: options.mode,
    questionKind,
    allowEqual: options.allowEqual,
    correctRelation,
    spokenPrompt,
  };
}

export function evaluateCompareChoice(
  challenge: CompareChallenge,
  choice: CompareChoice
): MathEvaluationResult {
  const expectedChoice: CompareChoice =
    challenge.mode === 'signs'
      ? challenge.correctRelation === 'left_more'
        ? 'left'
        : challenge.correctRelation === 'right_more'
          ? 'right'
          : 'equal'
      : challenge.correctRelation === 'equal'
        ? 'equal'
        : challenge.questionKind === 'more'
          ? challenge.correctRelation === 'left_more'
            ? 'left'
            : 'right'
          : challenge.correctRelation === 'left_more'
            ? 'right'
            : 'left';

  if (choice === expectedChoice) {
    if (challenge.correctRelation === 'equal') {
      return {
        correct: true,
        message: `Правильно! По ${challenge.leftCount} — порівну!`,
        spokenChunks: ['Правильно!', `Порівну, по ${challenge.leftCount}!`],
      };
    }
    const relationSign = challenge.correctRelation === 'left_more' ? '>' : '<';
    return {
      correct: true,
      message: `Чудово! ${challenge.leftCount} ${relationSign} ${challenge.rightCount}!`,
      spokenChunks: [
        'Чудово!',
        challenge.correctRelation === 'left_more'
          ? `${challenge.leftCount} більше ніж ${challenge.rightCount}!`
          : `${challenge.leftCount} менше ніж ${challenge.rightCount}!`,
      ],
    };
  }

  return {
    correct: false,
    message: 'Порахуй уважно на обох тарілках і спробуй ще раз!',
    spokenChunks: ['Спробуй ще раз!', 'Порахуй смаколики на обох тарілках!'],
  };
}

/* ============================================================================
 * B2. «Сусіди числа» / «Яке число пропущене?»
 * ============================================================================ */

export interface MissingNumberChallengeOptions {
  minNumber: number;
  maxNumber: number;
  step: 1 | 2;
  position: MissingNumberPosition | 'random';
  choiceCount: number;
}

export function createMissingNumberChallenge(
  rng: () => number = Math.random,
  options: MissingNumberChallengeOptions
): MissingNumberChallenge {
  let step: 1 | 2 = options.step === 2 ? 2 : 1;
  let safeMin = clampInt(options.minNumber, 1, 8);
  let safeMax = clampInt(Math.max(safeMin + 2, options.maxNumber), 3, 10);

  // Need 3 numbers: start, start + step, start + 2*step <= safeMax
  if (safeMin + 2 * step > safeMax) {
    if (step === 2 && safeMin + 2 <= safeMax) {
      step = 1;
    } else if (safeMax - 2 * step >= 1) {
      safeMin = safeMax - 2 * step;
    } else if (safeMin + 2 * step <= 10) {
      safeMax = safeMin + 2 * step;
    } else {
      step = 1;
      safeMin = Math.max(1, Math.min(8, safeMin));
      safeMax = Math.min(10, safeMin + 2);
    }
  }

  const maxStart = safeMax - 2 * step;
  const start = safeMin + Math.floor(rng() * (maxStart - safeMin + 1));
  const fullSeq = [start, start + step, start + 2 * step];

  const positions: MissingNumberPosition[] = ['left', 'middle', 'right'];
  const position: MissingNumberPosition =
    options.position === 'random'
      ? positions[Math.floor(rng() * positions.length)] ?? 'middle'
      : options.position;

  const missingIndex: 0 | 1 | 2 =
    position === 'left' ? 0 : position === 'middle' ? 1 : 2;
  const answer = fullSeq[missingIndex];
  const sequence: Array<number | null> = fullSeq.map((n, idx) =>
    idx === missingIndex ? null : n
  );

  const safeChoiceCount = clampInt(options.choiceCount, 2, 6);
  const neededDistractors = Math.max(1, safeChoiceCount - 1);

  const primaryPool: number[] = [];
  for (let n = safeMin; n <= safeMax; n++) {
    if (n !== answer) primaryPool.push(n);
  }
  const distractors = shuffleWithRng(primaryPool, rng).slice(0, neededDistractors);
  if (distractors.length < neededDistractors) {
    const used = new Set<number>([answer, ...distractors]);
    const fallbackPool: number[] = [];
    for (let n = 1; n <= 10; n++) {
      if (!used.has(n)) fallbackPool.push(n);
    }
    distractors.push(
      ...shuffleWithRng(fallbackPool, rng).slice(0, neededDistractors - distractors.length)
    );
  }

  const choices = shuffleWithRng([answer, ...distractors], rng);
  const spokenPrompt =
    step === 2
      ? 'Яке число пропущене на доріжці? Зверни увагу на крок!'
      : position === 'middle'
        ? `Яке число стоїть між числами ${fullSeq[0]} і ${fullSeq[2]}?`
        : position === 'left'
          ? `Яке число йде перед числом ${fullSeq[1]}?`
          : `Яке число йде після числа ${fullSeq[1]}?`;

  return {
    sequence,
    missingIndex,
    answer,
    step,
    position,
    choices,
    spokenPrompt,
  };
}

export function evaluateMissingNumberChoice(
  challenge: MissingNumberChallenge,
  chosenNumber: number
): MathEvaluationResult {
  if (chosenNumber === challenge.answer) {
    return {
      correct: true,
      message: `Молодець! Пропущене число — ${challenge.answer}!`,
      spokenChunks: ['Молодець!', `Це число ${challenge.answer}!`],
    };
  }
  return {
    correct: false,
    message: `Це число ${chosenNumber}. Подивися на сусідні камінці та спробуй ще раз!`,
    spokenChunks: [`Це число ${chosenNumber}.`, 'Спробуй інше число!'],
  };
}

/* ============================================================================
 * B3. «Допоможи поділити порівну»
 * ============================================================================ */

export interface FairShareChallengeOptions {
  plateCount: 2 | 3;
  maxTotal: number;
  allowRemainder: boolean;
  treatId?: GiftVisualId;
}

export function createFairShareState(totalCount: number): FairShareState {
  const safeTotal = Math.max(0, Math.floor(totalCount));
  return {
    itemLocations: Array.from({ length: safeTotal }, () => 'table' as const),
  };
}

export function getFairSharePlateCounts(
  state: FairShareState,
  plateCount: 2 | 3
): { plateCounts: number[]; tableCount: number } {
  const plateCounts = Array.from({ length: plateCount }, () => 0);
  let tableCount = 0;
  for (const loc of state.itemLocations) {
    if (loc === 'table') {
      tableCount += 1;
    } else if (loc >= 0 && loc < plateCount) {
      plateCounts[loc] += 1;
    }
  }
  return { plateCounts, tableCount };
}

export function moveNextTableTreatToPlate(
  state: FairShareState,
  plateIndex: number,
  plateCount: 2 | 3
): { nextState: FairShareState; moved: boolean; newPlateCount: number } {
  if (plateIndex < 0 || plateIndex >= plateCount) {
    return { nextState: state, moved: false, newPlateCount: 0 };
  }
  const freeIndex = state.itemLocations.findIndex((loc) => loc === 'table');
  if (freeIndex === -1) {
    return { nextState: state, moved: false, newPlateCount: 0 };
  }
  const nextLocations = [...state.itemLocations];
  nextLocations[freeIndex] = plateIndex;
  const newPlateCount = nextLocations.filter((loc) => loc === plateIndex).length;
  return {
    nextState: { itemLocations: nextLocations },
    moved: true,
    newPlateCount,
  };
}

export function returnOnePlateTreatToTable(
  state: FairShareState,
  plateIndex: number
): { nextState: FairShareState; moved: boolean } {
  let targetIndex = -1;
  for (let i = state.itemLocations.length - 1; i >= 0; i--) {
    if (state.itemLocations[i] === plateIndex) {
      targetIndex = i;
      break;
    }
  }
  if (targetIndex === -1) {
    return { nextState: state, moved: false };
  }
  const nextLocations = [...state.itemLocations];
  nextLocations[targetIndex] = 'table';
  return {
    nextState: { itemLocations: nextLocations },
    moved: true,
  };
}

export function createFairShareChallenge(
  guestId: AnimalId,
  hostId: AnimalId,
  rng: () => number = Math.random,
  options: FairShareChallengeOptions
): FairShareChallenge {
  const plateCount: 2 | 3 = options.plateCount === 3 ? 3 : 2;
  const safeMaxTotal = clampInt(options.maxTotal, plateCount * 2, 12);

  // Always keep only the two visiting friends; when plateCount === 3, the 3rd plate is "Лишити на потім".
  const helperAnimalIds: AnimalId[] = [guestId, hostId];

  let totalCount: number;
  if (options.allowRemainder) {
    const candidates: number[] = [];
    for (let t = plateCount + 1; t <= safeMaxTotal; t++) {
      if (t >= plateCount * 2) candidates.push(t);
    }
    const nonExact = candidates.filter((t) => t % plateCount !== 0);
    const pool = nonExact.length > 0 && rng() < 0.7 ? nonExact : candidates;
    totalCount = pool[Math.floor(rng() * pool.length)] ?? plateCount * 2 + 1;
  } else {
    const multiples: number[] = [];
    for (let t = plateCount * 2; t <= safeMaxTotal; t += plateCount) {
      multiples.push(t);
    }
    totalCount =
      multiples[Math.floor(rng() * multiples.length)] ?? plateCount * 2;
  }

  const perPlate = Math.floor(totalCount / plateCount);
  const expectedRemainder = totalCount % plateCount;
  const treatId =
    options.treatId && EDIBLE_TREAT_IDS.includes(options.treatId)
      ? options.treatId
      : pickRandomTreatId('apple', rng);

  const platesPhrase = plateCount === 2 ? 'дві тарілки' : 'три тарілки';
  const spokenPrompt =
    expectedRemainder > 0
      ? `Поділи смаколики порівну на ${platesPhrase} для друзів! Зайве залиш на столі!`
      : `Поділи смаколики порівну на ${platesPhrase} для друзів!`;

  return {
    treatId,
    totalCount,
    plateCount,
    perPlate,
    expectedRemainder,
    allowRemainder: options.allowRemainder,
    helperAnimalIds,
    spokenPrompt,
  };
}

export function evaluateFairShare(
  challenge: FairShareChallenge,
  state: FairShareState
): MathEvaluationResult {
  const { plateCounts, tableCount } = getFairSharePlateCounts(state, challenge.plateCount);
  const allEqual = plateCounts.every((c) => c === plateCounts[0]);

  if (tableCount > challenge.expectedRemainder) {
    return {
      correct: false,
      message:
        challenge.expectedRemainder > 0
          ? `На столі ще є смаколики — кожному можна покласти по ${challenge.perPlate}, а зайве залишити!`
          : 'На столі ще залишилися смаколики — розділи їх усі порівну!',
      spokenChunks: ['Ще не всі смаколики розділили!', 'Поклади на тарілки порівну!'],
    };
  }

  if (!allEqual || plateCounts[0] !== challenge.perPlate || tableCount !== challenge.expectedRemainder) {
    return {
      correct: false,
      message: 'На тарілках ще не порівну — спробуй перекласти смаколики!',
      spokenChunks: ['На тарілках ще не порівну!', 'Спробуй перекласти!'],
    };
  }

  if (challenge.expectedRemainder > 0) {
    return {
      correct: true,
      message: `Супер! Кожному по ${challenge.perPlate}, і ще ${challenge.expectedRemainder} залишилось!`,
      spokenChunks: [
        'Супер!',
        `Кожному по ${challenge.perPlate}, і залишилось ${challenge.expectedRemainder}!`,
      ],
    };
  }

  return {
    correct: true,
    message: `Чудово! Усі отримали порівну — по ${challenge.perPlate}!`,
    spokenChunks: ['Чудово!', `Усі отримали порівну, по ${challenge.perPlate}!`],
  };
}

/* ============================================================================
 * B4. «Додавання та віднімання на смаколиках»
 * ============================================================================ */

export type AddSubtractOperation = 'add' | 'sub';

export interface AddSubtractChallenge {
  operation: AddSubtractOperation;
  firstCount: number;
  secondCount: number;
  answer: number;
  treatId: GiftVisualId;
  showEquation: boolean;
  choices: number[];
  spokenPrompt: string;
}

export interface AddSubtractChallengeOptions {
  operation: AddSubtractOperation;
  maxResult: number;
  showEquation: boolean;
  choiceCount: number;
  treatId?: GiftVisualId;
}

export function createAddSubtractChallenge(
  rng: () => number = Math.random,
  options: AddSubtractChallengeOptions
): AddSubtractChallenge {
  const safeMax = clampInt(options.maxResult, 3, 10);
  const operation: AddSubtractOperation = options.operation === 'sub' ? 'sub' : 'add';

  let firstCount = 2;
  let secondCount = 1;
  let answer = 3;

  if (operation === 'add') {
    const minSum = 2;
    const sum = minSum + Math.floor(rng() * (safeMax - minSum + 1));
    firstCount = 1 + Math.floor(rng() * (sum - 1));
    secondCount = sum - firstCount;
    answer = sum;
  } else {
    const minFirst = 2;
    firstCount = minFirst + Math.floor(rng() * (safeMax - minFirst + 1));
    secondCount = 1 + Math.floor(rng() * (firstCount - 1));
    answer = firstCount - secondCount;
  }

  const safeChoiceCount = clampInt(options.choiceCount, 3, 6);
  const distractorsPool: number[] = [];
  for (let n = 1; n <= Math.max(safeMax, safeChoiceCount); n++) {
    if (n !== answer) distractorsPool.push(n);
  }
  const distractors = shuffleWithRng(distractorsPool, rng).slice(0, safeChoiceCount - 1);
  const choices = shuffleWithRng([answer, ...distractors], rng);

  const treatId =
    options.treatId && EDIBLE_TREAT_IDS.includes(options.treatId)
      ? options.treatId
      : pickRandomTreatId('apple', rng);

  const spokenPrompt =
    operation === 'add'
      ? `Було ${firstCount}. Додали ще ${secondCount}. Скільки стало разом?`
      : `Було ${firstCount}. З’їли ${secondCount}. Скільки залишилося?`;

  return {
    operation,
    firstCount,
    secondCount,
    answer,
    treatId,
    showEquation: options.showEquation,
    choices,
    spokenPrompt,
  };
}

export function evaluateAddSubtractChoice(
  challenge: AddSubtractChallenge,
  chosenNumber: number
): MathEvaluationResult {
  const symbol = challenge.operation === 'add' ? '+' : '−';
  if (chosenNumber === challenge.answer) {
    return {
      correct: true,
      message: `Молодець! ${challenge.firstCount} ${symbol} ${challenge.secondCount} = ${challenge.answer}!`,
      spokenChunks: ['Молодець!', `Правильна відповідь — ${challenge.answer}!`],
    };
  }
  return {
    correct: false,
    message:
      challenge.operation === 'add'
        ? 'Порахуй усі смаколики разом — і перші, і ті, що принесли!'
        : 'Порахуй лише ті смаколики, які залишилися неперекресленими!',
    spokenChunks: ['Спробуй ще раз!', 'Порахуй смаколики уважно!'],
  };
}

