import { ANIMALS, AnimalCharacter, AnimalId, getAnimalById, inflectByGender } from './data';
import type { PlayerProgress, VisitMission } from './engine';

/** Canonical unordered pair key for two distinct animals (always sorted alphabetically). */
export function makeIntroductionPairKey(a: AnimalId, b: AnimalId): string {
  return a < b ? `${a}_${b}` : `${b}_${a}`;
}

export function splitIntroductionPairKey(pairKey: string): [AnimalId, AnimalId] {
  const [first, second] = pairKey.split('_') as [AnimalId, AnimalId];
  return [first, second];
}

/** All 36 unique unordered animal pairs (9 × 8 / 2 = 36). */
export const ALL_INTRODUCTION_PAIR_KEYS: readonly string[] = (() => {
  const ids = [...ANIMALS.map((a) => a.id)].sort();
  const keys: string[] = [];
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      keys.push(`${ids[i]}_${ids[j]}`);
    }
  }
  return keys;
})();

/**
 * Real generated watercolor outdoor meeting illustrations (WebP, 4:3 landscape).
 * Zero vector placeholders — pairs not listed here gracefully fall back to
 * the friend recommendation scenario or dual portrait card until generated.
 */
export const MEETING_ILLUSTRATION_URLS: Record<string, string> = {
  // Batch 1 (6/36)
  bear_bunny: '/src/assets/images/meetings/bear_bunny.webp',
  bear_fox: '/src/assets/images/meetings/bear_fox.webp',
  bunny_fox: '/src/assets/images/meetings/bunny_fox.webp',
  bear_hedgehog: '/src/assets/images/meetings/bear_hedgehog.webp',
  bunny_hedgehog: '/src/assets/images/meetings/bunny_hedgehog.webp',
  fox_hedgehog: '/src/assets/images/meetings/fox_hedgehog.webp',
  // Batch 2 (12/36)
  badger_bear: '/src/assets/images/meetings/badger_bear.webp',
  badger_bunny: '/src/assets/images/meetings/badger_bunny.webp',
  badger_deer: '/src/assets/images/meetings/badger_deer.webp',
  badger_fox: '/src/assets/images/meetings/badger_fox.webp',
  badger_hedgehog: '/src/assets/images/meetings/badger_hedgehog.webp',
  badger_mouse: '/src/assets/images/meetings/badger_mouse.webp',
  // Batch 3 (18/36)
  badger_owl: '/src/assets/images/meetings/badger_owl.webp',
  badger_squirrel: '/src/assets/images/meetings/badger_squirrel.webp',
  bear_deer: '/src/assets/images/meetings/bear_deer.webp',
  bear_mouse: '/src/assets/images/meetings/bear_mouse.webp',
  bear_owl: '/src/assets/images/meetings/bear_owl.webp',
  bear_squirrel: '/src/assets/images/meetings/bear_squirrel.webp',
  // Batch 4 (24/36)
  bunny_deer: '/src/assets/images/meetings/bunny_deer.webp',
  bunny_mouse: '/src/assets/images/meetings/bunny_mouse.webp',
  bunny_owl: '/src/assets/images/meetings/bunny_owl.webp',
  bunny_squirrel: '/src/assets/images/meetings/bunny_squirrel.webp',
  deer_fox: '/src/assets/images/meetings/deer_fox.webp',
  deer_hedgehog: '/src/assets/images/meetings/deer_hedgehog.webp',
  // Batch 5 (30/36)
  deer_mouse: '/src/assets/images/meetings/deer_mouse.webp',
  deer_owl: '/src/assets/images/meetings/deer_owl.webp',
  deer_squirrel: '/src/assets/images/meetings/deer_squirrel.webp',
  fox_mouse: '/src/assets/images/meetings/fox_mouse.webp',
  fox_owl: '/src/assets/images/meetings/fox_owl.webp',
  fox_squirrel: '/src/assets/images/meetings/fox_squirrel.webp',
  // Batch 6 (36/36 — complete!)
  hedgehog_mouse: '/src/assets/images/meetings/hedgehog_mouse.webp',
  hedgehog_owl: '/src/assets/images/meetings/hedgehog_owl.webp',
  hedgehog_squirrel: '/src/assets/images/meetings/hedgehog_squirrel.webp',
  mouse_owl: '/src/assets/images/meetings/mouse_owl.webp',
  mouse_squirrel: '/src/assets/images/meetings/mouse_squirrel.webp',
  owl_squirrel: '/src/assets/images/meetings/owl_squirrel.webp',
};

export function getMeetingIllustrationUrl(a: AnimalId, b: AnimalId): string | null {
  const key = makeIntroductionPairKey(a, b);
  return MEETING_ILLUSTRATION_URLS[key] ?? null;
}

