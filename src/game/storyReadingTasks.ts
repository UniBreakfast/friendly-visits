import { AnimalStory, getStoryParagraphTurns } from './stories';

export type StoryTaskKind = 'letter' | 'combo' | 'family';

export interface StoryTextOccurrence {
  id: string;
  paragraphIndex: number;
  start: number;
  end: number;
  text: string;
  wordKey: string;
}

export interface StoryWordToken {
  text: string;
  start: number;
  end: number;
  isWord: boolean;
  key: string;
}

export interface StoryWordFamily {
  id: string;
  label: string;
  description: string;
  pattern: RegExp;
}

export interface StorySearchTask {
  kind: StoryTaskKind;
  id: string;
  targetDisplay: string;
  subtitle?: string;
  totalCount: number;
  occurrences: StoryTextOccurrence[];
  occurrencesByParagraph: Record<number, StoryTextOccurrence[]>;
  wordKeysWithMatch: Record<string, string[]>;
  /** All distinct words belonging to the task (used for helper chips / tests). */
  matchedSampleWords: string[];
}

const UKRAINIAN_VOWELS_RE = /[аеєиіїоуюя]/i;
const UKRAINIAN_WORD_GLOBAL_RE = /[а-яіїєґА-ЯІЇЄҐ]+(?:[’'ʼ][а-яіїєґА-ЯІЇЄҐ]+)*/g;
const UKRAINIAN_LETTER_RUN_RE = /[а-яіїєґА-ЯІЇЄҐ]+/g;

function makeWordKey(paragraphIndex: number, start: number): string {
  return `p${paragraphIndex}_s${start}`;
}

/**
 * Splits a single paragraph into alternating Ukrainian word tokens and non-word separators.
 * Keeping apostrophe parts separate guarantees substring matching stays crisp and unambiguous,
 * while family matching checks exact lowercased Ukrainian word stems.
 */
export function tokenizeStoryParagraph(paragraphText: string, paragraphIndex: number): StoryWordToken[] {
  const tokens: StoryWordToken[] = [];
  UKRAINIAN_WORD_GLOBAL_RE.lastIndex = 0;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = UKRAINIAN_WORD_GLOBAL_RE.exec(paragraphText)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({
        text: paragraphText.slice(lastIndex, match.index),
        start: lastIndex,
        end: match.index,
        isWord: false,
        key: makeWordKey(paragraphIndex, lastIndex),
      });
    }
    const wordText = match[0];
    tokens.push({
      text: wordText,
      start: match.index,
      end: match.index + wordText.length,
      isWord: true,
      key: makeWordKey(paragraphIndex, match.index),
    });
    lastIndex = match.index + wordText.length;
  }

  if (lastIndex < paragraphText.length) {
    tokens.push({
      text: paragraphText.slice(lastIndex),
      start: lastIndex,
      end: paragraphText.length,
      isWord: false,
      key: makeWordKey(paragraphIndex, lastIndex),
    });
  }

  return tokens;
}

/**
 * Curated zero-false-positive Ukrainian word families covering all 144 stories.
 * Matching runs against exact inflected/derived forms so naive root collisions
 * (like "сон" in "сонце" or "рак" in "іграшка") never occur.
 */
