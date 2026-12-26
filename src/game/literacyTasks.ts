import {
  ANIMALS,
  AnimalId,
  GiftVisualId,
  TREATS,
  UKRAINIAN_ALPHABET,
  getAnimalById,
  getTreatById,
} from './data';

/* ============================================================================
 * Shared Ukrainian syllable dictionaries for A3 («Порахуй склади») and
 * A7 («Прочитай і знайди картинку» — optional syllable split dots).
 * In Ukrainian, every syllable contains strictly one vowel letter.
 * ============================================================================ */

export const ALPHABET_WORD_SYLLABLES: Record<string, string[]> = {
  // А
  Апельсин: ['А', 'пель', 'син'],
  Ананас: ['А', 'на', 'нас'],
  Автобус: ['Ав', 'то', 'бус'],
  // Б
  Бублик: ['Буб', 'лик'],
  Булочка: ['Бу', 'лоч', 'ка'],
  Борсучок: ['Бор', 'су', 'чок'],
  // В
  Ведмедик: ['Вед', 'ме', 'дик'],
  Вишенька: ['Ви', 'шень', 'ка'],
  Веселка: ['Ве', 'сел', 'ка'],
  // Г
  Грибочок: ['Гри', 'бо', 'чок'],
  Грушка: ['Груш', 'ка'],
  Горішок: ['Го', 'рі', 'шок'],
  // Ґ
  Ґудзик: ['Ґуд', 'зик'],
  Ґава: ['Ґа', 'ва'],
  Ґринджоли: ['Ґрин', 'джо', 'ли'],
  // Д
  Дзвіночок: ['Дзві', 'но', 'чок'],
  Диня: ['Ди', 'ня'],
  Дерево: ['Де', 'ре', 'во'],
  // Е
  Ескімо: ['Ес', 'кі', 'мо'],
  Екскаватор: ['Екс', 'ка', 'ва', 'тор'],
  Ельф: ['Ельф'],
  // Є
  Єнот: ['Є', 'нот'],
  Єдиноріг: ['Є', 'ди', 'но', 'ріг'],
  Єхидна: ['Є', 'хид', 'на'],
  // Ж
  Жолудь: ['Жо', 'лудь'],
  Жабка: ['Жаб', 'ка'],
  Жираф: ['Жи', 'раф'],
  // З
  Зірочка: ['Зі', 'роч', 'ка'],
  Зайчик: ['Зай', 'чик'],
  Зебра: ['Зеб', 'ра'],
  // И
  Сир: ['Сир'],
  Кит: ['Кит'],
  Слива: ['Сли', 'ва'],
  // І
  Іграшка: ['Іг', 'раш', 'ка'],
  Індик: ['Ін', 'дик'],
  Ігуана: ['І', 'гу', 'а', 'на'],
  // Ї
  Їжачок: ['Ї', 'жа', 'чок'],
  Їжа: ['Ї', 'жа'],
  Їжаченя: ['Ї', 'жа', 'че', 'ня'],
  // Й
  Йогурт: ['Йо', 'гурт'],
  'Йо-йо': ['Йо', 'йо'],
  Йорж: ['Йорж'],
  // К
  Книжка: ['Книж', 'ка'],
  Капустка: ['Ка', 'пуст', 'ка'],
  Какао: ['Ка', 'ка', 'о'],
  // Л
  Ліхтарик: ['Ліх', 'та', 'рик'],
  Лисичка: ['Ли', 'сич', 'ка'],
  Лимон: ['Ли', 'мон'],
  // М
  Морква: ['Мор', 'ква'],
  Малинка: ['Ма', 'лин', 'ка'],
  Медок: ['Ме', 'док'],
  // Н
  Намисто: ['На', 'мис', 'то'],
  Носоріг: ['Но', 'со', 'ріг'],
  Нарцис: ['Нар', 'цис'],
  // О
  Олівець: ['О', 'лі', 'вець'],
  Огірок: ['О', 'гі', 'рок'],
  Оленятко: ['О', 'ле', 'нят', 'ко'],
  // П
  Пиріжок: ['Пи', 'рі', 'жок'],
  Печиво: ['Пе', 'чи', 'во'],
  // Р
  Рукавичка: ['Ру', 'ка', 'вич', 'ка'],
  Рибка: ['Риб', 'ка'],
  Равлик: ['Рав', 'лик'],
  // С
  Суниці: ['Су', 'ни', 'ці'],
  Сонечко: ['Со', 'неч', 'ко'],
  Совеня: ['Со', 'ве', 'ня'],
  // Т
  Тортик: ['Тор', 'тик'],
  Тюльпан: ['Тюль', 'пан'],
  Трактор: ['Трак', 'тор'],
  // У
  Удав: ['У', 'дав'],
  Узвар: ['Уз', 'вар'],
  Усмішка: ['У', 'сміш', 'ка'],
  // Ф
  Фарби: ['Фар', 'би'],
  Фламінго: ['Фла', 'мін', 'го'],
  Фіалка: ['Фі', 'ал', 'ка'],
  // Х
  Хлібчик: ['Хліб', 'чик'],
  Хатинка: ['Ха', 'тин', 'ка'],
  Хмарка: ['Хмар', 'ка'],
  // Ц
  Цукерка: ['Цу', 'кер', 'ка'],
  Цуценя: ['Цу', 'це', 'ня'],
  Цирк: ['Цирк'],
  // Ч
  Чайник: ['Чай', 'ник'],
  Черепаха: ['Че', 'ре', 'па', 'ха'],
  Чобіток: ['Чо', 'бі', 'ток'],
  // Ш
  Шарфик: ['Шар', 'фик'],
  Шишка: ['Шиш', 'ка'],
  Шапка: ['Шап', 'ка'],
  // Щ
  Щітка: ['Щіт', 'ка'],
  Щиглик: ['Щиг', 'лик'],
  Щука: ['Щу', 'ка'],
  // Ь
  Кінь: ['Кінь'],
  Півень: ['Пі', 'вень'],
  Тюлень: ['Тю', 'лень'],
  // Ю
  Юшка: ['Юш', 'ка'],
  Юрта: ['Юр', 'та'],
  Юнга: ['Юн', 'га'],
  // Я
  Яблучко: ['Яб', 'луч', 'ко'],
  Ялинка: ['Я', 'лин', 'ка'],
  Ящірка: ['Я', 'щір', 'ка'],
};

