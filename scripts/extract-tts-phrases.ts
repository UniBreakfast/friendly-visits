import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  ANIMALS,
  RETURN_GIFT_NAMES,
  TREATS,
  UKRAINIAN_ALPHABET,
  getLetterVariants,
  getTreatById,
  inflectByGender,
} from '../src/game/data';
import {
  getCelebrateSpeechChunks,
  getLetterMatchMode,
  selectUkrainianPluralForm,
  wordContainsLetter,
} from '../src/game/engine';
import { ODD_ONE_OUT_CATEGORIES } from '../src/game/logicTasks';
import { spokenLetterLabel, spokenNumberLabel } from '../src/utils/sound';
import { normalizeTtsKey } from '../src/utils/ttsManifest';

function hashTtsKey(key: string): string {
  return crypto.createHash('sha1').update(key, 'utf8').digest('hex').slice(0, 12);
}

interface PhraseEntry {
  key: string;
  displayText: string;
  file: string;
  category: string;
}

const collected = new Map<string, PhraseEntry>();

function add(raw: string, category: string) {
  const cleanDisplay = raw.replace(/\u0301/g, '').replace(/\s+/g, ' ').trim();
  const key = normalizeTtsKey(raw);
  if (!key || collected.has(key)) return;
  collected.set(key, {
    key,
    displayText: cleanDisplay,
    file: `${hashTtsKey(key)}.mp3`,
    category,
  });
}

