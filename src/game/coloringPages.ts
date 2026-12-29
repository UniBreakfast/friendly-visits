import type { AnimalId } from './data';

export type ColoringPrimitive =
  | {
      kind: 'path';
      d: string;
    }
  | {
      kind: 'circle';
      cx: number;
      cy: number;
      r: number;
    }
  | {
      kind: 'ellipse';
      cx: number;
      cy: number;
      rx: number;
      ry: number;
      transform?: string;
    }
  | {
      kind: 'rect';
      x: number;
      y: number;
      width: number;
      height: number;
      rx?: number;
      transform?: string;
    };

export interface ColoringRegion {
  id: string;
  label: string;
  shape: ColoringPrimitive;
  strokeWidth?: number;
}

export interface ColoringDetail {
  shape: ColoringPrimitive;
  stroke?: string;
  strokeWidth?: number;
  fill?: string;
  opacity?: number;
  dasharray?: string;
}

export interface ColoringPageDefinition {
  animalId: AnimalId;
  title: string;
  referenceImageUrl: string;
  viewBox: string;
  regions: ReadonlyArray<ColoringRegion>;
  details: ReadonlyArray<ColoringDetail>;
}

export interface ColoringPaletteSwatch {
  id: string;
  label: string;
  hex: string;
}

export const COLORING_PALETTE: ReadonlyArray<ColoringPaletteSwatch> = [
  { id: 'red', label: 'Червоний', hex: '#D94B43' },
  { id: 'coral', label: 'Кораловий', hex: '#F28B82' },
  { id: 'pink', label: 'Рожевий', hex: '#F7B7C4' },
  { id: 'orange', label: 'Помаранчевий', hex: '#EE8434' },
  { id: 'amber', label: 'Медовий', hex: '#E8B03C' },
  { id: 'yellow', label: 'Сонячний', hex: '#F8DA63' },
  { id: 'lime', label: 'Салатовий', hex: '#94C45A' },
  { id: 'green', label: 'Зелений', hex: '#4D8B55' },
  { id: 'teal', label: 'Бірюзовий', hex: '#5AA9A0' },
  { id: 'sky', label: 'Блакитний', hex: '#86BFE0' },
  { id: 'blue', label: 'Синій', hex: '#4674A8' },
  { id: 'lavender', label: 'Бузковий', hex: '#A48CCF' },
  { id: 'cream', label: 'Кремовий', hex: '#F7EBCD' },
  { id: 'tan', label: 'Бежевий', hex: '#D8B48A' },
  { id: 'brown', label: 'Коричневий', hex: '#94623B' },
  { id: 'slate', label: 'Сірий', hex: '#7A7673' },
];

export const COLORING_OUTLINE_HEX = '#2B2118';
export const COLORING_DEFAULT_FILL = '#FFFFFF';
export const COLORING_STORAGE_KEY = 'friendly_visits_coloring_v1';

const p = (d: string): ColoringPrimitive => ({ kind: 'path', d });
const c = (cx: number, cy: number, r: number): ColoringPrimitive => ({ kind: 'circle', cx, cy, r });
const e = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  transform?: string
): ColoringPrimitive => ({ kind: 'ellipse', cx, cy, rx, ry, transform });
const r = (
  x: number,
  y: number,
  width: number,
  height: number,
  rx?: number,
  transform?: string
): ColoringPrimitive => ({ kind: 'rect', x, y, width, height, rx, transform });

