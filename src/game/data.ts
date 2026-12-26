export type GiftVisualId =
  | 'carrot'
  | 'honey'
  | 'berry'
  | 'apple'
  | 'nut'
  | 'donut'
  | 'bell'
  | 'book'
  | 'star'
  | 'balloon'
  | 'lantern'
  | 'scarf'
  | 'cheese'
  | 'cake'
  | 'candy'
  | 'teapot'
  | 'mitten'
  | 'necklace'
  | 'cabbage'
  | 'raspberry'
  | 'pie'
  | 'pear'
  | 'hazelnut'
  | 'cookie'
  | 'bun'
  | 'cocoa'
  | 'cherry'
  | 'music_box'
  | 'kite'
  | 'pinwheel'
  | 'wreath'
  | 'umbrella'
  | 'compass'
  | 'paints'
  | 'pencil'
  | 'tulip'
  | 'yoyo'
  | 'cap'
  | 'boots'
  | 'sled'
  | 'rainbow'
  | 'icecream'
  | 'toy';

export interface AlphabetWordVariant {
  word: string;
  spokenHint: string;
  visual: GiftVisualId;
  imageUrl: string;
}

export interface UkrainianLetterInfo {
  letter: string;
  word: string;
  spokenHint: string;
  visual: GiftVisualId;
  imageUrl: string;
  secondWord: AlphabetWordVariant;
  thirdWord: AlphabetWordVariant;
  tier: 'toddler' | 'explorer';
}

