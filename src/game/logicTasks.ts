import { UKRAINIAN_ALPHABET, getLetterVariants } from './data';

export type OddOneOutDifficulty = 'simple' | 'property';

export interface OddOneOutCard {
  id: string;
  word: string;
  imageUrl: string;
  isOdd: boolean;
}

export interface OddOneOutChallenge {
  difficulty: OddOneOutDifficulty;
  categoryId: string;
  categoryLabel: string;
  explanation: string;
  cards: OddOneOutCard[];
  spokenPrompt: string;
}

export interface OddOneOutChallengeOptions {
  cardCount: 3 | 4 | 5;
  difficulty: OddOneOutDifficulty;
}

export interface LogicEvaluationResult {
  correct: boolean;
  message: string;
  spokenChunks: string[];
}

interface OddOneOutCategoryDef {
  id: string;
  label: string;
  difficulty: OddOneOutDifficulty;
  groupWords: readonly string[];
  intruderWords: readonly string[];
  explanationFor: (oddWord: string) => string;
}

export const ODD_ONE_OUT_CATEGORIES: readonly OddOneOutCategoryDef[] = [
  // Simple categories
  {
    id: 'fruits',
    label: 'фрукти та ягоди',
    difficulty: 'simple',
    groupWords: [
      'Апельсин', 'Ананас', 'Абрикос', 'Банан', 'Вишенька', 'Грушка',
      'Диня', 'Журавлина', 'Слива', 'Лимон', 'Інжир', 'Малинка',
      'Ожина', 'Суниці', 'Фінік', 'Чорниця', 'Яблучко',
    ],
    intruderWords: [
      'Зайчик', 'Ведмедик', 'Лисичка', 'Котик', 'Автобус', 'Трактор',
      'Книжка', 'Олівець', 'Шапка', 'Чобіток', 'Барабан', 'Гітара', 'Ромашка',
    ],
    explanationFor: (w) => `«${w}» — не фрукт і не ягода!`,
  },
  {
    id: 'vegetables',
    label: 'овочі',
    difficulty: 'simple',
    groupWords: [
      'Гарбуз', 'Капустка', 'Морква', 'Огірок', 'Редиска', 'Цибулька', 'Щавель',
    ],
    intruderWords: [
      'Тортик', 'Морозиво', 'Цукерка', 'Зайчик', 'Панда', 'Автобус',
      'Флейта', 'Книжка', 'Шарфик', 'М’ячик', 'Кораблик',
    ],
    explanationFor: (w) => `«${w}» — не овоч!`,
  },
  {
    id: 'animals',
    label: 'звірята',
    difficulty: 'simple',
    groupWords: [
      'Борсучок', 'Ведмедик', 'Вовчик', 'Єнот', 'Жабка', 'Жираф',
      'Зайчик', 'Зебра', 'Їжачок', 'Котик', 'Лисичка', 'Носоріг',
      'Оленятко', 'Панда', 'Слон', 'Тигр', 'Хом’як', 'Цуценя', 'Кінь',
    ],
    intruderWords: [
      'Апельсин', 'Яблучко', 'Банан', 'Морква', 'Тортик', 'Автобус',
      'Велосипед', 'Трактор', 'Книжка', 'Чашка', 'Чобіток', 'Ромашка',
    ],
    explanationFor: (w) => `«${w}» — не звірятко!`,
  },
  {
    id: 'birds',
    label: 'птахи',
    difficulty: 'simple',
    groupWords: [
      'Голуб', 'Ґава', 'Індик', 'Лебідь', 'Півень', 'Совеня', 'Фламінго', 'Щиглик',
    ],
    intruderWords: [
      'Рибка', 'Щука', 'Кит', 'Морква', 'Грушка', 'Автобус',
      'Чайник', 'Барабан', 'Шапка', 'Кексик', 'Олівець',
    ],
    explanationFor: (w) => `«${w}» — не птах!`,
  },
  {
    id: 'transport',
    label: 'транспорт',
    difficulty: 'simple',
    groupWords: [
      'Автобус', 'Велосипед', 'Екскаватор', 'Електричка', 'Кораблик', 'Ракета', 'Трактор', 'Човен',
    ],
    intruderWords: [
      'Банан', 'Яблучко', 'Грушка', 'Лисичка', 'Слон', 'Зебра',
      'Ромашка', 'Тюльпан', 'Печиво', 'Шапка', 'Чашка', 'Гітара',
    ],
    explanationFor: (w) => `«${w}» — не транспорт!`,
  },
  {
    id: 'sweets',
    label: 'солодощі та випічка',
    difficulty: 'simple',
    groupWords: [
      'Бублик', 'Булочка', 'Ескімо', 'Желе', 'Кексик', 'Льодяник',
      'Морозиво', 'Пиріжок', 'Печиво', 'Тортик', 'Цукерка', 'Шоколад',
    ],
    intruderWords: [
      'Морква', 'Огірок', 'Капустка', 'Ножиці', 'Олівець', 'Чобіток',
      'Слон', 'Автобус', 'Ложка', 'Гітара', 'Ромашка',
    ],
    explanationFor: (w) => `«${w}» — не солодощі й не випічка!`,
  },
  {
    id: 'flowers',
    label: 'рослини й квіти',
    difficulty: 'simple',
    groupWords: [
      'Дерево', 'Нарцис', 'Ромашка', 'Тюльпан', 'Фіалка', 'Троянда', 'Ялинка',
    ],
    intruderWords: [
      'Автобус', 'Трактор', 'Чайник', 'Чашка', 'Шапка', 'Рукавичка',
      'Котик', 'Зайчик', 'Печиво', 'Барабан', 'Книжка',
    ],
    explanationFor: (w) => `«${w}» — не рослина!`,
  },
  {
    id: 'clothes',
    label: 'одяг та речі для прогулянки',
    difficulty: 'simple',
    groupWords: [
      'Рукавичка', 'Хустинка', 'Чобіток', 'Шарфик', 'Шапка', 'Шкарпетка',
    ],
    intruderWords: [
      'Яблучко', 'Банан', 'Тортик', 'Совеня', 'Панда', 'Трактор',
      'Огірок', 'Книжка', 'Гітара', 'Чашка', 'Равлик',
    ],
    explanationFor: (w) => `«${w}» — не одяг!`,
  },
  {
    id: 'music',
    label: 'музичні інструменти',
    difficulty: 'simple',
    groupWords: [
      'Барабан', 'Гітара', 'Сопілка', 'Укулеле', 'Флейта',
    ],
    intruderWords: [
      'Апельсин', 'Морква', 'Чобіток', 'Огірок', 'Лисичка',
      'Трактор', 'Чайник', 'Цукерка', 'Ялинка', 'Зошит',
    ],
    explanationFor: (w) => `«${w}» — не музичний інструмент!`,
  },
  {
    id: 'dishes',
    label: 'посуд',
    difficulty: 'simple',
    groupWords: ['Ложка', 'Тарілка', 'Чайник', 'Чашка'],
    intruderWords: [
      'Яблучко', 'Шапка', 'Трактор', 'Зайчик', 'Книжка', 'М’ячик',
      'Тюльпан', 'Гітара', 'Олівець', 'Рукавичка',
    ],
    explanationFor: (w) => `«${w}» — не посуд!`,
  },

  // Property categories (slightly deeper reasoning)
  {
    id: 'flies',
    label: 'уміє літати',
    difficulty: 'property',
    groupWords: [
      'Бджілка', 'Голуб', 'Ґава', 'Лебідь', 'Метелик', 'Совеня', 'Щиглик', 'Ракета', 'Повітряна кулька',
    ],
    intruderWords: [
      'Зайчик', 'Ведмедик', 'Котик', 'Черепаха', 'Трактор', 'Диня', 'Книжка', 'Гарбуз', 'Огірок',
    ],
    explanationFor: (w) => `«${w}» не літає, а решта — піднімаються в небо!`,
  },
  {
    id: 'water',
    label: 'живе чи плаває у воді',
    difficulty: 'property',
    groupWords: [
      'Акула', 'Дельфін', 'Кит', 'Йорж', 'Рибка', 'Щука', 'Тюлень', 'Кораблик', 'Човен',
    ],
    intruderWords: [
      'Зайчик', 'Лисичка', 'Ведмедик', 'Жираф', 'Трактор', 'Велосипед', 'Шапка', 'Морква', 'Тюльпан',
    ],
    explanationFor: (w) => `«${w}» не пов’язане з водою!`,
  },
  {
    id: 'edible',
    label: 'їстівне',
    difficulty: 'property',
    groupWords: [
      'Апельсин', 'Банан', 'Грушка', 'Яблучко', 'Морква', 'Огірок',
      'Бублик', 'Кексик', 'Печиво', 'Тортик', 'Сир', 'Вишенька', 'Малинка',
    ],
    intruderWords: [
      'Книжка', 'Олівець', 'Ножиці', 'Ліхтарик', 'Зошит', 'М’ячик',
      'Чобіток', 'Парасолька', 'Ложка', 'Чайник', 'Шапка', 'Барабан',
    ],
    explanationFor: (w) => `«${w}» не їдять, а решта — їстівне!`,
  },
  {
    id: 'living',
    label: 'живі істоти',
    difficulty: 'property',
    groupWords: [
      'Зайчик', 'Ведмедик', 'Котик', 'Лисичка', 'Панда', 'Слон',
      'Голуб', 'Совеня', 'Бджілка', 'Метелик', 'Жук', 'Равлик', 'Рибка', 'Черепаха',
    ],
    intruderWords: [
      'Автобус', 'Трактор', 'Книжка', 'Олівець', 'Чайник', 'Чашка',
      'Барабан', 'Гітара', 'Шапка', 'Чобіток', 'М’ячик', 'Ліхтарик', 'Ложка',
    ],
    explanationFor: (w) => `«${w}» — неживий предмет, а решта — живі істоти!`,
  },
  {
    id: 'warm_clothes',
    label: 'теплі речі для холоду',
    difficulty: 'property',
    groupWords: [
      'Рукавичка', 'Шарфик', 'Шапка', 'Чобіток', 'Шкарпетка', 'Хустинка',
    ],
    intruderWords: [
      'Морозиво', 'Ескімо', 'Човен', 'Банан', 'Окуляри', 'Диня', 'Кораблик',
    ],
    explanationFor: (w) => `«${w}» — не тепла річ для холодної погоди!`,
  },
];