const eyeDetails = (lx: number, ly: number, rx: number, ry: number, pr = 8): ColoringDetail[] => [
  { shape: c(lx, ly, pr), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
  { shape: c(lx - pr * 0.3, ly - pr * 0.32, pr * 0.34), fill: '#FFFFFF', stroke: 'none' },
  { shape: c(rx, ry, pr), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
  { shape: c(rx - pr * 0.3, ry - pr * 0.32, pr * 0.34), fill: '#FFFFFF', stroke: 'none' },
];

export const COLORING_PAGES: ReadonlyArray<ColoringPageDefinition> = [
  /* -------------------------------------------------------------------------
   * 1. ЗАЙЧИК (bunny): long ears, blue scarf + button, gift box + carrot tag
   * ------------------------------------------------------------------------- */
  {
    animalId: 'bunny',
    title: 'Зайчик',
    referenceImageUrl: '/src/assets/images/animals/bunny.webp',
    viewBox: '0 0 400 400',
    regions: [
      { id: 'bg', label: 'Тло', shape: e(200, 222, 148, 138) },
      { id: 'ground', label: 'Земля', shape: e(200, 360, 108, 15) },
      // Ears
      { id: 'ear-l', label: 'Ліве вушко', shape: e(154, 96, 26, 68, 'rotate(-16 154 96)') },
      { id: 'ear-l-in', label: 'Серединка вушка', shape: e(156, 100, 13, 46, 'rotate(-16 156 100)') },
      { id: 'ear-r', label: 'Праве вушко', shape: e(246, 96, 26, 68, 'rotate(16 246 96)') },
      { id: 'ear-r-in', label: 'Серединка вушка', shape: e(244, 100, 13, 46, 'rotate(16 244 100)') },
      // Scarf tail behind body
      {
        id: 'scarf-tail',
        label: 'Хвостик шарфика',
        shape: p('M 250 212 L 298 228 L 320 282 L 284 294 L 266 250 Z'),
      },
      // Legs / feet
      { id: 'foot-l', label: 'Ліва лапка', shape: e(166, 350, 32, 15) },
      { id: 'foot-r', label: 'Права лапка', shape: e(234, 350, 32, 15) },
      // Body & tummy
      { id: 'body', label: 'Тулуб', shape: p('M 140 232 C 122 276 126 330 156 346 L 244 346 C 274 330 278 276 260 232 Z') },
      { id: 'belly', label: 'Животик', shape: e(200, 306, 42, 38) },
      // Head
      { id: 'head', label: 'Голівка', shape: p('M 122 182 C 122 132 156 112 200 112 C 244 112 278 132 278 182 C 278 214 246 232 200 232 C 154 232 122 214 122 182 Z') },
      { id: 'cheek-l', label: 'Щічка', shape: e(148, 192, 15, 10) },
      { id: 'cheek-r', label: 'Щічка', shape: e(252, 192, 15, 10) },
      { id: 'nose', label: 'Носик', shape: p('M 190 183 Q 200 177 210 183 Q 200 194 190 183 Z') },
      // Scarf wrap & button
      {
        id: 'scarf-main',
        label: 'Шарфик',
        shape: p('M 128 210 Q 200 232 272 210 Q 278 232 268 250 Q 200 268 132 250 Q 122 232 128 210 Z'),
      },
      { id: 'scarf-button', label: 'Ґудзик', shape: c(242, 236, 13) },
      // Gift box
      { id: 'gift-box', label: 'Подарунок', shape: r(158, 258, 84, 62, 10) },
      { id: 'gift-tag', label: 'Бірка', shape: r(212, 272, 24, 40, 4, 'rotate(-16 224 292)') },
      { id: 'tag-carrot', label: 'Морквинка', shape: p('M 218 282 Q 225 278 228 286 L 231 305 Q 222 299 218 282 Z') },
      { id: 'tag-leaf', label: 'Листочок', shape: p('M 222 281 L 214 274 L 222 277 L 224 270 L 227 279 Z') },
      { id: 'bow-l', label: 'Бантик', shape: e(188, 252, 14, 9, 'rotate(-20 188 252)') },
      { id: 'bow-r', label: 'Бантик', shape: e(212, 252, 14, 9, 'rotate(20 212 252)') },
      // Paws holding gift
      { id: 'arm-l', label: 'Лапка', shape: e(154, 286, 20, 14, 'rotate(12 154 286)') },
      { id: 'arm-r', label: 'Лапка', shape: e(246, 286, 20, 14, 'rotate(-12 246 286)') },
    ],
    details: [
      ...eyeDetails(172, 174, 228, 174, 8),
      // Smile & eyebrows
      { shape: p('M 164 158 Q 172 152 180 156'), strokeWidth: 3 },
      { shape: p('M 220 156 Q 228 152 236 158'), strokeWidth: 3 },
      { shape: p('M 183 196 Q 192 206 200 198 Q 208 206 217 196'), strokeWidth: 3.5 },
      { shape: p('M 192 202 Q 200 214 208 202'), strokeWidth: 2.5, fill: '#E57A7A' },
      // Scarf knit lines & fringe
      { shape: p('M 140 232 Q 200 248 260 232'), strokeWidth: 2.5, dasharray: '7 6' },
      { shape: p('M 288 292 L 292 308 M 298 289 L 303 305 M 308 286 L 314 301 M 317 282 L 324 297'), strokeWidth: 3 },
      // Button holes
      { shape: c(238, 236, 2.2), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(246, 236, 2.2), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      // Gift ribbon cross
      { shape: p('M 200 258 L 200 320 M 158 288 L 210 288'), strokeWidth: 3 },
      // Toe lines
      { shape: p('M 156 352 L 156 361 M 176 352 L 176 361 M 224 352 L 224 361 M 244 352 L 244 361'), strokeWidth: 3 },
    ],
  },

  /* -------------------------------------------------------------------------
   * 2. ВЕДМЕДИК (bear): round ears, yellow button vest, honey jar + red bow
   * ------------------------------------------------------------------------- */
  {
    animalId: 'bear',
    title: 'Ведмедик',
    referenceImageUrl: '/src/assets/images/animals/bear.webp',
    viewBox: '0 0 400 400',
    regions: [
      { id: 'bg', label: 'Тло', shape: e(200, 218, 148, 142) },
      { id: 'ground', label: 'Земля', shape: e(200, 360, 108, 15) },
      // Tiny tail
      { id: 'tail', label: 'Хвостик', shape: c(116, 286, 15) },
      // Legs
      { id: 'leg-l', label: 'Ліва лапка', shape: p('M 140 288 L 194 288 L 192 350 Q 170 362 146 352 Z') },
      { id: 'leg-r', label: 'Права лапка', shape: p('M 204 288 L 258 288 L 254 352 Q 232 362 208 350 Z') },
      // Vest body
      { id: 'vest', label: 'Жилетка', shape: p('M 134 188 Q 200 170 266 188 L 278 286 Q 200 302 122 286 Z') },
      { id: 'btn-1', label: 'Ґудзик', shape: c(222, 260, 7) },
      { id: 'btn-2', label: 'Ґудзик', shape: c(222, 280, 7) },
      // Ears
      { id: 'ear-l', label: 'Ліве вушко', shape: c(138, 92, 26) },
      { id: 'ear-l-in', label: 'Серединка вушка', shape: c(138, 92, 13) },
      { id: 'ear-r', label: 'Праве вушко', shape: c(250, 88, 26) },
      { id: 'ear-r-in', label: 'Серединка вушка', shape: c(250, 88, 13) },
      // Head
      { id: 'head', label: 'Голівка', shape: e(196, 146, 72, 62) },
      { id: 'muzzle', label: 'Мордочка', shape: e(202, 166, 32, 24) },
      { id: 'cheek-l', label: 'Щічка', shape: e(154, 162, 16, 10) },
      { id: 'cheek-r', label: 'Щічка', shape: e(248, 158, 14, 9) },
      { id: 'nose', label: 'Носик', shape: p('M 192 156 Q 204 150 216 156 Q 204 170 192 156 Z') },
      // Arms
      { id: 'arm-l', label: 'Ліва рука', shape: p('M 122 198 C 110 232 134 258 198 256 C 216 256 222 232 200 226 C 170 222 156 206 148 188 Z') },
      { id: 'arm-r', label: 'Права рука', shape: e(274, 224, 20, 28, 'rotate(16 274 224)') },
      // Honey jar
      { id: 'jar-body', label: 'Баночка меду', shape: p('M 206 200 L 266 200 C 282 214 282 248 264 258 L 208 258 C 190 248 190 214 206 200 Z') },
      { id: 'jar-label', label: 'Етикетка', shape: r(218, 218, 36, 26, 4) },
      { id: 'jar-lid', label: 'Кришечка', shape: p('M 198 196 C 198 176 272 176 272 196 L 280 206 L 190 206 Z') },
      // Red bow on honey jar
      { id: 'bow-l', label: 'Бантик', shape: e(246, 186, 16, 11, 'rotate(-24 246 186)') },
      { id: 'bow-r', label: 'Бантик', shape: e(274, 186, 16, 11, 'rotate(24 274 186)') },
      { id: 'bow-knot', label: 'Вузлик', shape: c(260, 190, 7) },
    ],
    details: [
      ...eyeDetails(174, 138, 224, 135, 7.5),
      { shape: p('M 186 174 Q 202 186 218 172'), strokeWidth: 3.5 },
      { shape: p('M 204 166 L 204 176'), strokeWidth: 3 },
      // Vest center placket & knit ticks
      { shape: p('M 210 258 L 210 293'), strokeWidth: 3 },
      { shape: p('M 140 278 Q 200 290 262 278'), strokeWidth: 2.5, dasharray: '6 5' },
      // Tiny bee on label
      { shape: e(236, 231, 6, 4), fill: '#F8DA63', strokeWidth: 2 },
      { shape: c(233, 225, 3), fill: '#FFFFFF', strokeWidth: 1.5 },
      { shape: c(239, 225, 3), fill: '#FFFFFF', strokeWidth: 1.5 },
      // Toe lines
      { shape: p('M 158 350 L 158 358 M 176 350 L 176 358 M 220 350 L 220 358 M 238 350 L 238 358'), strokeWidth: 3 },
    ],
  },

  /* -------------------------------------------------------------------------
   * 3. ЛИСИЧКА (fox): green beret + berries, fluffy tail, berry basket
   * ------------------------------------------------------------------------- */
  {
    animalId: 'fox',
    title: 'Лисичка',
    referenceImageUrl: '/src/assets/images/animals/fox.webp',
    viewBox: '0 0 400 400',
    regions: [
      { id: 'bg', label: 'Тло', shape: e(200, 220, 148, 138) },
      { id: 'ground', label: 'Земля', shape: e(200, 358, 96, 14) },
      // Tail + white tip
      { id: 'tail', label: 'Хвіст', shape: p('M 176 286 C 110 296 86 244 106 184 C 138 196 156 238 176 258 Z') },
      { id: 'tail-tip', label: 'Кінчик хвоста', shape: p('M 106 184 C 122 190 132 206 138 220 C 122 214 112 222 100 226 C 94 210 98 194 106 184 Z') },
      // Legs & paws
      { id: 'leg-l', label: 'Ліва лапка', shape: p('M 172 288 L 198 288 L 190 348 L 166 348 Z') },
      { id: 'leg-r', label: 'Права лапка', shape: p('M 214 288 L 240 288 L 250 348 L 226 348 Z') },
      // Torso & white chest
      { id: 'body', label: 'Тулуб', shape: p('M 164 202 C 154 240 156 284 176 300 L 236 300 C 254 284 256 240 246 202 Z') },
      { id: 'chest', label: 'Грудка', shape: p('M 184 204 L 226 204 L 218 258 L 205 248 L 192 258 Z') },
      // Ears
      { id: 'ear-l', label: 'Ліве вушко', shape: p('M 140 140 L 138 78 L 184 114 Z') },
      { id: 'ear-l-in', label: 'Серединка вушка', shape: p('M 148 128 L 146 92 L 174 116 Z') },
      { id: 'ear-r', label: 'Праве вушко', shape: p('M 226 112 L 266 76 L 264 136 Z') },
      // Head & white cheek ruffs
      { id: 'head', label: 'Голівка', shape: p('M 122 162 C 138 112 200 100 206 100 C 242 100 270 124 278 162 C 256 196 232 208 202 208 C 170 208 144 196 122 162 Z') },
      { id: 'cheek-l', label: 'Щічка', shape: p('M 122 162 Q 160 154 198 172 Q 198 204 202 208 Q 158 206 122 162 Z') },
      { id: 'cheek-r', label: 'Щічка', shape: p('M 278 162 Q 244 154 206 172 Q 204 204 202 208 Q 248 206 278 162 Z') },
      { id: 'nose', label: 'Носик', shape: p('M 192 168 Q 202 162 212 168 Q 202 178 192 168 Z') },
      // Beret with leaves & berries
      { id: 'beret', label: 'Берет', shape: p('M 178 100 C 194 74 252 84 276 126 C 250 132 198 118 178 100 Z') },
      { id: 'beret-leaf-1', label: 'Листочок', shape: e(258, 108, 14, 6, 'rotate(-36 258 108)') },
      { id: 'beret-leaf-2', label: 'Листочок', shape: e(276, 114, 12, 5, 'rotate(12 276 114)') },
      { id: 'beret-berry-1', label: 'Ягідка', shape: c(252, 114, 5.5) },
      { id: 'beret-berry-2', label: 'Ягідка', shape: c(262, 119, 5.5) },
      // Berry basket
      { id: 'basket', label: 'Кошик', shape: p('M 186 256 L 266 256 C 264 294 250 308 226 308 C 202 308 188 294 186 256 Z') },
      { id: 'berry-1', label: 'Ягідка', shape: c(204, 250, 8) },
      { id: 'berry-2', label: 'Ягідка', shape: c(220, 246, 8) },
      { id: 'berry-3', label: 'Ягідка', shape: c(236, 248, 8) },
      { id: 'berry-4', label: 'Ягідка', shape: c(250, 252, 8) },
      { id: 'berry-5', label: 'Ягідка', shape: c(228, 256, 7) },
      { id: 'berry-leaf', label: 'Листочок', shape: e(268, 248, 10, 5, 'rotate(-30 268 248)') },
      // Arms holding basket handle
      { id: 'arm-l', label: 'Лапка', shape: e(194, 232, 16, 9, 'rotate(24 194 232)') },
      { id: 'arm-r', label: 'Лапка', shape: e(244, 230, 16, 9, 'rotate(-24 244 230)') },
    ],
    details: [
      ...eyeDetails(174, 152, 228, 152, 7.5),
      { shape: p('M 182 182 Q 202 194 222 182'), strokeWidth: 3.5 },
      { shape: p('M 202 176 L 202 185'), strokeWidth: 3 },
      // Beret stem
      { shape: p('M 232 90 L 238 80'), strokeWidth: 4 },
      // Basket handle & weave
      { shape: p('M 192 256 C 194 218 256 218 258 256'), strokeWidth: 4.5 },
      { shape: p('M 190 274 Q 226 280 262 274 M 196 290 Q 226 296 256 290'), strokeWidth: 2.5, dasharray: '6 5' },
    ],
  },

  /* -------------------------------------------------------------------------
   * 4. БІЛОЧКА (squirrel): big curled tail, striped sweater, two acorns + bow
   * ------------------------------------------------------------------------- */
  {
    animalId: 'squirrel',
    title: 'Білочка',
    referenceImageUrl: '/src/assets/images/animals/squirrel.webp',
    viewBox: '0 0 400 400',
    regions: [
      { id: 'bg', label: 'Тло', shape: e(200, 218, 152, 142) },
      { id: 'ground', label: 'Травичка', shape: e(200, 356, 118, 16) },
      // Giant fluffy tail
      { id: 'tail', label: 'Хвіст', shape: p('M 148 314 C 76 296 58 176 92 126 C 118 90 162 110 158 158 C 138 148 122 162 128 186 C 148 214 156 268 154 314 Z') },
      // Feet
      { id: 'foot-l', label: 'Ліва лапка', shape: e(180, 350, 24, 12) },
      { id: 'foot-r', label: 'Права лапка', shape: e(250, 350, 24, 12) },
      // Lower body & tummy
      { id: 'body', label: 'Тулуб', shape: p('M 140 274 C 136 318 158 348 206 350 C 254 348 276 318 268 274 Z') },
      { id: 'belly', label: 'Животик', shape: e(220, 314, 34, 32) },
      // Striped sweater
      { id: 'sweater-top', label: 'Светр', shape: p('M 152 198 Q 214 186 270 202 L 278 232 Q 212 222 146 232 Z') },
      { id: 'sweater-mid', label: 'Смужка светра', shape: p('M 146 232 Q 212 222 278 232 L 282 260 Q 212 252 140 260 Z') },
      { id: 'sweater-bot', label: 'Низ светра', shape: p('M 140 260 Q 212 252 282 260 L 278 282 Q 212 276 138 282 Z') },
      // Tufted ears
      { id: 'ear-l', label: 'Ліве вушко', shape: p('M 164 128 L 154 68 L 194 108 Z') },
      { id: 'ear-r', label: 'Праве вушко', shape: p('M 218 106 L 238 66 L 250 120 Z') },
      // Head
      { id: 'head', label: 'Голівка', shape: p('M 150 162 C 148 118 178 96 218 100 C 256 104 282 132 278 168 C 274 202 246 212 214 212 C 176 212 152 196 150 162 Z') },
      { id: 'cheek-l', label: 'Щічка', shape: e(178, 174, 15, 10) },
      { id: 'cheek-r', label: 'Щічка', shape: e(258, 168, 14, 9) },
      { id: 'nose', label: 'Носик', shape: p('M 212 162 Q 222 157 230 162 Q 222 172 212 162 Z') },
      // Two acorns
      { id: 'acorn-1-body', label: 'Жолудь', shape: p('M 208 216 L 260 218 C 258 262 244 286 226 290 C 210 284 202 258 208 216 Z') },
      { id: 'acorn-1-cap', label: 'Шапочка жолудя', shape: p('M 204 220 C 206 196 264 196 264 220 Q 234 228 204 220 Z') },
      { id: 'acorn-2-body', label: 'Жолудь', shape: p('M 252 214 L 302 214 C 306 254 294 278 276 284 C 260 278 250 254 252 214 Z') },
      { id: 'acorn-2-cap', label: 'Шапочка жолудя', shape: p('M 248 216 C 252 194 306 194 306 216 Q 277 224 248 216 Z') },
      // Twine bow
      { id: 'bow-l', label: 'Бантик', shape: e(248, 244, 14, 9, 'rotate(-18 248 244)') },
      { id: 'bow-r', label: 'Бантик', shape: e(274, 244, 14, 9, 'rotate(18 274 244)') },
      // Paws holding acorns
      { id: 'arm-l', label: 'Лапка', shape: e(212, 244, 17, 11, 'rotate(-8 212 244)') },
      { id: 'arm-r', label: 'Лапка', shape: e(296, 244, 14, 10, 'rotate(14 296 244)') },
      // Floating autumn leaf
      { id: 'leaf-r', label: 'Листочок', shape: p('M 326 206 C 344 190 356 210 340 226 C 328 228 320 218 326 206 Z') },
    ],
    details: [
      ...eyeDetails(198, 152, 246, 150, 7.5),
      { shape: p('M 200 182 Q 222 194 242 180'), strokeWidth: 3.5 },
      // Cute buck tooth
      { shape: r(219, 187, 9, 8, 2), fill: '#FFFFFF', strokeWidth: 2.5 },
      // Whiskers
      { shape: p('M 164 172 L 138 168 M 164 180 L 140 184 M 272 164 L 296 158 M 272 172 L 296 176'), strokeWidth: 2.2 },
      // Acorn stems & crosshatch
      { shape: p('M 234 200 L 238 188 M 278 198 L 278 186'), strokeWidth: 4 },
      { shape: p('M 214 212 Q 234 216 256 212 M 258 210 Q 278 214 298 210'), strokeWidth: 2, dasharray: '4 4' },
      // Leaf vein
      { shape: p('M 328 222 L 340 206'), strokeWidth: 2.5 },
    ],
  },

  /* -------------------------------------------------------------------------
   * 5. ЇЖАЧОК (hedgehog): spiky quill back, polka neckerchief, apple basket
   * ------------------------------------------------------------------------- */
  {
    animalId: 'hedgehog',
    title: 'Їжачок',
    referenceImageUrl: '/src/assets/images/animals/hedgehog.webp',
    viewBox: '0 0 400 400',
    regions: [
      { id: 'bg', label: 'Тло', shape: e(200, 218, 152, 140) },
      { id: 'ground', label: 'Земля', shape: e(200, 358, 108, 14) },
      // Feet
      { id: 'leg-l', label: 'Лапка', shape: p('M 164 310 L 188 310 L 194 352 L 166 352 Z') },
      { id: 'leg-r', label: 'Лапка', shape: p('M 232 308 L 256 308 L 276 336 L 258 348 L 234 328 Z') },
      // Spiky quills back
      {
        id: 'quills',
        label: 'Голочки',
        shape: p(
          'M 124 274 L 106 258 L 122 246 L 102 228 L 124 218 L 114 196 L 136 184 L 134 156 L 162 146 L 166 118 L 192 124 L 208 104 L 228 122 L 248 112 L 260 136 L 276 146 L 262 204 L 210 296 L 154 310 L 136 290 Z'
        ),
      },
      // Body & face
      { id: 'body', label: 'Животик', shape: p('M 178 214 C 154 248 158 308 206 320 C 254 326 286 286 280 226 Z') },
      { id: 'head', label: 'Мордочка', shape: p('M 178 190 C 176 144 214 128 250 138 C 282 148 296 178 304 194 C 296 226 266 238 228 232 C 194 226 180 212 178 190 Z') },
      { id: 'ear', label: 'Вушко', shape: c(198, 152, 16) },
      { id: 'cheek', label: 'Щічка', shape: e(216, 198, 14, 9) },
      { id: 'nose', label: 'Носик', shape: c(304, 190, 9) },
      // Neckerchief
      { id: 'scarf-band', label: 'Хустинка', shape: p('M 192 220 Q 240 242 278 224 L 276 238 Q 240 256 196 234 Z') },
      { id: 'scarf-l', label: 'Кінчик хустинки', shape: p('M 250 236 L 238 264 L 254 258 Z') },
      { id: 'scarf-r', label: 'Кінчик хустинки', shape: p('M 258 236 L 274 260 L 260 264 Z') },
      // Little arms
      { id: 'arm-l', label: 'Лапка', shape: e(214, 246, 15, 10, 'rotate(-16 214 246)') },
      { id: 'arm-r', label: 'Лапка', shape: e(286, 244, 13, 10, 'rotate(18 286 244)') },
      // Backpack basket & apples & leaves
      { id: 'leaf-1', label: 'Листочок', shape: e(108, 144, 20, 10, 'rotate(-42 108 144)') },
      { id: 'leaf-2', label: 'Листочок', shape: e(138, 132, 22, 10, 'rotate(-70 138 132)') },
      { id: 'leaf-3', label: 'Листочок', shape: e(166, 144, 18, 9, 'rotate(-118 166 144)') },
      { id: 'apple-1', label: 'Яблучко', shape: c(122, 174, 20) },
      { id: 'apple-2', label: 'Яблучко', shape: c(154, 162, 18) },
      { id: 'apple-3', label: 'Яблучко', shape: c(158, 190, 20) },
      { id: 'basket', label: 'Кошик', shape: p('M 90 184 L 182 198 C 176 246 154 262 128 258 C 102 254 88 232 90 184 Z') },
    ],
    details: [
      ...eyeDetails(244, 172, 278, 168, 6.5).slice(0, 2),
      { shape: c(280, 168, 5), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: p('M 244 210 Q 268 220 288 206'), strokeWidth: 3.5 },
      // Basket strap & weave
      { shape: p('M 180 202 Q 214 218 214 248 Q 186 264 152 254'), strokeWidth: 4.5 },
      { shape: p('M 94 210 Q 136 220 178 218 M 100 232 Q 136 240 168 238'), strokeWidth: 2.5, dasharray: '6 5' },
      // Quill texture ticks
      { shape: p('M 180 144 L 194 134 M 204 138 L 218 128 M 148 274 L 160 286 M 136 260 L 148 272'), strokeWidth: 2.5 },
      // Polka dots on neckerchief
      { shape: c(222, 236, 3), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(248, 250, 3), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(264, 248, 3), fill: '#FFFFFF', stroke: 'none' },
    ],
  },

  /* -------------------------------------------------------------------------
   * 6. СОВЕНЯ (owl): round glasses, blue fringed scarf, star-cover book
   * ------------------------------------------------------------------------- */
  {
    animalId: 'owl',
    title: 'Совеня',
    referenceImageUrl: '/src/assets/images/animals/owl.webp',
    viewBox: '0 0 400 400',
    regions: [
      { id: 'bg', label: 'Тло', shape: e(200, 218, 146, 140) },
      { id: 'ground', label: 'Земля', shape: e(200, 358, 98, 14) },
      // Tail feathers
      { id: 'tail', label: 'Хвостик', shape: p('M 250 304 L 292 316 L 284 336 L 246 332 Z') },
      // Feet
      { id: 'foot-l', label: 'Лапка', shape: p('M 162 332 L 192 332 L 200 356 L 152 356 Z') },
      { id: 'foot-r', label: 'Лапка', shape: p('M 218 332 L 248 332 L 258 356 L 210 356 Z') },
      // Body & belly
      { id: 'body', label: 'Тулуб', shape: e(200, 256, 86, 84) },
      { id: 'belly', label: 'Животик', shape: e(198, 282, 54, 52) },
      // Left wing
      { id: 'wing-l', label: 'Крильце', shape: p('M 122 214 C 98 248 102 288 122 304 C 138 286 142 252 140 220 Z') },
      // Head & ear tufts
      { id: 'head', label: 'Голівка', shape: p('M 124 148 L 128 84 L 166 104 Q 200 92 234 104 L 272 84 L 276 148 C 282 184 248 206 200 206 C 152 206 118 184 124 148 Z') },
      { id: 'face-disc', label: 'Щічки', shape: e(200, 162, 62, 40) },
      { id: 'cheek-l', label: 'Щічка', shape: e(154, 174, 13, 9) },
      { id: 'cheek-r', label: 'Щічка', shape: e(246, 174, 13, 9) },
      // Glasses lenses (fillable clear/tinted or leave white)
      { id: 'lens-l', label: 'Окуляри', shape: c(172, 152, 24) },
      { id: 'lens-r', label: 'Окуляри', shape: c(228, 152, 24) },
      { id: 'beak', label: 'Дзьобик', shape: p('M 190 158 L 210 158 L 200 182 Z') },
      // Scarf & hanging fringed end
      { id: 'scarf-wrap', label: 'Шарфик', shape: p('M 122 186 Q 200 212 278 186 Q 286 212 276 232 Q 200 250 124 232 Q 114 212 122 186 Z') },
      { id: 'scarf-end', label: 'Край шарфика', shape: p('M 140 212 L 176 216 L 176 286 L 140 284 Z') },
      // Book with star
      { id: 'book-cover', label: 'Книжка', shape: r(184, 212, 76, 98, 6, 'rotate(-10 222 261)') },
      {
        id: 'book-star',
        label: 'Зірочка',
        shape: p('M 226 240 L 232 254 L 247 255 L 236 265 L 239 280 L 226 272 L 213 280 L 216 265 L 205 255 L 220 254 Z'),
      },
      // Right wing holding book
      { id: 'wing-r', label: 'Крильце', shape: p('M 268 206 C 300 226 296 272 260 284 L 244 274 C 242 262 248 250 260 248 C 266 232 264 218 268 206 Z') },
    ],
    details: [
      ...eyeDetails(172, 152, 228, 152, 7.5),
      // Glasses bridge & arms
      { shape: p('M 196 150 Q 200 144 204 150 M 148 150 L 128 144 M 252 150 L 272 144'), strokeWidth: 4 },
      { shape: c(172, 152, 24), stroke: '#9E7328', strokeWidth: 4 },
      { shape: c(228, 152, 24), stroke: '#9E7328', strokeWidth: 4 },
      // Book pages edge & spine
      { shape: p('M 190 224 L 244 214 L 242 222 L 194 232 Z'), fill: '#FFFDF5', strokeWidth: 2.5 },
      // Scarf knit dashes & fringe
      { shape: p('M 134 210 Q 200 228 268 210'), strokeWidth: 2.5, dasharray: '6 5' },
      { shape: p('M 145 284 L 145 298 M 155 285 L 155 299 M 165 285 L 165 299 M 174 286 L 174 300'), strokeWidth: 3 },
      // Toe lines
      { shape: p('M 168 342 L 168 356 M 182 342 L 182 356 M 226 342 L 226 356 M 240 342 L 240 356'), strokeWidth: 3 },
    ],
  },

  /* -------------------------------------------------------------------------
   * 7. МИШКА (mouse): big round ears, yellow scarf, cheese wedge, long tail
   * ------------------------------------------------------------------------- */
  {
    animalId: 'mouse',
    title: 'Мишка',
    referenceImageUrl: '/src/assets/images/animals/mouse.webp',
    viewBox: '0 0 400 400',
    regions: [
      { id: 'bg', label: 'Тло', shape: e(200, 218, 148, 140) },
      { id: 'ground', label: 'Земля', shape: e(200, 356, 108, 14) },
      // Long curved tail
      {
        id: 'tail',
        label: 'Хвостик',
        shape: p('M 150 318 C 82 330 70 368 134 370 C 166 370 184 374 198 378 C 168 366 130 360 112 354 C 98 346 116 332 156 326 Z'),
      },
      // Feet
      { id: 'foot-l', label: 'Ліва лапка', shape: e(166, 352, 24, 12, 'rotate(-10 166 352)') },
      { id: 'foot-r', label: 'Права лапка', shape: e(240, 352, 24, 12, 'rotate(10 240 352)') },
      // Scarf tail behind
      { id: 'scarf-tail', label: 'Край шарфика', shape: p('M 244 202 L 288 220 L 306 270 L 272 280 L 254 234 Z') },
      // Body & belly
      { id: 'body', label: 'Тулуб', shape: p('M 146 218 C 128 264 132 326 160 344 L 244 344 C 272 326 276 264 258 218 Z') },
      { id: 'belly', label: 'Животик', shape: e(202, 294, 42, 40) },
      // Big round ears
      { id: 'ear-l', label: 'Ліве вушко', shape: c(144, 122, 34) },
      { id: 'ear-l-in', label: 'Серединка вушка', shape: c(146, 124, 21) },
      { id: 'ear-r', label: 'Праве вушко', shape: c(252, 114, 34) },
      { id: 'ear-r-in', label: 'Серединка вушка', shape: c(250, 116, 21) },
      // Head
      { id: 'head', label: 'Голівка', shape: p('M 138 172 C 138 126 168 106 202 108 C 238 110 264 132 264 172 C 264 204 238 222 202 222 C 164 222 138 204 138 172 Z') },
      { id: 'nose', label: 'Носик', shape: p('M 194 176 Q 204 170 214 176 Q 204 186 194 176 Z') },
      // Scarf wrap
      { id: 'scarf-main', label: 'Шарфик', shape: p('M 136 196 Q 202 220 264 196 Q 272 218 262 234 Q 202 254 140 234 Q 130 218 136 196 Z') },
      // Cheese wedge
      {
        id: 'cheese',
        label: 'Сирок',
        shape: p('M 186 226 L 236 220 L 238 268 L 204 282 L 184 268 Z'),
      },
      { id: 'hole-1', label: 'Дірочка сиру', shape: c(206, 240, 6) },
      { id: 'hole-2', label: 'Дірочка сиру', shape: c(224, 254, 5) },
      { id: 'hole-3', label: 'Дірочка сиру', shape: c(198, 260, 5) },
      // Little paws
      { id: 'arm-l', label: 'Лапка', shape: e(180, 252, 16, 10, 'rotate(10 180 252)') },
      { id: 'arm-r', label: 'Лапка', shape: e(236, 250, 16, 10, 'rotate(-10 236 250)') },
    ],
    details: [
      ...eyeDetails(178, 162, 228, 158, 7),
      { shape: p('M 184 190 Q 204 202 224 188'), strokeWidth: 3.5 },
      { shape: p('M 196 196 Q 204 204 212 196'), strokeWidth: 2.5, fill: '#E57A7A' },
      // Whiskers
      { shape: p('M 176 178 L 122 174 M 176 184 L 124 188 M 228 174 L 284 166 M 228 180 L 284 182'), strokeWidth: 2.2 },
      // Scarf knit dashes & fringe
      { shape: p('M 148 218 Q 202 236 254 218'), strokeWidth: 2.5, dasharray: '6 5' },
      { shape: p('M 276 278 L 280 294 M 286 275 L 292 291 M 296 272 L 303 288 M 305 268 L 313 284'), strokeWidth: 3 },
    ],
  },

  /* -------------------------------------------------------------------------
   * 8. БОРСУЧОК (badger): striped head, olive button vest, strawberry cake
   * ------------------------------------------------------------------------- */
  {
    animalId: 'badger',
    title: 'Борсучок',
    referenceImageUrl: '/src/assets/images/animals/badger.webp',
    viewBox: '0 0 400 400',
    regions: [
      { id: 'bg', label: 'Тло', shape: e(200, 218, 148, 142) },
      { id: 'ground', label: 'Земля', shape: e(200, 358, 106, 14) },
      // Feet
      { id: 'leg-l', label: 'Ліва лапка', shape: p('M 150 302 L 194 302 L 192 350 Q 170 360 148 350 Z') },
      { id: 'leg-r', label: 'Права лапка', shape: p('M 206 302 L 250 302 L 252 350 Q 230 360 208 350 Z') },
      // Lower body & belly
      { id: 'body', label: 'Тулуб', shape: p('M 134 268 C 132 308 156 326 200 326 C 244 326 268 308 266 268 Z') },
      { id: 'belly', label: 'Животик', shape: e(200, 304, 42, 24) },
      // Green buttoned vest
      { id: 'vest', label: 'Жилетка', shape: p('M 136 184 Q 200 170 264 184 L 274 286 Q 200 304 126 286 Z') },
      { id: 'btn-1', label: 'Ґудзик', shape: c(200, 266, 7) },
      { id: 'btn-2', label: 'Ґудзик', shape: c(200, 286, 7) },
      // Round ears
      { id: 'ear-l', label: 'Ліве вушко', shape: c(144, 102, 22) },
      { id: 'ear-r', label: 'Праве вушко', shape: c(256, 102, 22) },
      // Head with iconic badger stripes
      { id: 'head', label: 'Голівка', shape: e(200, 148, 72, 58) },
      { id: 'stripe-l', label: 'Смужка', shape: p('M 148 112 C 166 116 178 142 180 180 C 162 178 148 164 148 112 Z') },
      { id: 'stripe-r', label: 'Смужка', shape: p('M 252 112 C 234 116 222 142 220 180 C 238 178 252 164 252 112 Z') },
      { id: 'cheek-l', label: 'Щічка', shape: e(154, 168, 15, 10) },
      { id: 'cheek-r', label: 'Щічка', shape: e(246, 168, 15, 10) },
      { id: 'nose', label: 'Носик', shape: p('M 188 158 Q 200 151 212 158 Q 200 172 188 158 Z') },
      // Wooden plate & arms
      { id: 'arm-l', label: 'Лапка', shape: p('M 134 198 C 118 228 128 256 164 256 L 164 236 C 148 230 148 212 150 198 Z') },
      { id: 'arm-r', label: 'Лапка', shape: p('M 266 198 C 282 228 272 256 236 256 L 236 236 C 252 230 252 212 250 198 Z') },
      { id: 'plate', label: 'Тарілочка', shape: e(200, 248, 56, 12) },
      // Strawberry cake slice
      { id: 'cake-bot', label: 'Бісквіт', shape: p('M 166 234 L 234 234 L 234 246 L 166 246 Z') },
      { id: 'cake-jam', label: 'Начинка', shape: p('M 166 224 L 234 224 L 234 234 L 166 234 Z') },
      { id: 'cake-top', label: 'Верх тортика', shape: p('M 166 210 L 234 210 L 234 224 L 166 224 Z') },
      { id: 'cake-cream', label: 'Крем', shape: p('M 162 210 L 204 196 L 238 210 Z') },
      { id: 'berry-1', label: 'Полуничка', shape: c(186, 200, 8) },
      { id: 'berry-2', label: 'Полуничка', shape: c(200, 192, 8.5) },
      { id: 'berry-3', label: 'Полуничка', shape: c(214, 200, 8) },
      { id: 'cake-leaf', label: 'Листочок', shape: e(226, 198, 9, 4.5, 'rotate(-28 226 198)') },
    ],
    details: [
      ...eyeDetails(174, 146, 226, 146, 7),
      { shape: p('M 180 176 Q 200 190 220 176'), strokeWidth: 3.5 },
      { shape: p('M 134 156 L 106 150 M 134 166 L 108 168 M 266 156 L 294 150 M 266 166 L 292 168'), strokeWidth: 2.2 },
      // Vest placket & hem
      { shape: p('M 200 258 L 200 296'), strokeWidth: 3 },
      { shape: p('M 138 278 Q 200 292 262 278'), strokeWidth: 2.5, dasharray: '6 5' },
      // Toe lines
      { shape: p('M 160 348 L 160 356 M 176 348 L 176 356 M 224 348 L 224 356 M 240 348 L 240 356'), strokeWidth: 3 },
    ],
  },

  /* -------------------------------------------------------------------------
   * 9. ОЛЕНЯТКО (deer): graceful fawn, white spots, blue bow, slender legs
   * ------------------------------------------------------------------------- */
  {
    animalId: 'deer',
    title: 'Оленятко',
    referenceImageUrl: '/src/assets/images/animals/deer.webp',
    viewBox: '0 0 400 400',
    regions: [
      { id: 'bg', label: 'Тло', shape: e(200, 218, 146, 140) },
      { id: 'ground', label: 'Земля', shape: e(200, 358, 108, 14) },
      // Tail
      { id: 'tail', label: 'Хвостик', shape: p('M 122 204 C 102 186 106 158 124 156 C 134 166 138 188 134 206 Z') },
      // Back legs
      { id: 'leg-bl', label: 'Задня ніжка', shape: p('M 142 252 L 168 258 L 194 338 L 180 342 L 146 276 Z') },
      { id: 'leg-br', label: 'Задня ніжка', shape: p('M 128 240 L 148 254 L 138 332 L 122 332 Z') },
      // Front legs
      { id: 'leg-fl', label: 'Передня ніжка', shape: p('M 232 246 L 252 244 L 266 336 L 250 338 Z') },
      { id: 'leg-fr', label: 'Передня ніжка', shape: p('M 216 244 L 236 244 L 242 350 L 226 350 Z') },
      // Hooves
      { id: 'hoof-1', label: 'Копитце', shape: p('M 122 330 L 138 330 L 136 344 L 124 344 Z') },
      { id: 'hoof-2', label: 'Копитце', shape: p('M 180 336 L 194 334 L 200 348 L 186 350 Z') },
      { id: 'hoof-3', label: 'Копитце', shape: p('M 226 346 L 242 346 L 246 360 L 230 360 Z') },
      { id: 'hoof-4', label: 'Копитце', shape: p('M 250 334 L 266 334 L 270 348 L 254 348 Z') },
      // Body & chest
      { id: 'body', label: 'Спинка', shape: p('M 120 212 C 122 182 164 176 218 190 L 236 154 L 264 164 C 266 206 258 242 238 254 C 202 260 156 260 128 246 C 118 238 118 224 120 212 Z') },
      { id: 'belly', label: 'Животик', shape: p('M 156 246 Q 198 254 226 240 Q 222 256 196 258 Q 170 258 156 246 Z') },
      // Fawn spots
      { id: 'spot-1', label: 'Цятка', shape: c(152, 206, 6.5) },
      { id: 'spot-2', label: 'Цятка', shape: c(174, 202, 7) },
      { id: 'spot-3', label: 'Цятка', shape: c(196, 208, 6.5) },
      { id: 'spot-4', label: 'Цятка', shape: c(162, 224, 6) },
      { id: 'spot-5', label: 'Цятка', shape: c(186, 226, 6) },
      { id: 'spot-6', label: 'Цятка', shape: c(140, 222, 5.5) },
      // Ribbon bow on neck
      { id: 'ribbon-band', label: 'Стрічка', shape: p('M 232 178 Q 252 192 272 180 L 270 192 Q 252 204 230 190 Z') },
      { id: 'bow-l', label: 'Бантик', shape: p('M 244 186 L 214 164 L 216 194 Z') },
      { id: 'bow-r', label: 'Бантик', shape: p('M 246 186 L 270 170 L 268 196 Z') },
      { id: 'bow-tail-l', label: 'Край банта', shape: p('M 238 190 L 210 214 L 222 222 L 242 198 Z') },
      { id: 'bow-tail-r', label: 'Край банта', shape: p('M 246 192 L 244 226 L 258 216 L 254 192 Z') },
      { id: 'bow-knot', label: 'Вузлик', shape: c(244, 188, 7) },
      // Ears
      { id: 'ear-l', label: 'Ліве вушко', shape: p('M 226 112 C 202 98 188 78 192 70 C 208 66 226 84 236 102 Z') },
      { id: 'ear-l-in', label: 'Серединка вушка', shape: e(212, 88, 12, 7, 'rotate(38 212 88)') },
      { id: 'ear-r', label: 'Праве вушко', shape: p('M 262 96 C 272 74 290 58 298 62 C 304 78 292 98 276 110 Z') },
      { id: 'ear-r-in', label: 'Серединка вушка', shape: e(282, 84, 12, 7, 'rotate(-42 282 84)') },
      // Head
      { id: 'head', label: 'Голівка', shape: p('M 228 118 C 232 90 264 84 278 106 C 288 122 296 136 300 146 C 296 164 276 172 256 168 C 234 162 224 140 228 118 Z') },
      { id: 'cheek', label: 'Щічка', shape: e(250, 146, 12, 8) },
      { id: 'nose', label: 'Носик', shape: e(296, 146, 7.5, 5.5) },
    ],
    details: [
      { shape: c(260, 126, 7.5), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(258, 123, 2.6), fill: '#FFFFFF', stroke: 'none' },
      // Eyelash
      { shape: p('M 254 120 L 248 115 M 266 120 L 270 116'), strokeWidth: 2.5 },
      { shape: p('M 272 154 Q 284 162 294 152'), strokeWidth: 3 },
      // Forehead speckles
      { shape: c(256, 102, 2.5), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(264, 106, 2.5), fill: '#FFFFFF', stroke: 'none' },
    ],
  },
];

export type ColoringStateMap = Partial<Record<AnimalId, Record<string, string>>>;

export function loadColoringState(): ColoringStateMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(COLORING_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as ColoringStateMap;
  } catch {
    return {};
  }
}

export function saveColoringState(state: ColoringStateMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COLORING_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function countColoredRegions(
  page: ColoringPageDefinition,
  fills: Record<string, string> | undefined
): number {
  if (!fills) return 0;
  let count = 0;
  for (const region of page.regions) {
    const val = fills[region.id];
    if (val && val.toUpperCase() !== COLORING_DEFAULT_FILL) {
      count += 1;
    }
  }
  return count;
}