export const ANIMAL_SHORT_SYLLABLES: Record<AnimalId, string[]> = {
  bunny: ['Зай', 'чик'],
  bear: ['Вед', 'ме', 'дик'],
  fox: ['Ли', 'сич', 'ка'],
  hedgehog: ['Ї', 'жа', 'чок'],
  squirrel: ['Бі', 'лоч', 'ка'],
  owl: ['Со', 'ве', 'ня'],
  mouse: ['Миш', 'ка'],
  badger: ['Бор', 'су', 'чок'],
  deer: ['О', 'ле', 'нят', 'ко'],
};

export const TREAT_WORD_SYLLABLES: Partial<Record<GiftVisualId, string[]>> = {
  carrot: ['Мор', 'ква'],
  honey: ['Ме', 'док'],
  berry: ['Су', 'ни', 'ці'],
  apple: ['Яб', 'луч', 'ко'],
  nut: ['Жо', 'лудь'],
  donut: ['Буб', 'лик'],
  bell: ['Дзві', 'но', 'чок'],
  book: ['Книж', 'ка'],
  star: ['Зі', 'роч', 'ка'],
  lantern: ['Ліх', 'та', 'рик'],
  scarf: ['Шар', 'фик'],
  cheese: ['Сир'],
  cake: ['Тор', 'тик'],
  candy: ['Цу', 'кер', 'ка'],
  teapot: ['Чай', 'ник'],
  mitten: ['Ру', 'ка', 'вич', 'ка'],
  necklace: ['На', 'мис', 'то'],
  cabbage: ['Ка', 'пуст', 'ка'],
  raspberry: ['Ма', 'лин', 'ка'],
  pie: ['Пи', 'рі', 'жок'],
  pear: ['Груш', 'ка'],
  hazelnut: ['Го', 'рі', 'шок'],
  cookie: ['Пе', 'чи', 'во'],
  bun: ['Бу', 'лоч', 'ка'],
  cocoa: ['Ка', 'ка', 'о'],
  cherry: ['Ви', 'шень', 'ка'],
  pinwheel: ['Віт', 'ря', 'чок'],
  wreath: ['Ві', 'но', 'чок'],
  umbrella: ['Па', 'ра', 'соль', 'ка'],
  compass: ['Ком', 'пас'],
  paints: ['Фар', 'би'],
  pencil: ['О', 'лі', 'вець'],
  tulip: ['Тюль', 'пан'],
  cap: ['Шап', 'ка'],
  boots: ['Чо', 'бі', 'ток'],
  sled: ['Ґрин', 'джо', 'ли'],
  rainbow: ['Ве', 'сел', 'ка'],
  icecream: ['Ес', 'кі', 'мо'],
  toy: ['Іг', 'раш', 'ка'],
};