export const UKRAINIAN_ALPHABET: UkrainianLetterInfo[] = [
  {
    letter: 'А',
    word: 'Апельсин',
    spokenHint: 'А — Апельсин',
    visual: 'apple',
    imageUrl: '/src/assets/images/alphabet/a_1.webp',
    secondWord: { word: 'Ананас', spokenHint: 'А — Ананас', visual: 'apple', imageUrl: '/src/assets/images/alphabet/a_2.webp' },
    thirdWord: { word: 'Автобус', spokenHint: 'А — Автобус', visual: 'balloon', imageUrl: '/src/assets/images/alphabet/a_3.webp' },
    tier: 'toddler',
  },
  {
    letter: 'Б',
    word: 'Бублик',
    spokenHint: 'Б — Бублик',
    visual: 'donut',
    imageUrl: '/src/assets/images/items/donut.webp',
    secondWord: { word: 'Булочка', spokenHint: 'Б — Булочка', visual: 'bun', imageUrl: '/src/assets/images/items/bun.webp' },
    thirdWord: { word: 'Борсучок', spokenHint: 'Б — Борсучок', visual: 'cake', imageUrl: '/src/assets/images/animals/badger.webp' },
    tier: 'toddler',
  },
  {
    letter: 'В',
    word: 'Ведмедик',
    spokenHint: 'В — Ведмедик',
    visual: 'honey',
    imageUrl: '/src/assets/images/animals/bear.webp',
    secondWord: { word: 'Вишенька', spokenHint: 'В — Вишенька', visual: 'cherry', imageUrl: '/src/assets/images/items/cherry.webp' },
    thirdWord: { word: 'Веселка', spokenHint: 'В — Веселка', visual: 'star', imageUrl: '/src/assets/images/alphabet/v_3.webp' },
    tier: 'toddler',
  },
  {
    letter: 'Г',
    word: 'Грибочок',
    spokenHint: 'Г — Грибочок',
    visual: 'nut',
    imageUrl: '/src/assets/images/alphabet/g_1.webp',
    secondWord: { word: 'Грушка', spokenHint: 'Г — Грушка', visual: 'pear', imageUrl: '/src/assets/images/items/pear.webp' },
    thirdWord: { word: 'Горішок', spokenHint: 'Г — Горішок', visual: 'hazelnut', imageUrl: '/src/assets/images/items/hazelnut.webp' },
    tier: 'toddler',
  },
  {
    letter: 'Ґ',
    word: 'Ґудзик',
    spokenHint: 'Ґ — Ґудзик',
    visual: 'bell',
    imageUrl: '/src/assets/images/alphabet/ge_1.webp',
    secondWord: { word: 'Ґава', spokenHint: 'Ґ — Ґава', visual: 'bell', imageUrl: '/src/assets/images/alphabet/ge_2.webp' },
    thirdWord: { word: 'Ґринджоли', spokenHint: 'Ґ — Ґринджоли', visual: 'mitten', imageUrl: '/src/assets/images/alphabet/ge_3.webp' },
    tier: 'explorer',
  },
  {
    letter: 'Д',
    word: 'Дзвіночок',
    spokenHint: 'Д — Дзвіночок',
    visual: 'bell',
    imageUrl: '/src/assets/images/items/bell.webp',
    secondWord: { word: 'Диня', spokenHint: 'Д — Диня', visual: 'apple', imageUrl: '/src/assets/images/alphabet/d_2.webp' },
    thirdWord: { word: 'Дерево', spokenHint: 'Д — Дерево', visual: 'apple', imageUrl: '/src/assets/images/alphabet/d_3.webp' },
    tier: 'toddler',
  },
  {
    letter: 'Е',
    word: 'Ескімо',
    spokenHint: 'Е — Ескімо',
    visual: 'donut',
    imageUrl: '/src/assets/images/alphabet/e_1.webp',
    secondWord: { word: 'Екскаватор', spokenHint: 'Е — Екскаватор', visual: 'balloon', imageUrl: '/src/assets/images/alphabet/e_2.webp' },
    thirdWord: { word: 'Ельф', spokenHint: 'Е — Ельф', visual: 'star', imageUrl: '/src/assets/images/alphabet/e_3.webp' },
    tier: 'explorer',
  },
  {
    letter: 'Є',
    word: 'Єнот',
    spokenHint: 'Є — Єнот',
    visual: 'scarf',
    imageUrl: '/src/assets/images/alphabet/ye_1.webp',
    secondWord: { word: 'Єдиноріг', spokenHint: 'Є — Єдиноріг', visual: 'star', imageUrl: '/src/assets/images/alphabet/ye_2.webp' },
    thirdWord: { word: 'Єхидна', spokenHint: 'Є — Єхидна', visual: 'nut', imageUrl: '/src/assets/images/alphabet/ye_3.webp' },
    tier: 'explorer',
  },
  {
    letter: 'Ж',
    word: 'Жолудь',
    spokenHint: 'Ж — Жолудь',
    visual: 'nut',
    imageUrl: '/src/assets/images/items/nut.webp',
    secondWord: { word: 'Жабка', spokenHint: 'Ж — Жабка', visual: 'cabbage', imageUrl: '/src/assets/images/alphabet/zh_2.webp' },
    thirdWord: { word: 'Жираф', spokenHint: 'Ж — Жираф', visual: 'star', imageUrl: '/src/assets/images/alphabet/zh_3.webp' },
    tier: 'explorer',
  },
  {
    letter: 'З',
    word: 'Зірочка',
    spokenHint: 'З — Зірочка',
    visual: 'star',
    imageUrl: '/src/assets/images/items/star.webp',
    secondWord: { word: 'Зайчик', spokenHint: 'З — Зайчик', visual: 'carrot', imageUrl: '/src/assets/images/animals/bunny.webp' },
    thirdWord: { word: 'Зебра', spokenHint: 'З — Зебра', visual: 'scarf', imageUrl: '/src/assets/images/alphabet/z_3.webp' },
    tier: 'toddler',
  },
  {
    letter: 'И',
    word: 'Сир',
    spokenHint: 'И — у слові Сир',
    visual: 'cheese',
    imageUrl: '/src/assets/images/alphabet/y_1.webp',
    secondWord: { word: 'Кит', spokenHint: 'И — у слові Кит', visual: 'balloon', imageUrl: '/src/assets/images/alphabet/y_2.webp' },
    thirdWord: { word: 'Слива', spokenHint: 'И — у слові Слива', visual: 'cherry', imageUrl: '/src/assets/images/alphabet/y_3.webp' },
    tier: 'explorer',
  },
  {
    letter: 'І',
    word: 'Іграшка',
    spokenHint: 'І — Іграшка',
    visual: 'balloon',
    imageUrl: '/src/assets/images/alphabet/i_1.webp',
    secondWord: { word: 'Індик', spokenHint: 'І — Індик', visual: 'berry', imageUrl: '/src/assets/images/alphabet/i_2.webp' },
    thirdWord: { word: 'Ігуана', spokenHint: 'І — Ігуана', visual: 'cabbage', imageUrl: '/src/assets/images/alphabet/i_3.webp' },
    tier: 'explorer',
  },
  {
    letter: 'Ї',
    word: 'Їжачок',
    spokenHint: 'Ї — Їжачок',
    visual: 'apple',
    imageUrl: '/src/assets/images/animals/hedgehog.webp',
    secondWord: { word: 'Їжа', spokenHint: 'Ї — Їжа', visual: 'apple', imageUrl: '/src/assets/images/alphabet/yi_2.webp' },
    thirdWord: { word: 'Їжаченя', spokenHint: 'Ї — Їжаченя', visual: 'apple', imageUrl: '/src/assets/images/alphabet/yi_3.webp' },
    tier: 'explorer',
  },
  {
    letter: 'Й',
    word: 'Йогурт',
    spokenHint: 'Й — Йогурт',
    visual: 'honey',
    imageUrl: '/src/assets/images/alphabet/j_1.webp',
    secondWord: { word: 'Йо-йо', spokenHint: 'Й — Йо-йо', visual: 'balloon', imageUrl: '/src/assets/images/alphabet/j_2.webp' },
    thirdWord: { word: 'Йорж', spokenHint: 'Й — Йорж', visual: 'bell', imageUrl: '/src/assets/images/alphabet/j_3.webp' },
    tier: 'explorer',
  },
  {
    letter: 'К',
    word: 'Книжка',
    spokenHint: 'К — Книжка',
    visual: 'book',
    imageUrl: '/src/assets/images/items/book.webp',
    secondWord: { word: 'Капустка', spokenHint: 'К — Капустка', visual: 'cabbage', imageUrl: '/src/assets/images/items/cabbage.webp' },
    thirdWord: { word: 'Какао', spokenHint: 'К — Какао', visual: 'cocoa', imageUrl: '/src/assets/images/items/cocoa.webp' },
    tier: 'toddler',
  },
  {
    letter: 'Л',
    word: 'Ліхтарик',
    spokenHint: 'Л — Ліхтарик',
    visual: 'lantern',
    imageUrl: '/src/assets/images/items/lantern.webp',
    secondWord: { word: 'Лисичка', spokenHint: 'Л — Лисичка', visual: 'berry', imageUrl: '/src/assets/images/animals/fox.webp' },
    thirdWord: { word: 'Лимон', spokenHint: 'Л — Лимон', visual: 'pear', imageUrl: '/src/assets/images/alphabet/l_3.webp' },
    tier: 'toddler',
  },
  {
    letter: 'М',
    word: 'Морква',
    spokenHint: 'М — Морква',
    visual: 'carrot',
    imageUrl: '/src/assets/images/items/carrot.webp',
    secondWord: { word: 'Малинка', spokenHint: 'М — Малинка', visual: 'raspberry', imageUrl: '/src/assets/images/items/raspberry.webp' },
    thirdWord: { word: 'Медок', spokenHint: 'М — Медок', visual: 'honey', imageUrl: '/src/assets/images/items/honey.webp' },
    tier: 'toddler',
  },
  {
    letter: 'Н',
    word: 'Намисто',
    spokenHint: 'Н — Намисто',
    visual: 'necklace',
    imageUrl: '/src/assets/images/alphabet/n_1.webp',
    secondWord: { word: 'Носоріг', spokenHint: 'Н — Носоріг', visual: 'nut', imageUrl: '/src/assets/images/alphabet/n_2.webp' },
    thirdWord: { word: 'Нарцис', spokenHint: 'Н — Нарцис', visual: 'star', imageUrl: '/src/assets/images/alphabet/n_3.webp' },
    tier: 'explorer',
  },
  {
    letter: 'О',
    word: 'Олівець',
    spokenHint: 'О — Олівець',
    visual: 'book',
    imageUrl: '/src/assets/images/alphabet/o_1.webp',
    secondWord: { word: 'Огірок', spokenHint: 'О — Огірок', visual: 'cabbage', imageUrl: '/src/assets/images/alphabet/o_2.webp' },
    thirdWord: { word: 'Оленятко', spokenHint: 'О — Оленятко', visual: 'candy', imageUrl: '/src/assets/images/animals/deer.webp' },
    tier: 'toddler',
  },
  {
    letter: 'П',
    word: 'Повітряна кулька',
    spokenHint: 'П — Повітряна кулька',
    visual: 'balloon',
    imageUrl: '/src/assets/images/items/balloon.webp',
    secondWord: { word: 'Пиріжок', spokenHint: 'П — Пиріжок', visual: 'pie', imageUrl: '/src/assets/images/items/pie.webp' },
    thirdWord: { word: 'Печиво', spokenHint: 'П — Печиво', visual: 'cookie', imageUrl: '/src/assets/images/items/cookie.webp' },
    tier: 'toddler',
  },
  {
    letter: 'Р',
    word: 'Рукавичка',
    spokenHint: 'Р — Рукавичка',
    visual: 'mitten',
    imageUrl: '/src/assets/images/alphabet/r_1.webp',
    secondWord: { word: 'Рибка', spokenHint: 'Р — Рибка', visual: 'star', imageUrl: '/src/assets/images/alphabet/r_2.webp' },
    thirdWord: { word: 'Равлик', spokenHint: 'Р — Равлик', visual: 'berry', imageUrl: '/src/assets/images/alphabet/r_3.webp' },
    tier: 'explorer',
  },
  {
    letter: 'С',
    word: 'Суниці',
    spokenHint: 'С — Суниці',
    visual: 'berry',
    imageUrl: '/src/assets/images/items/berry.webp',
    secondWord: { word: 'Сонечко', spokenHint: 'С — Сонечко', visual: 'star', imageUrl: '/src/assets/images/alphabet/s_2.webp' },
    thirdWord: { word: 'Совеня', spokenHint: 'С — Совеня', visual: 'book', imageUrl: '/src/assets/images/animals/owl.webp' },
    tier: 'toddler',
  },
  {
    letter: 'Т',
    word: 'Тортик',
    spokenHint: 'Т — Тортик',
    visual: 'cake',
    imageUrl: '/src/assets/images/alphabet/t_1.webp',
    secondWord: { word: 'Тюльпан', spokenHint: 'Т — Тюльпан', visual: 'berry', imageUrl: '/src/assets/images/alphabet/t_2.webp' },
    thirdWord: { word: 'Трактор', spokenHint: 'Т — Трактор', visual: 'bell', imageUrl: '/src/assets/images/alphabet/t_3.webp' },
    tier: 'explorer',
  },
  {
    letter: 'У',
    word: 'Удав',
    spokenHint: 'У — Удав',
    visual: 'star',
    imageUrl: '/src/assets/images/alphabet/u_1.webp',
    secondWord: { word: 'Узвар', spokenHint: 'У — Узвар', visual: 'cocoa', imageUrl: '/src/assets/images/alphabet/u_2.webp' },
    thirdWord: { word: 'Усмішка', spokenHint: 'У — Усмішка', visual: 'star', imageUrl: '/src/assets/images/alphabet/u_3.webp' },
    tier: 'toddler',
  },
  {
    letter: 'Ф',
    word: 'Фарби',
    spokenHint: 'Ф — Фарби',
    visual: 'balloon',
    imageUrl: '/src/assets/images/alphabet/f_1.webp',
    secondWord: { word: 'Фламінго', spokenHint: 'Ф — Фламінго', visual: 'berry', imageUrl: '/src/assets/images/alphabet/f_2.webp' },
    thirdWord: { word: 'Фіалка', spokenHint: 'Ф — Фіалка', visual: 'berry', imageUrl: '/src/assets/images/alphabet/f_3.webp' },
    tier: 'explorer',
  },
  {
    letter: 'Х',
    word: 'Хлібчик',
    spokenHint: 'Х — Хлібчик',
    visual: 'donut',
    imageUrl: '/src/assets/images/alphabet/kh_1.webp',
    secondWord: { word: 'Хатинка', spokenHint: 'Х — Хатинка', visual: 'lantern', imageUrl: '/src/assets/images/cottages/bunny.webp' },
    thirdWord: { word: 'Хмарка', spokenHint: 'Х — Хмарка', visual: 'balloon', imageUrl: '/src/assets/images/alphabet/kh_3.webp' },
    tier: 'explorer',
  },
  {
    letter: 'Ц',
    word: 'Цукерка',
    spokenHint: 'Ц — Цукерка',
    visual: 'candy',
    imageUrl: '/src/assets/images/alphabet/ts_1.webp',
    secondWord: { word: 'Цуценя', spokenHint: 'Ц — Цуценя', visual: 'nut', imageUrl: '/src/assets/images/alphabet/ts_2.webp' },
    thirdWord: { word: 'Цирк', spokenHint: 'Ц — Цирк', visual: 'balloon', imageUrl: '/src/assets/images/alphabet/ts_3.webp' },
    tier: 'explorer',
  },
  {
    letter: 'Ч',
    word: 'Чайник',
    spokenHint: 'Ч — Чайник',
    visual: 'teapot',
    imageUrl: '/src/assets/images/alphabet/ch_1.webp',
    secondWord: { word: 'Черепаха', spokenHint: 'Ч — Черепаха', visual: 'cabbage', imageUrl: '/src/assets/images/alphabet/ch_2.webp' },
    thirdWord: { word: 'Чобіток', spokenHint: 'Ч — Чобіток', visual: 'mitten', imageUrl: '/src/assets/images/alphabet/ch_3.webp' },
    tier: 'explorer',
  },
  {
    letter: 'Ш',
    word: 'Шарфик',
    spokenHint: 'Ш — Шарфик',
    visual: 'scarf',
    imageUrl: '/src/assets/images/items/scarf.webp',
    secondWord: { word: 'Шишка', spokenHint: 'Ш — Шишка', visual: 'nut', imageUrl: '/src/assets/images/alphabet/sh_2.webp' },
    thirdWord: { word: 'Шапка', spokenHint: 'Ш — Шапка', visual: 'scarf', imageUrl: '/src/assets/images/alphabet/sh_3.webp' },
    tier: 'explorer',
  },
  {
    letter: 'Щ',
    word: 'Щітка',
    spokenHint: 'Щ — Щітка',
    visual: 'book',
    imageUrl: '/src/assets/images/alphabet/shch_1.webp',
    secondWord: { word: 'Щиглик', spokenHint: 'Щ — Щиглик', visual: 'bell', imageUrl: '/src/assets/images/alphabet/shch_2.webp' },
    thirdWord: { word: 'Щука', spokenHint: 'Щ — Щука', visual: 'star', imageUrl: '/src/assets/images/alphabet/shch_3.webp' },
    tier: 'explorer',
  },
  {
    letter: 'Ь',
    word: 'Кінь',
    spokenHint: 'М’який знак — у слові Кінь',
    visual: 'bell',
    imageUrl: '/src/assets/images/alphabet/soft_1.webp',
    secondWord: { word: 'Півень', spokenHint: 'М’який знак — у слові Півень', visual: 'star', imageUrl: '/src/assets/images/alphabet/soft_2.webp' },
    thirdWord: { word: 'Тюлень', spokenHint: 'М’який знак — у слові Тюлень', visual: 'star', imageUrl: '/src/assets/images/alphabet/soft_3.webp' },
    tier: 'explorer',
  },
  {
    letter: 'Ю',
    word: 'Юшка',
    spokenHint: 'Ю — Юшка',
    visual: 'honey',
    imageUrl: '/src/assets/images/alphabet/yu_1.webp',
    secondWord: { word: 'Юрта', spokenHint: 'Ю — Юрта', visual: 'lantern', imageUrl: '/src/assets/images/alphabet/yu_2.webp' },
    thirdWord: { word: 'Юнга', spokenHint: 'Ю — Юнга', visual: 'scarf', imageUrl: '/src/assets/images/alphabet/yu_3.webp' },
    tier: 'explorer',
  },
  {
    letter: 'Я',
    word: 'Яблучко',
    spokenHint: 'Я — Яблучко',
    visual: 'apple',
    imageUrl: '/src/assets/images/items/apple.webp',
    secondWord: { word: 'Ялинка', spokenHint: 'Я — Ялинка', visual: 'apple', imageUrl: '/src/assets/images/alphabet/ya_2.webp' },
    thirdWord: { word: 'Ящірка', spokenHint: 'Я — Ящірка', visual: 'cabbage', imageUrl: '/src/assets/images/alphabet/ya_3.webp' },
    tier: 'toddler',
  },
];

