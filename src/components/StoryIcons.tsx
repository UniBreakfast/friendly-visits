import React from 'react';
import {
  AVATAR_HEAD_ZOOM_MAX_PX,
  AnimalCharacter,
  CountingObjectInfo,
  GiftVisualId,
  UkrainianLetterInfo,
  computeHeadAvatarTransform,
  getVisitSceneImageUrl,
} from '../game/data';
import { VisitSceneStyle } from '../game/engine';
import { makeCottageMemoryId, makeVisitMemoryId } from '../game/puzzles';
import { useLongPressZoom } from './ImageZoomModal';
import { useRecordMemoryShown } from './MemoryTrackerContext';

const GIFT_RASTER_IMAGES: Record<GiftVisualId, string> = {
  carrot: '/src/assets/images/items/carrot.webp',
  honey: '/src/assets/images/items/honey.webp',
  berry: '/src/assets/images/items/berry.webp',
  apple: '/src/assets/images/items/apple.webp',
  nut: '/src/assets/images/items/nut.webp',
  donut: '/src/assets/images/items/donut.webp',
  bell: '/src/assets/images/items/bell.webp',
  book: '/src/assets/images/items/book.webp',
  star: '/src/assets/images/items/star.webp',
  balloon: '/src/assets/images/items/balloon.webp',
  lantern: '/src/assets/images/items/lantern.webp',
  scarf: '/src/assets/images/items/scarf.webp',
  cheese: '/src/assets/images/alphabet/y_1.webp',
  cake: '/src/assets/images/alphabet/t_1.webp',
  candy: '/src/assets/images/alphabet/ts_1.webp',
  teapot: '/src/assets/images/alphabet/ch_1.webp',
  mitten: '/src/assets/images/alphabet/r_1.webp',
  necklace: '/src/assets/images/alphabet/n_1.webp',
  cabbage: '/src/assets/images/items/cabbage.webp',
  raspberry: '/src/assets/images/items/raspberry.webp',
  pie: '/src/assets/images/items/pie.webp',
  pear: '/src/assets/images/items/pear.webp',
  hazelnut: '/src/assets/images/items/hazelnut.webp',
  cookie: '/src/assets/images/items/cookie.webp',
  bun: '/src/assets/images/items/bun.webp',
  cocoa: '/src/assets/images/items/cocoa.webp',
  cherry: '/src/assets/images/items/cherry.webp',
  music_box: '/src/assets/images/items/music_box.webp',
  kite: '/src/assets/images/items/kite.webp',
  pinwheel: '/src/assets/images/items/pinwheel.webp',
  wreath: '/src/assets/images/items/wreath.webp',
  umbrella: '/src/assets/images/items/umbrella.webp',
  compass: '/src/assets/images/items/compass.webp',
  paints: '/src/assets/images/alphabet/f_1.webp',
  pencil: '/src/assets/images/alphabet/o_1.webp',
  tulip: '/src/assets/images/alphabet/t_2.webp',
  yoyo: '/src/assets/images/alphabet/j_2.webp',
  cap: '/src/assets/images/alphabet/sh_3.webp',
  boots: '/src/assets/images/alphabet/ch_3.webp',
  sled: '/src/assets/images/alphabet/ge_3.webp',
  rainbow: '/src/assets/images/alphabet/v_3.webp',
  icecream: '/src/assets/images/alphabet/e_1.webp',
  toy: '/src/assets/images/alphabet/i_1.webp',
  apricot: '/src/assets/images/alphabet/a_4.webp',
  banana: '/src/assets/images/alphabet/b_4.webp',
  drum: '/src/assets/images/alphabet/b_5.webp',
  bicycle: '/src/assets/images/alphabet/v_6.webp',
  guitar: '/src/assets/images/alphabet/g_5.webp',
  jam: '/src/assets/images/alphabet/d_5.webp',
  cranberry: '/src/assets/images/alphabet/zh_5.webp',
  jelly: '/src/assets/images/alphabet/zh_6.webp',
  notebook: '/src/assets/images/alphabet/z_4.webp',
  fig: '/src/assets/images/alphabet/i_4.webp',
  cupcake: '/src/assets/images/alphabet/k_5.webp',
  boat: '/src/assets/images/alphabet/k_6.webp',
  spoon: '/src/assets/images/alphabet/l_4.webp',
  lollipop: '/src/assets/images/alphabet/l_6.webp',
  ball: '/src/assets/images/alphabet/m_5.webp',
  cone_icecream: '/src/assets/images/alphabet/m_6.webp',
  nightlight: '/src/assets/images/alphabet/n_6.webp',
  blackberry: '/src/assets/images/alphabet/o_4.webp',
  glasses: '/src/assets/images/alphabet/o_5.webp',
  pillow: '/src/assets/images/alphabet/p_6.webp',
  daisy: '/src/assets/images/alphabet/r_4.webp',
  rocket: '/src/assets/images/alphabet/r_5.webp',
  sopilka: '/src/assets/images/alphabet/s_6.webp',
  rose: '/src/assets/images/alphabet/t_5.webp',
  plate: '/src/assets/images/alphabet/t_6.webp',
  ukulele: '/src/assets/images/alphabet/u_4.webp',
  date_fruit: '/src/assets/images/alphabet/f_4.webp',
  flute: '/src/assets/images/alphabet/f_6.webp',
  kerchief: '/src/assets/images/alphabet/kh_5.webp',
  teacup: '/src/assets/images/alphabet/ch_4.webp',
  blueberry: '/src/assets/images/alphabet/ch_5.webp',
  chocolate: '/src/assets/images/alphabet/sh_4.webp',
  sock: '/src/assets/images/alphabet/sh_5.webp',
  birdhouse: '/src/assets/images/alphabet/sh_6.webp',
  ring: '/src/assets/images/alphabet/soft_4.webp',
  forest_berry: '/src/assets/images/alphabet/ya_4.webp',
};