export function getNextUnillustratedMeetingBatch(batchSize: number = 6): string[] {
  return ALL_INTRODUCTION_PAIR_KEYS.filter((k) => !MEETING_ILLUSTRATION_URLS[k]).slice(
    0,
    batchSize
  );
}

interface NatureSettingTemplate {
  locationLabel: string;
  openingPhrase: string;
  activityHint: string;
}

const DEFAULT_NATURE_SETTINGS: readonly NatureSettingTemplate[] = [
  {
    locationLabel: 'На сонячній стежинці',
    openingPhrase: 'Ясного ранку на сонячній лісовій стежинці, де співали пташки й цвіли ромашки,',
    activityHint: 'разом назбирали букет польових квітів',
  },
  {
    locationLabel: 'Біля лісового струмочка',
    openingPhrase: 'Теплого дня біля прозорого лісового струмочка, що тихо дзюрчав між камінцями,',
    activityHint: 'пустили по воді паперового човника',
  },
  {
    locationLabel: 'На ягідній галявинці',
    openingPhrase: 'Пахучого літнього дня на узліссі біля кущиків стиглих лісових ягід',
    activityHint: 'вирішили розділити найсолодші ягідки',
  },
  {
    locationLabel: 'Під розлогим дубом',
    openingPhrase: 'У затишній тіні під старим розлогим дубом, де кружляли золоті порошинки світла,',
    activityHint: 'послухали, як шелестить листя на вітерці',
  },
  {
    locationLabel: 'Серед запашної конюшини',
    openingPhrase: 'Серед високої зеленої трави й пухнастої конюшини на тихій галявині',
    activityHint: 'погралися в хованки за кущиками',
  },
  {
    locationLabel: 'Біля березового гаю',
    openingPhrase: 'На краю світлого березового гаю, де лагідно мерехтіло вранішнє сонечко,',
    activityHint: 'помилувалися веселими метеликами',
  },
];

