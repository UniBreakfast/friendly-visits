import {
  AnimalId,
  GiftVisualId,
  RETURN_GIFT_NAMES,
  getAnimalById,
  getTreatById,
  inflectByGender,
} from './data';

export type SyllableTargetKind = 'house' | 'guest' | 'host' | 'treat' | 'return_gift';

export const SYLLABLE_TARGET_KINDS: readonly SyllableTargetKind[] = [
  'house',
  'guest',
  'host',
  'treat',
  'return_gift',
] as const;

export interface SyllableTile {
  id: string;
  text: string;
}

export interface SyllableChallenge {
  kind: SyllableTargetKind;
  displayTitle: string;
  questionText: string;
  spokenPrompt: string;
  spokenSuccess: string;
  wordGroups: string[][];
  flatSyllables: string[];
  tiles: SyllableTile[];
}

/** Full animal names (animal.name), grouped by word -> syllables */
export const ANIMAL_SYLLABLES: Record<AnimalId, string[][]> = {
  bunny: [['Зай', 'чик'], ['Ву', 'хань']],
  bear: [['Вед', 'ме', 'дик'], ['Топ', 'тиж', 'ко']],
  fox: [['Ли', 'сич', 'ка'], ['Сес', 'трич', 'ка']],
  hedgehog: [['Ї', 'жа', 'чок'], ['Ко', 'люч', 'ка']],
  squirrel: [['Бі', 'лоч', 'ка'], ['Пух', 'наст', 'ка']],
  owl: [['Со', 'ве', 'ня'], ['Муд', 'рик']],
  mouse: [['Миш', 'ка'], ['Кри', 'хіт', 'ка']],
  badger: [['Бор', 'су', 'чок'], ['Ти', 'хон']],
  deer: [['О', 'ле', 'нят', 'ко'], ['Про', 'мін', 'чик']],
};

/** Full cottage names (animal.houseName), grouped by word -> syllables */
export const HOUSE_SYLLABLES: Record<AnimalId, string[][]> = {
  bunny: [['Со', 'няч', 'на'], ['нір', 'ка']],
  bear: [['Ме', 'до', 'ва'], ['ха', 'тин', 'ка']],
  fox: [['Я', 'гід', 'на'], ['га', 'ля', 'ви', 'на']],
  hedgehog: [['Яб', 'луч', 'ний'], ['пе', 'ньок']],
  squirrel: [['Дуп', 'ло'], ['на'], ['ду', 'бі']],
  owl: [['Зо', 'ря', 'на'], ['ве', 'жа']],
  mouse: [['Сир', 'на'], ['ко', 'мір', 'ка']],
  badger: [['Мо', 'хо', 'ва'], ['о', 'се', 'ля']],
  deer: [['Світ', 'ла'], ['по', 'ля', 'на']],
};