const UKRAINIAN_VOWELS_RE = /[АЕЄИІЇОУЮЯаеєиіїоуюя]/g;

export function countUkrainianVowels(text: string): number {
  return (text.match(UKRAINIAN_VOWELS_RE) ?? []).length;
}

function upperUk(text: string): string {
  return text.toLocaleUpperCase('uk');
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

const PURE_UK_LETTERS_RE = /^[А-ЯҐЄІЇа-яґєії]+$/u;

const DISTRACTOR_LETTERS: readonly string[] = [
  'А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ж', 'З', 'И', 'І', 'К', 'Л',
  'М', 'Н', 'О', 'П', 'Р', 'С', 'Т', 'У', 'Ф', 'Х', 'Ц', 'Ч',
  'Ш', 'Ю', 'Я',
];

export interface AlphabetWordEntry {
  word: string;
  imageUrl: string;
}

export function getAllSingleAlphabetWords(): AlphabetWordEntry[] {
  const entries: AlphabetWordEntry[] = [];
  for (const item of UKRAINIAN_ALPHABET) {
    const variants = [
      { word: item.word, imageUrl: item.imageUrl },
      { word: item.secondWord.word, imageUrl: item.secondWord.imageUrl },
      { word: item.thirdWord.word, imageUrl: item.thirdWord.imageUrl },
    ];
    for (const v of variants) {
      if (!v.word.includes(' ')) {
        entries.push(v);
      }
    }
  }
  return entries;
}

export interface LiteracyEvaluationResult {
  correct: boolean;
  message: string;
  spokenChunks: string[];
}

/* ============================================================================
 * A3. «Порахуй склади» (вибір числа / плесни в долоні)
 * ============================================================================ */

export type SyllableCountMode = 'choose_number' | 'clap';
export type SyllableCountTheme = 'alphabet' | 'animal' | 'treat';

export interface SyllableCountChallenge {
  word: string;
  syllables: string[];
  syllableCount: number;
  mode: SyllableCountMode;
  theme: SyllableCountTheme;
  imageUrl?: string;
  animalId?: AnimalId;
  treatId?: GiftVisualId;
  choices: number[];
  maxSyllables: number;
  spokenPrompt: string;
}

export interface SyllableCountChallengeOptions {
  mode: SyllableCountMode;
  maxSyllables: number;
  themes: {
    alphabet: boolean;
    animal: boolean;
    treat: boolean;
  };
}

interface SyllablePoolCandidate {
  word: string;
  syllables: string[];
  theme: SyllableCountTheme;
  imageUrl?: string;
  animalId?: AnimalId;
  treatId?: GiftVisualId;
}

export function createSyllableCountChallenge(
  rng: () => number = Math.random,
  options: SyllableCountChallengeOptions
): SyllableCountChallenge {
  const safeMax = clampInt(options.maxSyllables, 3, 5);
  const candidates: SyllablePoolCandidate[] = [];

  const allowAlphabet = options.themes.alphabet;
  const allowAnimal = options.themes.animal;
  const allowTreat = options.themes.treat;
  const effectiveAlpha = allowAlphabet || (!allowAnimal && !allowTreat);

  if (effectiveAlpha) {
    for (const entry of getAllSingleAlphabetWords()) {
      if (entry.word.includes('-')) continue;
      const syls = ALPHABET_WORD_SYLLABLES[entry.word];
      if (syls && syls.length >= 1 && syls.length <= safeMax) {
        candidates.push({
          word: entry.word,
          syllables: syls,
          theme: 'alphabet',
          imageUrl: entry.imageUrl,
        });
      }
    }
  }

  if (allowAnimal) {
    for (const animal of ANIMALS) {
      const syls = ANIMAL_SHORT_SYLLABLES[animal.id];
      if (syls && syls.length >= 1 && syls.length <= safeMax) {
        candidates.push({
          word: animal.shortName,
          syllables: syls,
          theme: 'animal',
          animalId: animal.id,
        });
      }
    }
  }

  if (allowTreat) {
    for (const treat of TREATS) {
      const syls = TREAT_WORD_SYLLABLES[treat.id];
      if (syls && syls.length >= 1 && syls.length <= safeMax && !treat.treatWord.includes(' ')) {
        candidates.push({
          word: treat.treatWord,
          syllables: syls,
          theme: 'treat',
          treatId: treat.id,
        });
      }
    }
  }

  // Fallback if chosen theme had no words <= safeMax
  const pool =
    candidates.length > 0
      ? candidates
      : [
          {
            word: 'Сир',
            syllables: ['Сир'],
            theme: 'treat' as const,
            treatId: 'cheese' as const,
          },
        ];

  const picked = pool[Math.floor(rng() * pool.length)] ?? pool[0];
  const syllableCount = picked.syllables.length;

  const choiceMax = Math.max(syllableCount, Math.min(5, Math.max(4, safeMax)));
  const choices: number[] = [];
  for (let n = 1; n <= choiceMax; n++) {
    choices.push(n);
  }

  const spokenPrompt =
    options.mode === 'clap'
      ? 'Плесни в долоні стільки разів, скільки складів у слові!'
      : 'Скільки складів у цьому слові? Обери число!';

  return {
    word: picked.word,
    syllables: picked.syllables.map(upperUk),
    syllableCount,
    mode: options.mode,
    theme: picked.theme,
    ...(picked.imageUrl ? { imageUrl: picked.imageUrl } : {}),
    ...(picked.animalId ? { animalId: picked.animalId } : {}),
    ...(picked.treatId ? { treatId: picked.treatId } : {}),
    choices,
    maxSyllables: choiceMax,
    spokenPrompt,
  };
}

function syllablePluralWord(n: number): string {
  if (n === 1) return 'склад';
  if (n >= 2 && n <= 4) return 'склади';
  return 'складів';
}

export function evaluateSyllableCountAnswer(
  challenge: SyllableCountChallenge,
  answerCount: number
): LiteracyEvaluationResult {
  if (answerCount === challenge.syllableCount) {
    const splitText = challenge.syllables.join('-');
    return {
      correct: true,
      message: `Молодець! «${splitText}» — ${challenge.syllableCount} ${syllablePluralWord(challenge.syllableCount)}!`,
      spokenChunks: [
        'Молодець!',
        `У цьому слові ${challenge.syllableCount} ${syllablePluralWord(challenge.syllableCount)}!`,
      ],
    };
  }
  return {
    correct: false,
    message:
      challenge.mode === 'clap'
        ? `Вийшло ${answerCount} ${answerCount === 1 ? 'плеск' : answerCount >= 2 && answerCount <= 4 ? 'плески' : 'плесків'}. Промов слово повільно ще раз!`
        : `Не ${answerCount}. Промов слово повільно й порахуй склади ще раз!`,
    spokenChunks: ['Спробуй ще раз!', 'Промов слово повільно!'],
  };
}

/* ============================================================================
 * A6. «Склади слово з літер» (анаграма)
 * ============================================================================ */

export interface AnagramLetterTile {
  id: string;
  letter: string;
}

export interface WordAnagramChallenge {
  word: string;
  letters: string[];
  imageUrl: string;
  showHintOutline: boolean;
  tiles: AnagramLetterTile[];
  spokenPrompt: string;
}

export interface WordAnagramChallengeOptions {
  maxWordLength: number;
  distractorCount: number;
  showHintOutline: boolean;
}

function shuffleAvoidingSolvedLetters(items: readonly string[], original: readonly string[], rng: () => number): string[] {
  if (items.length <= 1) return [...items];
  const samePrefix = (arr: readonly string[]) =>
    arr.length === original.length && arr.every((ch, idx) => ch === original[idx]);

  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate = shuffleWithRng(items, rng);
    if (!samePrefix(candidate)) return candidate;
  }
  const copy = [...items];
  const swapIdx = copy.findIndex((ch) => ch !== copy[0]);
  if (swapIdx > 0) {
    [copy[0], copy[swapIdx]] = [copy[swapIdx], copy[0]];
  }
  return copy;
}