export interface TreatDefinition {
  id: GiftVisualId;
  letter: string;
  treatWord: string;
  accusativeTreatWord: string;
  plurals: [string, string, string];
  giftTitle: string;
  accusativeGiftTitle: string;
}

export const TREATS: TreatDefinition[] = [
  { id: 'carrot', letter: 'М', treatWord: 'Морква', accusativeTreatWord: 'моркву', plurals: ['морквинка', 'морквинки', 'морквинок'], giftTitle: 'Свіжі морквинки', accusativeGiftTitle: 'свіжі морквинки' },
  { id: 'honey', letter: 'М', treatWord: 'Медок', accusativeTreatWord: 'медок', plurals: ['баночка меду', 'баночки меду', 'баночок меду'], giftTitle: 'Запашний медок', accusativeGiftTitle: 'запашний медок' },
  { id: 'berry', letter: 'С', treatWord: 'Суниці', accusativeTreatWord: 'суниці', plurals: ['ягідка суниці', 'ягідки суниці', 'ягідок суниць'], giftTitle: 'Лісові суниці', accusativeGiftTitle: 'лісові суниці' },
  { id: 'apple', letter: 'Я', treatWord: 'Яблучко', accusativeTreatWord: 'яблучко', plurals: ['яблучко', 'яблучка', 'яблучок'], giftTitle: 'Солодкі яблучка', accusativeGiftTitle: 'солодкі яблучка' },
  { id: 'nut', letter: 'Ж', treatWord: 'Жолудь', accusativeTreatWord: 'жолудь', plurals: ['жолудь', 'жолуді', 'жолудів'], giftTitle: 'Золоті жолуді', accusativeGiftTitle: 'золоті жолуді' },
  { id: 'donut', letter: 'Б', treatWord: 'Бублик', accusativeTreatWord: 'бублик', plurals: ['бублик', 'бублики', 'бубликів'], giftTitle: 'Теплі бублики', accusativeGiftTitle: 'теплі бублики' },
  { id: 'bell', letter: 'Д', treatWord: 'Дзвіночок', accusativeTreatWord: 'дзвіночок', plurals: ['дзвіночок', 'дзвіночки', 'дзвіночків'], giftTitle: 'Веселий дзвіночок', accusativeGiftTitle: 'веселий дзвіночок' },
  { id: 'book', letter: 'К', treatWord: 'Книжка', accusativeTreatWord: 'книжку', plurals: ['книжечка', 'книжечки', 'книжечок'], giftTitle: 'Книжечка казок', accusativeGiftTitle: 'книжечку казок' },
  { id: 'star', letter: 'З', treatWord: 'Зірочка', accusativeTreatWord: 'зірочку', plurals: ['зірочка', 'зірочки', 'зірочок'], giftTitle: 'Сяюча зірочка', accusativeGiftTitle: 'сяючу зірочку' },
  { id: 'balloon', letter: 'П', treatWord: 'Повітряна кулька', accusativeTreatWord: 'повітряну кульку', plurals: ['кулька', 'кульки', 'кульок'], giftTitle: 'Повітряна кулька', accusativeGiftTitle: 'повітряну кульку' },
  { id: 'lantern', letter: 'Л', treatWord: 'Ліхтарик', accusativeTreatWord: 'ліхтарик', plurals: ['ліхтарик', 'ліхтарики', 'ліхтариків'], giftTitle: 'Чарівний ліхтарик', accusativeGiftTitle: 'чарівний ліхтарик' },
  { id: 'scarf', letter: 'Ш', treatWord: 'Шарфик', accusativeTreatWord: 'шарфик', plurals: ['шарфик', 'шарфики', 'шарфиків'], giftTitle: 'Затишний шарфик', accusativeGiftTitle: 'затишний шарфик' },
  { id: 'cheese', letter: 'С', treatWord: 'Сир', accusativeTreatWord: 'сир', plurals: ['шматочок сиру', 'шматочки сиру', 'шматочків сиру'], giftTitle: 'Запашний сирок', accusativeGiftTitle: 'запашний сирок' },
  { id: 'cake', letter: 'Т', treatWord: 'Тортик', accusativeTreatWord: 'тортик', plurals: ['тортик', 'тортики', 'тортиків'], giftTitle: 'Святковий тортик', accusativeGiftTitle: 'святковий тортик' },
  { id: 'candy', letter: 'Ц', treatWord: 'Цукерка', accusativeTreatWord: 'цукерку', plurals: ['цукерка', 'цукерки', 'цукерок'], giftTitle: 'Медова цукерка', accusativeGiftTitle: 'медову цукерку' },
  { id: 'teapot', letter: 'Ч', treatWord: 'Чайник', accusativeTreatWord: 'чайник', plurals: ['чайничок', 'чайнички', 'чайничків'], giftTitle: 'Блакитний чайничок', accusativeGiftTitle: 'блакитний чайничок' },
  { id: 'mitten', letter: 'Р', treatWord: 'Рукавичка', accusativeTreatWord: 'рукавичку', plurals: ['рукавичка', 'рукавички', 'рукавичок'], giftTitle: 'Теплі рукавички', accusativeGiftTitle: 'теплі рукавички' },
  { id: 'necklace', letter: 'Н', treatWord: 'Намисто', accusativeTreatWord: 'намисто', plurals: ['намисто', 'намиста', 'намист'], giftTitle: 'Яскраве намисто', accusativeGiftTitle: 'яскраве намисто' },
  { id: 'cabbage', letter: 'К', treatWord: 'Капустка', accusativeTreatWord: 'капустку', plurals: ['капустка', 'капустки', 'капусток'], giftTitle: 'Свіжа капустка', accusativeGiftTitle: 'свіжу капустку' },
  { id: 'raspberry', letter: 'М', treatWord: 'Малинка', accusativeTreatWord: 'малинку', plurals: ['малинка', 'малинки', 'малинок'], giftTitle: 'Солодка малинка', accusativeGiftTitle: 'солодку малинку' },
  { id: 'pie', letter: 'П', treatWord: 'Пиріжок', accusativeTreatWord: 'пиріжок', plurals: ['пиріжок', 'пиріжки', 'пиріжків'], giftTitle: 'Рум’яний пиріжок', accusativeGiftTitle: 'рум’яний пиріжок' },
  { id: 'pear', letter: 'Г', treatWord: 'Грушка', accusativeTreatWord: 'грушку', plurals: ['грушка', 'грушки', 'грушок'], giftTitle: 'Соковита грушка', accusativeGiftTitle: 'соковиту грушку' },
  { id: 'hazelnut', letter: 'Г', treatWord: 'Горішок', accusativeTreatWord: 'горішок', plurals: ['горішок', 'горішки', 'горішків'], giftTitle: 'Лісовий горішок', accusativeGiftTitle: 'лісовий горішок' },
  { id: 'cookie', letter: 'П', treatWord: 'Печиво', accusativeTreatWord: 'печиво', plurals: ['печиво', 'печива', 'печив'], giftTitle: 'Зоряне печиво', accusativeGiftTitle: 'зоряне печиво' },
  { id: 'bun', letter: 'Б', treatWord: 'Булочка', accusativeTreatWord: 'булочку', plurals: ['булочка', 'булочки', 'булочок'], giftTitle: 'Пухка булочка', accusativeGiftTitle: 'пухку булочку' },
  { id: 'cocoa', letter: 'К', treatWord: 'Какао', accusativeTreatWord: 'какао', plurals: ['чашка какао', 'чашки какао', 'чашок какао'], giftTitle: 'Тепле какао', accusativeGiftTitle: 'тепле какао' },
  { id: 'cherry', letter: 'В', treatWord: 'Вишенька', accusativeTreatWord: 'вишеньку', plurals: ['вишенька', 'вишеньки', 'вишеньок'], giftTitle: 'Стигла вишенька', accusativeGiftTitle: 'стиглу вишеньку' },
  { id: 'music_box', letter: 'М', treatWord: 'Музична скринька', accusativeTreatWord: 'музичну скриньку', plurals: ['музична скринька', 'музичні скриньки', 'музичних скриньок'], giftTitle: 'Музична скринька', accusativeGiftTitle: 'музичну скриньку' },
  { id: 'kite', letter: 'П', treatWord: 'Повітряний змій', accusativeTreatWord: 'повітряного змія', plurals: ['повітряний змій', 'повітряні змії', 'повітряних зміїв'], giftTitle: 'Повітряний змій', accusativeGiftTitle: 'повітряного змія' },
  { id: 'pinwheel', letter: 'В', treatWord: 'Вітрячок', accusativeTreatWord: 'вітрячок', plurals: ['вітрячок', 'вітрячки', 'вітрячків'], giftTitle: 'Веселий вітрячок', accusativeGiftTitle: 'веселий вітрячок' },
  { id: 'wreath', letter: 'В', treatWord: 'Віночок', accusativeTreatWord: 'віночок', plurals: ['віночок', 'віночки', 'віночків'], giftTitle: 'Квітковий віночок', accusativeGiftTitle: 'квітковий віночок' },
  { id: 'umbrella', letter: 'П', treatWord: 'Парасолька', accusativeTreatWord: 'парасольку', plurals: ['парасолька', 'парасольки', 'парасольок'], giftTitle: 'Веселкова парасолька', accusativeGiftTitle: 'веселкову парасольку' },
  { id: 'compass', letter: 'К', treatWord: 'Компас', accusativeTreatWord: 'компас', plurals: ['компас', 'компаси', 'компасів'], giftTitle: 'Лісовий компас', accusativeGiftTitle: 'лісовий компас' },
  { id: 'paints', letter: 'Ф', treatWord: 'Фарби', accusativeTreatWord: 'фарби', plurals: ['набір фарб', 'набори фарб', 'наборів фарб'], giftTitle: 'Яскраві фарби', accusativeGiftTitle: 'яскраві фарби' },
  { id: 'pencil', letter: 'О', treatWord: 'Олівець', accusativeTreatWord: 'олівець', plurals: ['олівець', 'олівці', 'олівців'], giftTitle: 'Чарівний олівець', accusativeGiftTitle: 'чарівний олівець' },
  { id: 'tulip', letter: 'Т', treatWord: 'Тюльпан', accusativeTreatWord: 'тюльпан', plurals: ['тюльпан', 'тюльпани', 'тюльпанів'], giftTitle: 'Весняний тюльпан', accusativeGiftTitle: 'весняний тюльпан' },
  { id: 'yoyo', letter: 'Й', treatWord: 'Йо-йо', accusativeTreatWord: 'йо-йо', plurals: ['іграшка йо-йо', 'іграшки йо-йо', 'іграшок йо-йо'], giftTitle: 'Веселе йо-йо', accusativeGiftTitle: 'веселе йо-йо' },
  { id: 'cap', letter: 'Ш', treatWord: 'Шапка', accusativeTreatWord: 'шапку', plurals: ['шапочка', 'шапочки', 'шапочок'], giftTitle: 'Тепла шапочка', accusativeGiftTitle: 'теплу шапочку' },
  { id: 'boots', letter: 'Ч', treatWord: 'Чобіток', accusativeTreatWord: 'чобіток', plurals: ['чобіток', 'чобітки', 'чобітків'], giftTitle: 'Казковий чобіток', accusativeGiftTitle: 'казковий чобіток' },
  { id: 'sled', letter: 'Ґ', treatWord: 'Ґринджоли', accusativeTreatWord: 'ґринджоли', plurals: ['саночки', 'саночок', 'саночок'], giftTitle: 'Дерев’яні санчата', accusativeGiftTitle: 'дерев’яні санчата' },
  { id: 'rainbow', letter: 'В', treatWord: 'Веселка', accusativeTreatWord: 'веселку', plurals: ['веселковий малюнок', 'веселкові малюнки', 'веселкових малюнків'], giftTitle: 'Веселковий малюнок', accusativeGiftTitle: 'веселковий малюнок' },
  { id: 'icecream', letter: 'Е', treatWord: 'Ескімо', accusativeTreatWord: 'ескімо', plurals: ['ескімо', 'ескімо', 'ескімо'], giftTitle: 'Морозиво ескімо', accusativeGiftTitle: 'морозиво ескімо' },
  { id: 'toy', letter: 'І', treatWord: 'Іграшка', accusativeTreatWord: 'іграшку', plurals: ['іграшка', 'іграшки', 'іграшок'], giftTitle: 'Лісова іграшка', accusativeGiftTitle: 'лісову іграшку' },
];