const GIFT_ALT_LABELS: Record<GiftVisualId, string> = {
  carrot: 'Морквинка',
  honey: 'Баночка меду',
  berry: 'Лісові суниці',
  apple: 'Смачне яблучко',
  nut: 'Золоті жолуді',
  donut: 'Теплий бублик',
  bell: 'Дзвіночок',
  book: 'Книжечка казок',
  star: 'Чарівна зірочка',
  balloon: 'Повітряна кулька',
  lantern: 'Ліхтарик',
  scarf: 'Пухнастий шарфик',
  cheese: 'Запашний сирок',
  cake: 'Святковий тортик',
  candy: 'Медова цукерка',
  teapot: 'Блакитний чайничок',
  mitten: 'Теплі рукавички',
  necklace: 'Яскраве намисто',
  cabbage: 'Свіжа капустка',
  raspberry: 'Свіжа малинка',
  pie: 'Рум’яний пиріжок',
  pear: 'Соковита грушка',
  hazelnut: 'Лісовий горішок',
  cookie: 'Хрустке печиво',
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
  apricot: 'Сонячний абрикос',
  banana: 'Стиглий банан',
  drum: 'Дзвінкий барабан',
  bicycle: 'Веселий велосипед',
  guitar: 'Дзвінка гітара',
  jam: 'Ягідний джем',
  cranberry: 'Стигла журавлина',
  jelly: 'Абрикосове желе',
  notebook: 'Гарний зошит',
  fig: 'Турецький інжир',
  cupcake: 'Святковий кексик',
  boat: 'Дерев’яний кораблик',
  spoon: 'Срібна ложка',
  lollipop: 'Кислий льодяник',
  ball: 'Веселий м’ячик',
  cone_icecream: 'Вершкове морозиво',
  nightlight: 'Місячний нічник',
  blackberry: 'Лісова ожина',
  glasses: 'Гарні окуляри',
  pillow: 'М’яка подушка',
  daisy: 'Ніжна ромашка',
  rocket: 'Іграшкова ракета',
  sopilka: 'Дерев’яна сопілка',
  rose: 'Ніжна троянда',
  plate: 'Святкова тарілка',
  ukulele: 'Веселе укулеле',
  date_fruit: 'Сушений фінік',
  flute: 'Срібляста флейта',
  kerchief: 'Квіткова хустинка',
  teacup: 'Святкова чашка',
  blueberry: 'Стигла чорниця',
  chocolate: 'Молочний шоколад',
  sock: 'Тепла шкарпетка',
  birdhouse: 'Дерев’яна шпаківня',
  ring: 'Золоте кільце',
  forest_berry: 'Стигла ягода',
};