export function createWordAnagramChallenge(
  rng: () => number = Math.random,
  options: WordAnagramChallengeOptions
): WordAnagramChallenge {
  const safeMaxLen = clampInt(options.maxWordLength, 3, 6);
  const safeDistractors = clampInt(options.distractorCount, 0, 2);

  const candidates = getAllSingleAlphabetWords().filter((entry) => {
    if (!PURE_UK_LETTERS_RE.test(entry.word)) return false;
    const len = [...entry.word].length;
    return len >= 3 && len <= safeMaxLen;
  });

  const pool =
    candidates.length > 0
      ? candidates
      : getAllSingleAlphabetWords().filter((e) => PURE_UK_LETTERS_RE.test(e.word) && [...e.word].length <= 4);

  const picked = pool[Math.floor(rng() * pool.length)] ?? {
    word: 'Сир',
    imageUrl: '/src/assets/images/alphabet/y_1.webp',
  };

  const letters = [...upperUk(picked.word)];
  const usedLetters = new Set(letters);
  const distractors = shuffleWithRng(
    DISTRACTOR_LETTERS.filter((ch) => !usedLetters.has(ch)),
    rng
  ).slice(0, safeDistractors);

  const combined = [...letters, ...distractors];
  const ordered = shuffleAvoidingSolvedLetters(combined, letters, rng);
  const tiles: AnagramLetterTile[] = ordered.map((letter, idx) => ({
    id: `ana-${idx}`,
    letter,
  }));

  return {
    word: picked.word,
    letters,
    imageUrl: picked.imageUrl,
    showHintOutline: options.showHintOutline,
    tiles,
    spokenPrompt: 'Склади слово з літер!',
  };
}