export type AnimalId =
  | 'bunny'
  | 'bear'
  | 'fox'
  | 'hedgehog'
  | 'squirrel'
  | 'owl'
  | 'mouse'
  | 'badger'
  | 'deer';

export type GrammaticalGender = 'm' | 'f' | 'n';

export function inflectByGender(
  gender: GrammaticalGender,
  forms: { m: string; f: string; n: string }
): string {
  return forms[gender];
}

export interface AnimalCharacter {
  id: AnimalId;
  gender: GrammaticalGender;
  name: string;
  shortName: string;
  genitiveName: string;
  accusativeName: string;
  dativeName: string;
  houseName: string;
  houseNumber: number;
  unlockVisitsRequired: number;
  imageUrl?: string;
  cottageImageUrl: string;
  doorImageUrl: string;
  accentHex: string;
  softBgHex: string;
  favoriteTreatId: GiftVisualId;
  favoriteTreatIds: [GiftVisualId, GiftVisualId];
  returnGiftIds: GiftVisualId[];
  greeting: string;
}

export const ANIMALS: AnimalCharacter[] = [
  {
    id: 'bunny',
    gender: 'm',
    name: 'Зайчик Вухань',
    shortName: 'Зайчик',
    genitiveName: 'Зайчика',
    accusativeName: 'Зайчика',
    dativeName: 'Зайчику',
    houseName: 'Сонячна нірка',
    houseNumber: 1,
    unlockVisitsRequired: 0,
    imageUrl: '/src/assets/images/animals/bunny.webp',
    cottageImageUrl: '/src/assets/images/cottages/bunny.webp',
    doorImageUrl: '/src/assets/images/doors/bunny.webp',
    accentHex: '#3A86A8',
    softBgHex: '#EBF6FA',
    favoriteTreatId: 'carrot',
    favoriteTreatIds: ['carrot', 'cabbage'],
    returnGiftIds: ['balloon', 'pinwheel', 'kite', 'carrot', 'cabbage', 'scarf', 'mitten', 'wreath'],
    greeting: 'Привіт! Я дуже чекаю на тебе в гості!',
  },
  {
    id: 'bear',
    gender: 'm',
    name: 'Ведмедик Топтижко',
    shortName: 'Ведмедик',
    genitiveName: 'Ведмедика',
    accusativeName: 'Ведмедика',
    dativeName: 'Ведмедику',
    houseName: 'Медова хатинка',
    houseNumber: 2,
    unlockVisitsRequired: 0,
    imageUrl: '/src/assets/images/animals/bear.webp',
    cottageImageUrl: '/src/assets/images/cottages/bear.webp',
    doorImageUrl: '/src/assets/images/doors/bear.webp',
    accentHex: '#C97B1A',
    softBgHex: '#FDF4E3',
    favoriteTreatId: 'honey',
    favoriteTreatIds: ['honey', 'raspberry'],
    returnGiftIds: ['donut', 'lantern', 'book', 'teapot', 'honey', 'raspberry', 'music_box', 'umbrella'],
    greeting: 'Радий бачити друга! Заходь на чайок!',
  },
  {
    id: 'fox',
    gender: 'f',
    name: 'Лисичка Сестричка',
    shortName: 'Лисичка',
    genitiveName: 'Лисички',
    accusativeName: 'Лисичку',
    dativeName: 'Лисичці',
    houseName: 'Ягідна галявина',
    houseNumber: 3,
    unlockVisitsRequired: 2,
    imageUrl: '/src/assets/images/animals/fox.webp',
    cottageImageUrl: '/src/assets/images/cottages/fox.webp',
    doorImageUrl: '/src/assets/images/doors/fox.webp',
    accentHex: '#D95D39',
    softBgHex: '#FCEEE9',
    favoriteTreatId: 'berry',
    favoriteTreatIds: ['berry', 'pie'],
    returnGiftIds: ['bell', 'scarf', 'wreath', 'necklace', 'tulip', 'pie', 'umbrella', 'music_box'],
    greeting: 'Як гарно, що гості йдуть до моєї хатинки!',
  },
  {
    id: 'hedgehog',
    gender: 'm',
    name: 'Їжачок Колючка',
    shortName: 'Їжачок',
    genitiveName: 'Їжачка',
    accusativeName: 'Їжачка',
    dativeName: 'Їжачку',
    houseName: 'Яблучний пеньок',
    houseNumber: 4,
    unlockVisitsRequired: 4,
    imageUrl: '/src/assets/images/animals/hedgehog.webp',
    cottageImageUrl: '/src/assets/images/cottages/hedgehog.webp',
    doorImageUrl: '/src/assets/images/doors/hedgehog.webp',
    accentHex: '#7A5C3E',
    softBgHex: '#F5EFE8',
    favoriteTreatId: 'apple',
    favoriteTreatIds: ['apple', 'pear'],
    returnGiftIds: ['apple', 'pear', 'lantern', 'compass', 'donut', 'teapot', 'boots', 'cap'],
    greeting: 'Тук-тук! Я вже накрив стіл у саду!',
  },
  {
    id: 'squirrel',
    gender: 'f',
    name: 'Білочка Пухнастка',
    shortName: 'Білочка',
    genitiveName: 'Білочки',
    accusativeName: 'Білочку',
    dativeName: 'Білочці',
    houseName: 'Дупло на дубі',
    houseNumber: 5,
    unlockVisitsRequired: 6,
    imageUrl: '/src/assets/images/animals/squirrel.webp',
    cottageImageUrl: '/src/assets/images/cottages/squirrel.webp',
    doorImageUrl: '/src/assets/images/doors/squirrel.webp',
    accentHex: '#B85423',
    softBgHex: '#FBEFE6',
    favoriteTreatId: 'nut',
    favoriteTreatIds: ['nut', 'hazelnut'],
    returnGiftIds: ['nut', 'hazelnut', 'bell', 'balloon', 'pinwheel', 'necklace', 'wreath', 'yoyo'],
    greeting: 'Стриб-скок! Маю для тебе лісовий сюрприз!',
  },
  {
    id: 'owl',
    gender: 'n',
    name: 'Совеня Мудрик',
    shortName: 'Совеня',
    genitiveName: 'Совеняти',
    accusativeName: 'Совеня',
    dativeName: 'Совеняті',
    houseName: 'Зоряна вежа',
    houseNumber: 6,
    unlockVisitsRequired: 8,
    imageUrl: '/src/assets/images/animals/owl.webp',
    cottageImageUrl: '/src/assets/images/cottages/owl.webp',
    doorImageUrl: '/src/assets/images/doors/owl.webp',
    accentHex: '#4F5D95',
    softBgHex: '#EEF0F8',
    favoriteTreatId: 'book',
    favoriteTreatIds: ['book', 'cookie'],
    returnGiftIds: ['book', 'star', 'lantern', 'compass', 'pencil', 'paints', 'cookie', 'music_box'],
    greeting: 'Угу-угу! Разом ми знаємо всю абетку і цифри!',
  },
  {
    id: 'mouse',
    gender: 'f',
    name: 'Мишка Крихітка',
    shortName: 'Мишка',
    genitiveName: 'Мишки',
    accusativeName: 'Мишку',
    dativeName: 'Мишці',
    houseName: 'Сирна комірка',
    houseNumber: 7,
    unlockVisitsRequired: 10,
    imageUrl: '/src/assets/images/animals/mouse.webp',
    cottageImageUrl: '/src/assets/images/cottages/mouse.webp',
    doorImageUrl: '/src/assets/images/doors/mouse.webp',
    accentHex: '#C28B2A',
    softBgHex: '#FDF6E3',
    favoriteTreatId: 'cheese',
    favoriteTreatIds: ['cheese', 'bun'],
    returnGiftIds: ['cheese', 'bun', 'cookie', 'necklace', 'cake', 'cap', 'yoyo', 'toy'],
    greeting: 'Пі-пі! Заходь на смачний сирок і чайок!',
  },
  {
    id: 'badger',
    gender: 'm',
    name: 'Борсучок Тихон',
    shortName: 'Борсучок',
    genitiveName: 'Борсучка',
    accusativeName: 'Борсучка',
    dativeName: 'Борсучку',
    houseName: 'Мохова оселя',
    houseNumber: 8,
    unlockVisitsRequired: 12,
    imageUrl: '/src/assets/images/animals/badger.webp',
    cottageImageUrl: '/src/assets/images/cottages/badger.webp',
    doorImageUrl: '/src/assets/images/doors/badger.webp',
    accentHex: '#4F7749',
    softBgHex: '#EEF5EB',
    favoriteTreatId: 'cake',
    favoriteTreatIds: ['cake', 'cocoa'],
    returnGiftIds: ['cake', 'cocoa', 'teapot', 'mitten', 'sled', 'boots', 'compass', 'lantern'],
    greeting: 'Ласкаво просимо! На столі вже пахне свіжий тортик!',
  },
  {
    id: 'deer',
    gender: 'n',
    name: 'Оленятко Промінчик',
    shortName: 'Оленятко',
    genitiveName: 'Оленяти',
    accusativeName: 'Оленятко',
    dativeName: 'Оленяті',
    houseName: 'Світла поляна',
    houseNumber: 9,
    unlockVisitsRequired: 14,
    imageUrl: '/src/assets/images/animals/deer.webp',
    cottageImageUrl: '/src/assets/images/cottages/deer.webp',
    doorImageUrl: '/src/assets/images/doors/deer.webp',
    accentHex: '#B66B36',
    softBgHex: '#FAF1E8',
    favoriteTreatId: 'candy',
    favoriteTreatIds: ['candy', 'cherry'],
    returnGiftIds: ['candy', 'cherry', 'icecream', 'mitten', 'necklace', 'kite', 'rainbow', 'wreath'],
    greeting: 'Ой, як радісно! Ходімо гуляти сонячною стежинкою!',
  },
];