export const STORY_WORD_FAMILIES: readonly StoryWordFamily[] = [
  {
    id: 'lis',
    label: 'ліс',
    description: 'ліс, лісовий, узлісся',
    pattern:
      /^(ліс|лісу|лісі|лісом|ліси|лісів|лісам|лісами|лісах|лісок|ліску|лісовий|лісова|лісове|лісові|лісового|лісової|лісовому|лісовій|лісовим|лісовими|лісових|лісову|лісовою|лісник|лісника|ліснику|лісовичок|пролісок|проліски|узлісся|узліссі|полісся)$/,
  },
  {
    id: 'voda',
    label: 'вода',
    description: 'вода, водичка, підводний',
    pattern:
      /^(вода|води|воді|воду|водою|водичка|водички|водичці|водичку|водичкою|водний|водна|водне|водні|водного|водної|водяний|водяна|водяне|водяні|водяних|підводний|підводна|підводне|підводні|підводного|підводних|наводний)$/,
  },
  {
    id: 'derevo',
    label: 'дерево',
    description: 'дерево, деревце, дерев’яний',
    pattern:
      /^(дерево|дерева|дереву|дереві|деревом|дерев|деревце|деревця|деревцем|деревні|деревний|дерев’яний|дерев’яна|дерев’яне|дерев’яні|дерев’яного|дерев’яної|дерев’яну|дерев’яним)$/,
  },
  {
    id: 'teplo',
    label: 'тепло',
    description: 'тепло, теплий, тепленький',
    pattern:
      /^(тепло|тепла|теплий|тепле|теплі|теплого|теплої|теплому|теплій|теплим|теплими|теплих|теплу|теплою|тепліше|тепленько|тепленький|тепленька|тепленьке|тепленькі|потеплішало|теплота|теплоту)$/,
  },
  {
    id: 'sontse',
    label: 'сонце',
    description: 'сонце, сонячний, сонечко',
    pattern:
      /^(сонце|сонця|сонцю|сонці|сонцем|сонячний|сонячна|сонячне|сонячні|сонячного|сонячної|сонячному|сонячній|сонячним|сонячними|сонячних|сонячну|сонячною|сонечко|сонечка|сонечку|сонечком|соняшник|соняшника|соняшники)$/,
  },
  {
    id: 'svitlo',
    label: 'світло',
    description: 'світло, світить, освітлює',
    pattern:
      /^(світло|світла|світлий|світле|світлі|світлого|світлої|світлому|світлій|світлим|світлими|світлих|світлу|світлою|світить|світять|світив|світила|світити|світитися|світіння|світильник|світильника|освітлює|освітлюють|освітлення|підсвічує|засвітив|засвітився|світлячок|світлячки)$/,
  },
  {
    id: 'zemlya',
    label: 'земля',
    description: 'земля, земний, підземний',
    pattern:
      /^(земля|землі|землю|землею|земний|земна|земне|земні|земного|земної|земельний|підземний|підземна|підземне|підземні|підземного|підземному|підземних|наземний)$/,
  },
  {
    id: 'doshch',
    label: 'дощ',
    description: 'дощ, дощик, дощовий',
    pattern:
      /^(дощ|дощу|дощем|дощі|дощів|дощами|дощах|дощик|дощику|дощиком|дощовий|дощова|дощове|дощові|дощової|дощового|дощову|дощовим|дощових|дощовими|дощовою|дощовій)$/,
  },
  {
    id: 'snih',
    label: 'сніг',
    description: 'сніг, сніжок, сніжинка',
    pattern:
      /^(сніг|снігу|снігом|сніги|снігів|сніжок|сніжки|сніжком|сніговий|снігова|снігове|снігові|снігового|снігової|снігову|сніговим|сніговик|сніговика|сніжинка|сніжинки|сніжинок|сніжинкою|сніжно|засніжений|засніжена|засніжені)$/,
  },
  {
    id: 'kvitka',
    label: 'квітка',
    description: 'квіти, квітковий, квітує',
    pattern:
      /^(квітка|квітки|квітці|квітку|квіткою|квіти|квітів|квітам|квітами|квітах|квіточка|квіточки|квіточку|квітковий|квіткова|квіткове|квіткові|квіткового|квіткової|квітник|квітника|квітує|квітують|квітне|квітнуть|квітнення|розквіт|розквітає|розквітла|розквітли)$/,
  },
  {
    id: 'lyst',
    label: 'листок',
    description: 'листок, листя, листопад',
    pattern:
      /^(листок|листка|листку|листком|листки|листків|листя|листям|листі|листяний|листяні|листочок|листочки|листочків|листочком|листочками|листопад|листопаду|листопадом)$/,
  },
  {
    id: 'druh',
    label: 'друг',
    description: 'друг, друзі, дружній',
    pattern:
      /^(друг|друга|другу|другові|другом|друже|друзі|друзів|друзям|друзями|друзях|дружба|дружби|дружбі|дружбу|дружбою|дружній|дружня|дружнє|дружні|дружньо|подружитися|подружилися|дружити|дружимо)$/,
  },
  {
    id: 'zvuk',
    label: 'звук',
    description: 'звук, звучить, звуковий',
    pattern:
      /^(звук|звуку|звуки|звуків|звуком|звуками|звуках|звучить|звучать|звучав|звучала|звучало|звучання|звуковий|звукові)$/,
  },
  {
    id: 'lapa',
    label: 'лапка',
    description: 'лапа, лапка, лапками',
    pattern:
      /^(лапа|лапи|лап|лапу|лапою|лапах|лапами|лапці|лапка|лапки|лапок|лапку|лапкою|лапками|лапках|лапочка|лапонька)$/,
  },
  {
    id: 'nich',
    label: 'ніч',
    description: 'ніч, ночі, нічний, вночі',
    pattern:
      /^(ніч|ночі|ніччю|ночами|ночах|нічний|нічна|нічне|нічні|нічного|нічної|нічному|нічній|нічним|нічними|нічних|нічну|нічною|вночі|опівночі|ніченька|ніченьки)$/,
  },
  {
    id: 'viter',
    label: 'вітер',
    description: 'вітер, вітерець, вітряний',
    pattern:
      /^(вітер|вітру|вітром|вітри|вітрів|вітерцем|вітерець|вітерцю|вітряний|вітряна|вітряне|вітряні|вітряного|вітряної|вітряним|вітряною|вітрячок|вітрячка|безвітряний)$/,
  },
  {
    id: 'zub',
    label: 'зуб',
    description: 'зуб, зубки, зубний',
    pattern:
      /^(зуб|зуба|зуби|зубів|зубом|зубами|зубок|зубка|зубки|зубків|зубками|зубках|зубний|зубна|зубне|зубні|зубною|зубної|зубну|зубним)$/,
  },
  {
    id: 'knyha',
    label: 'книга',
    description: 'книга, книжка, книжок',
    pattern:
      /^(книга|книги|книзі|книгу|книгою|книг|книжка|книжки|книжці|книжку|книжкою|книжок|книжковий|книжкова|книжкові|книжечка|книжечки|книжечку)$/,
  },
  {
    id: 'kolir',
    label: 'колір',
    description: 'колір, кольори, кольоровий',
    pattern:
      /^(колір|кольору|кольором|кольори|кольорів|кольорам|кольорами|кольорах|кольоровий|кольорова|кольорове|кольорові|кольорового|кольорової|кольоровому|кольоровим|кольоровими|кольорових|кольорову|кольоровою|різнокольоровий|різнокольорові)$/,
  },
  {
    id: 'farba',
    label: 'фарба',
    description: 'фарба, фарби, фарбувати',
    pattern:
      /^(фарба|фарби|фарбі|фарбу|фарбою|фарб|фарбами|фарбах|фарбований|фарбувати|фарбує|фарбуємо|пофарбувати|пофарбований)$/,
  },
  {
    id: 'dopomoha',
    label: 'допомога',
    description: 'допомога, допомагає, помічник',
    pattern:
      /^(допомога|допомоги|допомозі|допомогу|допомогою|допомогти|допоможе|допоможу|допоможеш|допоможемо|допомогли|допомагає|допомагають|допомагати|допомагав|допомагала|допомагав|поміч|помічник|помічниця|помічники)$/,
  },
  {
    id: 'ptakh',
    label: 'птах',
    description: 'птах, пташка, пташеня',
    pattern:
      /^(птах|птаха|птаху|птахи|птахів|птахам|птахами|пташка|пташки|пташці|пташку|пташкою|пташок|пташеня|пташенят|пташенятко|пташеняти|пташиний|пташина|пташине|пташині|пташиного)$/,
  },
  {
    id: 'tysha',
    label: 'тиша',
    description: 'тиша, тихо, тихенько',
    pattern:
      /^(тиша|тиші|тишу|тишею|тихо|тихий|тиха|тихе|тихі|тихого|тихої|тихому|тихій|тихим|тихими|тихих|тиху|тихою|тихенько|тихенький|тихенька|тихеньке|тихенькі|тихіше|притишити|затишок|затишно|затишний|затишна|затишне|затишні)$/,
  },
  {
    id: 'usmishka',
    label: 'усмішка',
    description: 'усмішка, усміхнувся, сміх',
    pattern:
      /^(усмішка|усмішки|усмішці|усмішку|усмішкою|усміхнувся|усміхнулася|усміхнулись|усміхнулися|усміхається|усміхаються|усміхатися|усміхався|усміхалася|усміхнений|усміхнена|сміх|сміху|сміхом|сміятися|сміється|сміються|сміявся|сміялася|посмішка|посміхнувся|посміхнулася|смішно|смішний|смішна|смішне|смішні)$/,
  },
  {
    id: 'vechir',
    label: 'вечір',
    description: 'вечір, ввечері, вечірній',
    pattern:
      /^(вечір|вечора|вечору|вечором|вечори|вечорів|ввечері|увечері|вечірній|вечірня|вечірнє|вечірні|вечірнього|вечірньої|вечірньому|вечірнім|вечірніми|вечірніх|вечірню|вечірньою)$/,
  },
  {
    id: 'ranok',
    label: 'ранок',
    description: 'ранок, вранці, ранковий',
    pattern:
      /^(ранок|ранку|ранком|ранки|вранці|зранку|ранковий|ранкова|ранкове|ранкові|ранкового|ранкової|ранковому|ранковій|ранковим|ранковими|ранкових|ранкову|ранковою)$/,
  },
  {
    id: 'bezpeka',
    label: 'безпека',
    description: 'безпека, безпечно, безпечний',
    pattern:
      /^(безпека|безпеки|безпеці|безпеку|безпекою|безпечно|безпечний|безпечна|безпечне|безпечні|безпечного|безпечної|безпечному|безпечній|безпечним|безпечними|безпечних|безпечну|небезпечно|небезпечний|небезпечна|небезпечні|небезпека|небезпеки)$/,
  },
  {
    id: 'chystyi',
    label: 'чистий',
    description: 'чистий, чисто, чистота',
    pattern:
      /^(чистий|чиста|чисте|чисті|чистого|чистої|чистому|чистій|чистим|чистими|чистих|чисту|чистою|чисто|чистота|чистоти|чистоту|чистіше|почистити|чистити|чистимо|чистить|очистити|очищає|очищають)$/,
  },
  {
    id: 'okhainyi',
    label: 'охайно',
    description: 'охайно, охайний, охайність',
    pattern:
      /^(охайно|охайний|охайна|охайне|охайні|охайного|охайної|охайному|охайним|охайною|охайність|охайності|неохайно|неохайний)$/,
  },
  {
    id: 'pomylka',
    label: 'помилка',
    description: 'помилка, помилки, помилитися',
    pattern:
      /^(помилка|помилки|помилці|помилку|помилкою|помилок|помилками|помилитися|помилився|помилилася|помилятися|помиляється|помилковий|помилково)$/,
  },
  {
    id: 'skarb',
    label: 'скарб',
    description: 'скарб, скарбничка, скарби',
    pattern:
      /^(скарб|скарбу|скарби|скарбів|скарбом|скарбничка|скарбнички|скарбничці|скарбничку|скарбничкою|скарбничок|скарбниця)$/,
  },
  {
    id: 'liky',
    label: 'ліки',
    description: 'ліки, лікар, лікувати',
    pattern:
      /^(ліки|ліків|лікам|ліками|лікар|лікаря|лікареві|лікарю|лікарем|лікарня|лікарні|лікарню|лікувати|лікує|лікують|лікувальний|лікувальна|лікувальні|лікування)$/,
  },
  {
    id: 'spyna',
    label: 'спина',
    description: 'спина, спинка, спинці',
    pattern:
      /^(спина|спини|спині|спину|спиною|спинка|спинки|спинці|спинку|спинкою|спинок)$/,
  },
  {
    id: 'telefon',
    label: 'телефон',
    description: 'телефон, телефону, телефоном',
    pattern:
      /^(телефон|телефону|телефоном|телефони|телефонів|телефонний|телефонна|телефонне|телефонні|телефонного|телефонні|зателефонувати|телефонувати)$/,
  },
  {
    id: 'rozetka',
    label: 'розетка',
    description: 'розетка, розетки, розетку',
    pattern: /^(розетка|розетки|розетці|розетку|розеткою|розеток|розетками|розетках)$/,
  },
  {
    id: 'strakh',
    label: 'страх',
    description: 'страх, страшно, страшний',
    pattern:
      /^(страх|страху|страхом|страшно|страшний|страшна|страшне|страшні|страшного|страшної|страшну|страшити|злякатися)$/,
  },
  {
    id: 'sorom',
    label: 'сором',
    description: 'сором, соромно, соромитися',
    pattern:
      /^(сором|сорому|соромом|соромно|соромитися|соромиться|соромився|соромилася|сором’язливий|сором’язлива|незручно)$/,
  },
  {
    id: 'nozh',
    label: 'ножиці',
    description: 'ножиці, ножицями, ножиць',
    pattern: /^(ножиці|ножиць|ножицям|ножицями|ножицях)$/,
  },
  {
    id: 'pravylo',
    label: 'правило',
    description: 'правило, правила, правильно',
    pattern:
      /^(правило|правила|правилу|правилом|правил|правилами|правилах|правильно|правильний|правильна|правильне|правильні|правильного|правильної|правильну|правильною)$/,
  },
  {
    id: 'oberezh',
    label: 'обережно',
    description: 'обережно, обережний, обережність',
    pattern:
      /^(обережно|обережний|обережна|обережне|обережні|обережного|обережної|обережність|обережності|обережніше)$/,
  },
  {
    id: 'bilochka',
    label: 'білочка',
    description: 'білка, білочка, білочці',
    pattern:
      /^(білка|білки|білку|білочка|білочки|білочці|білочку|білочкою|білочко|білченя|білчині)$/,
  },
  {
    id: 'sovenya',
    label: 'совеня',
    description: 'сова, совеня, совеняті',
    pattern: /^(сова|сови|сову|совою|совеня|совеняти|совеняті|совеням|совенятко|совенятка|совенятку|совині)$/,
  },
  {
    id: 'zaychyk',
    label: 'зайчик',
    description: 'заєць, зайчик, зайченя',
    pattern:
      /^(заєць|зайця|зайцю|зайцем|зайчик|зайчика|зайчику|зайчиком|зайчиків|зайченя|зайченяти|зайченятко|зайчині|зайча)$/,
  },
  {
    id: 'vedmedyk',
    label: 'ведмедик',
    description: 'ведмідь, ведмедик, ведмежа',
    pattern:
      /^(ведмідь|ведмедя|ведмедю|ведмедем|ведмедик|ведмедика|ведмедику|ведмедиком|ведмежа|ведмежати|ведмежатко|ведмежий|ведмежа|ведмежі)$/,
  },
  {
    id: 'lysytsya',
    label: 'лисичка',
    description: 'лисиця, лисичка, лисичці',
    pattern:
      /^(лисиця|лисиці|лисицю|лисичка|лисички|лисичці|лисичку|лисичкою|лисичко|лисеня|лисеняти|лисині|лисячий)$/,
  },
  {
    id: 'yizhak',
    label: 'їжачок',
    description: 'їжак, їжачок, їжачкові',
    pattern:
      /^(їжак|їжака|їжаку|їжаком|їжачок|їжачка|їжачку|їжачкові|їжачком|їжаченя|їжачий|їжачі)$/,
  },
  {
    id: 'borsuk',
    label: 'борсучок',
    description: 'борсук, борсучок, борсучкові',
    pattern:
      /^(борсук|борсука|борсуку|борсуком|борсучок|борсучка|борсучку|борсучкові|борсучком|борсученя|борсучий)$/,
  },
  {
    id: 'myshka',
    label: 'мишка',
    description: 'миша, мишка, мишеня',
    pattern:
      /^(миша|миші|мишу|мишею|мишка|мишки|мишці|мишку|мишкою|мишко|мишеня|мишеняти|мишенятко|мишачий)$/,
  },
  {
    id: 'olen',
    label: 'оленятко',
    description: 'олень, оленя, оленятко',
    pattern:
      /^(олень|оленя|оленю|оленем|оленяти|оленяті|оленятко|оленятка|оленятку|оленятком|оленячі)$/,
  },
  {
    id: 'horykh',
    label: 'горіх',
    description: 'горіх, горішок, горішки',
    pattern:
      /^(горіх|горіха|горіхи|горіхів|горіхом|горішок|горішка|горішку|горішком|горішки|горішків|горішками|горіховий|горіхова|горіхове|горіхові)$/,
  },
  {
    id: 'planch',
    label: 'комп’ютер',
    description: 'планшет, комп’ютер, екран',
    pattern:
      /^(планшет|планшета|планшеті|планшетом|екран|екрана|екрані|екрану|екраном|комп’ютер|комп’ютера|комп’ютері|комп’ютером)$/,
  },
  {
    id: 'malenk',
    label: 'маленький',
    description: 'малий, маленький, малеча',
    pattern:
      /^(малий|мала|мале|малі|малого|малої|малому|малій|малим|малими|малих|малу|маленький|маленька|маленьке|маленькі|маленького|маленької|маленькому|маленькій|маленьким|маленькими|маленьких|маленьку|маленькою|малюк|малюка|малюки|маля|малеча|менше|менший|менша|менші|найменший|найменша)$/,
  },
  {
    id: 'velyk',
    label: 'великий',
    description: 'великий, велика, величезний',
    pattern:
      /^(великий|велика|велике|великі|великого|великої|великому|великій|великим|великими|великих|велику|великою|величезний|величезна|величезне|величезні|більше|більший|більша|більші|найбільший|найбільша)$/,
  },
  {
    id: 'zoshyt',
    label: 'зошит',
    description: 'зошит, зошита, зошиті',
    pattern: /^(зошит|зошита|зошиті|зошиту|зошитом|зошити|зошитів|зошитами|зошитах)$/,
  },
  {
    id: 'chas',
    label: 'час',
    description: 'час, часу, годинник',
    pattern: /^(час|часу|часом|часи|часів|година|години|годину|годин|годинник|годинника|вчасно|своєчасно|щодня)$/,
  },
  {
    id: 'khmar',
    label: 'хмара',
    description: 'хмара, хмаринка, хмарно',
    pattern:
      /^(хмара|хмари|хмарі|хмару|хмарою|хмар|хмарка|хмарки|хмаринку|хмаринка|хмаринки|хмаринок|хмарний|хмарна|хмарне|хмарні|хмарно)$/,
  },
  {
    id: 'zorya',
    label: 'зірка',
    description: 'зірка, зірочка, зоряний',
    pattern:
      /^(зірка|зірки|зірці|зірку|зіркою|зірок|зірочка|зірочки|зірочку|зірочкою|зірочок|зоря|зорі|зорю|зоряний|зоряна|зоряне|зоряні|зоряного|зоряної)$/,
  },
  {
    id: 'kolysk',
    label: 'веселий',
    description: 'веселий, весело, веселощі',
    pattern:
      /^(веселий|весела|веселе|веселі|веселого|веселої|веселому|весело|веселіше|веселощі|веселощів|веселитися|веселиться|повеселішало|звеселив)$/,
  },
];