/** Hand-tuned outdoor setting labels & openings matching the generated watercolor scenes. */
const PAIR_SETTING_OVERRIDES: Partial<Record<string, NatureSettingTemplate>> = {
  bear_bunny: {
    locationLabel: 'На сонячній галявині з ромашками',
    openingPhrase:
      'Одного сонячного ранку на галявині, вкритій ромашками й конюшиною, де кружляли барвисті метелики,',
    activityHint: 'поділилися усмішками й домовилися разом погуляти стежинкою',
  },
  bear_fox: {
    locationLabel: 'Біля ягідних кущів на узліссі',
    openingPhrase:
      'Ясного теплого дня біля узлісся, рясно всипаного стиглими лісовими ягідками та дзвіночками,',
    activityHint: 'посміялися й домовилися навідатися одне до одного на ягідний чайок',
  },
  bunny_fox: {
    locationLabel: 'Біля старого пенька та кульбаб',
    openingPhrase:
      'Лагідного пообіддя на квітковому пагорбі біля старого моховитого пенька, де літали пушинки кульбаб,',
    activityHint: 'весело помахали лапками й стали справжніми друзями',
  },
  bear_hedgehog: {
    locationLabel: 'У сонячному яблуневому саду',
    openingPhrase:
      'У затишному саду під розлогою яблунею, де в м’якій траві виблискували червоні яблучка,',
    activityHint: 'щиро привіталися й замислили разом зібрати гостинці',
  },
  bunny_hedgehog: {
    locationLabel: 'На дерев’яному місточку через струмок',
    openingPhrase:
      'На чепурному дерев’яному місточку через дзюркотливий струмок, оточений блакитними незабудками,',
    activityHint: 'помилувалися сонячними зайчиками на воді й потоваришували',
  },
  fox_hedgehog: {
    locationLabel: 'На моховій стежинці серед папороті',
    openingPhrase:
      'На тихій лісовій стежинці, вистеленій м’яким мохом, ніжною папороттю та маленькими грибочками,',
    activityHint: 'тепло познайомилися та домовилися скоро зустрітися у гостях',
  },
  badger_bear: {
    locationLabel: 'На сосновій галявині біля колоди',
    openingPhrase:
      'У тихому сосновому борі біля моховитої колоди та пишної папороті, куди пробивалися золоті промінчики,',
    activityHint: 'щиро обійнялися усмішками й домовилися погуляти разом',
  },
  badger_bunny: {
    locationLabel: 'На піщаній стежці біля лаванди',
    openingPhrase:
      'На сонячній піщаній стежинці, уздовж якої цвіли пахуча лаванда, рожева конюшина й ромашки,',
    activityHint: 'радісно помахали одне одному лапками та стали друзями',
  },
  badger_deer: {
    locationLabel: 'У світлому березовому гаю',
    openingPhrase:
      'У ясному березовому гаю, де поміж білокорими деревами пурхали маленькі жовті метелики,',
    activityHint: 'помилувалися теплим сонечком і залюбки подружилися',
  },
  badger_fox: {
    locationLabel: 'На пагорбі з маками й ромашками',
    openingPhrase:
      'На просторому зеленому пагорбі, рясно вкритому червоними маками, ромашками та ягідними кущиками,',
    activityHint: 'весело погомоніли та домовилися невдовзі зустрітися за чаєм',
  },
  badger_hedgehog: {
    locationLabel: 'У золотому дубовому гаю',
    openingPhrase:
      'У затишному осінньому лісі серед золотого кленового листя, м’якого моху та маленьких грибочків,',
    activityHint: 'позбирали яскраві листочки й щиро потоваришували',
  },
  badger_mouse: {
    locationLabel: 'Біля дерев’яного тину на лузі',
    openingPhrase:
      'На сонячному краю квітучого лугу біля низенького дерев’яного тину з ромашками та дзвіночками,',
    activityHint: 'тепло поспілкувалися й домовилися частіше ходити в гості',
  },
  badger_owl: {
    locationLabel: 'На узліссі зі світлячками на заході сонця',
    openingPhrase:
      'Теплого вечора біля невисокої кам’яної огорожі на краю соснового лісу, де спалахнули перші світлячки,',
    activityHint: 'помилувалися лагідним заходом сонця й залюбки подружилися',
  },
  badger_squirrel: {
    locationLabel: 'Під старим розлогим дубом',
    openingPhrase:
      'Золотого ранку під могутнім старим дубом, серед моховитого коріння, жолудів та барвистого листя,',
    activityHint: 'разом позбирали золоті жолуді й весело потоваришували',
  },
  bear_deer: {
    locationLabel: 'Біля вербового струмочка',
    openingPhrase:
      'Ясного ранку біля прозорого струмочка під схиленими гілками верби, серед блакитних незабудок,',
    activityHint: 'помилувалися сонячними відблисками на воді та стали друзями',
  },
  bear_mouse: {
    locationLabel: 'Біля лавки на конюшиновому лузі',
    openingPhrase:
      'Теплого пообіддя серед високої трави, рожевої конюшини й ромашок біля дерев’яної лавки,',
    activityHint: 'відпочили на сонечку й домовилися навідуватися одне до одного',
  },
  bear_owl: {
    locationLabel: 'На тихому пагорбі під молодим місяцем',
    openingPhrase:
      'Спокійного вечора на моховитому пагорбі з видом на туманний ліс, коли в небі засяяв тоненький місяць,',
    activityHint: 'поговорили про добрі казочки й щиро потоваришували',
  },
  bear_squirrel: {
    locationLabel: 'На осінній стежці серед ліщини',
    openingPhrase:
      'Золотої днини на лісовій стежці, укритій опалим листям біля кущиків ліщини з горішками,',
    activityHint: 'весело помахали лапками й стали добрими друзями',
  },
  bunny_deer: {
    locationLabel: 'На сонячній галявині з жовтцями',
    openingPhrase:
      'Ніжного ранку на сонячній галявині, рясно всипаній жовтими жовтцями, ромашками та берізками,',
    activityHint: 'весело перезирнулися й залюбки подружилися',
  },
  bunny_mouse: {
    locationLabel: 'На стежці серед суничного цвіту',
    openingPhrase:
      'Теплого пообіддя на вузькій садовій стежинці серед конюшини, троянд і білого суничного цвіту,',
    activityHint: 'щиро привіталися й стали найкращими сусідами',
  },
  bunny_owl: {
    locationLabel: 'На лісовій стежці з дзвіночками',
    openingPhrase:
      'Лагідного вечора на тихій лісовій стежинці поміж блакитними дзвіночками, папороттю та мохом,',
    activityHint: 'тепло познайомилися й домовилися разом почитати казки',
  },
  bunny_squirrel: {
    locationLabel: 'Біля старого дупла на узліссі',
    openingPhrase:
      'Сонячної днини біля старого моховитого дерева з дуплом, оточеного лісовими горішками,',
    activityHint: 'радісно помахали одне одному лапками та подружилися',
  },
  deer_fox: {
    locationLabel: 'Під квітучою дикою вишнею',
    openingPhrase:
      'На мальовничому зеленому пагорбі під квітучими гілками дикої вишні та ягідними кущиками,',
    activityHint: 'усміхнулися сонечку й домовилися дружити',
  },
  deer_hedgehog: {
    locationLabel: 'Біля струмка під промінням сонця',
    openingPhrase:
      'На спокійному моховитому березі лісового струмочка з гладенькими камінцями та рожевими квітами,',
    activityHint: 'тепло привітали одне одного й залюбки потоваришували',
  },
  deer_mouse: {
    locationLabel: 'Біля стежки з камінців у лузі',
    openingPhrase:
      'Ясного ранку на сонячному квітковому лузі біля пласких моховитих камінців та рожевої конюшини,',
    activityHint: 'весело помахали одне одному й стали добрими друзями',
  },
  deer_owl: {
    locationLabel: 'Серед світлячків у сутінках',
    openingPhrase:
      'Ніжного вечора в тихому березовому гаю, де поміж дзвіночками закружляли золоті світлячки під молодим місяцем,',
    activityHint: 'послухали тишу літнього вечора й щиро подружилися',
  },
  deer_squirrel: {
    locationLabel: 'Під золотими кленами восени',
    openingPhrase:
      'Ясної осінньої днини під кронами золотих кленів і дубів, де кружляли бурштинові листочки,',
    activityHint: 'позбирали блискучі жолуді й весело потоваришували',
  },
  fox_mouse: {
    locationLabel: 'На кам’яній стежці біля ягід',
    openingPhrase:
      'Теплого дня на кам’яній стежинці уздовж ягідних кущів, де цвіли ромашки й червоніли лісові сунички,',
    activityHint: 'щиро привіталися й домовилися частіше ходити в гості',
  },
  fox_owl: {
    locationLabel: 'Серед вересу на вечірньому пагорбі',
    openingPhrase:
      'Спокійного заходу сонця на туманному пагорбі, вкритому ніжним фіолетовим вересом і м’яким мохом,',
    activityHint: 'помилувалися лагідним небом і стали добрими сусідами',
  },
  fox_squirrel: {
    locationLabel: 'У сонячному ліщиновому гаю',
    openingPhrase:
      'Золотого пообіддя у світлому ліщиновому гаю, де поміж грибочками й опалим листям гралися промінчики сонця,',
    activityHint: 'радісно привіталися й домовилися разом прогулюватися лісом',
  },
  hedgehog_mouse: {
    locationLabel: 'У яблуневому саду біля парканчика',
    openingPhrase:
      'Сонячного пообіддя на краю яблуневого саду біля низенького парканчика, де в траві червоніли стиглі яблучка,',
    activityHint: 'радісно привіталися й домовилися скоро почаювати разом',
  },
  hedgehog_owl: {
    locationLabel: 'На вечірній стежці зі світлячками',
    openingPhrase:
      'Спокійного вечора на лісовій стежці поміж моховитим корінням, грибочками та мерехтливими світлячками,',
    activityHint: 'тепло познайомилися й пообіцяли почитати разом казочки',
  },
  hedgehog_squirrel: {
    locationLabel: 'На золотій осінній галявині',
    openingPhrase:
      'Ясного осіннього ранку на галявині під високими дубами, устеленій золотим листям і жолудями,',
    activityHint: 'весело помахали одне одному лапками та стали друзями',
  },
  mouse_owl: {
    locationLabel: 'На сутінковому лузі з ромашками',
    openingPhrase:
      'Тихого вечора на запашному лузі біля моховитого камінця, ромашок і теплих світлячків,',
    activityHint: 'послухали шелест трав і щиро потоваришували',
  },
  mouse_squirrel: {
    locationLabel: 'Біля сонячного пенька з жолудями',
    openingPhrase:
      'Теплого ранку біля старого моховитого пенька, оточеного жолудями, конюшиною та ніжною папороттю,',
    activityHint: 'радісно привіталися й домовилися дружити',
  },
  owl_squirrel: {
    locationLabel: 'На вершечку пагорба під молодим місяцем',
    openingPhrase:
      'Лагідного вечора на високому пагорбі під дубовими гілками, звідки виднівся ліс під молодим місяцем,',
    activityHint: 'помилувалися тихими краєвидами й стали добрими друзями',
  },
};