export const RETURN_GIFT_NAMES: Record<GiftVisualId, string> = {
  carrot: 'Смачна морквинка',
  honey: 'Солодкий медок',
  berry: 'Кошик суниць',
  apple: 'Медове яблучко',
  nut: 'Золоті жолуді',
  donut: 'Хрусткий бублик',
  bell: 'Дзвінкий дзвіночок',
  book: 'Книжечка казок',
  star: 'Чарівна зірочка',
  balloon: 'Повітряна кулька',
  lantern: 'Теплий ліхтарик',
  scarf: 'Пухнастий шарфик',
  cheese: 'Запашний сирок',
  cake: 'Святковий тортик',
  candy: 'Медова цукерка',
  teapot: 'Блакитний чайничок',
  mitten: 'Теплі рукавички',
  necklace: 'Яскраве намисто',
  cabbage: 'Свіжа капустка',
  raspberry: 'Солодка малинка',
  pie: 'Рум’яний пиріжок',
  pear: 'Соковита грушка',
  hazelnut: 'Лісовий горішок',
  cookie: 'Зоряне печиво',
  bun: 'Пухка булочка',
  cocoa: 'Тепле какао',
  cherry: 'Стигла вишенька',
  music_box: 'Музична скринька',
  kite: 'Повітряний змій',
  pinwheel: 'Веселий вітрячок',
  wreath: 'Квітковий віночок',
  umbrella: 'Веселкова парасолька',
  compass: 'Лісовий компас',
  paints: 'Яскраві фарби',
  pencil: 'Чарівний олівець',
  tulip: 'Весняний тюльпан',
  yoyo: 'Веселе йо-йо',
  cap: 'Тепла шапочка',
  boots: 'Казковий чобіток',
  sled: 'Дерев’яні санчата',
  rainbow: 'Веселковий малюнок',
  icecream: 'Морозиво ескімо',
  toy: 'Лісова іграшка',
};