function groupOccurrences(
  occurrences: StoryTextOccurrence[]
): {
  occurrencesByParagraph: Record<number, StoryTextOccurrence[]>;
  wordKeysWithMatch: Record<string, string[]>;
  matchedSampleWords: string[];
} {
  const occurrencesByParagraph: Record<number, StoryTextOccurrence[]> = {};
  const wordKeysWithMatch: Record<string, string[]> = {};
  const sampleSet = new Set<string>();

  for (const occ of occurrences) {
    if (!occurrencesByParagraph[occ.paragraphIndex]) {
      occurrencesByParagraph[occ.paragraphIndex] = [];
    }
    occurrencesByParagraph[occ.paragraphIndex].push(occ);

    if (!wordKeysWithMatch[occ.wordKey]) {
      wordKeysWithMatch[occ.wordKey] = [];
    }
    wordKeysWithMatch[occ.wordKey].push(occ.id);
    sampleSet.add(occ.text.toLowerCase());
  }

  return {
    occurrencesByParagraph,
    wordKeysWithMatch,
    matchedSampleWords: [...sampleSet],
  };
}

function normalizeFamilyWord(raw: string): string {
  return raw.toLowerCase().replace(/['`ʼ]/g, '’');
}

function collectLetterOccurrences(paragraphs: string[], targetLetterLower: string): StoryTextOccurrence[] {
  const occurrences: StoryTextOccurrence[] = [];
  let seq = 0;

  for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
    const tokens = tokenizeStoryParagraph(paragraphs[pIdx], pIdx);
    for (const token of tokens) {
      if (!token.isWord) continue;
      UKRAINIAN_LETTER_RUN_RE.lastIndex = 0;
      let runMatch: RegExpExecArray | null;
      while ((runMatch = UKRAINIAN_LETTER_RUN_RE.exec(token.text)) !== null) {
        const lower = runMatch[0].toLowerCase();
        for (let i = 0; i < lower.length; i++) {
          if (lower[i] === targetLetterLower) {
            const start = token.start + runMatch.index + i;
            occurrences.push({
              id: `occ_${seq++}`,
              paragraphIndex: pIdx,
              start,
              end: start + 1,
              text: paragraphs[pIdx][start],
              wordKey: token.key,
            });
          }
        }
      }
    }
  }
  return occurrences;
}

function collectComboOccurrences(paragraphs: string[], targetComboLower: string): StoryTextOccurrence[] {
  const occurrences: StoryTextOccurrence[] = [];
  let seq = 0;
  const len = targetComboLower.length;

  for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
    const tokens = tokenizeStoryParagraph(paragraphs[pIdx], pIdx);
    for (const token of tokens) {
      if (!token.isWord) continue;
      UKRAINIAN_LETTER_RUN_RE.lastIndex = 0;
      let runMatch: RegExpExecArray | null;
      while ((runMatch = UKRAINIAN_LETTER_RUN_RE.exec(token.text)) !== null) {
        const lower = runMatch[0].toLowerCase();
        let idx = 0;
        while (idx <= lower.length - len) {
          if (lower.slice(idx, idx + len) === targetComboLower) {
            const start = token.start + runMatch.index + idx;
            occurrences.push({
              id: `occ_${seq++}`,
              paragraphIndex: pIdx,
              start,
              end: start + len,
              text: paragraphs[pIdx].slice(start, start + len),
              wordKey: token.key,
            });
            idx += len; // non-overlapping
          } else {
            idx += 1;
          }
        }
      }
    }
  }
  return occurrences;
}