function getSettingForPair(pairKey: string): NatureSettingTemplate {
  const custom = PAIR_SETTING_OVERRIDES[pairKey];
  if (custom) return custom;
  let hash = 0;
  for (let i = 0; i < pairKey.length; i++) {
    hash = (hash * 31 + pairKey.charCodeAt(i)) >>> 0;
  }
  return DEFAULT_NATURE_SETTINGS[hash % DEFAULT_NATURE_SETTINGS.length];
}

interface AnimalDialogProfile {
  instrumentalName: string;
  vocativeName: string;
  noticedDetail: string;
  walkReason: string;
  favoriteAccusative: string;
  houseLocationReply: string;
  inHouseLocative: string;
  fromHousePhrase: string;
  inviteOffer: string;
  shortAccept: string;
}

const ANIMAL_DIALOG_PROFILES: Record<AnimalId, AnimalDialogProfile> = {
  bunny: {
    instrumentalName: 'Зайчиком',
    vocativeName: 'Зайчику',
    noticedDetail: 'у тебе такі симпатичні довгі вушка і гарний блакитний шарфик',
    walkReason: 'гуляв у пошуках свіжих хрустких морквинок',
    favoriteAccusative: 'хрусткі свіжі морквинки',
    houseLocationReply: 'моя домівка — «Сонячна нірка»',
    inHouseLocative: 'у «Сонячній нірці»',
    fromHousePhrase: 'із «Сонячної нірки»',
    inviteOffer: 'Приходь до мене в «Сонячну нірку» — я почастую тебе свіжими морквинками',
    shortAccept: 'Обов’язково пристрибаю',
  },
  bear: {
    instrumentalName: 'Ведмедиком',
    vocativeName: 'Ведмедику',
    noticedDetail: 'у тебе такий теплий в’язаний жилет і дуже добра усмішка',
    walkReason: 'вийшов на прогулянку та думав про запашний квітковий медок',
    favoriteAccusative: 'запашний квітковий медок',
    houseLocationReply: 'моя затишна «Медова хатинка» якраз за стежкою',
    inHouseLocative: 'у «Медовій хатинці»',
    fromHousePhrase: 'із «Медової хатинки»',
    inviteOffer: 'Заходь до мене в «Медову хатинку» — почастую тебе чайком із запашним медком',
    shortAccept: 'Із великою радістю завітаю',
  },
  fox: {
    instrumentalName: 'Лисичкою',
    vocativeName: 'Лисичко',
    noticedDetail: 'у тебе такий ошатний зелений беретик із ягідками',
    walkReason: 'збирала до кошика стиглі лісові сунички',
    favoriteAccusative: 'стиглі лісові суниці',
    houseLocationReply: 'я мешкаю на «Ягідній галявині»',
    inHouseLocative: 'на «Ягідній галявині»',
    fromHousePhrase: 'із «Ягідної галявини»',
    inviteOffer: 'Завітай на мою «Ягідну галявину» — пригощу тебе солодкими лісовими суницями',
    shortAccept: 'Обов’язково прийду в гості',
  },
  hedgehog: {
    instrumentalName: 'Їжачком',
    vocativeName: 'Їжачку',
    noticedDetail: 'у тебе така яскрава хустинка в горошок і чепурний кошик за спиною',
    walkReason: 'виглядав у траві солодкі соковиті яблучка',
    favoriteAccusative: 'солодкі соковиті яблучка',
    houseLocationReply: 'мене легко знайти біля хатинки «Яблучний пеньок»',
    inHouseLocative: 'біля «Яблучного пенька»',
    fromHousePhrase: 'із «Яблучного пенька»',
    inviteOffer: 'Забігай до мого «Яблучного пенька» — почастую тебе солодкими яблучками просто з саду',
    shortAccept: 'Дякую, обов’язково забіжу',
  },
  squirrel: {
    instrumentalName: 'Білочкою',
    vocativeName: 'Білочко',
    noticedDetail: 'у тебе такий пухнастий вогняний хвостик і веселі оченята',
    walkReason: 'вибігла назбирати лісових горішків та золотих жолудів',
    favoriteAccusative: 'золоті жолуді та лісові горішки',
    houseLocationReply: 'моє затишне «Дупло на дубі» височіє просто над стежиною',
    inHouseLocative: 'у «Дуплі на дубі»',
    fromHousePhrase: 'із «Дупла на дубі»',
    inviteOffer: 'Зазирай у «Дупло на дубі» — поділюся з тобою найсмачнішими горішками',
    shortAccept: 'Із задоволенням прийду',
  },
  owl: {
    instrumentalName: 'Совеням',
    vocativeName: 'Совеня',
    noticedDetail: 'у тебе такі уважні й дуже добрі очі',
    walkReason: 'спостерігало за небом і мріяло почитати нові казочки',
    favoriteAccusative: 'добрі книжечки казок і хрустке печиво',
    houseLocationReply: 'я живу нагорі, у «Зоряній вежі»',
    inHouseLocative: 'у «Зоряній вежі»',
    fromHousePhrase: 'із «Зоряної вежі»',
    inviteOffer: 'Завітай до «Зоряної вежі» — погортаємо разом книжечку казок і почаюємо з печивом',
    shortAccept: 'Буду дуже радий погостювати',
  },
  mouse: {
    instrumentalName: 'Мишкою',
    vocativeName: 'Мишко',
    noticedDetail: 'у тебе такі милі круглі вушка і щирий погляд',
    walkReason: 'мріяла про шматочок запашного сирку до чаю',
    favoriteAccusative: 'запашний сирок і пухкі булочки',
    houseLocationReply: 'моя чепурна «Сирна комірка» сховалася під кущиком',
    inHouseLocative: 'у «Сирній комірці»',
    fromHousePhrase: 'із «Сирної комірки»',
    inviteOffer: 'Заходь до мене в «Сирну комірку» — пригощу тебе запашним сирком і теплою булочкою',
    shortAccept: 'Неодмінно завітаю',
  },
  badger: {
    instrumentalName: 'Борсучком',
    vocativeName: 'Борсучку',
    noticedDetail: 'у тебе такий охайний вигляд і спокійна, привітна усмішка',
    walkReason: 'прогулювався, обдумуючи рецепт святкового тортика',
    favoriteAccusative: 'святковий тортик і тепле какао',
    houseLocationReply: 'моя «Мохова оселя» зовсім недалеко за пагорбом',
    inHouseLocative: 'у «Моховій оселі»',
    fromHousePhrase: 'із «Мохової оселі»',
    inviteOffer: 'Приходь до моєї «Мохової оселі» — я спечу для нас тортик і зварю ароматне какао',
    shortAccept: 'Щиро дякую, неодмінно завітаю',
  },
  deer: {
    instrumentalName: 'Оленятком',
    vocativeName: 'Оленятко',
    noticedDetail: 'у тебе така легка хода і сонячна, лагідна усмішка',
    walkReason: 'гуляло сонячними травами й раділо стиглим вишенькам',
    favoriteAccusative: 'медові цукерки й стиглі вишеньки',
    houseLocationReply: 'моя домівка — «Світла поляна» біля березового гаю',
    inHouseLocative: 'на «Світлій поляні»',
    fromHousePhrase: 'зі «Світлої поляни»',
    inviteOffer: 'Приходь на «Світлу поляну» — погуляємо серед квітів, а потім почастую тебе медовою цукеркою',
    shortAccept: 'Із радістю прийду погуляти',
  },
};