/** Full treat titles brought to the host (treat.giftTitle), grouped by word -> syllables */
export const TREAT_SYLLABLES: Record<GiftVisualId, string[][]> = {
  carrot: [['Сві', 'жі'], ['мор', 'квин', 'ки']],
  honey: [['За', 'паш', 'ний'], ['ме', 'док']],
  berry: [['Лі', 'со', 'ві'], ['су', 'ни', 'ці']],
  apple: [['Смач', 'ні'], ['яб', 'луч', 'ка']],
  nut: [['Зо', 'ло', 'ті'], ['жо', 'лу', 'ді']],
  donut: [['Теп', 'лі'], ['буб', 'ли', 'ки']],
  bell: [['Ве', 'се', 'лий'], ['дзві', 'но', 'чок']],
  book: [['Кни', 'жеч', 'ка'], ['ка', 'зок']],
  star: [['Ся', 'ю', 'ча'], ['зі', 'роч', 'ка']],
  balloon: [['По', 'віт', 'ря', 'на'], ['куль', 'ка']],
  lantern: [['Ча', 'рів', 'ний'], ['ліх', 'та', 'рик']],
  scarf: [['За', 'тиш', 'ний'], ['шар', 'фик']],
  cheese: [['За', 'паш', 'ний'], ['си', 'рок']],
  cake: [['Свят', 'ко', 'вий'], ['тор', 'тик']],
  candy: [['Ме', 'до', 'ва'], ['цу', 'кер', 'ка']],
  teapot: [['Бла', 'кит', 'ний'], ['чай', 'ни', 'чок']],
  mitten: [['Теп', 'лі'], ['ру', 'ка', 'вич', 'ки']],
  necklace: [['Яс', 'кра', 'ве'], ['на', 'мис', 'то']],
  cabbage: [['Сві', 'жа'], ['ка', 'пуст', 'ка']],
  raspberry: [['Сві', 'жа'], ['ма', 'лин', 'ка']],
  pie: [['Ру', 'м’я', 'ний'], ['пи', 'рі', 'жок']],
  pear: [['Со', 'ко', 'ви', 'та'], ['груш', 'ка']],
  hazelnut: [['Лі', 'со', 'вий'], ['го', 'рі', 'шок']],
  cookie: [['Хруст', 'ке'], ['пе', 'чи', 'во']],
  bun: [['Пух', 'ка'], ['бу', 'лоч', 'ка']],
  cocoa: [['Теп', 'ле'], ['ка', 'ка', 'о']],
  cherry: [['Стиг', 'ла'], ['ви', 'шень', 'ка']],
  music_box: [['Му', 'зич', 'на'], ['скринь', 'ка']],
  kite: [['По', 'віт', 'ря', 'ний'], ['змій']],
  pinwheel: [['Ве', 'се', 'лий'], ['віт', 'ря', 'чок']],
  wreath: [['Квіт', 'ко', 'вий'], ['ві', 'но', 'чок']],
  umbrella: [['Ве', 'сел', 'ко', 'ва'], ['па', 'ра', 'соль', 'ка']],
  compass: [['Лі', 'со', 'вий'], ['ком', 'пас']],
  paints: [['Яс', 'кра', 'ві'], ['фар', 'би']],
  pencil: [['Ча', 'рів', 'ний'], ['о', 'лі', 'вець']],
  tulip: [['Вес', 'ня', 'ний'], ['тюль', 'пан']],
  yoyo: [['Ве', 'се', 'ле'], ['йо', 'йо']],
  cap: [['Теп', 'ла'], ['ша', 'поч', 'ка']],
  boots: [['Каз', 'ко', 'вий'], ['чо', 'бі', 'ток']],
  sled: [['Де', 'ре', 'в’я', 'ні'], ['сан', 'ча', 'та']],
  rainbow: [['Ве', 'сел', 'ко', 'вий'], ['ма', 'лю', 'нок']],
  icecream: [['Мо', 'ро', 'зи', 'во'], ['ес', 'кі', 'мо']],
  toy: [['Лі', 'со', 'ва'], ['іг', 'раш', 'ка']],
  apricot: [['Со', 'няч', 'ний'], ['аб', 'ри', 'кос']],
  banana: [['Стиг', 'лий'], ['ба', 'нан']],
  drum: [['Дзвін', 'кий'], ['ба', 'ра', 'бан']],
  bicycle: [['Ве', 'се', 'лий'], ['ве', 'ло', 'си', 'пед']],
  guitar: [['Дзвін', 'ка'], ['гі', 'та', 'ра']],
  jam: [['Я', 'гід', 'ний'], ['джем']],
  cranberry: [['Стиг', 'ла'], ['жу', 'рав', 'ли', 'на']],
  jelly: [['Аб', 'ри', 'ко', 'со', 'ве'], ['же', 'ле']],
  notebook: [['Гар', 'ний'], ['зо', 'шит']],
  fig: [['Ту', 'рець', 'кий'], ['ін', 'жир']],
  cupcake: [['Свят', 'ко', 'вий'], ['кек', 'сик']],
  boat: [['Де', 'ре', 'в’я', 'ний'], ['ко', 'раб', 'лик']],
  spoon: [['Сріб', 'на'], ['лож', 'ка']],
  lollipop: [['Кис', 'лий'], ['льо', 'дя', 'ник']],
  ball: [['Ве', 'се', 'лий'], ['м’я', 'чик']],
  cone_icecream: [['Верш', 'ко', 'ве'], ['мо', 'ро', 'зи', 'во']],
  nightlight: [['Мі', 'сяч', 'ний'], ['ніч', 'ник']],
  blackberry: [['Лі', 'со', 'ва'], ['о', 'жи', 'на']],
  glasses: [['Гар', 'ні'], ['о', 'ку', 'ля', 'ри']],
  pillow: [['М’я', 'ка'], ['по', 'душ', 'ка']],
  daisy: [['Ніж', 'на'], ['ро', 'маш', 'ка']],
  rocket: [['Іг', 'раш', 'ко', 'ва'], ['ра', 'ке', 'та']],
  sopilka: [['Де', 'ре', 'в’я', 'на'], ['со', 'піл', 'ка']],
  rose: [['Ніж', 'на'], ['тро', 'ян', 'да']],
  plate: [['Свят', 'ко', 'ва'], ['та', 'ріл', 'ка']],
  ukulele: [['Ве', 'се', 'ле'], ['у', 'ку', 'ле', 'ле']],
  date_fruit: [['Су', 'ше', 'ний'], ['фі', 'нік']],
  flute: [['Сріб', 'ляс', 'та'], ['флей', 'та']],
  kerchief: [['Квіт', 'ко', 'ва'], ['хус', 'тин', 'ка']],
  teacup: [['Свят', 'ко', 'ва'], ['чаш', 'ка']],
  blueberry: [['Стиг', 'ла'], ['чор', 'ни', 'ця']],
  chocolate: [['Мо', 'лоч', 'ний'], ['шо', 'ко', 'лад']],
  sock: [['Теп', 'ла'], ['шкар', 'пет', 'ка']],
  birdhouse: [['Де', 'ре', 'в’я', 'на'], ['шпа', 'ків', 'ня']],
  ring: [['Зо', 'ло', 'те'], ['кіль', 'це']],
  forest_berry: [['Стиг', 'ла'], ['я', 'го', 'да']],
};