function collectFamilyOccurrences(paragraphs: string[], family: StoryWordFamily): StoryTextOccurrence[] {
  const occurrences: StoryTextOccurrence[] = [];
  let seq = 0;

  for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
    const tokens = tokenizeStoryParagraph(paragraphs[pIdx], pIdx);
    for (const token of tokens) {
      if (!token.isWord) continue;
      const normalized = normalizeFamilyWord(token.text);
      if (family.pattern.test(normalized)) {
        occurrences.push({
          id: `occ_${seq++}`,
          paragraphIndex: pIdx,
          start: token.start,
          end: token.end,
          text: token.text,
          wordKey: token.key,
        });
      }
    }
  }
  return occurrences;
}

/**
 * Generates candidate letter tasks for a story (balanced counts preferred).
 */
export function getLetterCandidates(paragraphs: string[]): Array<{ letter: string; count: number }> {
  const counts = new Map<string, number>();
  for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
    for (const token of tokenizeStoryParagraph(paragraphs[pIdx], pIdx)) {
      if (!token.isWord) continue;
      UKRAINIAN_LETTER_RUN_RE.lastIndex = 0;
      let runMatch: RegExpExecArray | null;
      while ((runMatch = UKRAINIAN_LETTER_RUN_RE.exec(token.text)) !== null) {
        for (const ch of runMatch[0].toLowerCase()) {
          counts.set(ch, (counts.get(ch) ?? 0) + 1);
        }
      }
    }
  }
  const all = [...counts.entries()]
    .filter(([, c]) => c >= 2)
    .map(([letter, count]) => ({ letter, count }));
  const ideal = all.filter((item) => item.count >= 4 && item.count <= 18);
  return ideal.length > 0 ? ideal : all;
}