function acceptPhraseForGender(gender: AnimalCharacter['gender'], profile: AnimalDialogProfile): string {
  if (profile.instrumentalName === 'Совеням') {
    return inflectByGender(gender, {
      m: 'Буду дуже радий погостювати',
      f: 'Буду дуже рада погостювати',
      n: 'Буду дуже раде погостювати',
    });
  }
  return profile.shortAccept;
}

export type IntroductionSpeaker = 'narrator' | 'a' | 'b' | 'c';

export interface IntroductionLine {
  speaker: IntroductionSpeaker;
  text: string;
}

export type IntroductionEventKind = 'opening' | 'nature_meeting' | 'recommendation';

export interface IntroductionEvent {
  id: string;
  kind: IntroductionEventKind;
  pairKey: string;
  animalAId: AnimalId;
  animalBId: AnimalId;
  /** Optional third participant for recommendation dialogues (the listener). */
  listenerAnimalId?: AnimalId;
  /** For 'recommendation', the friend who is being newly introduced (always animalBId). */
  newlyUnlockedAnimalId: AnimalId | null;
  title: string;
  locationLabel: string;
  imageUrl: string | null;
  lines: IntroductionLine[];
  /** Simpler greeting monologue shown if the user unexpectedly left before seeing a recommendation modal. */
  recommendationMeadowText?: string;
}