function shuffleWithRng<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildWordImageMap(): Map<string, string> {
  const map = new Map<string, string>();
  for (const letterInfo of UKRAINIAN_ALPHABET) {
    for (const v of getLetterVariants(letterInfo)) {
      if (!map.has(v.word) && v.imageUrl) {
        map.set(v.word, v.imageUrl);
      }
    }
  }
  return map;
}

const WORD_IMAGE_MAP = buildWordImageMap();

export function createOddOneOutChallenge(
  rng: () => number = Math.random,
  options: OddOneOutChallengeOptions
): OddOneOutChallenge {
  const safeCount: 3 | 4 | 5 =
    options.cardCount === 3 || options.cardCount === 5 ? options.cardCount : 4;
  const pool = ODD_ONE_OUT_CATEGORIES.filter((c) => c.difficulty === options.difficulty);
  const availablePool = pool.filter(
    (c) =>
      c.groupWords.filter((w) => WORD_IMAGE_MAP.has(w)).length >= safeCount - 1 &&
      c.intruderWords.some((w) => WORD_IMAGE_MAP.has(w))
  );
  const fallbackPool = ODD_ONE_OUT_CATEGORIES.filter(
    (c) =>
      c.groupWords.filter((w) => WORD_IMAGE_MAP.has(w)).length >= safeCount - 1 &&
      c.intruderWords.some((w) => WORD_IMAGE_MAP.has(w))
  );
  const chosenPool = availablePool.length > 0 ? availablePool : fallbackPool;
  const category =
    chosenPool[Math.floor(rng() * chosenPool.length)] ?? ODD_ONE_OUT_CATEGORIES[0];

  const validGroup = category.groupWords.filter((w) => WORD_IMAGE_MAP.has(w));
  const validIntruders = category.intruderWords.filter((w) => WORD_IMAGE_MAP.has(w));

  const pickedGroup = shuffleWithRng(validGroup, rng).slice(0, safeCount - 1);
  const oddWord =
    validIntruders[Math.floor(rng() * validIntruders.length)] ?? validIntruders[0];

  const rawCards: OddOneOutCard[] = [
    ...pickedGroup.map((word, idx) => ({
      id: `ooo-group-${idx}`,
      word,
      imageUrl: WORD_IMAGE_MAP.get(word) ?? '',
      isOdd: false,
    })),
    {
      id: 'ooo-odd',
      word: oddWord,
      imageUrl: WORD_IMAGE_MAP.get(oddWord) ?? '',
      isOdd: true,
    },
  ];

  return {
    difficulty: category.difficulty,
    categoryId: category.id,
    categoryLabel: category.label,
    explanation: category.explanationFor(oddWord),
    cards: shuffleWithRng(rawCards, rng),
    spokenPrompt: 'Що тут зайве? Знайди картинку, яка не підходить до інших!',
  };
}

export function evaluateOddOneOutChoice(
  challenge: OddOneOutChallenge,
  cardId: string
): LogicEvaluationResult {
  const chosen = challenge.cards.find((c) => c.id === cardId);
  if (!chosen) {
    return { correct: false, message: 'Обери одну з картинок!', spokenChunks: [] };
  }
  if (chosen.isOdd) {
    return {
      correct: true,
      message: `Молодець! ${challenge.explanation}`,
      spokenChunks: ['Молодець!', challenge.explanation],
    };
  }
  return {
    correct: false,
    message: `«${chosen.word}» підходить до групи «${challenge.categoryLabel}». Шукай зайву картинку!`,
    spokenChunks: ['Спробуй ще раз!', 'Ця картинка підходить до інших!'],
  };
}