/**
 * Generates candidate 2–3 letter combinations containing at least one Ukrainian vowel.
 * Works purely from the story text without needing syllable boundaries.
 */
export function getComboCandidates(paragraphs: string[]): Array<{ combo: string; count: number }> {
  const runs: string[] = [];
  for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
    for (const token of tokenizeStoryParagraph(paragraphs[pIdx], pIdx)) {
      if (!token.isWord) continue;
      UKRAINIAN_LETTER_RUN_RE.lastIndex = 0;
      let runMatch: RegExpExecArray | null;
      while ((runMatch = UKRAINIAN_LETTER_RUN_RE.exec(token.text)) !== null) {
        if (runMatch[0].length >= 2) {
          runs.push(runMatch[0].toLowerCase());
        }
      }
    }
  }

  const candidateSet = new Set<string>();
  const approxCounts = new Map<string, number>();
  for (const lower of runs) {
    for (const len of [2, 3]) {
      if (lower.length < len) continue;
      const seenInRun = new Set<string>();
      for (let i = 0; i <= lower.length - len; i++) {
        const sub = lower.slice(i, i + len);
        if (!UKRAINIAN_VOWELS_RE.test(sub)) continue;
        if (!seenInRun.has(sub)) {
          seenInRun.add(sub);
          const next = (approxCounts.get(sub) ?? 0) + 1;
          approxCounts.set(sub, next);
          if (next >= 2) candidateSet.add(sub);
        }
      }
    }
  }

  const verified: Array<{ combo: string; count: number }> = [];
  for (const combo of candidateSet) {
    const approx = approxCounts.get(combo) ?? 0;
    if (approx > 16) continue;
    const len = combo.length;
    let realCount = 0;
    for (const lower of runs) {
      let idx = 0;
      while (idx <= lower.length - len) {
        const found = lower.indexOf(combo, idx);
        if (found === -1) break;
        realCount += 1;
        if (realCount > 16) break;
        idx = found + len;
      }
      if (realCount > 16) break;
    }
    if (realCount >= 2 && realCount <= 16) {
      verified.push({ combo, count: realCount });
    }
  }

  const ideal = verified.filter((item) => item.count >= 3 && item.count <= 10);
  if (ideal.length > 0) return ideal;
  return verified;
}

