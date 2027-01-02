import {
  ANIMALS,
  AnimalId,
  GiftVisualId,
  TREATS,
  UKRAINIAN_ALPHABET,
  getAnimalById,
  getLetterInfo,
  getLetterVariants,
  getTreatById,
} from './data';
import { spokenLetterLabel } from '../utils/sound';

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
  Абрикос: ['Аб', 'ри', 'кос'],
  Авокадо: ['А', 'во', 'ка', 'до'],
  Акула: ['А', 'ку', 'ла'],
  // Б
  Бублик: ['Буб', 'лик'],
  Булочка: ['Бу', 'лоч', 'ка'],
  Борсучок: ['Бор', 'су', 'чок'],
  Банан: ['Ба', 'нан'],
  Барабан: ['Ба', 'ра', 'бан'],
  Бджілка: ['Бджіл', 'ка'],
  // В
  Ведмедик: ['Вед', 'ме', 'дик'],
  Вишенька: ['Ви', 'шень', 'ка'],
  Веселка: ['Ве', 'сел', 'ка'],
  Вареник: ['Ва', 'ре', 'ник'],
  Вовчик: ['Вов', 'чик'],
  Велосипед: ['Ве', 'ло', 'си', 'пед'],
  // Г
  Грибочок: ['Гри', 'бо', 'чок'],
  Грушка: ['Груш', 'ка'],
  Горішок: ['Го', 'рі', 'шок'],
  Гарбуз: ['Гар', 'буз'],
  Гітара: ['Гі', 'та', 'ра'],
  Голуб: ['Го', 'луб'],
  // Ґ
  Ґудзик: ['Ґуд', 'зик'],
  Ґава: ['Ґа', 'ва'],
  Ґринджоли: ['Ґрин', 'джо', 'ли'],
  Ґанок: ['Ґа', 'нок'],
  // Д
  Дзвіночок: ['Дзві', 'но', 'чок'],
  Диня: ['Ди', 'ня'],
  Дерево: ['Де', 'ре', 'во'],
  Дельфін: ['Дель', 'фін'],
  Джем: ['Джем'],
  Дракончик: ['Дра', 'кон', 'чик'],
  // Е
  Ескімо: ['Ес', 'кі', 'мо'],
  Екскаватор: ['Екс', 'ка', 'ва', 'тор'],
  Ельф: ['Ельф'],
  Електричка: ['Е', 'лек', 'трич', 'ка'],
  // Є
  Єнот: ['Є', 'нот'],
  Єдиноріг: ['Є', 'ди', 'но', 'ріг'],
  Єхидна: ['Є', 'хид', 'на'],
  // Ж
  Жолудь: ['Жо', 'лудь'],
  Жабка: ['Жаб', 'ка'],
  Жираф: ['Жи', 'раф'],
  Жук: ['Жук'],
  Журавлина: ['Жу', 'рав', 'ли', 'на'],
  Желе: ['Же', 'ле'],
  // З
  Зірочка: ['Зі', 'роч', 'ка'],
  Зайчик: ['Зай', 'чик'],
  Зебра: ['Зеб', 'ра'],
  Зошит: ['Зо', 'шит'],
  Замок: ['За', 'мок'],
  Зернятко: ['Зер', 'нят', 'ко'],
  // И
  Сир: ['Сир'],
  Кит: ['Кит'],
  Слива: ['Сли', 'ва'],
  Тигр: ['Тигр'],
  // І
  Іграшка: ['Іг', 'раш', 'ка'],
  Індик: ['Ін', 'дик'],
  Ігуана: ['І', 'гу', 'а', 'на'],
  Інжир: ['Ін', 'жир'],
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
  Котик: ['Ко', 'тик'],
  Кексик: ['Кек', 'сик'],
  Кораблик: ['Ко', 'раб', 'лик'],
  // Л
  Ліхтарик: ['Ліх', 'та', 'рик'],
  Лисичка: ['Ли', 'сич', 'ка'],
  Лимон: ['Ли', 'мон'],
  Ложка: ['Лож', 'ка'],
  Лебідь: ['Ле', 'бідь'],
  Льодяник: ['Льо', 'дя', 'ник'],
  // М
  Морква: ['Мор', 'ква'],
  Малинка: ['Ма', 'лин', 'ка'],
  Медок: ['Ме', 'док'],
  Метелик: ['Ме', 'те', 'лик'],
  'М’ячик': ['М’я', 'чик'],
  Морозиво: ['Мо', 'ро', 'зи', 'во'],
  // Н
  Намисто: ['На', 'мис', 'то'],
  Носоріг: ['Но', 'со', 'ріг'],
  Нарцис: ['Нар', 'цис'],
  Ножиці: ['Но', 'жи', 'ці'],
  Ноти: ['Но', 'ти'],
  Нічник: ['Ніч', 'ник'],
  // О
  Олівець: ['О', 'лі', 'вець'],
  Огірок: ['О', 'гі', 'рок'],
  Оленятко: ['О', 'ле', 'нят', 'ко'],
  Ожина: ['О', 'жи', 'на'],
  Окуляри: ['О', 'ку', 'ля', 'ри'],
  Острів: ['Ос', 'трів'],
  // П
  Пиріжок: ['Пи', 'рі', 'жок'],
  Печиво: ['Пе', 'чи', 'во'],
  Панда: ['Пан', 'да'],
  Парасолька: ['Па', 'ра', 'соль', 'ка'],
  Подушка: ['По', 'душ', 'ка'],
  // Р
  Рукавичка: ['Ру', 'ка', 'вич', 'ка'],
  Рибка: ['Риб', 'ка'],
  Равлик: ['Рав', 'лик'],
  Ромашка: ['Ро', 'маш', 'ка'],
  Ракета: ['Ра', 'ке', 'та'],
  Редиска: ['Ре', 'дис', 'ка'],
  // С
  Суниці: ['Су', 'ни', 'ці'],
  Сонечко: ['Со', 'неч', 'ко'],
  Совеня: ['Со', 'ве', 'ня'],
  Сніговик: ['Сні', 'го', 'вик'],
  Слон: ['Слон'],
  Сопілка: ['Со', 'піл', 'ка'],
  // Т
  Тортик: ['Тор', 'тик'],
  Тюльпан: ['Тюль', 'пан'],
  Трактор: ['Трак', 'тор'],
  Троянда: ['Тро', 'ян', 'да'],
  Тарілка: ['Та', 'ріл', 'ка'],
  // У
  Удав: ['У', 'дав'],
  Узвар: ['Уз', 'вар'],
  Усмішка: ['У', 'сміш', 'ка'],
  Укулеле: ['У', 'ку', 'ле', 'ле'],
  // Ф
  Фарби: ['Фар', 'би'],
  Фламінго: ['Фла', 'мін', 'го'],
  Фіалка: ['Фі', 'ал', 'ка'],
  Фінік: ['Фі', 'нік'],
  Фонтан: ['Фон', 'тан'],
  Флейта: ['Флей', 'та'],
  // Х
  Хлібчик: ['Хліб', 'чик'],
  Хатинка: ['Ха', 'тин', 'ка'],
  Хмарка: ['Хмар', 'ка'],
  'Хом’як': ['Хо', 'м’як'],
  Хустинка: ['Хус', 'тин', 'ка'],
  // Ц
  Цукерка: ['Цу', 'кер', 'ка'],
  Цуценя: ['Цу', 'це', 'ня'],
  Цирк: ['Цирк'],
  Цибулька: ['Ци', 'буль', 'ка'],
  // Ч
  Чайник: ['Чай', 'ник'],
  Черепаха: ['Че', 'ре', 'па', 'ха'],
  Чобіток: ['Чо', 'бі', 'ток'],
  Чашка: ['Чаш', 'ка'],
  Чорниця: ['Чор', 'ни', 'ця'],
  Човен: ['Чо', 'вен'],
  // Ш
  Шарфик: ['Шар', 'фик'],
  Шишка: ['Шиш', 'ка'],
  Шапка: ['Шап', 'ка'],
  Шоколад: ['Шо', 'ко', 'лад'],
  Шкарпетка: ['Шкар', 'пет', 'ка'],
  Шпаківня: ['Шпа', 'ків', 'ня'],
  // Щ
  Щітка: ['Щіт', 'ка'],
  Щиглик: ['Щиг', 'лик'],
  Щука: ['Щу', 'ка'],
  Щавель: ['Ща', 'вель'],
  // Ь
  Кінь: ['Кінь'],
  Півень: ['Пі', 'вень'],
  Тюлень: ['Тю', 'лень'],
  Кільце: ['Кіль', 'це'],
  Кулька: ['Куль', 'ка'],
  // Ю
  Юшка: ['Юш', 'ка'],
  Юрта: ['Юр', 'та'],
  Юнга: ['Юн', 'га'],
  // Я
  Яблучко: ['Яб', 'луч', 'ко'],
  Ялинка: ['Я', 'лин', 'ка'],
  Ящірка: ['Я', 'щір', 'ка'],
  Ягода: ['Я', 'го', 'да'],
  Яйце: ['Яй', 'це'],
  Якір: ['Я', 'кір'],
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
  const seen = new Set<string>();
  for (const item of UKRAINIAN_ALPHABET) {
    const variants = getLetterVariants(item);
    for (const v of variants) {
      if (!v.word.includes(' ') && !seen.has(v.word)) {
        seen.add(v.word);
        entries.push({ word: v.word, imageUrl: v.imageUrl });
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
    if (areWordsAmbiguousDistractors(target.word, candidate.word)) continue;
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
      if (areWordsAmbiguousDistractors(target.word, candidate.word)) continue;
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

/* ============================================================================
 * Shared letter pool helpers for A1, A2, A9
 * ============================================================================ */

const BASIC_LETTERS_LIST: readonly string[] = UKRAINIAN_ALPHABET.filter(
  (entry) => entry.tier === 'toddler' && entry.letter !== 'И' && entry.letter !== 'Ь'
).map((entry) => entry.letter);

const ALL_LETTERS_LIST: readonly string[] = UKRAINIAN_ALPHABET.map((entry) => entry.letter);

const BASIC_LETTERS_SET = new Set<string>(BASIC_LETTERS_LIST);

function getLetterPool(pool: 'basic' | 'all', excludeNoStartWords = false): string[] {
  const base = pool === 'basic' ? BASIC_LETTERS_LIST : ALL_LETTERS_LIST;
  if (!excludeNoStartWords) return [...base];
  return base.filter((letter) => letter !== 'И' && letter !== 'Ь');
}

function lowerUk(text: string): string {
  return text.toLocaleLowerCase('uk');
}

const SPECIFIC_BERRY_WORDS = new Set<string>([
  'Суниці',
  'Малинка',
  'Вишенька',
  'Журавлина',
  'Ожина',
  'Чорниця',
]);

function areWordsAmbiguousDistractors(a: string, b: string): boolean {
  if (a === 'Ягода' && SPECIFIC_BERRY_WORDS.has(b)) return true;
  if (b === 'Ягода' && SPECIFIC_BERRY_WORDS.has(a)) return true;
  return false;
}

/* ============================================================================
 * A1. «Яка літера сховалася?» (пропущена літера у слові)
 * ============================================================================ */

export type MissingLetterPosition = 'random' | 'start' | 'middle' | 'end';

export interface MissingLetterChallenge {
  word: string;
  letters: string[];
  missingIndex: number;
  missingLetter: string;
  imageUrl: string;
  choices: string[];
  position: Exclude<MissingLetterPosition, 'random'>;
  spokenPrompt: string;
}

export interface MissingLetterChallengeOptions {
  position: MissingLetterPosition;
  choiceCount: number;
  maxWordLength: number;
  pool: 'basic' | 'all';
}

export function createMissingLetterChallenge(
  rng: () => number = Math.random,
  options: MissingLetterChallengeOptions
): MissingLetterChallenge {
  const safeMaxLen = clampInt(options.maxWordLength, 4, 10);
  const safeChoices = clampInt(options.choiceCount, 3, 6);

  const singleWords = getAllSingleAlphabetWords().filter((entry) => {
    if (!PURE_UK_LETTERS_RE.test(entry.word)) return false;
    const len = [...entry.word].length;
    if (options.position === 'middle') return len >= 3 && len <= safeMaxLen;
    return len >= 2 && len <= safeMaxLen;
  });

  const poolLetters = getLetterPool(options.pool);

  interface MissingCandidate {
    entry: AlphabetWordEntry;
    index: number;
    pos: 'start' | 'middle' | 'end';
    missingLetter: string;
  }

  const candidates: MissingCandidate[] = [];
  for (const entry of singleWords) {
    const chars = [...upperUk(entry.word)];
    const len = chars.length;
    const indices: number[] = [];

    if (options.position === 'start') {
      indices.push(0);
    } else if (options.position === 'end') {
      indices.push(len - 1);
    } else if (options.position === 'middle') {
      for (let i = 1; i < len - 1; i++) indices.push(i);
    } else {
      for (let i = 0; i < len; i++) indices.push(i);
    }

    for (const idx of indices) {
      const ch = chars[idx];
      if (options.pool === 'basic' && !BASIC_LETTERS_SET.has(ch)) continue;
      const pos: 'start' | 'middle' | 'end' =
        idx === 0 ? 'start' : idx === len - 1 ? 'end' : 'middle';
      candidates.push({ entry, index: idx, pos, missingLetter: ch });
    }
  }

  // Fallback if restrictive filters yielded no candidates
  const fallbackEntry = singleWords[0] ??
    getAllSingleAlphabetWords().find((e) => PURE_UK_LETTERS_RE.test(e.word) && [...e.word].length >= 3) ?? {
      word: 'Медок',
      imageUrl: '/src/assets/images/alphabet/m_3.webp',
    };

  const picked: MissingCandidate =
    candidates.length > 0
      ? candidates[Math.floor(rng() * candidates.length)] ?? candidates[0]
      : {
          entry: fallbackEntry,
          index: options.position === 'end' ? [...fallbackEntry.word].length - 1 : options.position === 'middle' ? 1 : 0,
          pos: options.position === 'random' ? 'start' : options.position,
          missingLetter: upperUk([...fallbackEntry.word][options.position === 'end' ? [...fallbackEntry.word].length - 1 : options.position === 'middle' ? 1 : 0]),
        };

  const letters = [...upperUk(picked.entry.word)];
  const distractors = shuffleWithRng(
    poolLetters.filter((l) => l !== picked.missingLetter),
    rng
  ).slice(0, safeChoices - 1);
  const choices = shuffleWithRng([picked.missingLetter, ...distractors], rng);

  return {
    word: picked.entry.word,
    letters,
    missingIndex: picked.index,
    missingLetter: picked.missingLetter,
    imageUrl: picked.entry.imageUrl,
    choices,
    position: picked.pos,
    spokenPrompt: 'Яка літера сховалася у слові?',
  };
}

export function evaluateMissingLetterChoice(
  challenge: MissingLetterChallenge,
  chosenLetter: string
): LiteracyEvaluationResult {
  const normalized = upperUk(chosenLetter);
  if (normalized === challenge.missingLetter) {
    return {
      correct: true,
      message: `Молодець! Це літера «${challenge.missingLetter}» — слово «${challenge.word}»!`,
      spokenChunks: ['Молодець!', challenge.word],
    };
  }
  return {
    correct: false,
    message: `Це літера «${normalized}». Подумай, якої літери бракує у слові!`,
    spokenChunks: ['Спробуй ще раз!'],
  };
}

/* ============================================================================
 * A2. «Велика і мала сестрички» (пари регістру + різні шрифти та італік)
 * ============================================================================ */

export type LetterSpecimenFontId =
  | 'rounded'
  | 'sans'
  | 'serif'
  | 'textbook'
  | 'slab'
  | 'script';

export const LETTER_SPECIMEN_FONTS: ReadonlyArray<LetterSpecimenFontId> = [
  'rounded',
  'sans',
  'serif',
  'textbook',
  'slab',
  'script',
];

const ITALIC_CAPABLE_FONTS = new Set<LetterSpecimenFontId>(['serif', 'textbook', 'sans']);

export interface LetterSpecimenStyle {
  fontId: LetterSpecimenFontId;
  isItalic: boolean;
}

export function pickLetterSpecimenStyle(
  rng: () => number,
  variedFonts: boolean,
  allowItalic: boolean
): LetterSpecimenStyle {
  const fontId: LetterSpecimenFontId = variedFonts
    ? (LETTER_SPECIMEN_FONTS[Math.floor(rng() * LETTER_SPECIMEN_FONTS.length)] ?? 'rounded')
    : 'rounded';
  const canItalic = allowItalic && ITALIC_CAPABLE_FONTS.has(fontId);
  const isItalic = canItalic && rng() < 0.35;
  return { fontId, isItalic };
}

export function getSpecimenFontClass(style: LetterSpecimenStyle): string {
  const fontClass = `font-letter-${style.fontId}`;
  return style.isItalic ? `${fontClass} italic` : fontClass;
}

export type LetterCaseDirection = 'upper_to_lower' | 'lower_to_upper';
export type LetterCaseMode = 'single' | 'pairs';

export interface LetterCaseOption {
  id: string;
  letter: string; // canonical uppercase
  display: string; // rendered glyph (upper or lower depending on direction)
  style: LetterSpecimenStyle;
  isTarget: boolean;
}

export interface LetterCasePairItem {
  id: string;
  letter: string; // canonical uppercase
  promptDisplay: string;
  promptStyle: LetterSpecimenStyle;
  targetDisplay: string;
  targetStyle: LetterSpecimenStyle;
}

export interface LetterCaseChallenge {
  mode: LetterCaseMode;
  direction: LetterCaseDirection;
  // Used in 'single' mode:
  targetLetter: string; // canonical uppercase
  promptDisplay: string;
  promptStyle: LetterSpecimenStyle;
  options: LetterCaseOption[];
  // Used in 'pairs' mode:
  pairs: LetterCasePairItem[];
  pairTargetsOrder: string[]; // shuffled pair IDs for the right column
  variedFonts: boolean;
  allowItalic: boolean;
  spokenPrompt: string;
}

export interface LetterCaseChallengeOptions {
  direction: LetterCaseDirection;
  mode: LetterCaseMode;
  choiceCount: number;
  pool: 'basic' | 'all';
  variedFonts: boolean;
  allowItalic: boolean;
}

function ensureDistinctVisualSpecimen(
  first: LetterSpecimenStyle,
  rng: () => number,
  variedFonts: boolean,
  allowItalic: boolean
): LetterSpecimenStyle {
  const candidate = pickLetterSpecimenStyle(rng, variedFonts, allowItalic);
  if (!variedFonts) return candidate;
  if (candidate.fontId !== first.fontId || candidate.isItalic !== first.isItalic) {
    return candidate;
  }
  const altFonts = LETTER_SPECIMEN_FONTS.filter((f) => f !== first.fontId);
  const nextFont = altFonts[Math.floor(rng() * altFonts.length)] ?? 'serif';
  const isItalic = allowItalic && ITALIC_CAPABLE_FONTS.has(nextFont) && rng() < 0.35;
  return { fontId: nextFont, isItalic };
}

export function createLetterCaseChallenge(
  rng: () => number = Math.random,
  options: LetterCaseChallengeOptions
): LetterCaseChallenge {
  const pool = getLetterPool(options.pool);
  const safeChoices = clampInt(options.choiceCount, 3, 6);
  const toPrompt = (ch: string) => (options.direction === 'upper_to_lower' ? upperUk(ch) : lowerUk(ch));
  const toTarget = (ch: string) => (options.direction === 'upper_to_lower' ? lowerUk(ch) : upperUk(ch));

  if (options.mode === 'pairs') {
    const pairCount = clampInt(safeChoices, 3, 4);
    const chosenLetters = shuffleWithRng(pool, rng).slice(0, pairCount);
    const pairs: LetterCasePairItem[] = chosenLetters.map((letter, idx) => {
      const promptStyle = pickLetterSpecimenStyle(rng, options.variedFonts, options.allowItalic);
      const targetStyle = ensureDistinctVisualSpecimen(
        promptStyle,
        rng,
        options.variedFonts,
        options.allowItalic
      );
      return {
        id: `pair-${idx}`,
        letter,
        promptDisplay: toPrompt(letter),
        promptStyle,
        targetDisplay: toTarget(letter),
        targetStyle,
      };
    });
    const pairTargetsOrder = shuffleWithRng(
      pairs.map((p) => p.id),
      rng
    );
    return {
      mode: 'pairs',
      direction: options.direction,
      targetLetter: pairs[0]?.letter ?? 'А',
      promptDisplay: pairs[0]?.promptDisplay ?? 'А',
      promptStyle: pairs[0]?.promptStyle ?? { fontId: 'rounded', isItalic: false },
      options: [],
      pairs,
      pairTargetsOrder,
      variedFonts: options.variedFonts,
      allowItalic: options.allowItalic,
      spokenPrompt:
        options.direction === 'upper_to_lower'
          ? 'Збери всі пари великих і малих літер відповідно!'
          : 'Збери всі пари малих і великих літер відповідно!',
    };
  }

  const pickedLetters = shuffleWithRng(pool, rng).slice(0, safeChoices);
  const targetLetter = pickedLetters[0] ?? 'А';
  const promptStyle = pickLetterSpecimenStyle(rng, options.variedFonts, options.allowItalic);

  const rawOptions: LetterCaseOption[] = pickedLetters.map((letter, idx) => ({
    id: idx === 0 ? 'lc-target' : `lc-dist-${idx}`,
    letter,
    display: toTarget(letter),
    style:
      idx === 0
        ? ensureDistinctVisualSpecimen(promptStyle, rng, options.variedFonts, options.allowItalic)
        : pickLetterSpecimenStyle(rng, options.variedFonts, options.allowItalic),
    isTarget: idx === 0,
  }));

  return {
    mode: 'single',
    direction: options.direction,
    targetLetter,
    promptDisplay: toPrompt(targetLetter),
    promptStyle,
    options: shuffleWithRng(rawOptions, rng),
    pairs: [],
    pairTargetsOrder: [],
    variedFonts: options.variedFonts,
    allowItalic: options.allowItalic,
    spokenPrompt:
      options.direction === 'upper_to_lower'
        ? 'Знайди малу сестричку для цієї великої літери!'
        : 'Знайди велику сестричку для цієї малої літери!',
  };
}

export function evaluateLetterCaseSingle(
  challenge: LetterCaseChallenge,
  optionId: string
): LiteracyEvaluationResult {
  const chosen = challenge.options.find((o) => o.id === optionId);
  if (!chosen) {
    return { correct: false, message: 'Обери одну з літер!', spokenChunks: [] };
  }
  if (chosen.isTarget) {
    return {
      correct: true,
      message: `Чудово! Пара «${challenge.targetLetter} ${lowerUk(challenge.targetLetter)}» знайдена!`,
      spokenChunks: ['Чудово!', spokenLetterLabel(challenge.targetLetter)],
    };
  }
  return {
    correct: false,
    message: `Це інша літера — «${chosen.display}». Спробуй ще раз!`,
    spokenChunks: ['Спробуй ще раз!'],
  };
}

export function evaluateLetterCasePairMatch(
  leftPairId: string,
  rightPairId: string,
  matchedPairIds: readonly string[],
  totalPairs: number
): { accepted: boolean; completed: boolean; nextMatchedIds: string[]; message: string } {
  if (matchedPairIds.includes(leftPairId)) {
    return { accepted: false, completed: matchedPairIds.length >= totalPairs, nextMatchedIds: [...matchedPairIds], message: '' };
  }
  if (leftPairId === rightPairId) {
    const nextMatchedIds = [...matchedPairIds, leftPairId];
    const completed = nextMatchedIds.length >= totalPairs;
    return {
      accepted: true,
      completed,
      nextMatchedIds,
      message: completed ? 'Ура! Усі сестрички знайшли одна одну!' : 'Правильна пара!',
    };
  }
  return {
    accepted: false,
    completed: false,
    nextMatchedIds: [...matchedPairIds],
    message: 'Ці літери не пара. Придивися уважніше!',
  };
}

/* ============================================================================
 * A9. «Почуй літеру на слух» (аудіо-літера / аудіо-слово)
 * ============================================================================ */

export type HearLetterMode = 'letter' | 'word';

export interface HearLetterOption {
  id: string;
  label: string;
  letter: string;
  imageUrl?: string;
  isTarget: boolean;
}

export interface HearLetterChallenge {
  mode: HearLetterMode;
  targetLetter: string;
  spokenAudioLabel: string; // What plays on the speaker button (letter label OR word)
  targetWord?: string;
  options: HearLetterOption[];
  spokenPrompt: string;
}

export interface HearLetterChallengeOptions {
  mode: HearLetterMode;
  choiceCount: number;
  pool: 'basic' | 'all';
}

export function createHearLetterChallenge(
  rng: () => number = Math.random,
  options: HearLetterChallengeOptions
): HearLetterChallenge {
  const safeChoices = clampInt(options.choiceCount, 3, 6);

  if (options.mode === 'word') {
    const letterPool = getLetterPool(options.pool, true);
    const shuffledLetters = shuffleWithRng(letterPool, rng);
    const targetLetter = shuffledLetters[0] ?? 'М';
    const targetInfo = getLetterInfo(targetLetter);
    const targetVariants = getLetterVariants(targetInfo);
    const targetVar = targetVariants[Math.floor(rng() * targetVariants.length)] ?? targetVariants[0];

    const pickedOptions: HearLetterOption[] = [
      {
        id: 'hl-target',
        label: targetVar.word,
        letter: targetLetter,
        imageUrl: targetVar.imageUrl,
        isTarget: true,
      },
    ];

    for (let i = 1; i < shuffledLetters.length && pickedOptions.length < safeChoices; i++) {
      const letter = shuffledLetters[i];
      const info = getLetterInfo(letter);
      const variants = getLetterVariants(info).filter(
        (v) => !areWordsAmbiguousDistractors(targetVar.word, v.word)
      );
      if (variants.length === 0) continue;
      const chosenVar = variants[Math.floor(rng() * variants.length)] ?? variants[0];
      pickedOptions.push({
        id: `hl-dist-${pickedOptions.length}`,
        label: chosenVar.word,
        letter,
        imageUrl: chosenVar.imageUrl,
        isTarget: false,
      });
    }

    return {
      mode: 'word',
      targetLetter,
      spokenAudioLabel: targetVar.word,
      targetWord: targetVar.word,
      options: shuffleWithRng(pickedOptions, rng),
      spokenPrompt: 'Послухай слово і знайди потрібну картинку!',
    };
  }

  const letterPool = getLetterPool(options.pool, false);
  const chosenLetters = shuffleWithRng(letterPool, rng).slice(0, safeChoices);
  const targetLetter = chosenLetters[0] ?? 'А';
  const rawOptions: HearLetterOption[] = chosenLetters.map((letter, idx) => ({
    id: idx === 0 ? 'hl-target' : `hl-dist-${idx}`,
    label: letter,
    letter,
    isTarget: idx === 0,
  }));

  return {
    mode: 'letter',
    targetLetter,
    spokenAudioLabel: spokenLetterLabel(targetLetter),
    options: shuffleWithRng(rawOptions, rng),
    spokenPrompt: 'Послухай і знайди потрібну літеру!',
  };
}

export function evaluateHearLetterChoice(
  challenge: HearLetterChallenge,
  optionId: string
): LiteracyEvaluationResult {
  const chosen = challenge.options.find((o) => o.id === optionId);
  if (!chosen) {
    return { correct: false, message: 'Обери один із варіантів!', spokenChunks: [] };
  }
  if (chosen.isTarget) {
    return {
      correct: true,
      message:
        challenge.mode === 'word'
          ? `Правильно! Це «${challenge.targetWord}»!`
          : `Правильно! Це літера «${challenge.targetLetter}»!`,
      spokenChunks:
        challenge.mode === 'word'
          ? ['Правильно!', challenge.targetWord ?? challenge.spokenAudioLabel]
          : ['Правильно!', challenge.spokenAudioLabel],
    };
  }
  return {
    correct: false,
    message:
      challenge.mode === 'word'
        ? `Це «${chosen.label}». Натисни динамік і послухай ще раз!`
        : `Це літера «${chosen.letter}». Натисни динамік і послухай ще раз!`,
    spokenChunks: ['Спробуй ще раз!'],
  };
}

/* ============================================================================
 * A5. «Голосні та приголосні» (дві хатинки / два кошики)
 * ============================================================================ */

export type SoundKind = 'vowel' | 'consonant';
export type VowelConsonantMode = 'letter' | 'word';

export const UKRAINIAN_VOWELS: readonly string[] = [
  'А', 'Е', 'Є', 'И', 'І', 'Ї', 'О', 'У', 'Ю', 'Я',
];

export const UKRAINIAN_CONSONANTS: readonly string[] = [
  'Б', 'В', 'Г', 'Ґ', 'Д', 'Ж', 'З', 'Й', 'К', 'Л', 'М', 'Н', 'П', 'Р', 'С', 'Т', 'Ф', 'Х', 'Ц', 'Ч', 'Ш', 'Щ',
];

const VOWEL_SET = new Set<string>(UKRAINIAN_VOWELS);

export function classifyUkrainianLetter(letter: string): SoundKind | null {
  const upper = letter.toLocaleUpperCase('uk');
  if (VOWEL_SET.has(upper)) return 'vowel';
  if (UKRAINIAN_CONSONANTS.includes(upper)) return 'consonant';
  return null;
}

export interface VowelConsonantCard {
  id: string;
  label: string;
  letter: string;
  kind: SoundKind;
  imageUrl?: string;
}

export interface VowelConsonantChallenge {
  mode: VowelConsonantMode;
  cards: VowelConsonantCard[];
  showColorHint: boolean;
  spokenPrompt: string;
}

export interface VowelConsonantChallengeOptions {
  mode: VowelConsonantMode;
  cardCount: 4 | 6 | 8;
  showColorHint: boolean;
}

export function createVowelConsonantChallenge(
  rng: () => number = Math.random,
  options: VowelConsonantChallengeOptions
): VowelConsonantChallenge {
  const safeCount: 4 | 6 | 8 = options.cardCount === 4 || options.cardCount === 8 ? options.cardCount : 6;
  const vowelTarget = safeCount / 2;
  const consonantTarget = safeCount / 2;

  if (options.mode === 'word') {
    const pickWordCards = (letters: readonly string[], need: number, kind: SoundKind): VowelConsonantCard[] => {
      const candidates: VowelConsonantCard[] = [];
      for (const ch of letters) {
        // Skip И because alphabet words for И contain it instead of starting with it
        if (ch === 'И') continue;
        const info = getLetterInfo(ch);
        if (!info) continue;
        const variants = getLetterVariants(info).filter(
          (v) => v.word.toLocaleUpperCase('uk').startsWith(ch)
        );
        if (variants.length === 0) continue;
        const picked = variants[Math.floor(rng() * variants.length)] ?? variants[0];
        candidates.push({
          id: `vc-${kind}-${ch}`,
          label: picked.word,
          letter: ch,
          kind,
          imageUrl: picked.imageUrl,
        });
      }
      return shuffleWithRng(candidates, rng).slice(0, need);
    };

    const vowelCards = pickWordCards(UKRAINIAN_VOWELS, vowelTarget, 'vowel');
    const consonantCards = pickWordCards(UKRAINIAN_CONSONANTS, consonantTarget, 'consonant');

    return {
      mode: 'word',
      cards: shuffleWithRng([...vowelCards, ...consonantCards], rng),
      showColorHint: options.showColorHint,
      spokenPrompt: 'Розклади картинки за першим звуком: голосні та приголосні!',
    };
  }

  const pickedVowels = shuffleWithRng(UKRAINIAN_VOWELS, rng).slice(0, vowelTarget);
  const pickedConsonants = shuffleWithRng(UKRAINIAN_CONSONANTS, rng).slice(0, consonantTarget);
  const cards: VowelConsonantCard[] = [
    ...pickedVowels.map((letter) => ({
      id: `vc-vowel-${letter}`,
      label: letter,
      letter,
      kind: 'vowel' as const,
    })),
    ...pickedConsonants.map((letter) => ({
      id: `vc-consonant-${letter}`,
      label: letter,
      letter,
      kind: 'consonant' as const,
    })),
  ];

  return {
    mode: 'letter',
    cards: shuffleWithRng(cards, rng),
    showColorHint: options.showColorHint,
    spokenPrompt: 'Розклади літери у два кошики: голосні та приголосні!',
  };
}

export function evaluateVowelConsonantPlacement(
  challenge: VowelConsonantChallenge,
  cardId: string,
  chosenBasket: SoundKind,
  alreadySortedIds: readonly string[]
): {
  correct: boolean;
  allDone: boolean;
  nextSortedIds: string[];
  message: string;
  spokenChunks: string[];
} {
  const card = challenge.cards.find((c) => c.id === cardId);
  if (!card) {
    return {
      correct: false,
      allDone: false,
      nextSortedIds: [...alreadySortedIds],
      message: 'Спочатку обери картку!',
      spokenChunks: [],
    };
  }

  if (alreadySortedIds.includes(cardId)) {
    const allDone = alreadySortedIds.length >= challenge.cards.length;
    return {
      correct: true,
      allDone,
      nextSortedIds: [...alreadySortedIds],
      message: '',
      spokenChunks: [],
    };
  }

  if (card.kind === chosenBasket) {
    const nextSortedIds = [...alreadySortedIds, cardId];
    const allDone = nextSortedIds.length >= challenge.cards.length;
    const basketName = chosenBasket === 'vowel' ? 'голосних' : 'приголосних';
    return {
      correct: true,
      allDone,
      nextSortedIds,
      message: allDone
        ? 'Чудово! Усі картки розкладено по своїх кошиках!'
        : `Правильно! «${card.label}» — у кошик ${basketName}!`,
      spokenChunks: allDone
        ? ['Чудово!', 'Усі картки на своїх місцях!']
        : ['Правильно!'],
    };
  }

  const isVowel = card.kind === 'vowel';
  return {
    correct: false,
    allDone: false,
    nextSortedIds: [...alreadySortedIds],
    message: isVowel
      ? challenge.mode === 'word'
        ? `Слово «${card.label}» починається на співочий голосний «${card.letter}» — спробуй інший кошик!`
        : `Літера «${card.letter}» тягнеться і співається — це голосний звук!`
      : challenge.mode === 'word'
        ? `У слові «${card.label}» перший звук «${card.letter}» не тягнеться — це приголосний!`
        : `Літера «${card.letter}» не співається — спробуй кошик приголосних!`,
    spokenChunks: [
      isVowel ? 'Цей звук співається!' : 'Цей звук приголосний.',
      'Спробуй інший кошик!',
    ],
  };
}