function metVerb(gender: AnimalCharacter['gender']): string {
  return inflectByGender(gender, {
    m: 'зустрівся',
    f: 'зустрілася',
    n: 'зустрілося',
  });
}

function sawVerb(gender: AnimalCharacter['gender']): string {
  return inflectByGender(gender, {
    m: 'не бачив',
    f: 'не бачила',
    n: 'не бачило',
  });
}

function gladWord(gender: AnimalCharacter['gender']): string {
  return inflectByGender(gender, {
    m: 'радий',
    f: 'рада',
    n: 'раде',
  });
}

export function buildIntroductionDialogue(
  aId: AnimalId,
  bId: AnimalId
): {
  pairKey: string;
  title: string;
  locationLabel: string;
  imageUrl: string | null;
  lines: IntroductionLine[];
} {
  const pairKey = makeIntroductionPairKey(aId, bId);
  const animalA = getAnimalById(aId);
  const animalB = getAnimalById(bId);
  const profileA = ANIMAL_DIALOG_PROFILES[aId];
  const profileB = ANIMAL_DIALOG_PROFILES[bId];
  const setting = getSettingForPair(pairKey);

  const lines: IntroductionLine[] = [
    {
      speaker: 'narrator',
      text: `${setting.openingPhrase} ${animalA.shortName} уперше ${metVerb(animalA.gender)} з ${profileB.instrumentalName}.`,
    },
    {
      speaker: 'a',
      text: `Привіт! Я тебе тут раніше ${sawVerb(animalA.gender)} — ${profileB.noticedDetail}. Ти теж живеш неподалік?`,
    },
    {
      speaker: 'b',
      text: `Привіт! Еге ж, зовсім поруч — ${profileB.houseLocationReply}. Мене звати ${animalB.name}. Я дуже ${gladWord(animalB.gender)} знайомству! А ти хто і куди прямуєш?`,
    },
    {
      speaker: 'a',
      text: `А я — ${animalA.name}! Якраз ${profileA.walkReason}, бо просто обожнюю ${profileA.favoriteAccusative}. А ти що найбільше любиш?`,
    },
    {
      speaker: 'b',
      text: `О, а я найбільше люблю ${profileB.favoriteAccusative}! ${profileB.inviteOffer}!`,
    },
    {
      speaker: 'a',
      text: `${acceptPhraseForGender(animalA.gender, profileA)}, ${profileB.vocativeName}! І ти обов’язково навідайся до мене. ${profileA.inviteOffer}!`,
    },
    {
      speaker: 'narrator',
      text: `Вони ${setting.activityHint}. Так на лісовій галявині з’явилася нова щира дружба!`,
    },
  ];

  return {
    pairKey,
    title: `Знайомство: ${animalA.shortName} і ${animalB.shortName}`,
    locationLabel: setting.locationLabel,
    imageUrl: getMeetingIllustrationUrl(aId, bId),
    lines,
  };
}