/** Mirror soundEngine.speakUk(string) splitting so keys match runtime lookups exactly. */
function addSplitString(raw: string, category: string) {
  const parts = raw
    .split(/[.!?;·—]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  for (const p of parts) add(p, category);
}

function addAll(list: readonly string[], category: string) {
  for (const item of list) add(item, category);
}

// 1. Fixed UI & VisitFlow prompts / praises (arrays passed directly to speakUk)
addAll(
  [
    'Привіт! Завітаймо у гості!',
    'Запам’ятай запрошення!',
    'Запам’ятай!',
    'Яку літеру ми запам’ятали на листівочці?',
    'Знайди дві картинки на літеру з листівочки!',
    'Знайди три картинки на літеру з листівочки!',
    'Знайди дві картинки, у словах яких є м’який знак!',
    'Знайди три картинки, у словах яких є м’який знак!',
    'Знайди дві картинки, у словах яких є літера И!',
    'Знайди три картинки, у словах яких є літера И!',
    'Чудово!',
    'Молодець!',
    'Ура!',
    'Правильно!',
    'Супер!',
    'Спробуй згадати літеру з листівочки!',
    'А тепер поклади у кошик потрібну кількість подарунків!',
    'Постукай у двері',
    'Обери число з листівочки',
    'щоб відчинити двері!',
    'Порахуй частування і прибери зайві числа!',
    'Порахуй частування і вибери потрібне число!',
    'Яка перша літера?',
    'Порахуй, скільки їх!',
    'Усі малюнки з м’яким знаком знайдено!',
    'Усі малюнки з літерою И знайдено!',
    'Шукаймо слова з м’яким знаком!',
    'Шукаймо слова з літерою И!',
    'М’який знак.',
    'Літера И.',
  ],
  'ui_fixed'
);

// Fixed messages passed as strings (split by speakUk)
for (const msg of [
  'Чудово! На столі залишилося тільки потрібне!',
  'Ця літера потрібна для гостя! Залиш на столі!',
  'Це число потрібне для гостя! Залиш на столі!',
  'Стіл чудово накрито до приходу гостя!',
  'Ой, це інша літера! Поглянь, на яку літеру починається частування!',
  'Ой, це інше число! Порахуй частування для гостя!',
  'Тук-тук! Двері відчиняються!',
  'Ой, забагато стуків! Трошки почекай і постукай знову.',
  'Постукай у двері рівно стільки разів і зачекай!',
]) {
  addSplitString(msg, 'ui_fixed');
}

// 2. All 33 Ukrainian letters & 99 alphabet words
for (const info of UKRAINIAN_ALPHABET) {
  const spokenLetter = spokenLetterLabel(info.letter);
  const words = getLetterVariants(info).map((v) => v.word);

  if (info.letter === 'Ь') {
    add('М’який знак.', 'letter');
  } else {
    add(`Літера ${spokenLetter}.`, 'letter');
  }
  add(`Це літера ${spokenLetter}.`, 'letter');

  if (getLetterMatchMode(info.letter) === 'starts_with') {
    add(`Усі малюнки на літеру ${spokenLetter} знайдено!`, 'letter');
    add(`Шукаймо слова на літеру ${spokenLetter}!`, 'letter');
  }

  for (const w of words) {
    add(w, 'word');
    add(`У слові ${w}.`, 'word');
    add(`Слово, ${w}.`, 'word');
    if (getLetterMatchMode(info.letter) === 'starts_with') {
      add(`Це ${w}, на літеру ${spokenLetter}.`, 'word_hint');
    }
    if (!wordContainsLetter(w, 'Ь')) {
      add(`У слові ${w} немає м’якого знака.`, 'word_hint_contains');
    }
    if (!wordContainsLetter(w, 'И')) {
      add(`У слові ${w} немає літери И.`, 'word_hint_contains');
    }
  }
}

// 3. Numbers 0..10 (and split basket / door knock / host prep feedback)
for (let n = 0; n <= 10; n++) {
  addSplitString(`Зараз ${n}.`, 'basket');
  if (n === 0) continue;
  const numLabel = spokenNumberLabel(n);
  add(numLabel, 'number');
  add(`І число, ${numLabel}.`, 'number');
  add(`Це число ${numLabel}`, 'number');
  const knockWord = selectUkrainianPluralForm(n, ['раз', 'рази', 'разів']);
  add(`${numLabel} ${knockWord}!`, 'number');
  addSplitString(`Супер! У кошику рівно ${n}!`, 'basket');
  addSplitString(`Поклади ще ${n}!`, 'basket');
  addSplitString(`Трохи забагато! Забери ${n} з кошика.`, 'basket');
}

// 4. All 43 treats / return gifts + celebration / syllable phrases
for (const treat of TREATS) {
  add(treat.treatWord, 'treat');
  add(`Це ${treat.treatWord}! Прибери зайві літери!`, 'host_prep');
  add(`Це ${treat.treatWord}! Вибери потрібну літеру!`, 'host_prep');
  add(`Додай склади, щоб утворилася повна назва гостинця: ${treat.giftTitle}!`, 'syllables');
  addSplitString(`Супер! Це ${treat.giftTitle}!`, 'syllables');
}

for (const giftTitle of Object.values(RETURN_GIFT_NAMES)) {
  add(`Це ${giftTitle.toLowerCase()}!`, 'celebrate_gift');
  addSplitString(`Ура! Це ${giftTitle}!`, 'syllables');
}

// 5. Animals, houses, favorite treats, visit pairs, and return-gift syllable prompts
for (const animal of ANIMALS) {
  const celebrateChunks = getCelebrateSpeechChunks(animal, 'музична скринька');
  addAll(celebrateChunks.slice(0, 3), 'celebrate');

  add(
    `Додай склади, щоб утворилася повна назва хатинки ${animal.genitiveName}: ${animal.houseName}!`,
    'syllables'
  );
  addSplitString(`Чудово! Це ${animal.houseName}!`, 'syllables');
  add(`Додай склади, щоб утворилося повне ім’я гостя: ${animal.name}!`, 'syllables');
  addSplitString(`Молодець! Це ${animal.name}!`, 'syllables');
  add(
    `Додай склади, щоб утворилося повне ім’я ${inflectByGender(animal.gender, {
      m: 'господаря',
      f: 'господині',
      n: 'господаря',
    })}: ${animal.name}!`,
    'syllables'
  );
  addSplitString(`Правильно! Це ${animal.name}!`, 'syllables');

  for (const favId of animal.favoriteTreatIds) {
    const favTreat = getTreatById(favId);
    add(`${animal.shortName} любить ${favTreat.accusativeTreatWord}.`, 'host_prep');
    add(`${animal.shortName} готує ${favTreat.accusativeGiftTitle}.`, 'host_prep');
  }

  for (const giftId of animal.returnGiftIds) {
    const title = RETURN_GIFT_NAMES[giftId];
    add(
      `Додай склади, щоб утворилася повна назва подарунка від ${animal.genitiveName}: ${title}!`,
      'syllables_gift'
    );
  }

  for (const other of ANIMALS) {
    if (other.id === animal.id) continue;
    add(`${animal.shortName} готує для ${other.genitiveName} улюблене частування!`, 'host_prep_pair');
    add(`${animal.shortName} накриває на стіл для ${other.genitiveName}!`, 'host_prep_pair');
  }
}

// 6. B1: Compare plates / signs
addAll(
  [
    'Порівняй кількість смаколиків! Обери потрібний знак!',
    'У кого більше смаколиків?',
    'У кого більше смаколиків? А може, порівну?',
    'У кого менше смаколиків?',
    'У кого менше смаколиків? А може, порівну?',
    'Спробуй ще раз!',
    'Порахуй смаколики на обох тарілках!',
  ],
  'compare'
);
for (let n = 1; n <= 10; n++) {
  add(`Порівну, по ${n}!`, 'compare');
  for (let m = 1; m <= 10; m++) {
    if (n > m) {
      add(`${n} більше ніж ${m}!`, 'compare');
    } else if (n < m) {
      add(`${n} менше ніж ${m}!`, 'compare');
    }
  }
}

// 7. B2: Missing number / neighbors
addAll(
  [
    'Яке число пропущене на доріжці? Зверни увагу на крок!',
    'Спробуй інше число!',
  ],
  'missing_number'
);
for (let a = 1; a <= 8; a++) {
  add(`Яке число стоїть між числами ${a} і ${a + 2}?`, 'missing_number');
}
for (let b = 2; b <= 9; b++) {
  add(`Яке число йде перед числом ${b}?`, 'missing_number');
  add(`Яке число йде після числа ${b}?`, 'missing_number');
}
for (let n = 1; n <= 10; n++) {
  add(`Це число ${n}!`, 'missing_number');
  add(`Це число ${n}.`, 'missing_number');
}

// 8. B3: Fair share
addAll(
  [
    'Поділи смаколики порівну на дві тарілки для друзів!',
    'Поділи смаколики порівну на дві тарілки для друзів! Зайве залиш на столі!',
    'Поділи смаколики порівну на три тарілки для друзів!',
    'Поділи смаколики порівну на три тарілки для друзів! Зайве залиш на столі!',
    'Ще не всі смаколики розділили!',
    'Поклади на тарілки порівну!',
    'На тарілках ще не порівну!',
    'Спробуй перекласти!',
  ],
  'fair_share'
);
for (let perPlate = 1; perPlate <= 6; perPlate++) {
  add(`Усі отримали порівну, по ${perPlate}!`, 'fair_share');
}
for (let perPlate = 1; perPlate <= 5; perPlate++) {
  for (let rem = 1; rem <= 2; rem++) {
    if (perPlate * 2 + rem <= 12) {
      add(`Кожному по ${perPlate}, і залишилось ${rem}!`, 'fair_share');
    }
  }
}

// 9. A3, A6, A7: Literacy tasks (syllable count, word anagram, read & match)
addAll(
  [
    'Плесни в долоні стільки разів, скільки складів у слові!',
    'Скільки складів у цьому слові? Обери число!',
    'Промов слово повільно!',
    'У цьому слові 1 склад!',
    'У цьому слові 2 склади!',
    'У цьому слові 3 склади!',
    'У цьому слові 4 склади!',
    'У цьому слові 5 складів!',
    'Склади слово з літер!',
    'Прочитай слово і знайди потрібну картинку!',
  ],
  'literacy'
);

// 10. A1, A2, A9: Missing letter, letter case, hear letter (+ standalone letter names)
addAll(
  [
    'Яка літера сховалася у слові?',
    'Збери всі пари великих і малих літер відповідно!',
    'Збери всі пари малих і великих літер відповідно!',
    'Знайди малу сестричку для цієї великої літери!',
    'Знайди велику сестричку для цієї малої літери!',
    'Усі пари знайдено!',
    'Послухай слово і знайди потрібну картинку!',
    'Послухай і знайди потрібну літеру!',
  ],
  'literacy_v2'
);
for (const info of UKRAINIAN_ALPHABET) {
  add(spokenLetterLabel(info.letter), 'letter_solo');
}

for (const animal of ANIMALS) {
  add(animal.shortName, 'animal');
}

// 11. A5: Vowel / consonant sorting
addAll(
  [
    'Розклади картинки за першим звуком: голосні та приголосні!',
    'Розклади літери у два кошики: голосні та приголосні!',
    'Усі картки на своїх місцях!',
    'Цей звук співається!',
    'Цей звук приголосний.',
    'Спробуй інший кошик!',
  ],
  'vowel_consonant'
);

// 12. B4: Add & subtract with treats
addAll(['Порахуй смаколики уважно!'], 'add_subtract');
for (let answer = 1; answer <= 10; answer++) {
  add(`Правильна відповідь — ${answer}!`, 'add_subtract');
}
for (let sum = 2; sum <= 10; sum++) {
  for (let first = 1; first < sum; first++) {
    const second = sum - first;
    add(`Було ${first}. Додали ще ${second}. Скільки стало разом?`, 'add_subtract');
  }
}
for (let first = 2; first <= 10; first++) {
  for (let second = 1; second < first; second++) {
    add(`Було ${first}. З’їли ${second}. Скільки залишилося?`, 'add_subtract');
  }
}

// 13. V1: Odd one out
addAll(
  [
    'Що тут зайве? Знайди картинку, яка не підходить до інших!',
    'Ця картинка підходить до інших!',
  ],
  'odd_one_out'
);
const alphabetWordsWithImages = new Set<string>();
for (const info of UKRAINIAN_ALPHABET) {
  for (const v of getLetterVariants(info)) {
    if (v.imageUrl) alphabetWordsWithImages.add(v.word);
  }
}
for (const category of ODD_ONE_OUT_CATEGORIES) {
  for (const intruderWord of category.intruderWords) {
    if (alphabetWordsWithImages.has(intruderWord)) {
      add(category.explanationFor(intruderWord), 'odd_one_out');
    }
  }
}

const outPath = path.resolve('scripts/tts-phrases.json');
const entries = Array.from(collected.values()).sort((a, b) =>
  a.category.localeCompare(b.category) || a.key.localeCompare(b.key, 'uk')
);

fs.writeFileSync(outPath, JSON.stringify(entries, null, 2), 'utf8');

const byCat: Record<string, number> = {};
for (const e of entries) {
  byCat[e.category] = (byCat[e.category] ?? 0) + 1;
}
console.log(`Extracted ${entries.length} unique game phrases -> ${outPath}`);
console.log('By category:', byCat);