export function OwlCharacterSvg({ className = 'w-full h-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 180" className={className} aria-hidden="true">
      <rect width="180" height="180" rx="24" fill="#F6F1E6" />
      <ellipse cx="90" cy="154" rx="44" ry="10" fill="#E3DAC8" />
      <ellipse cx="90" cy="105" rx="46" ry="48" fill="#6B75A8" stroke="#3B281E" strokeWidth="3.5" />
      <ellipse cx="90" cy="116" rx="31" ry="33" fill="#F3E7D3" />
      <path d="M72 106 Q80 112 88 106 M92 106 Q100 112 108 106 M78 122 Q90 128 102 122" fill="none" stroke="#C5B59B" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M46 92 Q32 114 52 134 Q58 118 56 98 Z" fill="#545E91" stroke="#3B281E" strokeWidth="3" />
      <path d="M134 92 Q148 114 128 134 Q122 118 124 98 Z" fill="#545E91" stroke="#3B281E" strokeWidth="3" />
      <path d="M52 60 L44 38 L68 52 Z" fill="#545E91" stroke="#3B281E" strokeWidth="3" strokeLinejoin="round" />
      <path d="M128 60 L136 38 L112 52 Z" fill="#545E91" stroke="#3B281E" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="72" cy="76" r="20" fill="#FFF9EE" stroke="#3B281E" strokeWidth="3" />
      <circle cx="108" cy="76" r="20" fill="#FFF9EE" stroke="#3B281E" strokeWidth="3" />
      <circle cx="73" cy="76" r="8" fill="#3B281E" />
      <circle cx="107" cy="76" r="8" fill="#3B281E" />
      <circle cx="76" cy="73" r="3" fill="#FFFFFF" />
      <circle cx="110" cy="73" r="3" fill="#FFFFFF" />
      <ellipse cx="56" cy="88" rx="6" ry="4" fill="#F29B8E" opacity="0.7" />
      <ellipse cx="124" cy="88" rx="6" ry="4" fill="#F29B8E" opacity="0.7" />
      <path d="M84 82 L96 82 L90 94 Z" fill="#E9961A" stroke="#3B281E" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="72" cy="76" r="16" fill="none" stroke="#C97B1A" strokeWidth="2.5" />
      <circle cx="108" cy="76" r="16" fill="none" stroke="#C97B1A" strokeWidth="2.5" />
      <line x1="88" y1="76" x2="92" y2="76" stroke="#C97B1A" strokeWidth="2.5" />
      <path d="M74 44 L90 36 L106 44 L90 52 Z" fill="#E9961A" stroke="#3B281E" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M72 150 L68 156 M76 150 L76 157 M80 150 L84 156" stroke="#E9961A" strokeWidth="3" strokeLinecap="round" />
      <path d="M100 150 L96 156 M104 150 L104 157 M108 150 L112 156" stroke="#E9961A" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function DeerCharacterSvg({ className = 'w-full h-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 180" className={className} aria-hidden="true">
      <rect width="180" height="180" rx="24" fill="#FAF1E8" />
      <ellipse cx="90" cy="154" rx="44" ry="10" fill="#E6D8C8" />
      {/* Ears */}
      <ellipse cx="48" cy="64" rx="18" ry="11" transform="rotate(-22 48 64)" fill="#C98A4E" stroke="#3B281E" strokeWidth="3" />
      <ellipse cx="132" cy="64" rx="18" ry="11" transform="rotate(22 132 64)" fill="#C98A4E" stroke="#3B281E" strokeWidth="3" />
      <ellipse cx="49" cy="65" rx="10" ry="5" transform="rotate(-22 49 65)" fill="#F3C5B6" />
      <ellipse cx="131" cy="65" rx="10" ry="5" transform="rotate(22 131 65)" fill="#F3C5B6" />
      {/* Body */}
      <path d="M62 110 Q90 98 118 110 L124 148 Q90 156 56 148 Z" fill="#C98A4E" stroke="#3B281E" strokeWidth="3.2" strokeLinejoin="round" />
      <ellipse cx="90" cy="132" rx="17" ry="18" fill="#FBF2E4" />
      {/* Spots */}
      <circle cx="68" cy="122" r="3.5" fill="#FFF7EB" />
      <circle cx="112" cy="124" r="3.5" fill="#FFF7EB" />
      <circle cx="72" cy="136" r="2.8" fill="#FFF7EB" />
      <circle cx="108" cy="138" r="2.8" fill="#FFF7EB" />
      {/* Head */}
      <ellipse cx="90" cy="78" rx="34" ry="30" fill="#D59659" stroke="#3B281E" strokeWidth="3.2" />
      <ellipse cx="90" cy="89" rx="20" ry="15" fill="#FBF2E4" />
      {/* Forehead spots */}
      <circle cx="78" cy="59" r="3" fill="#FFF7EB" />
      <circle cx="102" cy="59" r="3" fill="#FFF7EB" />
      <circle cx="90" cy="54" r="2.5" fill="#FFF7EB" />
      {/* Eyes */}
      <circle cx="74" cy="74" r="6" fill="#3B281E" />
      <circle cx="106" cy="74" r="6" fill="#3B281E" />
      <circle cx="76" cy="72" r="2.2" fill="#FFFFFF" />
      <circle cx="108" cy="72" r="2.2" fill="#FFFFFF" />
      {/* Cheeks & Nose & Smile */}
      <ellipse cx="64" cy="84" rx="5.5" ry="3.5" fill="#F29B8E" opacity="0.7" />
      <ellipse cx="116" cy="84" rx="5.5" ry="3.5" fill="#F29B8E" opacity="0.7" />
      <ellipse cx="90" cy="86" rx="5" ry="3.8" fill="#3B281E" />
      <path d="M84 93 Q90 98 96 93" fill="none" stroke="#3B281E" strokeWidth="2.5" strokeLinecap="round" />
      {/* Sky-blue ribbon bow */}
      <path d="M74 104 L90 111 L74 118 Z" fill="#63A8D1" stroke="#3B281E" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M106 104 L90 111 L106 118 Z" fill="#63A8D1" stroke="#3B281E" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="90" cy="111" r="4.5" fill="#88C5E8" stroke="#3B281E" strokeWidth="2.3" />
    </svg>
  );
}

function AnimalFallbackSvg({ animalId }: { animalId: AnimalCharacter['id'] }) {
  if (animalId === 'deer') {
    return <DeerCharacterSvg className="w-full h-full" />;
  }
  return <OwlCharacterSvg className="w-full h-full" />;
}

export function MysteryFriendBadge({ className = 'w-20 h-20' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden rounded-full border-3 border-dashed border-[#3B281E]/30 bg-[#EFE6D2] flex items-center justify-center select-none ${className}`}
    >
      <span className="font-display text-3xl font-bold text-[#6E5849]">?</span>
    </div>
  );
}

export function AnimalPortrait({
  animal,
  className = 'w-24 h-24',
  locked = false,
  avatarMode = 'auto',
}: {
  animal: AnimalCharacter;
  className?: string;
  locked?: boolean;
  avatarMode?: 'auto' | 'head' | 'full';
}) {
  const [imgFailed, setImgFailed] = React.useState(false);
  const [useHeadZoom, setUseHeadZoom] = React.useState<boolean>(avatarMode === 'head');
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useLayoutEffect(() => {
    if (avatarMode === 'head') {
      setUseHeadZoom(true);
      return;
    }
    if (avatarMode === 'full') {
      setUseHeadZoom(false);
      return;
    }
    const el = containerRef.current;
    if (!el) return;

    const update = (width: number) => {
      if (width > 0) {
        setUseHeadZoom(width <= AVATAR_HEAD_ZOOM_MAX_PX);
      }
    };

    update(el.getBoundingClientRect().width);

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const borderWidth =
        entry.borderBoxSize?.[0]?.inlineSize ??
        el.getBoundingClientRect().width;
      update(borderWidth);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [avatarMode]);

  const headTransform = React.useMemo(
    () => (useHeadZoom ? computeHeadAvatarTransform(animal.id).transform : undefined),
    [useHeadZoom, animal.id]
  );

  const longPressProps = useLongPressZoom({
    title: animal.name,
    subtitle: locked
      ? 'Ще відкриється на галявині'
      : `Хатинка №${animal.houseNumber} · ${animal.houseName}`,
    imageUrl: imgFailed ? undefined : animal.imageUrl,
    alt: animal.name,
    locked,
    fallbackSvg: <AnimalFallbackSvg animalId={animal.id} />,
    softBgHex: animal.softBgHex,
    isPortrait: true,
  });

  return (
    <div
      ref={containerRef}
      {...longPressProps}
      data-zoomable="true"
      data-avatar-zoom={useHeadZoom ? 'head' : 'full'}
      className={`relative overflow-hidden rounded-full border-4 border-white shadow-sm flex items-center justify-center touch-callout-none select-none cursor-pointer ${className}`}
      style={{ backgroundColor: animal.softBgHex }}
    >
      {animal.imageUrl && !imgFailed ? (
        <img
          src={animal.imageUrl}
          alt={animal.name}
          draggable={false}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          style={
            headTransform
              ? { transform: headTransform, transformOrigin: '0 0' }
              : undefined
          }
          className={`w-full h-full object-cover pointer-events-none select-none ${locked ? 'grayscale opacity-45 contrast-75' : ''}`}
        />
      ) : (
        <div className={`w-full h-full pointer-events-none select-none ${locked ? 'grayscale opacity-45' : ''}`}>
          <AnimalFallbackSvg animalId={animal.id} />
        </div>
      )}
    </div>
  );
}

function TreatFallbackSvg({ visual, className }: { visual: GiftVisualId; className: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="10" y="18" width="44" height="36" rx="8" fill="#FDF4E3" stroke="#3B281E" strokeWidth="2.8" />
      <path d="M32 18 V54 M10 34 H54" stroke="#D95D39" strokeWidth="3.5" />
      <circle cx="32" cy="14" r="5" fill="#D95D39" data-gift={visual} />
    </svg>
  );
}

export function TreatSvg({
  visual,
  className = 'w-12 h-12',
}: {
  visual: GiftVisualId;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = React.useState(false);
  const src = GIFT_RASTER_IMAGES[visual];
  const label = GIFT_ALT_LABELS[visual] ?? 'Подарунок';
  const longPressProps = useLongPressZoom({
    title: label,
    imageUrl: !src || imgFailed ? undefined : src,
    alt: label,
    fallbackSvg: <TreatFallbackSvg visual={visual} className="w-52 h-52" />,
  });

  if (!src || imgFailed) {
    return (
      <span
        {...longPressProps}
        data-zoomable="true"
        className={`inline-flex items-center justify-center touch-callout-none select-none cursor-pointer ${className}`}
      >
        <TreatFallbackSvg visual={visual} className="w-full h-full pointer-events-none" />
      </span>
    );
  }

  return (
    <img
      {...longPressProps}
      data-zoomable="true"
      src={src}
      alt={label}
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${className} object-contain rounded-xl mix-blend-multiply select-none touch-callout-none cursor-pointer`}
    />
  );
}

export function AlphabetIllustration({
  info,
  className = 'w-24 h-24',
}: {
  info: UkrainianLetterInfo;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = React.useState(false);

  React.useEffect(() => {
    setImgFailed(false);
  }, [info.imageUrl]);

  const zoomTitle = `${info.letter} — ${info.word}`;
  const zoomSubtitle =
    info.spokenHint.trim() !== zoomTitle.trim() ? info.spokenHint : undefined;

  const longPressProps = useLongPressZoom({
    title: zoomTitle,
    subtitle: zoomSubtitle,
    imageUrl: imgFailed || !info.imageUrl ? undefined : info.imageUrl,
    alt: info.word,
    fallbackSvg: <TreatFallbackSvg visual={info.visual} className="w-52 h-52" />,
  });

  if (imgFailed || !info.imageUrl) {
    return <TreatSvg visual={info.visual} className={className} />;
  }

  return (
    <img
      {...longPressProps}
      data-zoomable="true"
      src={info.imageUrl}
      alt={info.word}
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${className} object-contain rounded-2xl mix-blend-multiply select-none touch-callout-none cursor-pointer`}
    />
  );
}

export function CountingObjectThumb({
  item,
  className = 'w-10 h-10 sm:w-11 sm:h-11',
  dimmed = false,
}: {
  item: CountingObjectInfo;
  className?: string;
  dimmed?: boolean;
}) {
  const [imgFailed, setImgFailed] = React.useState(false);

  React.useEffect(() => {
    setImgFailed(false);
  }, [item.imageUrl]);

  const longPressProps = useLongPressZoom({
    title: item.label,
    imageUrl: imgFailed ? undefined : item.imageUrl,
    alt: item.label,
    fallbackSvg: <TreatFallbackSvg visual="star" className="w-52 h-52" />,
  });

  if (imgFailed) {
    return (
      <span
        {...longPressProps}
        data-zoomable="true"
        className={`inline-flex items-center justify-center touch-callout-none select-none cursor-pointer ${
          dimmed ? 'opacity-45 grayscale-[35%]' : ''
        } ${className}`}
      >
        <TreatFallbackSvg visual="star" className="w-full h-full pointer-events-none" />
      </span>
    );
  }

  return (
    <img
      {...longPressProps}
      data-zoomable="true"
      src={item.imageUrl}
      alt={item.label}
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${className} object-contain rounded-xl mix-blend-multiply select-none touch-callout-none cursor-pointer ${
        dimmed ? 'opacity-45 grayscale-[35%]' : ''
      }`}
    />
  );
}

export function CottageWelcomeScene({
  host,
  guest,
  treatVisual,
  sceneStyle = 'custom_interior',
}: {
  host: AnimalCharacter;
  guest: AnimalCharacter;
  treatVisual: GiftVisualId;
  sceneStyle?: VisitSceneStyle;
}) {
  const [cottageFailed, setCottageFailed] = React.useState(false);
  const customVisitSceneUrl = getVisitSceneImageUrl(guest.id, host.id);

  React.useEffect(() => {
    setCottageFailed(false);
  }, [customVisitSceneUrl, host.cottageImageUrl, sceneStyle]);

  const isCustomDualScene =
    Boolean(customVisitSceneUrl) && !cottageFailed && sceneStyle !== 'cottage_overlay';
  const sceneImageUrl =
    isCustomDualScene && customVisitSceneUrl ? customVisitSceneUrl : host.cottageImageUrl;

  useRecordMemoryShown(
    cottageFailed
      ? null
      : isCustomDualScene
        ? makeVisitMemoryId(guest.id, host.id)
        : makeCottageMemoryId(host.id)
  );

  const longPressProps = useLongPressZoom({
    title: `${host.houseName} · №${host.houseNumber}`,
    subtitle: `${guest.shortName} у гостях у ${host.genitiveName}`,
    imageUrl: cottageFailed ? undefined : sceneImageUrl,
    alt: isCustomDualScene
      ? `${guest.shortName} у гостях у ${host.genitiveName}`
      : `${host.houseName} — ${host.name}`,
    fallbackSvg: <OwlCharacterSvg className="w-64 h-64" />,
    softBgHex: '#EEF6E6',
    isLarge: true,
  });

  return (
    <div
      {...longPressProps}
      data-zoomable="true"
      data-scene-mode={isCustomDualScene ? 'custom-interior' : 'cottage-overlay'}
      className="relative w-full max-w-[33.75rem] aspect-[4/4.2] rounded-3xl overflow-hidden border-4 border-[#3B281E]/25 shadow-lg bg-[#EEF6E6] touch-callout-none select-none cursor-pointer"
    >
      {!cottageFailed ? (
        <img
          src={sceneImageUrl}
          alt={
            isCustomDualScene
              ? `${guest.shortName} у гостях у ${host.genitiveName}`
              : `${host.houseName} — ${host.name}`
          }
          draggable={false}
          referrerPolicy="no-referrer"
          onError={() => setCottageFailed(true)}
          className="w-full h-full object-cover select-none pointer-events-none"
        />
      ) : (
        <div
          className="w-full h-full flex items-center justify-center pointer-events-none"
          style={{ background: 'linear-gradient(135deg, #EEF6E6 0%, #FDF4E3 100%)' }}
        >
          <AnimalPortrait animal={host} className="w-32 h-32" />
        </div>
      )}

      {/* Subtle top scrim for cottage label */}
      <div className="absolute inset-x-0 top-0 p-3 sm:p-4 bg-gradient-to-b from-[#3B281E]/65 via-[#3B281E]/25 to-transparent flex items-center justify-between pointer-events-none">
        <span className="text-white font-display font-bold text-base sm:text-lg drop-shadow">
          {host.houseName} · №{host.houseNumber}
        </span>
      </div>

      {/* Visiting Guest overlaid onto the left welcome path spot when no bespoke interior scene exists */}
      {!isCustomDualScene && (
        <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 flex items-end gap-2 animate-hop-in">
          <div className="relative">
            <AnimalPortrait
              animal={guest}
              className="w-28 h-28 sm:w-40 sm:h-40 border-4 border-[#FFF9EE] shadow-xl"
            />
            <div className="absolute -right-4 -bottom-1 sm:-right-6 sm:-bottom-1 w-14 h-14 sm:w-20 sm:h-20 rounded-2xl sm:rounded-3xl bg-[#FFF9EE] border-2 sm:border-3 border-[#3B281E]/30 shadow-lg flex items-center justify-center overflow-hidden">
              <TreatSvg visual={treatVisual} className="w-full h-full" />
            </div>
          </div>
        </div>
      )}

      {/* Bottom welcome banner */}
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#3B281E]/75 to-transparent pointer-events-none" />
      <div
        className={`absolute bottom-3 right-4 pointer-events-none ${
          isCustomDualScene ? 'left-4 text-center' : 'max-w-[50%] text-right'
        }`}
      >
        <span className="text-white font-display font-bold text-sm sm:text-base drop-shadow">
          {guest.shortName} у гостях у {host.genitiveName}!
        </span>
      </div>
    </div>
  );
}