export function buildRecommendationMonologues(
  recommenderId: AnimalId,
  listenerId: AnimalId,
  newFriendId: AnimalId
): { departureText: string; meadowText: string } {
  const recommender = getAnimalById(recommenderId);
  const newFriend = getAnimalById(newFriendId);
  const listenerProfile = ANIMAL_DIALOG_PROFILES[listenerId];
  const newProfile = ANIMAL_DIALOG_PROFILES[newFriendId];

  const wantedVerb = inflectByGender(recommender.gender, {
    m: 'хотів',
    f: 'хотіла',
    n: 'хотіло',
  });
  const withFriendPhrase = inflectByGender(newFriend.gender, {
    m: 'одним своїм давнім другом',
    f: 'однією своєю давньою подругою',
    n: 'одним своїм давнім другом',
  });
  const welcomeFriendPhrase = inflectByGender(newFriend.gender, {
    m: 'мого давнього друга',
    f: 'мою давню подругу',
    n: 'мого давнього друга',
  });

  const departureText = `Чекай, ${listenerProfile.vocativeName}, я ще ${wantedVerb} познайомити тебе з ${withFriendPhrase} — це ${newFriend.name} ${newProfile.fromHousePhrase}!`;
  const meadowText = `Вітайте ${welcomeFriendPhrase} — це ${newFriend.name} ${newProfile.fromHousePhrase}!`;

  return { departureText, meadowText };
}

export function buildRecommendationDialogue(
  recommenderId: AnimalId,
  listenerId: AnimalId,
  newFriendId: AnimalId
): {
  pairKey: string;
  title: string;
  locationLabel: string;
  lines: IntroductionLine[];
  meadowText: string;
} {
  const recommender = getAnimalById(recommenderId);
  const newFriend = getAnimalById(newFriendId);
  const pairKey = makeIntroductionPairKey(recommenderId, newFriendId);
  const { departureText, meadowText } = buildRecommendationMonologues(
    recommenderId,
    listenerId,
    newFriendId
  );

  return {
    pairKey,
    title: `Новий друг: ${newFriend.name}`,
    locationLabel: `Знайомство через ${recommender.genitiveName}`,
    lines: [{ speaker: 'a', text: departureText }],
    meadowText,
  };
}

export function createInitialIntroductionEvent(animalOrder: readonly AnimalId[]): IntroductionEvent {
  const a = animalOrder[0] ?? 'bunny';
  const b = animalOrder[1] ?? 'bear';
  const dialog = buildIntroductionDialogue(a, b);
  return {
    id: `intro-opening-${dialog.pairKey}`,
    kind: 'opening',
    pairKey: dialog.pairKey,
    animalAId: a,
    animalBId: b,
    newlyUnlockedAnimalId: null,
    title: dialog.title,
    locationLabel: dialog.locationLabel,
    imageUrl: dialog.imageUrl,
    lines: dialog.lines,
  };
}