export const TITLE_BG_IMAGE = '/src/assets/images/backgrounds/meadow.webp';

export const VISIT_SCENE_IMAGES: Partial<Record<`${AnimalId}_${AnimalId}`, string>> = {
  // Host: bunny
  bear_bunny: '/src/assets/images/visits/bear_bunny.webp',
  fox_bunny: '/src/assets/images/visits/fox_bunny.webp',
  hedgehog_bunny: '/src/assets/images/visits/hedgehog_bunny.webp',
  squirrel_bunny: '/src/assets/images/visits/squirrel_bunny.webp',
  owl_bunny: '/src/assets/images/visits/owl_bunny.webp',
  mouse_bunny: '/src/assets/images/visits/mouse_bunny.webp',
  badger_bunny: '/src/assets/images/visits/badger_bunny.webp',
  deer_bunny: '/src/assets/images/visits/deer_bunny.webp',

  // Host: bear
  bunny_bear: '/src/assets/images/visits/bunny_bear.webp',
  fox_bear: '/src/assets/images/visits/fox_bear.webp',
  hedgehog_bear: '/src/assets/images/visits/hedgehog_bear.webp',
  squirrel_bear: '/src/assets/images/visits/squirrel_bear.webp',
  owl_bear: '/src/assets/images/visits/owl_bear.webp',
  mouse_bear: '/src/assets/images/visits/mouse_bear.webp',
  badger_bear: '/src/assets/images/visits/badger_bear.webp',
  deer_bear: '/src/assets/images/visits/deer_bear.webp',

  // Host: fox
  bunny_fox: '/src/assets/images/visits/bunny_fox.webp',
  bear_fox: '/src/assets/images/visits/bear_fox.webp',
  hedgehog_fox: '/src/assets/images/visits/hedgehog_fox.webp',
  squirrel_fox: '/src/assets/images/visits/squirrel_fox.webp',
  owl_fox: '/src/assets/images/visits/owl_fox.webp',
  mouse_fox: '/src/assets/images/visits/mouse_fox.webp',
  badger_fox: '/src/assets/images/visits/badger_fox.webp',
  deer_fox: '/src/assets/images/visits/deer_fox.webp',

  // Host: hedgehog
  bunny_hedgehog: '/src/assets/images/visits/bunny_hedgehog.webp',
  bear_hedgehog: '/src/assets/images/visits/bear_hedgehog.webp',
  fox_hedgehog: '/src/assets/images/visits/fox_hedgehog.webp',
  squirrel_hedgehog: '/src/assets/images/visits/squirrel_hedgehog.webp',
  owl_hedgehog: '/src/assets/images/visits/owl_hedgehog.webp',
  mouse_hedgehog: '/src/assets/images/visits/mouse_hedgehog.webp',
  badger_hedgehog: '/src/assets/images/visits/badger_hedgehog.webp',
  deer_hedgehog: '/src/assets/images/visits/deer_hedgehog.webp',

  // Host: squirrel
  bunny_squirrel: '/src/assets/images/visits/bunny_squirrel.webp',
  bear_squirrel: '/src/assets/images/visits/bear_squirrel.webp',
  fox_squirrel: '/src/assets/images/visits/fox_squirrel.webp',
  hedgehog_squirrel: '/src/assets/images/visits/hedgehog_squirrel.webp',
  owl_squirrel: '/src/assets/images/visits/owl_squirrel.webp',
  mouse_squirrel: '/src/assets/images/visits/mouse_squirrel.webp',
  badger_squirrel: '/src/assets/images/visits/badger_squirrel.webp',
  deer_squirrel: '/src/assets/images/visits/deer_squirrel.webp',

  // Host: owl
  bunny_owl: '/src/assets/images/visits/bunny_owl.webp',
  bear_owl: '/src/assets/images/visits/bear_owl.webp',
  fox_owl: '/src/assets/images/visits/fox_owl.webp',
  hedgehog_owl: '/src/assets/images/visits/hedgehog_owl.webp',
  squirrel_owl: '/src/assets/images/visits/squirrel_owl.webp',
  mouse_owl: '/src/assets/images/visits/mouse_owl.webp',
  badger_owl: '/src/assets/images/visits/badger_owl.webp',
  deer_owl: '/src/assets/images/visits/deer_owl.webp',

  // Host: mouse
  bunny_mouse: '/src/assets/images/visits/bunny_mouse.webp',
  bear_mouse: '/src/assets/images/visits/bear_mouse.webp',
  fox_mouse: '/src/assets/images/visits/fox_mouse.webp',
  hedgehog_mouse: '/src/assets/images/visits/hedgehog_mouse.webp',
  squirrel_mouse: '/src/assets/images/visits/squirrel_mouse.webp',
  owl_mouse: '/src/assets/images/visits/owl_mouse.webp',
  badger_mouse: '/src/assets/images/visits/badger_mouse.webp',
  deer_mouse: '/src/assets/images/visits/deer_mouse.webp',

  // Host: badger
  bunny_badger: '/src/assets/images/visits/bunny_badger.webp',
  bear_badger: '/src/assets/images/visits/bear_badger.webp',
  fox_badger: '/src/assets/images/visits/fox_badger.webp',
  hedgehog_badger: '/src/assets/images/visits/hedgehog_badger.webp',
  squirrel_badger: '/src/assets/images/visits/squirrel_badger.webp',
  owl_badger: '/src/assets/images/visits/owl_badger.webp',
  mouse_badger: '/src/assets/images/visits/mouse_badger.webp',
  deer_badger: '/src/assets/images/visits/deer_badger.webp',

  // Host: deer
  bunny_deer: '/src/assets/images/visits/bunny_deer.webp',
  bear_deer: '/src/assets/images/visits/bear_deer.webp',
  fox_deer: '/src/assets/images/visits/fox_deer.webp',
  hedgehog_deer: '/src/assets/images/visits/hedgehog_deer.webp',
  squirrel_deer: '/src/assets/images/visits/squirrel_deer.webp',
  owl_deer: '/src/assets/images/visits/owl_deer.webp',
  mouse_deer: '/src/assets/images/visits/mouse_deer.webp',
  badger_deer: '/src/assets/images/visits/badger_deer.webp',
};