export interface AnagramTapEvaluation {
  accepted: boolean;
  completed: boolean;
  nextPlacedIds: string[];
  message: string;
  spokenChunks: string[];
}

export function evaluateWordAnagramTap(
  challenge: WordAnagramChallenge,
  placedTileIds: readonly string[],
  tappedTileId: string
): AnagramTapEvaluation {
  if (placedTileIds.includes(tappedTileId)) {
    return {
      accepted: false,
      completed: false,
      nextPlacedIds: [...placedTileIds],
      message: '',
      spokenChunks: [],
    };
  }
  const tile = challenge.tiles.find((t) => t.id === tappedTileId);
  if (!tile) {
    return {
      accepted: false,
      completed: false,
      nextPlacedIds: [...placedTileIds],
      message: '',
      spokenChunks: [],
    };
  }

  const expected = challenge.letters[placedTileIds.length];
  if (expected === undefined) {
    return {
      accepted: false,
      completed: true,
      nextPlacedIds: [...placedTileIds],
      message: '',
      spokenChunks: [],
    };
  }

  if (tile.letter === expected) {
    const nextPlacedIds = [...placedTileIds, tile.id];
    const completed = nextPlacedIds.length >= challenge.letters.length;
    return {
      accepted: true,
      completed,
      nextPlacedIds,
      message: completed ? `Чудово! Це слово «${challenge.word}»!` : `Так! Літера «${tile.letter}»!`,
      spokenChunks: completed ? ['Чудово!', challenge.word] : [],
    };
  }

  return {
    accepted: false,
    completed: false,
    nextPlacedIds: [...placedTileIds],
    message: `Це літера «${tile.letter}». Спробуй іншу літеру!`,
    spokenChunks: ['Спробуй ще раз!'],
  };
}

/* ============================================================================
 * A7. «Прочитай і знайди картинку»
 * ============================================================================ */

export interface ReadMatchOption {
  id: string;
  word: string;
  imageUrl: string;
  isTarget: boolean;
}