export function createUnlockIntroductionEvent(
  progress: PlayerProgress,
  mission: VisitMission,
  newlyUnlockedAnimalId: AnimalId,
  rng: () => number = Math.random
): IntroductionEvent {
  const seenSet = new Set(progress.seenIntroductionKeys ?? []);
  const previouslyUnlocked = progress.unlockedAnimals.filter((id) => id !== newlyUnlockedAnimalId);

  // Candidates for outdoor nature meeting that already have a real watercolor illustration and haven't been seen yet
  const illustratedUnseenPartners = previouslyUnlocked.filter((partnerId) => {
    const key = makeIntroductionPairKey(partnerId, newlyUnlockedAnimalId);
    return Boolean(MEETING_ILLUSTRATION_URLS[key]) && !seenSet.has(key);
  });

  // Randomly pick between nature_meeting (67% when real illustration exists) and friend recommendation (33%)
  const canDoNatureMeeting = illustratedUnseenPartners.length > 0;
  const pickNature = canDoNatureMeeting && rng() < 0.67;

  if (pickNature) {
    const partnerId =
      illustratedUnseenPartners[Math.floor(rng() * illustratedUnseenPartners.length)] ??
      illustratedUnseenPartners[0];
    const dialog = buildIntroductionDialogue(partnerId, newlyUnlockedAnimalId);
    return {
      id: `intro-meet-${dialog.pairKey}`,
      kind: 'nature_meeting',
      pairKey: dialog.pairKey,
      animalAId: partnerId,
      animalBId: newlyUnlockedAnimalId,
      newlyUnlockedAnimalId,
      title: dialog.title,
      locationLabel: dialog.locationLabel,
      imageUrl: dialog.imageUrl,
      lines: dialog.lines,
    };
  }

  // Recommendation monologue from guest or host after the completed visit
  const recommenderIsHost = rng() < 0.5;
  const recommenderId = recommenderIsHost ? mission.hostId : mission.guestId;
  const listenerId = recommenderIsHost ? mission.guestId : mission.hostId;
  const rec = buildRecommendationDialogue(recommenderId, listenerId, newlyUnlockedAnimalId);

  return {
    id: `intro-rec-${recommenderId}-${newlyUnlockedAnimalId}`,
    kind: 'recommendation',
    pairKey: rec.pairKey,
    animalAId: recommenderId,
    animalBId: newlyUnlockedAnimalId,
    listenerAnimalId: listenerId,
    newlyUnlockedAnimalId,
    title: rec.title,
    locationLabel: rec.locationLabel,
    imageUrl: null,
    lines: rec.lines,
    recommendationMeadowText: rec.meadowText,
  };
}

const VALID_SPEAKERS = new Set<IntroductionSpeaker>(['narrator', 'a', 'b', 'c']);
const VALID_ANIMAL_ID_SET = new Set<string>(Object.keys(ANIMAL_DIALOG_PROFILES));

function isValidAnimalId(value: unknown): value is AnimalId {
  return typeof value === 'string' && VALID_ANIMAL_ID_SET.has(value);
}

export function normalizePendingIntroduction(raw: unknown): IntroductionEvent | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (obj.kind !== 'nature_meeting' && obj.kind !== 'recommendation') return null;
  if (!isValidAnimalId(obj.animalAId) || !isValidAnimalId(obj.animalBId)) return null;
  if (obj.listenerAnimalId !== undefined && !isValidAnimalId(obj.listenerAnimalId)) return null;
  if (
    obj.newlyUnlockedAnimalId !== null &&
    obj.newlyUnlockedAnimalId !== undefined &&
    !isValidAnimalId(obj.newlyUnlockedAnimalId)
  ) {
    return null;
  }
  if (
    typeof obj.id !== 'string' ||
    !obj.id ||
    typeof obj.pairKey !== 'string' ||
    !obj.pairKey ||
    typeof obj.title !== 'string' ||
    !obj.title ||
    typeof obj.locationLabel !== 'string' ||
    !obj.locationLabel
  ) {
    return null;
  }
  if (!Array.isArray(obj.lines) || obj.lines.length === 0) return null;
  const lines: IntroductionLine[] = [];
  for (const item of obj.lines) {
    if (!item || typeof item !== 'object') return null;
    const line = item as Record<string, unknown>;
    if (
      typeof line.speaker !== 'string' ||
      !VALID_SPEAKERS.has(line.speaker as IntroductionSpeaker) ||
      typeof line.text !== 'string' ||
      !line.text.trim()
    ) {
      return null;
    }
    lines.push({
      speaker: line.speaker as IntroductionSpeaker,
      text: line.text,
    });
  }

  const imageUrl =
    obj.kind === 'nature_meeting' ? (MEETING_ILLUSTRATION_URLS[obj.pairKey] ?? null) : null;
  const recommendationMeadowText =
    typeof obj.recommendationMeadowText === 'string' && obj.recommendationMeadowText.trim()
      ? obj.recommendationMeadowText
      : undefined;

  return {
    id: obj.id,
    kind: obj.kind,
    pairKey: obj.pairKey,
    animalAId: obj.animalAId,
    animalBId: obj.animalBId,
    ...(obj.listenerAnimalId ? { listenerAnimalId: obj.listenerAnimalId } : {}),
    newlyUnlockedAnimalId: (obj.newlyUnlockedAnimalId ?? null) as AnimalId | null,
    title: obj.title,
    locationLabel: obj.locationLabel,
    imageUrl,
    lines,
    ...(recommendationMeadowText ? { recommendationMeadowText } : {}),
  };
}