export function getVisitSceneImageUrl(guestId: AnimalId, hostId: AnimalId): string | null {
  return VISIT_SCENE_IMAGES[`${guestId}_${hostId}`] ?? null;
}

export interface CountingObjectInfo {
  id: string;
  label: string;
  imageUrl: string;
}

export const COUNTING_OBJECTS: CountingObjectInfo[] = [
  { id: 'carrot', label: 'Морквинка', imageUrl: '/src/assets/images/items/carrot.webp' },
  { id: 'honey', label: 'Медок', imageUrl: '/src/assets/images/items/honey.webp' },
  { id: 'berry', label: 'Суниці', imageUrl: '/src/assets/images/items/berry.webp' },
  { id: 'apple', label: 'Яблучко', imageUrl: '/src/assets/images/items/apple.webp' },
  { id: 'nut', label: 'Жолудь', imageUrl: '/src/assets/images/items/nut.webp' },
  { id: 'donut', label: 'Бублик', imageUrl: '/src/assets/images/items/donut.webp' },
  { id: 'bell', label: 'Дзвіночок', imageUrl: '/src/assets/images/items/bell.webp' },
  { id: 'book', label: 'Книжечка', imageUrl: '/src/assets/images/items/book.webp' },
  { id: 'star', label: 'Зірочка', imageUrl: '/src/assets/images/items/star.webp' },
  { id: 'balloon', label: 'Повітряна кулька', imageUrl: '/src/assets/images/items/balloon.webp' },
  { id: 'lantern', label: 'Ліхтарик', imageUrl: '/src/assets/images/items/lantern.webp' },
  { id: 'scarf', label: 'Шарфик', imageUrl: '/src/assets/images/items/scarf.webp' },
  { id: 'cabbage', label: 'Капустка', imageUrl: '/src/assets/images/items/cabbage.webp' },
  { id: 'raspberry', label: 'Малинка', imageUrl: '/src/assets/images/items/raspberry.webp' },
  { id: 'pie', label: 'Пиріжок', imageUrl: '/src/assets/images/items/pie.webp' },
  { id: 'pear', label: 'Грушка', imageUrl: '/src/assets/images/items/pear.webp' },
  { id: 'hazelnut', label: 'Горішок', imageUrl: '/src/assets/images/items/hazelnut.webp' },
  { id: 'cookie', label: 'Печиво', imageUrl: '/src/assets/images/items/cookie.webp' },
  { id: 'bun', label: 'Булочка', imageUrl: '/src/assets/images/items/bun.webp' },
  { id: 'cocoa', label: 'Какао', imageUrl: '/src/assets/images/items/cocoa.webp' },
  { id: 'cherry', label: 'Вишенька', imageUrl: '/src/assets/images/items/cherry.webp' },
  { id: 'orange', label: 'Апельсин', imageUrl: '/src/assets/images/alphabet/a_1.webp' },
  { id: 'mushroom', label: 'Грибочок', imageUrl: '/src/assets/images/alphabet/g_1.webp' },
  { id: 'button', label: 'Ґудзик', imageUrl: '/src/assets/images/alphabet/ge_1.webp' },
  { id: 'icecream', label: 'Ескімо', imageUrl: '/src/assets/images/alphabet/e_1.webp' },
  { id: 'cheese', label: 'Сир', imageUrl: '/src/assets/images/alphabet/y_1.webp' },
  { id: 'yogurt', label: 'Йогурт', imageUrl: '/src/assets/images/alphabet/j_1.webp' },
  { id: 'necklace', label: 'Намисто', imageUrl: '/src/assets/images/alphabet/n_1.webp' },
  { id: 'pencil', label: 'Олівець', imageUrl: '/src/assets/images/alphabet/o_1.webp' },
  { id: 'mitten', label: 'Рукавичка', imageUrl: '/src/assets/images/alphabet/r_1.webp' },
  { id: 'cake', label: 'Тортик', imageUrl: '/src/assets/images/alphabet/t_1.webp' },
  { id: 'paints', label: 'Фарби', imageUrl: '/src/assets/images/alphabet/f_1.webp' },
  { id: 'bread', label: 'Хлібчик', imageUrl: '/src/assets/images/alphabet/kh_1.webp' },
  { id: 'candy', label: 'Цукерка', imageUrl: '/src/assets/images/alphabet/ts_1.webp' },
  { id: 'teapot', label: 'Чайник', imageUrl: '/src/assets/images/alphabet/ch_1.webp' },
  { id: 'brush', label: 'Щітка', imageUrl: '/src/assets/images/alphabet/shch_1.webp' },
  { id: 'soup', label: 'Юшка', imageUrl: '/src/assets/images/alphabet/yu_1.webp' },
];