/**
 * Returns all curated word families that appear at least twice in the story,
 * prioritizing families with 2+ distinct word forms for richer learning.
 */
export function getFamilyCandidates(
  paragraphs: string[]
): Array<{ family: StoryWordFamily; count: number; distinctForms: number }> {
  const hits: Array<{ family: StoryWordFamily; count: number; distinctForms: number }> = [];
  for (const family of STORY_WORD_FAMILIES) {
    const occs = collectFamilyOccurrences(paragraphs, family);
    if (occs.length >= 2) {
      const distinctForms = new Set(occs.map((o) => normalizeFamilyWord(o.text))).size;
      hits.push({ family, count: occs.length, distinctForms });
    }
  }
  const multiForm = hits.filter((h) => h.distinctForms >= 2);
  return multiForm.length > 0 ? multiForm : hits;
}

function pickRandom<T>(items: readonly T[], rng: () => number): T {
  const idx = Math.floor(Math.max(0, Math.min(0.999999, rng())) * items.length);
  return items[idx];
}

export function buildStorySearchTask(
  story: AnimalStory,
  kind: StoryTaskKind,
  excludeId?: string,
  rng: () => number = Math.random
): StorySearchTask | null {
  const paragraphs = getStoryParagraphTurns(story).map((t) => t.text);

  if (kind === 'letter') {
    const candidates = getLetterCandidates(paragraphs);
    if (candidates.length === 0) return null;
    const pool =
      excludeId && candidates.length > 1
        ? candidates.filter((c) => `letter:${c.letter}` !== excludeId)
        : candidates;
    const picked = pickRandom(pool.length > 0 ? pool : candidates, rng);
    const occurrences = collectLetterOccurrences(paragraphs, picked.letter);
    const grouped = groupOccurrences(occurrences);
    return {
      kind: 'letter',
      id: `letter:${picked.letter}`,
      targetDisplay: picked.letter.toUpperCase(),
      totalCount: occurrences.length,
      occurrences,
      ...grouped,
    };
  }

  if (kind === 'combo') {
    const candidates = getComboCandidates(paragraphs);
    if (candidates.length === 0) return null;
    const pool =
      excludeId && candidates.length > 1
        ? candidates.filter((c) => `combo:${c.combo}` !== excludeId)
        : candidates;
    const picked = pickRandom(pool.length > 0 ? pool : candidates, rng);
    const occurrences = collectComboOccurrences(paragraphs, picked.combo);
    const grouped = groupOccurrences(occurrences);
    return {
      kind: 'combo',
      id: `combo:${picked.combo}`,
      targetDisplay: picked.combo.toUpperCase(),
      totalCount: occurrences.length,
      occurrences,
      ...grouped,
    };
  }

  // family
  const candidates = getFamilyCandidates(paragraphs);
  if (candidates.length === 0) return null;
  const pool =
    excludeId && candidates.length > 1
      ? candidates.filter((c) => `family:${c.family.id}` !== excludeId)
      : candidates;
  const picked = pickRandom(pool.length > 0 ? pool : candidates, rng);
  const occurrences = collectFamilyOccurrences(paragraphs, picked.family);
  const grouped = groupOccurrences(occurrences);
  return {
    kind: 'family',
    id: `family:${picked.family.id}`,
    targetDisplay: picked.family.label,
    subtitle: picked.family.description,
    totalCount: occurrences.length,
    occurrences,
    ...grouped,
  };
}

/**
 * Checks which task kinds have at least one valid task in the given story.
 */
export function getAvailableStoryTaskKinds(story: AnimalStory): Record<StoryTaskKind, boolean> {
  const paragraphs = getStoryParagraphTurns(story).map((t) => t.text);
  return {
    letter: getLetterCandidates(paragraphs).length > 0,
    combo: getComboCandidates(paragraphs).length > 0,
    family: getFamilyCandidates(paragraphs).length > 0,
  };
}