/** Full return-gift titles from the host (RETURN_GIFT_NAMES[id]), overriding entries that differ from giftTitle */
export const RETURN_GIFT_SYLLABLES: Record<GiftVisualId, string[][]> = {
  ...TREAT_SYLLABLES,
  carrot: [['Смач', 'на'], ['мор', 'квин', 'ка']],
  honey: [['Квіт', 'ко', 'вий'], ['ме', 'док']],
  berry: [['Ко', 'шик'], ['су', 'ниць']],
  apple: [['Ме', 'до', 'ве'], ['яб', 'луч', 'ко']],
  donut: [['Хруст', 'кий'], ['буб', 'лик']],
  bell: [['Дзвін', 'кий'], ['дзві', 'но', 'чок']],
  star: [['Ча', 'рів', 'на'], ['зі', 'роч', 'ка']],
  lantern: [['Теп', 'лий'], ['ліх', 'та', 'рик']],
  scarf: [['Пух', 'нас', 'тий'], ['шар', 'фик']],
};

const DISTRACTOR_SYLLABLE_POOL: readonly string[] = [
  'МА',
  'ЛА',
  'СО',
  'НО',
  'РЕ',
  'ТУ',
  'ПА',
  'КІ',
  'ДА',
  'БО',
  'ВУ',
  'ГА',
  'ЗІ',
  'ЛИ',
  'МО',
  'НА',
  'ПІ',
  'РА',
  'СИ',
  'ТО',
  'ША',
  'ЧЕ',
  'КО',
  'ЛО',
  'БУ',
  'ВЕ',
  'ДИ',
  'ЖУ',
  'НІ',
  'РУ',
  'ТЕ',
  'ХА',
];

function upperUk(text: string): string {
  return text.toLocaleUpperCase('uk');
}

function shuffleArray<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function shuffleAvoidingSolvedOrder(items: readonly string[], rng: () => number): string[] {
  if (items.length <= 1) return [...items];
  const shuffled = shuffleArray(items, rng);
  const isSolved = shuffled.every((val, idx) => val === items[idx]);
  if (isSolved) {
    const copy = [...shuffled];
    const lastIdx = copy.length - 1;
    if (copy[0] !== copy[lastIdx]) {
      [copy[0], copy[lastIdx]] = [copy[lastIdx], copy[0]];
      return copy;
    }
    const swapIdx = copy.findIndex((val) => val !== copy[0]);
    if (swapIdx > 0) {
      [copy[0], copy[swapIdx]] = [copy[swapIdx], copy[0]];
    }
    return copy;
  }
  return shuffled;
}