export interface ReadMatchChallenge {
  targetWord: string;
  syllableDisplay: string;
  showSyllableSplit: boolean;
  allowHintAudio: boolean;
  options: ReadMatchOption[];
  spokenPrompt: string;
}

export interface ReadMatchChallengeOptions {
  maxWordLength: number;
  choiceCount: number;
  allowHintAudio: boolean;
  showSyllableSplit: boolean;
}

export function createReadMatchChallenge(
  rng: () => number = Math.random,
  options: ReadMatchChallengeOptions
): ReadMatchChallenge {
  const safeMaxLen = clampInt(options.maxWordLength, 4, 10);
  const safeChoiceCount = clampInt(options.choiceCount, 3, 6);

  const allSingle = getAllSingleAlphabetWords();
  const filteredPool = allSingle.filter((e) => [...e.word].length <= safeMaxLen);
  const pool = filteredPool.length >= safeChoiceCount ? filteredPool : allSingle;

  const target = pool[Math.floor(rng() * pool.length)] ?? allSingle[0];

  const usedWords = new Set<string>([target.word.toLocaleLowerCase('uk')]);
  const usedImages = new Set<string>([target.imageUrl]);
  const distractors: AlphabetWordEntry[] = [];

  for (const candidate of shuffleWithRng(pool, rng)) {
    const key = candidate.word.toLocaleLowerCase('uk');
    if (usedWords.has(key) || usedImages.has(candidate.imageUrl)) continue;
    usedWords.add(key);
    usedImages.add(candidate.imageUrl);
    distractors.push(candidate);
    if (distractors.length >= safeChoiceCount - 1) break;
  }

  // Fallback to full pool if narrow length range lacked distinct images
  if (distractors.length < safeChoiceCount - 1) {
    for (const candidate of shuffleWithRng(allSingle, rng)) {
      const key = candidate.word.toLocaleLowerCase('uk');
      if (usedWords.has(key) || usedImages.has(candidate.imageUrl)) continue;
      usedWords.add(key);
      usedImages.add(candidate.imageUrl);
      distractors.push(candidate);
      if (distractors.length >= safeChoiceCount - 1) break;
    }
  }

  const combined: ReadMatchOption[] = shuffleWithRng(
    [
      {
        id: 'rm-target',
        word: target.word,
        imageUrl: target.imageUrl,
        isTarget: true,
      },
      ...distractors.map((d, idx) => ({
        id: `rm-dist-${idx}`,
        word: d.word,
        imageUrl: d.imageUrl,
        isTarget: false,
      })),
    ],
    rng
  );

  const syls = ALPHABET_WORD_SYLLABLES[target.word];
  const syllableDisplay = syls ? syls.map(upperUk).join('·') : upperUk(target.word);

  return {
    targetWord: target.word,
    syllableDisplay,
    showSyllableSplit: options.showSyllableSplit,
    allowHintAudio: options.allowHintAudio,
    options: combined,
    spokenPrompt: 'Прочитай слово і знайди потрібну картинку!',
  };
}

export function evaluateReadMatchChoice(
  challenge: ReadMatchChallenge,
  optionId: string
): LiteracyEvaluationResult {
  const chosen = challenge.options.find((o) => o.id === optionId);
  if (!chosen) {
    return {
      correct: false,
      message: 'Обери одну з картинок!',
      spokenChunks: [],
    };
  }
  if (chosen.isTarget) {
    return {
      correct: true,
      message: `Правильно! Це «${challenge.targetWord}»!`,
      spokenChunks: ['Правильно!', challenge.targetWord],
    };
  }
  return {
    correct: false,
    message: `Це «${chosen.word}». Прочитай слово ще раз і спробуй іншу картинку!`,
    spokenChunks: ['Спробуй ще раз!'],
  };
}

export function getLiteracyVisualLabel(challenge: SyllableCountChallenge): string {
  if (challenge.theme === 'animal' && challenge.animalId) {
    return getAnimalById(challenge.animalId).shortName;
  }
  if (challenge.theme === 'treat' && challenge.treatId) {
    return getTreatById(challenge.treatId).treatWord;
  }
  return challenge.word;
}