export function getAnimalById(id: AnimalId): AnimalCharacter {
  return ANIMALS.find((a) => a.id === id) ?? ANIMALS[0];
}

export function getTreatById(id: GiftVisualId): TreatDefinition {
  return TREATS.find((t) => t.id === id) ?? TREATS[0];
}

export function getTreatForAnimalVisit(
  animal: AnimalCharacter,
  animalTurnCount: number
): TreatDefinition {
  const list = animal.favoriteTreatIds;
  const treatId = list[Math.abs(animalTurnCount) % list.length] ?? animal.favoriteTreatId;
  return getTreatById(treatId);
}

export function getLetterInfo(letter: string): UkrainianLetterInfo {
  return UKRAINIAN_ALPHABET.find((l) => l.letter === letter) ?? UKRAINIAN_ALPHABET[0];
}

export function getLetterVariants(
  info: UkrainianLetterInfo
): [AlphabetWordVariant, AlphabetWordVariant, AlphabetWordVariant] {
  return [
    {
      word: info.word,
      spokenHint: info.spokenHint,
      visual: info.visual,
      imageUrl: info.imageUrl,
    },
    info.secondWord,
    info.thirdWord,
  ];
}

export function getLetterVariant(
  info: UkrainianLetterInfo,
  variantIndex: number
): AlphabetWordVariant {
  const variants = getLetterVariants(info);
  return variants[Math.abs(variantIndex) % variants.length] ?? variants[0];
}