export function createSyllableChallenge(
  guestId: AnimalId,
  hostId: AnimalId,
  treatId: GiftVisualId,
  returnGiftVisual: GiftVisualId,
  rng: () => number = Math.random,
  forcedKind?: SyllableTargetKind,
  distractorCountOverride?: number
): SyllableChallenge {
  const guest = getAnimalById(guestId);
  const host = getAnimalById(hostId);
  const treat = getTreatById(treatId);
  const kind: SyllableTargetKind =
    forcedKind ??
    SYLLABLE_TARGET_KINDS[Math.floor(rng() * SYLLABLE_TARGET_KINDS.length)] ??
    'house';

  let rawGroups: string[][];
  let displayTitle: string;
  let questionText: string;
  let spokenPrompt: string;
  let spokenSuccess: string;

  switch (kind) {
    case 'house': {
      rawGroups = HOUSE_SYLLABLES[hostId];
      displayTitle = host.houseName;
      questionText = `Як називається хатинка ${host.genitiveName}?`;
      spokenPrompt = `Додай склади, щоб утворилася повна назва хатинки ${host.genitiveName}: ${displayTitle}!`;
      spokenSuccess = `Чудово! Це ${displayTitle}!`;
      break;
    }
    case 'guest': {
      rawGroups = ANIMAL_SYLLABLES[guestId];
      displayTitle = guest.name;
      questionText = 'Як повністю звати нашого гостя?';
      spokenPrompt = `Додай склади, щоб утворилося повне ім’я гостя: ${displayTitle}!`;
      spokenSuccess = `Молодець! Це ${displayTitle}!`;
      break;
    }
    case 'host': {
      rawGroups = ANIMAL_SYLLABLES[hostId];
      displayTitle = host.name;
      questionText = `Як повністю звати ${inflectByGender(host.gender, { m: 'господаря', f: 'господиню', n: 'господаря' })} хатинки?`;
      spokenPrompt = `Додай склади, щоб утворилося повне ім’я ${inflectByGender(host.gender, { m: 'господаря', f: 'господині', n: 'господаря' })}: ${displayTitle}!`;
      spokenSuccess = `Правильно! Це ${displayTitle}!`;
      break;
    }
    case 'treat': {
      rawGroups = TREAT_SYLLABLES[treatId];
      displayTitle = treat.giftTitle;
      questionText = `Який гостинець ми несемо ${host.dativeName}?`;
      spokenPrompt = `Додай склади, щоб утворилася повна назва гостинця: ${displayTitle}!`;
      spokenSuccess = `Супер! Це ${displayTitle}!`;
      break;
    }
    case 'return_gift': {
      rawGroups = RETURN_GIFT_SYLLABLES[returnGiftVisual];
      displayTitle = RETURN_GIFT_NAMES[returnGiftVisual];
      const prepWord = inflectByGender(host.gender, {
        m: 'приготував',
        f: 'приготувала',
        n: 'приготувало',
      });
      questionText = `Який подарунок ${prepWord} ${host.shortName}?`;
      spokenPrompt = `Додай склади, щоб утворилася повна назва подарунка від ${host.genitiveName}: ${displayTitle}!`;
      spokenSuccess = `Ура! Це ${displayTitle}!`;
      break;
    }
  }

  const wordGroups = rawGroups.map((word) => word.map(upperUk));
  const flatSyllables = wordGroups.flat();

  // Add gentle distractor syllables only for shorter phrases by default so the board stays clean
  const autoDistractorCount =
    flatSyllables.length <= 3 ? 2 : flatSyllables.length <= 5 ? 1 : 0;
  const distractorCount =
    typeof distractorCountOverride === 'number' && Number.isFinite(distractorCountOverride)
      ? Math.max(0, Math.min(DISTRACTOR_SYLLABLE_POOL.length, Math.round(distractorCountOverride)))
      : autoDistractorCount;
  const usedSet = new Set(flatSyllables);
  const distractors = shuffleArray(
    DISTRACTOR_SYLLABLE_POOL.filter((s) => !usedSet.has(s)),
    rng
  ).slice(0, distractorCount);

  const combined = [...flatSyllables, ...distractors];
  const orderedTexts = shuffleAvoidingSolvedOrder(combined, rng);
  const tiles: SyllableTile[] = orderedTexts.map((text, idx) => ({
    id: `syl-${idx}`,
    text,
  }));

  return {
    kind,
    displayTitle,
    questionText,
    spokenPrompt,
    spokenSuccess,
    wordGroups,
    flatSyllables,
    tiles,
  };
}

export interface SyllableTapEvaluation {
  accepted: boolean;
  completed: boolean;
  nextPlacedIds: string[];
  message: string;
}

export function evaluateSyllableTap(
  challenge: SyllableChallenge,
  placedTileIds: readonly string[],
  tappedTileId: string
): SyllableTapEvaluation {
  if (placedTileIds.includes(tappedTileId)) {
    return {
      accepted: false,
      completed: false,
      nextPlacedIds: [...placedTileIds],
      message: '',
    };
  }
  const tile = challenge.tiles.find((t) => t.id === tappedTileId);
  if (!tile) {
    return {
      accepted: false,
      completed: false,
      nextPlacedIds: [...placedTileIds],
      message: '',
    };
  }

  const expected = challenge.flatSyllables[placedTileIds.length];
  if (expected === undefined) {
    return {
      accepted: false,
      completed: true,
      nextPlacedIds: [...placedTileIds],
      message: '',
    };
  }

  if (tile.text === expected) {
    const nextPlacedIds = [...placedTileIds, tile.id];
    const completed = nextPlacedIds.length >= challenge.flatSyllables.length;
    return {
      accepted: true,
      completed,
      nextPlacedIds,
      message: completed ? challenge.spokenSuccess : `Так! ${tile.text}!`,
    };
  }

  return {
    accepted: false,
    completed: false,
    nextPlacedIds: [...placedTileIds],
    message: `Це склад «${tile.text}». Спробуй інший склад!`,
  };
}
