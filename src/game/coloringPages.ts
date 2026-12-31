import { type AnimalId, getAnimalById } from './data';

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

export interface ColoringRegionShadeSpec {
  dx: number;
  dy: number;
  opacity: number;
}

const SHADE_SKIP_RE =
  /^(bg|ground|nose|tongue|cheek|cheeks-?dot|btn-|.*-button|.*-knot|.*-berry|berry-|hole-|.*-stem|mini-carrot|tag-carrot|tag-leaf|fringe-|lens-|jar-label|beak-mouth|book-star|book-pages|scarf-fringe|vest-placket|cloud-|stream|path|meadow|sky|.*-pane|.*-center|.*-petal|daisy-|poppy-|clover-|rose-|geranium-|.*-flame|.*-knob|keyhole|hinge|stepping-|flagstone-|cobble-|stone-|pebble-|plank-|grass-|leaf-|vine-|ivy-|brow-ivy-|herb-|sprig-|carrot-|apple-|curtain-|smoke-|bluebell-|bell-r-|buttercup-|forget-|fern-|porch-fern|foxglove-|lupine-|hydrangea-|lavender-|box-.*-bloom|box-.*-leaves|log-end-|handle|door-handle|chimney-stone-|porch-gap|straw-flower-|strawberry-|straw-leaf-|timber-|lantern-glass|lantern-bracket|acorn-wire|acorn-bulb|falling-leaf|roof-leaf|water-leaf|aster-|heather-|mush-spot|bridge-cobble|step-stone-|hang-apple|shrub-|flower-|star-|garland-rose|baluster|wall-moss|rock-moss|tower-ivy|thatch-moss|moss-eave|moss-patch|broom-band|hill-fern-|hill-flower-|welcome-mat|watering-can-spout|porch-rail-|bee-)/;
const SHADE_LARGE_RE =
  /^(head|body|belly|chest|vest|tail|quills|basket|gift-box|jar-body|book-cover|cheese-front|face-disc|thatch|roof-hill|roof-slope-|roof-l-slope|roof-r-slope|roof-main|roof-right-wing|f-roof-slope-l|door-frame|door-panel|door-lower|door-upper|door-interior|door-open|door-arch-stone|door-main|wall-main|wall-front|wall-side|cabin-wall-|fox-wall-|sq-wall-|l-wall-|tower-wall|turret-wall|dome-main|gable|porch-deck|porch-interior|porch-gable|porch-roof-|tree-l-canopy-|tree-r-canopy-|tree-m-canopy-1|pine-main|pine-far-|pine-mid-|oak-canopy-|maple-canopy-|autumn-canopy-|apple-canopy-|bush-|bridge-deck|oak-trunk-main|stump-main|forest-bg-|bg-forest-|bg-bush-|birch-canopy-|birch-trunk|stone-wall-|rock-l|hill-slope-|hill-far|front-stone-wall|upper-wall|patio-main)/;
const SHADE_SMALL_RE =
  /(ear-.*-in|inner-ear|sleeve-|bow-l|bow-r|bow-tail|ribbon-|hoof-|beak$|strap|basket-rim|basket-handle|basket-body|gift-tag|jar-ribbon|cake-cream|cake-jam|pot-.*-rim|lantern-.*-cap|window-frame|win-.*-frame|win-.*-sill|window-sill|window-lintel|porthole-frame|corbel-|bargeboard|chimney-cap|chimney-pot-|doorstep|porch-step-|porch-beam|porch-post-|post-base-|step-.*-riser|honey-.*-cloth|acorn-cap|cattail-head|pumpkin-stem|wreath-|dormer-.*-roof|sill-pot-|door-jug|door-pot|moon-crescent|dome-rim|dome-slit|balcony-deck|l-awning|awn-bracket|door-brow-arch|bench-top|broom-bristles|pot-geranium|pot-herb|pot-fern|pot-bench|pot-side|pot-l|pot-r|log-\d|shutter-|box-up|box-f|box-side|watering-can-body)/;

/**
 * Returns top-right-lit cel-shading parameters (shadow along left & bottom edges)
 * clipped strictly to the region's own contour, or null for flat/micro shapes.
 */
export function getRegionShadeSpec(region: ColoringRegion): ColoringRegionShadeSpec | null {
  const id = region.id;
  if (SHADE_SKIP_RE.test(id)) return null;
  if (SHADE_LARGE_RE.test(id)) {
    return { dx: 11, dy: 9, opacity: 0.16 };
  }
  if (id === 'muzzle' || id === 'cheeks') {
    return { dx: 6.5, dy: 5, opacity: 0.12 };
  }
  if (SHADE_SMALL_RE.test(id)) {
    return { dx: 4.5, dy: 3.5, opacity: 0.14 };
  }
  return { dx: 7.5, dy: 6, opacity: 0.15 };
}

export interface ColoringDetail {
  shape: ColoringPrimitive;
  stroke?: string;
  strokeWidth?: number;
  fill?: string;
  opacity?: number;
  dasharray?: string;
  /** Render immediately after this region (beneath all later regions). */
  afterRegionId?: string;
  /** Clip the detail strictly inside the outline of afterRegionId. */
  clipToRegion?: boolean;
}

export interface ColoringOwnerOverlay {
  animalId: AnimalId;
  /** Target horizontal center X of the owner in the cottage viewBox. */
  x: number;
  /** Target resting feet Y baseline of the owner in the cottage viewBox. */
  bottomY: number;
  /** Uniform scale factor applied to the owner's 400x400 space. */
  scale: number;
  /** Horizontal center X inside the owner's 400x400 viewBox. */
  ownerCenterX: number;
  /** Resting feet bottom Y inside the owner's 400x400 viewBox. */
  ownerBottomY: number;
}

export interface ColoringPageDefinition {
  /** Optional unique page key (defaults to animalId for animal pages). */
  id?: string;
  kind?: 'animal' | 'cottage';
  animalId: AnimalId;
  title: string;
  referenceImageUrl: string;
  viewBox: string;
  regions: ReadonlyArray<ColoringRegion>;
  /** Cast shadows placed above bg/ground regions yet strictly beneath animal regions. */
  groundShadows?: ReadonlyArray<ColoringDetail>;
  details: ReadonlyArray<ColoringDetail>;
  /** Optional painted owner character overlaid on a cottage coloring page (without bg/ground). */
  ownerOverlay?: ColoringOwnerOverlay;
}

export const ANIMAL_COLORING_STAR_COST = 2;
export const COTTAGE_COLORING_STAR_COST = 3;

export function getColoringPageKey(page: ColoringPageDefinition): string {
  return page.id ?? page.animalId;
}

export function getColoringStarCost(page: ColoringPageDefinition): number {
  return page.kind === 'cottage' ? COTTAGE_COLORING_STAR_COST : ANIMAL_COLORING_STAR_COST;
}

export function getColoringPageDisplayTitle(page: ColoringPageDefinition): string {
  const animal = getAnimalById(page.animalId);
  return page.kind === 'cottage' ? animal.houseName : animal.name;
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
export const COLORING_CANVAS_ID = '__canvas__';
export const COLORING_STORAGE_KEY = 'friendly_visits_coloring_v1';
export const COLORING_CUSTOM_COLORS_STORAGE_KEY = 'friendly_visits_coloring_custom_colors_v1';
export const MAX_CUSTOM_COLORS = 6;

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
   * 1. ЗАЙЧИК (bunny) — детальна версія, точно за пропорціями bunny.webp
   * ------------------------------------------------------------------------- */
  {
    animalId: 'bunny',
    title: 'Зайчик',
    referenceImageUrl: '/src/assets/images/animals/bunny.webp',
    viewBox: '0 0 400 400',
    regions: [
      // Soft organic cloud halo behind bunny (gentle thin outline so bunny is the hero)
      {
        id: 'bg',
        label: 'Тло',
        strokeWidth: 1.4,
        shape: p(
          'M 138 104 C 110 106 88 130 86 158 C 72 178 68 214 78 242 C 74 274 90 308 118 324 C 138 338 168 344 200 342 C 232 344 264 338 286 322 C 314 304 330 272 326 240 C 336 212 332 176 318 156 C 312 126 290 104 260 100 C 242 80 218 76 200 84 C 180 76 156 82 138 104 Z'
        ),
      },
      // Subtle soft ground shadow oval
      {
        id: 'ground',
        label: 'Земля',
        strokeWidth: 1.5,
        shape: p(
          'M 122 359 C 122 351 157 347 200 347 C 243 347 278 351 278 359 C 278 368 243 372 200 372 C 157 372 122 368 122 359 Z'
        ),
      },

      // Left Ear — graceful outer silhouette + pink inner ear
      {
        id: 'ear-l',
        label: 'Ліве вушко',
        strokeWidth: 3.1,
        shape: p(
          'M 164 123 C 156 116 144 106 135 90 C 122 66 118 42 128 34 C 138 27 156 42 168 64 C 178 82 183 102 182 117 Z'
        ),
      },
      {
        id: 'ear-l-in',
        label: 'Серединка лівого вушка',
        strokeWidth: 1.9,
        shape: p(
          'M 162 109 C 153 101 141 88 133 70 C 127 56 127 45 133 43 C 141 41 152 55 159 73 C 165 86 167 99 166 109 Z'
        ),
      },

      // Right Ear — gracefully mirrored
      {
        id: 'ear-r',
        label: 'Праве вушко',
        strokeWidth: 3.1,
        shape: p(
          'M 218 117 C 217 102 222 82 232 64 C 244 42 262 27 272 34 C 282 42 278 66 265 90 C 256 106 244 116 236 123 Z'
        ),
      },
      {
        id: 'ear-r-in',
        label: 'Серединка правого вушка',
        strokeWidth: 1.9,
        shape: p(
          'M 234 109 C 233 99 235 86 241 73 C 248 55 259 41 267 43 C 273 45 273 56 267 70 C 259 88 247 101 238 109 Z'
        ),
      },

      // Scarf hanging tail behind right arm (soft curved wool drape)
      {
        id: 'scarf-tail',
        label: 'Хвостик шарфика',
        strokeWidth: 2.9,
        shape: p(
          'M 248 206 C 272 211 290 225 304 244 C 296 254 285 262 275 266 C 266 250 256 236 243 224 Z'
        ),
      },
      // Soft wispy fringe tassels on scarf end
      { id: 'fringe-1', label: 'Торочка', strokeWidth: 1.6, shape: p('M 301 243 L 311 247 L 309 251 L 299 247 Z') },
      { id: 'fringe-2', label: 'Торочка', strokeWidth: 1.6, shape: p('M 296 249 L 306 256 L 303 260 L 293 253 Z') },
      { id: 'fringe-3', label: 'Торочка', strokeWidth: 1.6, shape: p('M 290 255 L 299 265 L 295 268 L 286 258 Z') },
      { id: 'fringe-4', label: 'Торочка', strokeWidth: 1.6, shape: p('M 283 259 L 290 271 L 286 274 L 279 262 Z') },
      { id: 'fringe-5', label: 'Торочка', strokeWidth: 1.6, shape: p('M 276 263 L 281 276 L 277 278 L 272 266 Z') },

      // Feet (big plush 3-toed bunny feet)
      {
        id: 'foot-l',
        label: 'Ліва лапка',
        strokeWidth: 3.1,
        shape: p(
          'M 162 338 C 145 340 137 349 140 359 C 144 366 158 368 176 365 C 188 362 195 356 194 346 C 193 340 191 335 188 332 Z'
        ),
      },
      {
        id: 'foot-r',
        label: 'Права лапка',
        strokeWidth: 3.1,
        shape: p(
          'M 212 332 C 209 335 207 340 206 346 C 205 356 212 362 224 365 C 242 368 256 366 260 359 C 263 349 255 340 238 338 Z'
        ),
      },

      // Smooth fluffy body & plump bunny thighs (organic curved silhouettes)
      {
        id: 'body',
        label: 'Тулуб',
        strokeWidth: 3.1,
        shape: p(
          'M 148 228 C 136 240 130 258 134 278 C 130 296 132 316 142 330 C 148 339 156 345 169 346 C 180 347 189 342 193 333 C 196 328 204 328 207 333 C 211 342 220 347 231 346 C 244 345 252 339 258 330 C 268 316 270 296 266 278 C 270 258 264 240 252 228 Z'
        ),
      },
      // Plush teardrop belly fur patch
      {
        id: 'belly',
        label: 'Животик',
        strokeWidth: 1.8,
        shape: p(
          'M 168 290 C 160 302 158 318 166 332 C 174 341 186 340 200 338 C 214 340 226 341 234 332 C 242 318 240 302 232 290 Z'
        ),
      },

      // Fluffy Bunny Head — pear-shaped with soft curved side cheek tufts & wispy top tuft
      {
        id: 'head',
        label: 'Голівка',
        strokeWidth: 3.1,
        shape: p(
          'M 182 117 C 186 111 191 104 196 101 C 195 106 198 109 201 106 C 205 103 210 100 214 102 C 210 107 209 112 218 117 C 231 118 242 125 248 135 C 256 144 260 153 261 161 Q 269 164 267 169 Q 272 175 264 181 Q 266 189 259 194 C 248 205 228 214 200 214 C 172 214 152 205 141 194 Q 134 189 136 181 Q 128 175 133 169 Q 131 164 139 161 C 140 153 144 144 152 135 C 158 125 169 118 182 117 Z'
        ),
      },

      // Soft rosy cheeks (ultra-delicate outline so the face stays sweet & watercolor-soft)
      { id: 'cheek-l', label: 'Ліва щічка', strokeWidth: 1.15, shape: e(158, 171, 12, 7) },
      { id: 'cheek-r', label: 'Права щічка', strokeWidth: 1.15, shape: e(242, 171, 12, 7) },

      // Sweet delicate heart nose
      {
        id: 'nose',
        label: 'Носик',
        strokeWidth: 2.0,
        shape: p('M 192 166 C 192 162 196.5 162 200 164 C 203.5 162 208 162 208 166 C 208 170 203 173.5 200 174.5 C 197 173.5 192 170 192 166 Z'),
      },

      // Happy open mouth tongue
      {
        id: 'tongue',
        label: 'Ротик',
        strokeWidth: 1.9,
        shape: p('M 192 182 Q 200 192 208 182 Q 204 185.5 200 183.5 Q 196 185.5 192 182 Z'),
      },

      // Chunky Two-Fold Knitted Scarf
      {
        id: 'scarf-lower',
        label: 'Нижня складка шарфика',
        strokeWidth: 2.9,
        shape: p(
          'M 139 208 C 134 218 136 229 144 234 C 168 242 200 245 232 240 C 248 237 262 229 264 218 C 266 208 260 202 252 200 C 228 214 176 218 139 208 Z'
        ),
      },
      {
        id: 'scarf-upper',
        label: 'Верхня складка шарфика',
        strokeWidth: 2.9,
        shape: p(
          'M 140 194 C 136 200 136 210 142 216 C 168 228 212 229 256 214 C 264 210 264 200 258 193 C 232 208 172 210 140 194 Z'
        ),
      },
      // Wooden button nestled on the right scarf fold
      { id: 'scarf-button', label: 'Ґудзик', strokeWidth: 2.3, shape: c(236, 217, 9) },

      // Gift Box (slightly wider & cleaner centerpiece)
      {
        id: 'gift-box',
        label: 'Подарунок',
        strokeWidth: 2.9,
        shape: p(
          'M 171 238 L 229 238 C 234 238 238 242 238 247 L 238 286 C 238 291 234 294 229 294 L 171 294 C 166 294 162 291 162 286 L 162 247 C 162 242 166 238 171 238 Z'
        ),
      },
      // Two clean, adorable mini carrots on the left side of the gift paper
      { id: 'mini-carrot-1', label: 'Маленька морквинка', strokeWidth: 1.4, shape: p('M 171 249 L 177 248 L 178 260 Z') },
      { id: 'mini-carrot-2', label: 'Маленька морквинка', strokeWidth: 1.4, shape: p('M 186 277 L 193 278 L 187 289 Z') },

      // Airy rustic twine bow loops rising gently onto the scarf edge
      {
        id: 'bow-l',
        label: 'Лівий бантик',
        strokeWidth: 2.5,
        shape: p('M 199 236 C 194 218 177 215 174 225 C 172 233 183 238 199 236 Z'),
      },
      {
        id: 'bow-r',
        label: 'Правий бантик',
        strokeWidth: 2.5,
        shape: p('M 201 236 C 206 218 223 215 226 225 C 228 233 217 238 201 236 Z'),
      },
      { id: 'bow-knot', label: 'Вузлик', strokeWidth: 2.1, shape: c(200, 236, 4.2) },

      // Gift Tag tilted neatly at bottom-right with a plump carrot
      {
        id: 'gift-tag',
        label: 'Бірка',
        strokeWidth: 2.2,
        shape: r(205, 255, 22, 37, 3, 'rotate(-24 216 274)'),
      },
      {
        id: 'tag-carrot',
        label: 'Морквинка на бірці',
        strokeWidth: 2.0,
        shape: p('M 209 266 C 213 263 218 263 219 267 L 223 287 Q 214 282 209 266 Z'),
      },
      {
        id: 'tag-leaf-1',
        label: 'Листочок морквинки',
        strokeWidth: 1.5,
        shape: p('M 211 264 C 204 261 200 256 204 254 C 208 253 211 258 212 263 Z'),
      },
      {
        id: 'tag-leaf-2',
        label: 'Листочок морквинки',
        strokeWidth: 1.5,
        shape: p('M 213 263 C 210 255 211 249 215 250 C 218 251 217 257 215 263 Z'),
      },
      {
        id: 'tag-leaf-3',
        label: 'Листочок морквинки',
        strokeWidth: 1.5,
        shape: p('M 216 263 C 217 256 221 252 224 255 C 225 258 220 262 217 264 Z'),
      },

      // Chubby plush arms & paws cleanly wrapping onto both box edges
      {
        id: 'arm-l',
        label: 'Ліва ручка',
        strokeWidth: 3.0,
        shape: p(
          'M 143 232 C 134 244 128 257 130 270 C 132 280 146 284 162 282 C 170 282 175 278 175 271 C 176 264 172 257 162 255 C 153 253 148 247 151 238 Z'
        ),
      },
      {
        id: 'arm-r',
        label: 'Права ручка',
        strokeWidth: 3.0,
        shape: p(
          'M 257 232 C 266 244 272 257 270 270 C 268 280 254 284 238 282 C 230 282 225 278 225 271 C 224 264 228 257 238 255 C 247 253 252 247 249 238 Z'
        ),
      },
    ],
    groundShadows: [
      { shape: e(200, 361, 62, 6.5), fill: '#6B594B', stroke: 'none', opacity: 0.14 },
    ],
    details: [

      // Gentle expressive eyes matching bunny.webp proportions + delicate tucked eyelashes
      { shape: c(172, 153, 8.2), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(169, 149.8, 2.7), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(175, 156, 1.2), fill: '#FFFFFF', stroke: 'none' },
      { shape: p('M 164 148 Q 160 145 159 143 M 166 146 Q 164 143 163 140'), strokeWidth: 1.5 },

      { shape: c(228, 153, 8.2), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(225, 149.8, 2.7), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(231, 156, 1.2), fill: '#FFFFFF', stroke: 'none' },
      { shape: p('M 236 148 Q 240 145 241 143 M 234 146 Q 236 143 237 140'), strokeWidth: 1.5 },

      // Soft arched eyebrows
      { shape: p('M 162 134 Q 170 128.5 178 131'), strokeWidth: 1.9 },
      { shape: p('M 222 131 Q 230 128.5 238 134'), strokeWidth: 1.9 },

      // Delicate nose highlight
      { shape: e(197.5, 165, 2.9, 1.3, 'rotate(-16 197.5 165)'), fill: '#FFFFFF', stroke: 'none', opacity: 0.78 },

      // Philtrum, beaming joyful smile, corner dimples, gentle chin line
      { shape: p('M 200 174.5 L 200 180'), strokeWidth: 2.1 },
      { shape: p('M 179 175 Q 190 186 200 179.5 Q 210 186 221 175'), strokeWidth: 2.4 },
      { shape: p('M 176 173.5 Q 178 177 181 179 M 224 173.5 Q 222 177 219 179'), strokeWidth: 1.7 },
      { shape: p('M 193 199 Q 200 202 207 199'), strokeWidth: 1.4, opacity: 0.55 },

      // Soft cozy wool knit braids (clipped to each scarf layer so gift/paws cover them cleanly)
      {
        shape: p(
          'M 146 207 Q 150 212 154 208 M 160 210 Q 165 215 169 211 M 176 213 Q 181 218 186 214 M 193 214 Q 198 219 203 214 M 210 213 Q 215 218 220 212 M 244 207 Q 248 211 253 206'
        ),
        strokeWidth: 1.5,
        opacity: 0.45,
        afterRegionId: 'scarf-upper',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 148 224 Q 153 220 158 225 M 165 227 Q 170 223 175 228 M 182 229 Q 187 225 192 230 M 199 230 Q 204 226 209 230 M 216 228 Q 221 224 226 228'
        ),
        strokeWidth: 1.5,
        opacity: 0.45,
        afterRegionId: 'scarf-lower',
        clipToRegion: true,
      },
      {
        shape: p('M 255 218 Q 261 221 260 227 M 266 227 Q 272 230 271 236 M 277 237 Q 283 240 282 246'),
        strokeWidth: 1.5,
        opacity: 0.45,
        afterRegionId: 'scarf-tail',
        clipToRegion: true,
      },

      // Wooden button inner rim & 2 sewing holes
      { shape: c(236, 217, 5.8), strokeWidth: 1.25, opacity: 0.65 },
      { shape: c(233.8, 217, 1.3), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(238.2, 217, 1.3), fill: COLORING_OUTLINE_HEX, stroke: 'none' },

      // Gift twine cross & curved hanging bow tails (stops cleanly behind paws!)
      { shape: p('M 200 238 L 200 294 M 175 262 L 225 262'), strokeWidth: 2.0 },
      { shape: p('M 199 240 C 192 252 184 264 180 272 M 201 240 C 206 248 209 255 211 259'), strokeWidth: 1.6 },
      // Tiny green leaves above the 2 mini carrots + subtle polka dots on wrapping paper
      { shape: p('M 172 248 L 170 244 M 174 248 L 176 244 M 188 276 L 187 272 M 191 276 L 194 272'), strokeWidth: 1.25, opacity: 0.7 },
      { shape: c(186, 250, 1.3), fill: COLORING_OUTLINE_HEX, stroke: 'none', opacity: 0.4 },
      { shape: c(174, 272, 1.3), fill: COLORING_OUTLINE_HEX, stroke: 'none', opacity: 0.4 },
      { shape: c(224, 249, 1.3), fill: COLORING_OUTLINE_HEX, stroke: 'none', opacity: 0.4 },
      // Carrot ridge lines on big tag carrot
      { shape: p('M 211 271 L 216 269 M 214 276 L 219 274 M 217 281 L 221 279'), strokeWidth: 1.3, opacity: 0.65 },

      // Cute finger creases on paws gripping the gift box (drawn AFTER twine so paws overlap cleanly!)
      { shape: p('M 162 264 L 172 265 M 162 272 L 173 272 M 238 264 L 228 265 M 238 272 L 227 272'), strokeWidth: 1.8 },

      // Soft curved thigh contour ticks
      { shape: p('M 145 316 Q 152 328 162 334 M 255 316 Q 248 328 238 334'), strokeWidth: 1.4, opacity: 0.35 },

      // Balanced plump 3-toe divider lines on bunny feet
      { shape: p('M 155 351 C 153 356 154 362 156 365 M 171 350 C 170 356 171 362 173 364'), strokeWidth: 2.1 },
      { shape: p('M 245 351 C 247 356 246 362 244 365 M 229 350 C 230 356 229 362 227 364'), strokeWidth: 2.1 },
    ],
  },

  /* -------------------------------------------------------------------------
   * 2. ВЕДМЕДИК (bear) — детальна версія, точно за пропорціями bear.webp
   * ------------------------------------------------------------------------- */
  {
    animalId: 'bear',
    title: 'Ведмедик',
    referenceImageUrl: '/src/assets/images/animals/bear.webp',
    viewBox: '0 0 400 400',
    regions: [
      // Gentle organic cloud halo behind bear
      {
        id: 'bg',
        label: 'Тло',
        strokeWidth: 1.4,
        shape: p(
          'M 136 86 C 102 90 80 118 82 152 C 66 178 64 218 78 248 C 72 280 90 314 122 330 C 146 346 174 352 204 350 C 236 352 268 344 290 326 C 320 306 334 272 326 238 C 336 208 332 170 314 146 C 310 112 286 86 254 80 C 236 58 206 54 186 62 C 164 56 144 66 136 86 Z'
        ),
      },
      // Soft ground shadow oval
      {
        id: 'ground',
        label: 'Земля',
        strokeWidth: 1.5,
        shape: p(
          'M 106 355 C 106 346 148 342 200 342 C 252 342 294 346 294 355 C 294 364 252 368 200 368 C 148 368 106 364 106 355 Z'
        ),
      },

      // Tiny fluffy stubby bear tail peeking out lower-left
      {
        id: 'tail',
        label: 'Хвостик',
        strokeWidth: 2.8,
        shape: p('M 130 272 C 117 271 107 281 109 293 C 111 301 120 304 129 299 Z'),
      },

      // Sturdy fuzzy legs & rounded paws in 3/4 stance
      {
        id: 'leg-r',
        label: 'Права лапка',
        strokeWidth: 3.0,
        shape: p(
          'M 204 270 L 266 270 C 266 298 260 324 254 338 C 260 342 262 348 256 352 C 248 357 224 357 212 352 C 206 349 205 344 210 339 C 206 322 204 296 204 270 Z'
        ),
      },
      {
        id: 'leg-l',
        label: 'Ліва лапка',
        strokeWidth: 3.0,
        shape: p(
          'M 131 268 C 130 298 136 326 144 342 C 141 348 144 354 152 358 C 165 363 193 363 201 355 C 205 351 203 344 196 340 C 198 320 198 302 204 294 C 208 290 212 282 212 270 Z'
        ),
      },

      // Cozy plump mustard knitted vest + collar + center button placket
      {
        id: 'vest',
        label: 'Жилетка',
        strokeWidth: 3.1,
        shape: p(
          'M 140 156 C 122 176 111 218 111 255 C 111 269 120 278 136 280 C 176 287 226 288 266 278 C 277 275 280 266 278 252 C 276 218 268 179 255 159 Z'
        ),
      },
      {
        id: 'vest-collar',
        label: 'Комір жилетки',
        strokeWidth: 2.7,
        shape: p(
          'M 145 144 C 138 152 135 164 140 174 C 168 199 229 201 257 173 C 263 168 262 156 254 148 C 228 166 168 166 145 144 Z'
        ),
      },
      {
        id: 'vest-placket',
        label: 'Планка з ґудзиками',
        strokeWidth: 2.0,
        shape: r(222, 242, 16, 40, 2),
      },
      { id: 'btn-1', label: 'Ґудзик', strokeWidth: 2.1, shape: c(230, 252.5, 5.5) },
      { id: 'btn-2', label: 'Ґудзик', strokeWidth: 2.1, shape: c(230, 270.5, 5.5) },

      // Round bear ears (asymmetric 3/4 view matching bear.webp)
      {
        id: 'ear-l',
        label: 'Ліве вушко',
        strokeWidth: 3.1,
        shape: p('M 157 76 C 149 53 128 51 122 67 C 117 82 126 98 144 97 Z'),
      },
      {
        id: 'ear-l-in',
        label: 'Серединка лівого вушка',
        strokeWidth: 1.8,
        shape: p('M 150 82 C 145 68 133 66 130 75 C 127 83 133 91 143 91 Z'),
      },
      {
        id: 'ear-r',
        label: 'Праве вушко',
        strokeWidth: 3.1,
        shape: p('M 231 63 C 238 42 258 43 262 60 C 265 74 256 88 243 86 Z'),
      },
      {
        id: 'ear-r-in',
        label: 'Серединка правого вушка',
        strokeWidth: 1.8,
        shape: p('M 238 69 C 242 56 253 56 255 65 C 256 73 251 79 245 79 Z'),
      },

      // Soft fluffy bear head with gentle rounded cheek tufts & soft crown wave
      {
        id: 'head',
        label: 'Голівка',
        strokeWidth: 3.1,
        shape: p(
          'M 186 58 C 170 59 156 66 146 78 C 138 87 134 99 133 111 C 129 114 129 118 133 121 C 130 125 130 130 136 133 C 142 155 167 168 202 168 C 237 168 258 153 264 130 C 269 126 268 121 264 118 C 267 114 266 109 260 105 C 257 87 249 72 236 63 C 225 55 212 53 200 56 C 197 52 192 52 186 58 Z'
        ),
      },

      // Soft pale cream muzzle dome
      {
        id: 'muzzle',
        label: 'Мордочка',
        strokeWidth: 1.45,
        shape: p(
          'M 183 128 C 180 117 188 106 198 102 C 204 98 212 97 219 102 C 228 108 234 116 234 126 C 234 140 221 150 206 149 C 191 148 185 139 183 128 Z'
        ),
      },

      // Warm rosy cheeks (gentle thin outline)
      { id: 'cheek-l', label: 'Ліва щічка', strokeWidth: 1.15, shape: e(170, 127, 13, 8.2) },
      { id: 'cheek-r', label: 'Права щічка', strokeWidth: 1.15, shape: e(240.5, 120, 9.5, 6.8) },

      // Cute rounded-triangular bear nose
      {
        id: 'nose',
        label: 'Носик',
        strokeWidth: 2.3,
        shape: p('M 196 118 C 196 112 218 111 219 117 C 219 123 211 129 207 129 C 203 129 196 123 196 118 Z'),
      },

      // Happy little tongue
      {
        id: 'tongue',
        label: 'Язичок',
        strokeWidth: 1.8,
        shape: p('M 201 139 Q 208 147 215 138 Q 208 142 201 139 Z'),
      },

      // Rounded amber honey jar
      {
        id: 'jar-body',
        label: 'Баночка меду',
        strokeWidth: 3.0,
        shape: p(
          'M 205 186 L 261 186 C 273 198 274 228 261 241 C 246 247 220 247 205 241 C 193 228 194 198 205 186 Z'
        ),
      },
      // Cream paper label on front of jar
      { id: 'jar-label', label: 'Етикетка', strokeWidth: 1.8, shape: r(227, 205, 32, 23, 3) },

      // Soft cloth lid dome + ruffled wavy skirt
      {
        id: 'jar-lid',
        label: 'Кришечка',
        strokeWidth: 2.4,
        shape: p('M 204 182 C 204 166 263 166 263 182 Z'),
      },
      {
        id: 'jar-cloth',
        label: 'Серветка на кришці',
        strokeWidth: 2.5,
        shape: p(
          'M 202 182 C 198 188 191 192 194 195 C 200 198 206 196 212 198 C 218 200 224 196 230 198 C 237 200 243 196 250 197 C 258 198 264 194 268 188 L 263 182 Z'
        ),
      },
      // Snug red ribbon band under lid
      {
        id: 'jar-ribbon',
        label: 'Стрічка на баночці',
        strokeWidth: 2.0,
        shape: p('M 201 180 Q 233 186 264 180 L 264 186 Q 233 192 201 186 Z'),
      },

      // Big lush red bow tails, loops, knot
      {
        id: 'bow-tail-l',
        label: 'Стрічка бантика',
        strokeWidth: 2.2,
        shape: p('M 256 184 C 250 196 247 208 248 216 L 256 210 L 262 216 C 263 206 262 194 260 184 Z'),
      },
      {
        id: 'bow-tail-r',
        label: 'Стрічка бантика',
        strokeWidth: 2.2,
        shape: p('M 262 182 C 268 194 272 205 274 214 L 280 207 L 287 211 C 283 201 275 190 266 180 Z'),
      },
      {
        id: 'bow-l',
        label: 'Лівий бантик',
        strokeWidth: 2.5,
        shape: p('M 257 179 C 248 167 231 169 232 180 C 233 191 248 192 257 183 Z'),
      },
      {
        id: 'bow-r',
        label: 'Правий бантик',
        strokeWidth: 2.5,
        shape: p('M 262 178 C 272 162 289 162 288 175 C 287 187 272 190 262 182 Z'),
      },
      { id: 'bow-knot', label: 'Вузлик', strokeWidth: 2.2, shape: e(259.5, 179.5, 6, 5.5) },

      // Plump fuzzy arms hugging the honey jar cleanly
      {
        id: 'arm-r',
        label: 'Права ручка',
        strokeWidth: 3.0,
        shape: p(
          'M 271 196 C 288 202 296 216 292 230 C 288 241 272 243 262 236 C 254 231 254 219 263 215 C 268 213 272 206 271 196 Z'
        ),
      },
      {
        id: 'arm-l',
        label: 'Ліва ручка',
        strokeWidth: 3.1,
        shape: p(
          'M 134 176 C 122 194 118 223 132 239 C 148 250 184 248 216 240 C 225 237 228 228 225 220 C 222 212 212 208 199 211 C 175 215 157 208 153 186 Z'
        ),
      },
    ],
    groundShadows: [
      { shape: e(200, 357, 72, 6.5), fill: '#6B594B', stroke: 'none', opacity: 0.14 },
    ],
    details: [

      // Gentle expressive eyes in 3/4 view + crisp catchlights + soft tucked lid arcs
      { shape: c(178, 108.4, 6.4), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(176, 106, 2.2), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(180.5, 110.5, 0.9), fill: '#FFFFFF', stroke: 'none' },
      { shape: p('M 171 106 Q 177 99.5 184 103.5'), strokeWidth: 1.5 },

      { shape: c(226, 104.1, 6.1), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(224, 102, 2.1), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(228.5, 106, 0.9), fill: '#FFFFFF', stroke: 'none' },
      { shape: p('M 220 101.5 Q 226 95.5 233 99.5'), strokeWidth: 1.5 },

      // Soft arched eyebrows
      { shape: p('M 167 93 Q 173 87.5 179 89.5'), strokeWidth: 1.9 },
      { shape: p('M 221 88 Q 227 86.5 233 90.5'), strokeWidth: 1.9 },

      // Glossy nose highlight
      { shape: e(205, 116, 4, 1.5), fill: '#FFFFFF', stroke: 'none', opacity: 0.8 },

      // Philtrum, sweet bear smile, dimples
      { shape: p('M 208 128 L 208 135'), strokeWidth: 2.1 },
      { shape: p('M 190 132 Q 202 145 208 135 Q 216 144 226 128'), strokeWidth: 2.3 },
      { shape: p('M 188 129 Q 189 133 192 135 M 224 126 Q 227 128 228 131'), strokeWidth: 1.6 },

      // Cozy vest textures (clipped to collar/vest so honey jar & arms cover them cleanly)
      {
        shape: p('M 146 158 L 148 173 M 157 166 L 158 181 M 170 173 L 170 187 M 242 174 L 244 161 M 252 168 L 254 155'),
        strokeWidth: 1.3,
        opacity: 0.4,
        afterRegionId: 'vest-collar',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 129 266 L 129 278 M 145 270 L 145 281 M 161 272 L 161 283 M 177 273 L 177 284 M 193 273 L 193 285 M 209 273 L 209 285 M 248 270 L 248 281 M 263 267 L 263 278'
        ),
        strokeWidth: 1.3,
        opacity: 0.4,
        afterRegionId: 'vest',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 136 250 Q 141 256 146 250 M 136 258 Q 141 264 146 258 M 168 252 Q 173 258 178 252 M 168 260 Q 173 266 178 260 M 198 253 Q 203 259 208 253 M 198 261 Q 203 267 208 261 M 250 250 Q 255 256 260 250 M 250 258 Q 255 264 260 258'
        ),
        strokeWidth: 1.4,
        opacity: 0.38,
        afterRegionId: 'vest',
        clipToRegion: true,
      },

      // Wooden vest buttons inner rim & 2 sewing holes each
      { shape: c(230, 252.5, 3.6), strokeWidth: 1.15, opacity: 0.65 },
      { shape: c(228.5, 252.5, 0.9), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(231.5, 252.5, 0.9), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(230, 270.5, 3.6), strokeWidth: 1.15, opacity: 0.65 },
      { shape: c(228.5, 270.5, 0.9), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(231.5, 270.5, 0.9), fill: COLORING_OUTLINE_HEX, stroke: 'none' },

      // Bow loop crease lines
      { shape: p('M 254 179 Q 245 177 238 180 M 264 178 Q 274 173 282 174'), strokeWidth: 1.4, opacity: 0.65 },

      // Tiny honeybee centered neatly on jar label
      { shape: e(243, 219, 6, 4), fill: '#F8DA63', strokeWidth: 1.4 },
      { shape: p('M 241 215.2 L 241 222.8 M 245 215.2 L 245 222.8'), strokeWidth: 1.2 },
      { shape: p('M 239 215 C 236 210 242 208 243 215 Z M 244 215 C 245 208 251 210 247 215 Z'), fill: '#FFFFFF', strokeWidth: 1.15 },
      { shape: p('M 238 216 L 236 213 M 248 216 L 250 213'), strokeWidth: 1.0 },

      // Cute paw finger dividers gripping the honey jar
      { shape: p('M 208 217 L 222 217 M 208 225 L 224 225 M 208 232 L 222 232'), strokeWidth: 1.8 },
      { shape: p('M 262 222 L 274 222 M 262 230 L 274 230'), strokeWidth: 1.8 },

      // Soft curved inner leg fur contour ticks
      { shape: p('M 164 298 Q 168 318 166 334 M 234 298 Q 238 316 236 330'), strokeWidth: 1.3, opacity: 0.32 },

      // Balanced 3-toe dividers on both bear feet
      { shape: p('M 166 346 C 168 351 169 356 167 359 M 184 345 C 186 350 187 355 185 358 M 228 342 C 230 347 231 351 229 354 M 243 341 C 245 346 246 350 244 353'), strokeWidth: 2.0 },
    ],
  },

  /* -------------------------------------------------------------------------
   * 3. ЛИСИЧКА (fox) — детальна версія, точно за пропорціями fox.webp
   * ------------------------------------------------------------------------- */
  {
    animalId: 'fox',
    title: 'Лисичка',
    referenceImageUrl: '/src/assets/images/animals/fox.webp',
    viewBox: '0 0 400 400',
    regions: [
      // Gentle organic cloud halo behind fox
      {
        id: 'bg',
        label: 'Тло',
        strokeWidth: 1.4,
        shape: p(
          'M 128 84 C 98 92 78 122 80 156 C 62 184 62 224 76 254 C 72 288 92 320 124 334 C 150 348 180 354 210 350 C 242 352 276 344 300 324 C 328 302 340 266 330 232 C 340 202 334 164 316 140 C 312 108 288 84 256 76 C 238 56 208 54 188 64 C 164 56 142 64 128 84 Z'
        ),
      },
      // Soft ground shadow oval
      {
        id: 'ground',
        label: 'Земля',
        strokeWidth: 1.5,
        shape: p(
          'M 148 342 C 148 335 174 332 208 332 C 242 332 268 335 268 342 C 268 349 242 352 208 352 C 174 352 148 349 148 342 Z'
        ),
      },

      // Big fluffy curled orange tail + flame-shaped cream tip
      {
        id: 'tail',
        label: 'Хвіст',
        strokeWidth: 3.0,
        shape: p(
          'M 164 260 C 146 250 132 228 130 202 C 128 182 114 170 94 170 C 102 182 102 198 96 218 C 90 242 98 272 124 282 C 140 288 156 286 168 280 Z'
        ),
      },
      {
        id: 'tail-tip',
        label: 'Кінчик хвоста',
        strokeWidth: 2.2,
        shape: p(
          'M 94 170 C 111 170 124 180 129 198 Q 123 204 116 198 Q 112 208 106 202 Q 101 212 96 216 C 100 198 101 182 94 170 Z'
        ),
      },

      // Slim fox thighs & dark-brown paws
      {
        id: 'paw-l',
        label: 'Ліва лапка',
        strokeWidth: 2.5,
        shape: p(
          'M 176 308 C 178 320 176 329 169 334 C 165 338 168 343 177 342 C 186 341 190 336 192 325 C 194 316 193 308 191 304 Z'
        ),
      },
      {
        id: 'leg-l',
        label: 'Ліва ніжка',
        strokeWidth: 2.9,
        shape: p(
          'M 166 266 C 162 282 164 298 175 309 C 180 313 187 312 192 307 C 197 299 200 288 202 270 Z'
        ),
      },
      {
        id: 'paw-r',
        label: 'Права лапка',
        strokeWidth: 2.5,
        shape: p(
          'M 218 308 C 222 320 228 331 236 336 C 244 341 251 339 248 334 C 244 328 238 322 234 308 Z'
        ),
      },
      {
        id: 'leg-r',
        label: 'Права ніжка',
        strokeWidth: 2.9,
        shape: p(
          'M 208 270 C 210 288 214 301 220 309 C 225 313 233 311 238 303 C 242 293 242 282 238 266 Z'
        ),
      },

      // Slim fluffy torso + cream fluffy chest bib
      {
        id: 'body',
        label: 'Тулуб',
        strokeWidth: 3.0,
        shape: p(
          'M 176 176 C 166 196 160 224 160 252 C 160 272 166 286 184 294 L 228 294 C 244 284 250 264 250 238 C 250 212 244 190 234 174 Z'
        ),
      },
      {
        id: 'chest',
        label: 'Грудка',
        strokeWidth: 1.7,
        shape: p(
          'M 183 176 C 179 194 182 212 190 222 Q 196 216 204 227 Q 212 216 220 223 C 230 210 233 192 229 175 Z'
        ),
      },

      // Tall pointed fox ears (left visible, right angled softly behind beret)
      {
        id: 'ear-l',
        label: 'Ліве вушко',
        strokeWidth: 3.0,
        shape: p('M 148 128 C 142 110 140 86 146 72 C 160 76 174 92 182 108 Z'),
      },
      {
        id: 'ear-l-in',
        label: 'Серединка лівого вушка',
        strokeWidth: 1.7,
        shape: p('M 152 122 C 148 108 148 92 152 84 C 162 88 170 98 175 110 Z'),
      },
      {
        id: 'ear-r',
        label: 'Праве вушко',
        strokeWidth: 3.0,
        shape: p('M 240 94 C 244 82 252 72 259 68 C 264 78 264 96 258 112 Z'),
      },
      {
        id: 'ear-r-in',
        label: 'Серединка правого вушка',
        strokeWidth: 1.6,
        shape: p('M 246 94 C 250 86 254 80 257 78 C 259 86 258 96 254 106 Z'),
      },

      // Wide fluffy fox head + soft cream cheek ruffs
      {
        id: 'head',
        label: 'Голівка',
        strokeWidth: 3.0,
        shape: p(
          'M 184 100 C 166 104 152 118 147 136 Q 139 142 145 148 Q 137 154 142 160 C 153 167 166 175 184 178 C 196 181 216 181 230 176 C 248 170 262 160 270 148 Q 262 142 267 136 C 262 120 250 108 232 102 Z'
        ),
      },
      {
        id: 'cheeks',
        label: 'Щічки й мордочка',
        strokeWidth: 1.6,
        shape: p(
          'M 143 156 C 159 148 176 144 190 146 C 198 138 206 135 212 138 C 218 140 222 144 226 146 C 242 144 256 144 268 148 C 256 164 236 178 210 179 C 182 179 158 168 143 156 Z'
        ),
      },
      {
        id: 'nose',
        label: 'Носик',
        strokeWidth: 2.2,
        shape: p('M 202 150 C 202 145 218 145 219 150 C 219 155 213 159 210 159 C 207 159 202 155 202 150 Z'),
      },

      // Jaunty tilted forest-green French beret + cute stem + leaves & berries
      {
        id: 'beret',
        label: 'Берет',
        strokeWidth: 3.0,
        shape: p(
          'M 176 102 C 170 92 178 78 198 76 C 224 74 250 86 264 108 C 272 118 270 128 260 129 C 244 128 214 114 176 102 Z'
        ),
      },
      {
        id: 'beret-stem',
        label: 'Хвостик берета',
        strokeWidth: 2.1,
        shape: p('M 225 81 L 230 72 Q 234 71 234 75 L 230 83 Z'),
      },
      {
        id: 'beret-leaf-1',
        label: 'Листочок на береті',
        strokeWidth: 1.5,
        shape: p('M 192 78 C 186 70 187 60 192 58 C 197 62 197 71 195 78 Z'),
      },
      {
        id: 'beret-leaf-2',
        label: 'Листочок на береті',
        strokeWidth: 1.5,
        shape: p('M 198 78 C 202 68 208 64 212 67 C 211 73 205 78 199 80 Z'),
      },
      { id: 'beret-berry-1', label: 'Ягідка на береті', strokeWidth: 1.5, shape: c(188, 73, 3.4) },
      {
        id: 'beret-leaf-3',
        label: 'Листочок на береті',
        strokeWidth: 1.5,
        shape: p('M 252 103 C 254 94 260 88 264 90 C 263 98 258 104 253 106 Z'),
      },
      {
        id: 'beret-leaf-4',
        label: 'Листочок на береті',
        strokeWidth: 1.5,
        shape: p('M 258 106 C 266 101 273 100 275 104 C 272 109 264 111 258 109 Z'),
      },
      { id: 'beret-berry-2', label: 'Ягідка на береті', strokeWidth: 1.5, shape: c(248, 106, 3.6) },
      { id: 'beret-berry-3', label: 'Ягідка на береті', strokeWidth: 1.5, shape: c(254, 110, 3.3) },

      // Woven wicker basket handle (drawn behind berries & paws)
      {
        id: 'basket-handle',
        label: 'Ручка кошика',
        strokeWidth: 2.3,
        shape: p('M 186 254 C 186 212 256 212 256 254 L 249 254 C 249 220 193 220 193 254 Z'),
      },
      // Tiny green leaves peeking from left & right edges of basket
      {
        id: 'basket-leaf-l',
        label: 'Листочок у кошику',
        strokeWidth: 1.5,
        shape: p('M 192 252 C 184 248 179 240 184 238 C 188 238 193 245 195 252 Z'),
      },
      {
        id: 'basket-leaf-r1',
        label: 'Листочок у кошику',
        strokeWidth: 1.5,
        shape: p('M 250 246 C 255 235 262 231 265 234 C 264 241 257 247 251 249 Z'),
      },
      {
        id: 'basket-leaf-r2',
        label: 'Листочок у кошику',
        strokeWidth: 1.5,
        shape: p('M 253 250 C 262 246 270 246 271 250 C 267 255 259 255 253 252 Z'),
      },

      // Overflowing mound of plump glossy red berries inside the basket
      { id: 'berry-1', label: 'Ягідка', strokeWidth: 1.6, shape: c(198, 248, 6.2) },
      { id: 'berry-2', label: 'Ягідка', strokeWidth: 1.6, shape: c(209, 241, 6.5) },
      { id: 'berry-3', label: 'Ягідка', strokeWidth: 1.6, shape: c(222, 239, 6.6) },
      { id: 'berry-4', label: 'Ягідка', strokeWidth: 1.6, shape: c(235, 241, 6.4) },
      { id: 'berry-5', label: 'Ягідка', strokeWidth: 1.6, shape: c(246, 248, 5.9) },
      { id: 'berry-6', label: 'Ягідка', strokeWidth: 1.6, shape: c(204, 252, 6.2) },
      { id: 'berry-7', label: 'Ягідка', strokeWidth: 1.6, shape: c(216, 250, 6.5) },
      { id: 'berry-8', label: 'Ягідка', strokeWidth: 1.6, shape: c(229, 251, 6.4) },
      { id: 'berry-9', label: 'Ягідка', strokeWidth: 1.6, shape: c(241, 252, 6.0) },

      // Woven wicker basket body + plump top rim
      {
        id: 'basket',
        label: 'Кошик',
        strokeWidth: 2.8,
        shape: p('M 184 256 L 258 256 C 256 282 245 295 221 295 C 197 295 186 282 184 256 Z'),
      },
      {
        id: 'basket-rim',
        label: 'Обідок кошика',
        strokeWidth: 2.3,
        shape: p('M 184 251 Q 221 257 258 251 Q 262 256 258 260 Q 221 266 184 260 Q 180 256 184 251 Z'),
      },

      // Smooth rounded fox arms & dark-brown paws wrapping over the basket handle
      {
        id: 'arm-l',
        label: 'Ліва ручка',
        strokeWidth: 2.9,
        shape: p(
          'M 172 188 C 160 202 156 220 163 230 C 169 238 182 236 188 228 C 191 223 189 216 182 214 C 176 212 174 202 176 190 Z'
        ),
      },
      {
        id: 'hand-l',
        label: 'Ліва долонька',
        strokeWidth: 2.4,
        shape: p(
          'M 180 218 C 190 210 208 214 211 224 C 213 231 206 236 198 234 C 190 232 182 226 180 218 Z'
        ),
      },
      {
        id: 'arm-r',
        label: 'Права ручка',
        strokeWidth: 2.9,
        shape: p(
          'M 234 188 C 246 200 252 216 246 228 C 242 234 234 234 230 226 C 234 218 235 204 232 192 Z'
        ),
      },
      {
        id: 'hand-r',
        label: 'Права долонька',
        strokeWidth: 2.4,
        shape: p(
          'M 243 218 C 234 210 218 214 216 224 C 214 231 221 236 229 234 C 236 232 243 226 243 218 Z'
        ),
      },
    ],
    groundShadows: [
      { shape: e(208, 343, 46, 5.5), fill: '#6B594B', stroke: 'none', opacity: 0.14 },
    ],
    details: [

      // Gentle expressive eyes + crisp catchlights + soft lash curves
      { shape: c(180, 138, 6.7), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(178, 135, 2.3), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(182.5, 140, 0.9), fill: '#FFFFFF', stroke: 'none' },
      { shape: p('M 171 136 Q 178 128 187 134'), strokeWidth: 1.7 },

      { shape: c(227, 135, 6.4), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(225, 132, 2.2), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(229.5, 137, 0.9), fill: '#FFFFFF', stroke: 'none' },
      { shape: p('M 220 133 Q 227 125 235 131'), strokeWidth: 1.7 },

      // Soft arched eyebrows
      { shape: p('M 173 122 Q 179 117 185 119 M 222 117 Q 228 115 234 119'), strokeWidth: 1.8 },

      // Glossy nose highlight
      { shape: c(208, 148.5, 1.8), fill: '#FFFFFF', stroke: 'none', opacity: 0.8 },

      // Wide joyful fox W-smile + dimples + gentle chin curve
      { shape: p('M 210 158 L 210 163'), strokeWidth: 2.0 },
      { shape: p('M 189 158 Q 200 170 210 163 Q 220 170 230 157'), strokeWidth: 2.3 },
      { shape: p('M 187 156 Q 188 160 191 162 M 232 155 Q 231 159 228 161'), strokeWidth: 1.5 },
      { shape: p('M 202 172 Q 210 175 218 172'), strokeWidth: 1.3, opacity: 0.45 },

      // Subtle beret fold crease & dangling tiny red berry dots
      { shape: p('M 186 92 Q 218 96 248 116'), strokeWidth: 1.4, opacity: 0.45, afterRegionId: 'beret', clipToRegion: true },
      { shape: c(178, 68, 2.2), fill: '#CC3B32', strokeWidth: 1.1 },
      { shape: c(272, 118, 2.2), fill: '#CC3B32', strokeWidth: 1.1 },

      // Delicate white glossy berry highlights (appear magically once berries are colored!)
      { shape: c(207, 239, 1.5), fill: '#FFFFFF', stroke: 'none', opacity: 0.72 },
      { shape: c(220, 237, 1.5), fill: '#FFFFFF', stroke: 'none', opacity: 0.72 },
      { shape: c(233, 239, 1.5), fill: '#FFFFFF', stroke: 'none', opacity: 0.72 },
      { shape: c(214, 248, 1.4), fill: '#FFFFFF', stroke: 'none', opacity: 0.72 },
      { shape: c(227, 249, 1.4), fill: '#FFFFFF', stroke: 'none', opacity: 0.72 },

      // Delicate wicker weave horizontal bands & staggered vertical ribs (clipped to basket)
      {
        shape: p('M 186 268 Q 221 274 256 268 M 189 278 Q 221 284 253 278 M 195 287 Q 221 292 247 287'),
        strokeWidth: 1.25,
        opacity: 0.42,
        afterRegionId: 'basket',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 200 261 L 200 270 M 214 262 L 214 271 M 228 262 L 228 271 M 242 260 L 242 269 M 194 270 L 194 279 M 208 271 L 208 280 M 222 271 L 222 280 M 236 271 L 236 280 M 202 280 L 202 288 M 216 281 L 216 289 M 230 281 L 230 289'
        ),
        strokeWidth: 1.15,
        opacity: 0.32,
        afterRegionId: 'basket',
        clipToRegion: true,
      },

      // Cute finger creases on paws gripping the basket handle
      { shape: p('M 197 224 L 204 229 M 203 221 L 208 226 M 226 224 L 220 229 M 221 221 L 217 226'), strokeWidth: 1.5 },

      // Tiny toe divider lines on dark-brown paws
      { shape: p('M 173 335 L 173 341 M 181 335 L 181 341 M 235 332 L 236 337 M 242 332 L 244 337'), strokeWidth: 1.5, opacity: 0.72 },
    ],
  },

  /* -------------------------------------------------------------------------
   * 4. БІЛОЧКА (squirrel) — детальна версія, точно за пропорціями squirrel.webp
   * ------------------------------------------------------------------------- */
  {
    animalId: 'squirrel',
    title: 'Білочка',
    referenceImageUrl: '/src/assets/images/animals/squirrel.webp',
    viewBox: '0 0 400 400',
    regions: [
      // Gentle organic cloud halo behind squirrel
      {
        id: 'bg',
        label: 'Тло',
        strokeWidth: 1.4,
        shape: p(
          'M 134 86 C 98 86 68 112 64 148 C 46 174 44 218 58 250 C 56 286 78 320 112 336 C 140 352 176 358 212 356 C 248 358 286 348 312 326 C 340 302 354 266 346 230 C 356 196 348 158 328 134 C 320 100 292 78 260 72 C 240 50 208 46 184 56 C 160 48 140 60 134 86 Z'
        ),
      },
      // Soft mossy ground patch under feet
      {
        id: 'ground',
        label: 'Травичка',
        strokeWidth: 1.5,
        shape: p(
          'M 92 346 C 92 336 144 330 212 330 C 280 330 326 336 326 346 C 326 358 278 364 212 364 C 144 364 92 358 92 346 Z'
        ),
      },

      // Giant iconic curled fluffy squirrel tail
      {
        id: 'tail',
        label: 'Хвіст',
        strokeWidth: 3.1,
        shape: p(
          'M 136 318 C 102 316 80 284 78 242 C 76 218 82 198 92 184 C 78 190 68 192 60 184 C 52 158 62 124 88 106 C 110 92 140 96 154 120 C 140 134 134 156 138 182 C 142 216 148 272 148 318 Z'
        ),
      },

      // Plump lower furry body, rounded cream belly & grounded squirrel thighs/legs
      {
        id: 'body',
        label: 'Тулуб',
        strokeWidth: 3.0,
        shape: p(
          'M 132 268 C 122 294 124 326 148 338 C 174 347 226 347 254 334 C 274 322 280 296 270 268 Z'
        ),
      },
      {
        id: 'belly',
        label: 'Животик',
        strokeWidth: 1.7,
        shape: p(
          'M 188 279 C 184 302 188 323 202 330 C 218 336 240 327 246 310 C 251 295 248 283 244 275 Z'
        ),
      },
      {
        id: 'leg-l',
        label: 'Ліва ніжка',
        strokeWidth: 2.7,
        shape: p(
          'M 138 274 C 126 296 126 322 140 338 C 148 345 162 348 178 346 L 190 335 C 194 319 190 296 178 280 C 166 270 148 268 138 274 Z'
        ),
      },
      {
        id: 'leg-r',
        label: 'Права ніжка',
        strokeWidth: 2.7,
        shape: p(
          'M 236 276 C 230 296 232 324 242 338 L 260 339 C 274 324 276 294 268 270 C 258 266 244 268 236 276 Z'
        ),
      },

      // Cute 3-toed squirrel feet both planted firmly on the ground
      {
        id: 'foot-l',
        label: 'Ліва лапка',
        strokeWidth: 2.7,
        shape: p(
          'M 164 336 C 159 344 164 353 178 353 C 191 353 198 349 196 341 C 193 335 182 332 164 336 Z'
        ),
      },
      {
        id: 'foot-r',
        label: 'Права лапка',
        strokeWidth: 2.7,
        shape: p(
          'M 238 334 C 242 344 252 351 266 350 C 277 348 279 341 271 334 C 263 328 248 328 238 334 Z'
        ),
      },

      // Cozy striped knitted turtleneck sweater
      {
        id: 'sweater-hem',
        label: 'Низ светра',
        strokeWidth: 2.7,
        shape: p('M 130 264 Q 202 278 272 262 L 269 278 Q 202 294 130 278 Z'),
      },
      {
        id: 'sweater-s3',
        label: 'Смужка светра',
        strokeWidth: 2.3,
        shape: p('M 132 248 Q 202 262 274 246 L 272 262 Q 202 278 130 264 Z'),
      },
      {
        id: 'sweater-s2',
        label: 'Смужка светра',
        strokeWidth: 2.3,
        shape: p('M 136 232 Q 202 246 272 230 L 274 246 Q 202 262 132 248 Z'),
      },
      {
        id: 'sweater-s1',
        label: 'Смужка светра',
        strokeWidth: 2.3,
        shape: p('M 142 214 Q 202 228 268 214 L 272 230 Q 202 246 136 232 Z'),
      },
      {
        id: 'sweater-top',
        label: 'Верх светра',
        strokeWidth: 2.5,
        shape: p('M 150 198 Q 204 212 262 198 L 268 214 Q 202 228 142 214 Z'),
      },
      {
        id: 'sweater-collar',
        label: 'Комір светра',
        strokeWidth: 2.8,
        shape: p(
          'M 154 186 C 148 194 148 202 154 206 C 186 220 226 220 254 204 C 258 200 256 190 250 184 C 224 198 184 198 154 186 Z'
        ),
      },

      // Tall iconic squirrel ears with fluffy pointed ear tufts
      {
        id: 'ear-l',
        label: 'Ліве вушко',
        strokeWidth: 3.0,
        shape: p('M 154 128 C 144 106 142 78 156 50 L 160 64 L 166 54 C 170 72 178 90 182 106 Z'),
      },
      {
        id: 'ear-l-in',
        label: 'Серединка лівого вушка',
        strokeWidth: 1.7,
        shape: p('M 157 120 C 151 104 152 86 158 74 C 164 86 168 98 171 108 Z'),
      },
      {
        id: 'ear-r',
        label: 'Праве вушко',
        strokeWidth: 3.0,
        shape: p('M 212 102 C 216 80 218 62 216 44 L 224 58 L 228 48 C 236 68 242 90 242 110 Z'),
      },
      {
        id: 'ear-r-in',
        label: 'Серединка правого вушка',
        strokeWidth: 1.6,
        shape: p('M 219 98 C 221 84 222 72 224 64 C 229 76 232 90 232 102 Z'),
      },

      // Round fluffy squirrel head
      {
        id: 'head',
        label: 'Голівка',
        strokeWidth: 3.1,
        shape: p(
          'M 192 92 C 172 94 156 106 148 124 C 141 138 139 152 142 162 C 136 168 136 176 144 180 C 156 196 184 202 216 200 C 244 198 264 184 268 164 C 272 152 268 136 258 120 C 248 104 230 92 208 90 C 204 86 197 86 192 92 Z'
        ),
      },
      // Pale cream muzzle & lower cheeks cleanly below the eyes
      {
        id: 'muzzle',
        label: 'Мордочка',
        strokeWidth: 1.45,
        shape: p(
          'M 164 166 C 164 154 180 148 198 148 C 206 142 216 140 226 144 C 240 144 256 148 260 160 C 264 174 254 187 236 193 C 216 200 188 197 174 186 C 166 180 164 173 164 166 Z'
        ),
      },
      // Warm rosy cheeks (gentle soft outline)
      { id: 'cheek-l', label: 'Ліва щічка', strokeWidth: 1.15, shape: e(170, 160, 12.5, 8) },
      { id: 'cheek-r', label: 'Права щічка', strokeWidth: 1.15, shape: e(253, 152, 11.5, 7.5) },
      // Cute rounded brown squirrel nose
      {
        id: 'nose',
        label: 'Носик',
        strokeWidth: 2.2,
        shape: p('M 209 152 C 209 147 228 146 229 152 C 229 157 222 162 219 162 C 215 162 209 157 209 152 Z'),
      },

      // Acorn stems clearly rising out of caps
      {
        id: 'acorn-1-stem',
        label: 'Ніжка жолудя',
        strokeWidth: 2.1,
        shape: p('M 244 190 L 250 178 Q 255 176 257 180 L 250 191 Z'),
      },
      {
        id: 'acorn-2-stem',
        label: 'Ніжка жолудя',
        strokeWidth: 2.1,
        shape: p('M 282 187 L 284 174 Q 288 172 292 175 L 289 187 Z'),
      },
      // Two big plump autumn acorns
      {
        id: 'acorn-2-body',
        label: 'Правий жолудь',
        strokeWidth: 2.8,
        shape: p('M 260 208 L 304 206 C 308 232 298 258 282 266 C 266 260 256 238 260 208 Z'),
      },
      {
        id: 'acorn-2-cap',
        label: 'Шапочка жолудя',
        strokeWidth: 2.6,
        shape: p('M 256 210 C 258 186 306 184 310 208 Q 283 218 256 210 Z'),
      },
      {
        id: 'acorn-1-body',
        label: 'Лівий жолудь',
        strokeWidth: 2.9,
        shape: p('M 214 210 L 262 212 C 262 244 248 268 228 274 C 212 266 206 240 214 210 Z'),
      },
      {
        id: 'acorn-1-cap',
        label: 'Шапочка жолудя',
        strokeWidth: 2.7,
        shape: p('M 210 212 C 212 186 262 186 264 212 Q 237 222 210 212 Z'),
      },

      // Rustic twine bow loops & knot tying both acorns together
      {
        id: 'bow-l',
        label: 'Лівий бантик',
        strokeWidth: 2.3,
        shape: p('M 259 234 C 246 216 226 218 226 232 C 226 244 244 246 259 237 Z'),
      },
      {
        id: 'bow-r',
        label: 'Правий бантик',
        strokeWidth: 2.3,
        shape: p('M 263 234 C 276 214 294 216 293 230 C 292 243 276 246 263 237 Z'),
      },
      { id: 'bow-knot', label: 'Вузлик', strokeWidth: 2.1, shape: c(261, 236, 5.2) },

      // Fillable striped sweater sleeve bands connecting shoulder cleanly to cuff & gripping paw
      {
        id: 'sleeve-s1',
        label: 'Смужка рукава',
        strokeWidth: 2.2,
        shape: p('M 150 207 C 143 212 138 219 137 227 L 168 221 C 164 216 158 211 150 207 Z'),
      },
      {
        id: 'sleeve-s2',
        label: 'Смужка рукава',
        strokeWidth: 2.2,
        shape: p('M 137 227 C 136 235 139 243 145 249 L 174 224 Q 171 223 168 221 Z'),
      },
      {
        id: 'sleeve-s3',
        label: 'Смужка рукава',
        strokeWidth: 2.2,
        shape: p('M 145 249 C 151 254 159 256 168 255 L 182 225 L 174 224 Z'),
      },
      {
        id: 'sleeve-s4',
        label: 'Смужка рукава',
        strokeWidth: 2.2,
        shape: p('M 168 255 C 176 254 184 252 191 250 L 191 222 L 182 225 Z'),
      },
      {
        id: 'sleeve-l-cuff',
        label: 'Манжет рукава',
        strokeWidth: 2.1,
        shape: p('M 190 222 L 199 222 C 202 232 201 243 196 250 L 188 251 C 192 242 192 231 190 222 Z'),
      },

      // Cute gripping orange squirrel paws connected to sleeves/acorns
      {
        id: 'arm-l',
        label: 'Ліва лапка',
        strokeWidth: 2.7,
        shape: p(
          'M 196 224 C 206 221 217 221 223 226 C 228 232 226 242 218 246 C 210 249 201 248 195 245 Z'
        ),
      },
      {
        id: 'arm-r',
        label: 'Права лапка',
        strokeWidth: 2.8,
        shape: p(
          'M 294 226 C 304 224 312 228 311 236 C 310 245 300 249 292 246 C 288 240 289 230 294 226 Z'
        ),
      },

      // Floating autumn oak leaf (right) & small leaf (left)
      {
        id: 'leaf-r',
        label: 'Дубовий листочок',
        strokeWidth: 2.0,
        shape: p(
          'M 332 238 C 324 232 326 224 332 222 C 326 216 329 209 336 210 C 337 204 343 204 344 210 C 350 210 352 218 346 223 C 350 229 346 238 338 238 Z'
        ),
      },
      {
        id: 'leaf-l',
        label: 'Листочок',
        strokeWidth: 1.9,
        shape: p('M 54 234 C 46 224 46 212 56 208 C 64 214 66 226 58 236 Z'),
      },
    ],
    groundShadows: [
      { shape: e(216, 351, 68, 6.0), fill: '#6B594B', stroke: 'none', opacity: 0.14 },
    ],
    details: [

      // Gentle expressive eyes cleanly above the muzzle curve + crisp catchlights + soft lash arcs
      { shape: c(184, 138, 6.5), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(182, 135.5, 2.2), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(186.5, 140, 0.9), fill: '#FFFFFF', stroke: 'none' },
      { shape: p('M 176 136 Q 182 129.5 190 134'), strokeWidth: 1.6 },

      { shape: c(241, 133, 6.2), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(239, 130.5, 2.1), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(243.5, 135, 0.9), fill: '#FFFFFF', stroke: 'none' },
      { shape: p('M 234 131 Q 240 125 247 129'), strokeWidth: 1.6 },

      // Soft arched eyebrows
      { shape: p('M 176 122 Q 183 117 190 119 M 234 117 Q 241 115 247 119'), strokeWidth: 1.8 },

      // Glossy nose highlight
      { shape: e(217, 150, 3.5, 1.4), fill: '#FFFFFF', stroke: 'none', opacity: 0.78 },

      // Philtrum, beaming smile, dimples & cute single buck tooth
      { shape: p('M 219 161 L 219 167'), strokeWidth: 2.0 },
      { shape: p('M 196 164 Q 209 175 219 167 Q 230 175 241 161'), strokeWidth: 2.2 },
      { shape: p('M 194 162 Q 195 166 198 168 M 239 159 Q 242 161 243 164'), strokeWidth: 1.5 },
      { shape: p('M 215 170 L 215 175 Q 219 178 223 175 L 223 170 Z'), fill: '#FFFFFF', strokeWidth: 1.7 },

      // Delicate squirrel whiskers (3 on each side)
      {
        shape: p(
          'M 164 156 L 130 154 M 164 161 L 128 165 M 166 166 L 134 176 M 256 146 L 288 140 M 258 152 L 294 150 M 256 158 L 290 162'
        ),
        strokeWidth: 1.2,
        opacity: 0.75,
      },

      // Cozy sweater ribbing ticks (clipped to collar & hem)
      {
        shape: p(
          'M 162 192 L 160 206 M 176 197 L 175 211 M 192 200 L 192 214 M 208 200 L 208 214 M 224 198 L 225 212 M 240 194 L 243 207'
        ),
        strokeWidth: 1.25,
        opacity: 0.42,
        afterRegionId: 'sweater-collar',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 142 268 L 142 280 M 158 271 L 158 283 M 174 273 L 174 285 M 190 274 L 190 286 M 206 274 L 206 286 M 222 273 L 222 285 M 238 271 L 238 283 M 254 268 L 254 280'
        ),
        strokeWidth: 1.25,
        opacity: 0.42,
        afterRegionId: 'sweater-hem',
        clipToRegion: true,
      },

      // Acorn cap scale texture (clipped strictly to each cap)
      {
        shape: p(
          'M 222 196 L 232 212 M 234 190 L 244 214 M 246 192 L 256 212 M 244 190 L 232 212 M 256 196 L 246 214 M 232 192 L 220 212'
        ),
        strokeWidth: 1.2,
        opacity: 0.45,
        afterRegionId: 'acorn-1-cap',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 268 194 L 278 210 M 280 190 L 290 210 M 292 192 L 302 208 M 290 190 L 278 210 M 302 196 L 292 210 M 278 192 L 266 208'
        ),
        strokeWidth: 1.2,
        opacity: 0.45,
        afterRegionId: 'acorn-2-cap',
        clipToRegion: true,
      },

      // Twine string across front of acorns (stops cleanly behind gripping paws) + tidy hanging bow tails
      { shape: p('M 225 235 Q 241 236 256 236 M 266 236 Q 279 235 291 233'), strokeWidth: 2.0 },
      {
        shape: p('M 259 240 C 254 252 248 264 244 274 M 263 240 C 272 250 284 260 293 266'),
        strokeWidth: 2.0,
      },

      // Cuff ribbing lines (clipped strictly to cuff)
      {
        shape: p('M 192 230 L 198 230 M 192 238 L 198 238 M 191 245 L 197 245'),
        strokeWidth: 1.25,
        opacity: 0.45,
        afterRegionId: 'sleeve-l-cuff',
        clipToRegion: true,
      },

      // Cute finger creases on paws gripping the acorns
      {
        shape: p('M 212 229 L 224 230 M 212 236 L 224 236 M 212 242 L 221 242 M 296 233 L 307 233 M 296 240 L 306 240'),
        strokeWidth: 1.6,
      },

      // Soft thigh fur hints on lower squirrel legs
      {
        shape: p('M 146 296 Q 144 310 150 322 M 158 302 Q 156 314 162 326 M 256 294 Q 258 308 254 322'),
        strokeWidth: 1.2,
        opacity: 0.34,
      },

      // Leaf center veins
      { shape: p('M 336 244 L 339 212 M 59 242 L 56 216'), strokeWidth: 1.3, opacity: 0.55 },

      // Balanced 3-toe dividers on both grounded feet
      { shape: p('M 176 343 L 178 351 M 185 342 L 188 350 M 253 340 L 257 348 M 261 338 L 266 346'), strokeWidth: 1.9 },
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
      {
        id: 'bg',
        label: 'Тло',
        strokeWidth: 1.4,
        shape: p(
          'M 128 84 C 92 86 64 114 62 152 C 44 184 44 224 58 258 C 56 294 82 326 118 338 C 148 350 184 356 216 354 C 254 356 290 344 314 322 C 340 296 350 258 340 222 C 348 188 338 152 320 128 C 314 96 286 72 252 66 C 230 46 196 44 172 58 C 150 52 134 64 128 84 Z'
        ),
      },
      { id: 'ground', label: 'Земля', strokeWidth: 1.5, shape: e(206, 333, 94, 13.5) },

      // Walking legs (behind belly)
      {
        id: 'leg-l',
        label: 'Лапка',
        strokeWidth: 2.6,
        shape: p(
          'M 162 296 C 158 310 158 322 164 330 C 170 335 185 335 187 328 C 187 322 180 318 179 310 L 185 296 Z'
        ),
      },
      {
        id: 'leg-r',
        label: 'Лапка',
        strokeWidth: 2.6,
        shape: p(
          'M 238 292 C 242 305 247 318 253 326 C 259 331 275 327 279 318 C 280 311 272 308 265 308 L 258 290 Z'
        ),
      },

      // Spiky quills back (hugs closely behind the near ear and curving down behind the basket)
      {
        id: 'quills',
        label: 'Голочки',
        strokeWidth: 2.9,
        shape: p(
          'M 134 294 L 122 290 L 126 279 L 114 274 L 120 263 L 109 256 L 118 245 L 108 236 L 120 228 L 114 217 L 124 148 L 136 136 L 146 122 L 158 114 L 164 102 L 176 102 L 184 90 L 196 96 L 209 88 L 221 97 L 234 91 L 245 101 L 258 98 L 265 110 L 277 113 L 276 126 L 285 135 L 276 149 L 270 194 L 222 296 L 174 308 L 152 304 L 142 304 Z'
        ),
      },

      // Soft cream belly
      {
        id: 'body',
        label: 'Животик',
        strokeWidth: 2.9,
        shape: p(
          'M 186 196 C 166 220 162 260 174 290 C 186 308 228 312 256 296 C 278 282 288 248 274 212 Z'
        ),
      },

      // Autumn leaves tucked behind the apples in the basket
      {
        id: 'leaf-1',
        label: 'Листочок',
        strokeWidth: 1.9,
        shape: p('M 104 166 C 86 164 72 157 68 147 C 81 144 96 148 109 158 Z'),
      },
      {
        id: 'leaf-2',
        label: 'Листочок',
        strokeWidth: 1.9,
        shape: p('M 106 158 C 86 148 73 135 75 124 C 89 128 104 139 114 152 Z'),
      },
      {
        id: 'leaf-3',
        label: 'Кленовий листочок',
        strokeWidth: 2.0,
        shape: p(
          'M 118 148 L 96 135 L 106 125 L 99 102 L 114 111 L 122 90 L 131 110 L 146 102 L 139 124 L 149 133 L 130 144 Z'
        ),
      },
      {
        id: 'leaf-4',
        label: 'Листочок',
        strokeWidth: 1.9,
        shape: p('M 148 147 C 151 128 162 113 173 111 C 173 128 164 145 153 153 Z'),
      },

      // Three plump apples
      {
        id: 'apple-2',
        label: 'Яблучко',
        strokeWidth: 2.2,
        shape: p(
          'M 140 135 C 127 132 121 147 127 161 C 133 168 148 168 155 159 C 159 147 153 132 140 135 Z'
        ),
      },
      {
        id: 'apple-1',
        label: 'Яблучко',
        strokeWidth: 2.4,
        shape: p(
          'M 116 147 C 102 144 95 161 103 176 C 110 185 125 185 133 175 C 139 162 131 144 116 147 Z'
        ),
      },
      {
        id: 'apple-3',
        label: 'Яблучко',
        strokeWidth: 2.4,
        shape: p(
          'M 150 156 C 136 153 129 170 137 184 C 145 191 160 191 168 180 C 173 168 165 153 150 156 Z'
        ),
      },

      // Small green leaf tucked at front rim
      {
        id: 'leaf-5',
        label: 'Листочок',
        strokeWidth: 1.6,
        shape: p('M 121 178 C 117 171 126 163 137 167 C 134 176 125 180 121 178 Z'),
      },

      // Wicker basket & braided rim
      {
        id: 'basket',
        label: 'Кошик',
        strokeWidth: 2.7,
        shape: p('M 90 168 L 172 182 C 166 226 146 245 121 241 C 96 237 84 214 90 168 Z'),
      },
      {
        id: 'basket-rim',
        label: 'Обідок кошика',
        strokeWidth: 2.2,
        shape: p('M 88 164 Q 131 178 174 178 Q 178 183 172 188 Q 129 187 86 172 Q 84 167 88 164 Z'),
      },

      // Woven shoulder straps (left hugs closely under arm-l; right peeks behind arm-r)
      {
        id: 'strap',
        label: 'Ремінець',
        strokeWidth: 2.2,
        shape: p(
          'M 170 186 C 194 198 206 212 204 226 C 200 239 174 244 142 232 L 146 224 C 174 235 192 232 195 223 C 198 214 188 202 166 193 Z'
        ),
      },
      {
        id: 'strap-r',
        label: 'Ремінець',
        strokeWidth: 2.0,
        shape: p('M 271 198 C 280 202 286 210 284 220 L 278 219 C 279 211 275 206 268 203 Z'),
      },

      // Far ear peeking behind right forehead
      {
        id: 'ear-far',
        label: 'Вушко',
        strokeWidth: 2.4,
        shape: p('M 268 134 C 276 123 287 126 284 137 C 282 143 276 144 270 142 Z'),
      },

      // Head / smiling face
      {
        id: 'head',
        label: 'Мордочка',
        strokeWidth: 3.0,
        shape: p(
          'M 203 125 C 224 113 259 117 273 137 C 283 150 285 160 289 166 C 291 178 279 193 261 197 C 234 203 203 196 193 178 C 185 160 189 138 203 125 Z'
        ),
      },

      // Near ear rotated 30 deg clockwise to match hedgehog.webp
      {
        id: 'ear',
        label: 'Вушко',
        strokeWidth: 2.7,
        shape: p('M 210.9 136.1 C 206.8 121.1 189.7 122.7 185.7 137.7 C 183.3 147.9 191.7 157.4 203.5 154.9 Z'),
      },
      {
        id: 'inner-ear',
        label: 'Вушко',
        strokeWidth: 1.7,
        shape: p('M 204.9 138.4 C 202.7 130.2 194.1 131.1 191.9 139.0 C 190.2 143.8 194.4 148.6 199.9 147.1 Z'),
      },

      // Rosy cheek & button nose
      { id: 'cheek', label: 'Щічка', strokeWidth: 1.15, shape: e(224, 174, 12.5, 8.2) },
      {
        id: 'nose',
        label: 'Носик',
        strokeWidth: 2.2,
        shape: p(
          'M 277 167 C 277 162 290 161 291 167 C 291 173 285 178 281 177 C 278 176 277 171 277 167 Z'
        ),
      },

      // Polka-dot neckerchief
      {
        id: 'scarf-band',
        label: 'Хустинка',
        strokeWidth: 2.5,
        shape: p('M 195 186 Q 238 208 275 194 L 273 207 Q 236 221 197 199 Z'),
      },
      {
        id: 'scarf-l',
        label: 'Кінчик хустинки',
        strokeWidth: 2.2,
        shape: p('M 248 209 L 234 240 L 254 230 Z'),
      },
      {
        id: 'scarf-r',
        label: 'Кінчик хустинки',
        strokeWidth: 2.2,
        shape: p('M 255 209 L 274 236 L 257 234 Z'),
      },
      { id: 'scarf-knot', label: 'Вузлик', strokeWidth: 2.1, shape: c(252, 209, 6) },

      // Little front paws
      {
        id: 'arm-l',
        label: 'Лапка',
        strokeWidth: 2.7,
        shape: p(
          'M 183 207 C 191 203 204 207 213 213 C 221 219 218 231 208 232 C 197 233 185 227 179 219 Z'
        ),
      },
      {
        id: 'arm-r',
        label: 'Лапка',
        strokeWidth: 2.6,
        shape: p('M 275 207 C 285 208 292 218 286 226 C 282 232 273 230 271 222 Z'),
      },
    ],
    groundShadows: [
      { shape: e(214, 333, 68, 6.0), fill: '#6B594B', stroke: 'none', opacity: 0.14 },
    ],
    details: [

      // Eyes (large dark glossy with dual catchlights)
      { shape: c(236, 160, 6.2), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(234, 157.5, 2.2), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(238.5, 162, 0.9), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(269, 153, 5.1), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(267.4, 150.8, 1.7), fill: '#FFFFFF', stroke: 'none' },

      // Gentle eyebrows
      { shape: p('M 230 147 Q 236 142 243 144 M 265 140 Q 270 137 275 140'), strokeWidth: 1.7 },

      // Nose highlight & warm smile with corner dimple
      { shape: c(282, 164.8, 1.65), fill: '#FFFFFF', stroke: 'none', opacity: 0.85 },
      { shape: p('M 250 181 Q 266 193 280 180'), strokeWidth: 2.2 },
      { shape: p('M 248 179 Q 249 182 252 184'), strokeWidth: 1.5 },

      // Neckerchief polka dots (reveal nicely once the scarf is colored)
      { shape: c(210, 199, 2.0), fill: '#FFFFFF', stroke: 'none', opacity: 0.92 },
      { shape: c(224, 206, 2.1), fill: '#FFFFFF', stroke: 'none', opacity: 0.92 },
      { shape: c(238, 210, 1.9), fill: '#FFFFFF', stroke: 'none', opacity: 0.92 },
      { shape: c(263, 204, 2.0), fill: '#FFFFFF', stroke: 'none', opacity: 0.92 },
      { shape: c(245, 224, 2.0), fill: '#FFFFFF', stroke: 'none', opacity: 0.92 },
      { shape: c(249, 218, 1.3), fill: '#FFFFFF', stroke: 'none', opacity: 0.9 },
      { shape: c(261, 222, 2.0), fill: '#FFFFFF', stroke: 'none', opacity: 0.92 },
      { shape: c(266, 229, 1.4), fill: '#FFFFFF', stroke: 'none', opacity: 0.9 },

      // Apple stems, dimples & subtle shine arcs
      { shape: p('M 116 149 L 114 140 M 140 137 L 140 128 M 150 158 L 152 149'), strokeWidth: 1.8 },
      {
        shape: p('M 112 151 Q 116 154 120 151 M 136 139 Q 140 142 144 139 M 146 160 Q 150 163 154 160'),
        strokeWidth: 1.3,
        opacity: 0.58,
      },
      {
        shape: p('M 107 156 Q 104 162 106 167 M 142 164 Q 140 170 142 174'),
        stroke: '#FFFFFF',
        strokeWidth: 1.8,
        opacity: 0.65,
      },

      // Autumn leaf central veins
      {
        shape: p('M 122 142 L 122 101 M 104 160 L 79 148 M 106 154 L 82 132 M 153 148 L 168 117'),
        strokeWidth: 1.2,
        opacity: 0.48,
      },

      // Basket horizontal weave, vertical ribs & rim braid ticks (clipped behind strap/arms)
      {
        shape: p(
          'M 90 184 Q 129 198 170 196 M 90 199 Q 127 212 164 210 M 94 214 Q 125 226 156 224 M 102 228 Q 124 236 145 234'
        ),
        strokeWidth: 1.25,
        opacity: 0.45,
        afterRegionId: 'basket',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 104 178 L 102 189 M 120 184 L 118 196 M 136 189 L 134 201 M 152 192 L 150 203 M 112 196 L 110 207 M 128 201 L 126 212 M 144 205 L 142 215 M 106 212 L 106 222 M 122 217 L 120 227 M 138 220 L 136 230'
        ),
        strokeWidth: 1.15,
        opacity: 0.34,
        afterRegionId: 'basket',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 98 168 L 96 174 M 112 172 L 110 178 M 126 175 L 125 181 M 140 177 L 139 183 M 154 179 L 154 185 M 166 180 L 166 185'
        ),
        strokeWidth: 1.15,
        opacity: 0.42,
        afterRegionId: 'basket-rim',
        clipToRegion: true,
      },

      // Strap stitched edge line (clipped strictly behind arm/head)
      {
        shape: p('M 168 190 C 186 198 196 208 198 218'),
        strokeWidth: 1.1,
        opacity: 0.36,
        afterRegionId: 'strap',
        clipToRegion: true,
      },

      // Dense radiating black contour quill strokes clipped strictly to quills coat (under basket/body/head!)
      {
        shape: p(
          // Upper crown outer row (short fanning spikes pointing radially outward)
          'M 164 123 L 166 108 M 174 118 L 176 104 M 184 114 L 185 95 M 194 112 L 195 97 M 204 110 L 208 91 M 215 110 L 219 96 M 226 111 L 233 93 M 237 112 L 243 99 M 248 115 L 256 101 M 257 119 L 265 109 M 264 124 L 274 115 M 270 131 L 281 124' +
            // Upper crown staggered inner row
            ' M 169 131 L 174 119 M 180 126 L 187 114 M 191 121 L 196 110 M 203 118 L 206 107 M 215 117 L 217 106 M 227 118 L 230 106 M 239 119 L 243 108 M 250 122 L 256 112 M 261 127 L 268 118' +
            // Mid-back quills tucked cleanly behind the basket rim and left ear
            ' M 156 139 L 164 128 M 161 148 L 170 137 M 168 158 L 177 148 M 174 168 L 182 158 M 178 179 L 186 170 M 166 168 L 174 159 M 165 178 L 172 170 M 175 138 L 183 128 M 177 149 L 183 140' +
            // Lower back & rump fanning outward (rows 1, 2, 3)
            ' M 117 236 L 130 233 M 114 246 L 128 242 M 114 257 L 128 251 M 117 268 L 131 261 M 122 278 L 135 270 M 128 288 L 141 278 M 139 296 L 151 285 M 151 301 L 161 289 M 163 305 L 172 292' +
            ' M 134 240 L 147 236 M 132 251 L 145 246 M 132 262 L 145 256 M 135 274 L 147 266 M 141 284 L 153 275 M 150 293 L 160 282 M 161 298 L 170 287' +
            ' M 150 245 L 162 240 M 149 257 L 161 251 M 151 268 L 162 261 M 155 279 L 165 271 M 161 288 L 170 279'
        ),
        stroke: COLORING_OUTLINE_HEX,
        strokeWidth: 1.5,
        afterRegionId: 'quills',
        clipToRegion: true,
        opacity: 0.9,
      },

      // Paw & toe dividers
      {
        shape: p(
          'M 206 219 L 215 220 M 204 225 L 214 226 M 280 218 L 285 219 M 172 325 L 172 332 M 179 324 L 180 331 M 263 318 L 267 325 M 270 315 L 274 321'
        ),
        strokeWidth: 1.5,
      },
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
      {
        id: 'bg',
        label: 'Тло',
        strokeWidth: 1.4,
        shape: p(
          'M 118 82 C 88 86 64 114 66 146 C 50 176 52 214 68 242 C 62 278 82 314 112 332 C 140 354 176 364 212 362 C 252 362 290 350 314 324 C 338 298 346 258 336 222 C 350 188 344 148 324 120 C 314 88 286 66 254 62 C 232 42 198 40 174 54 C 148 48 128 60 118 82 Z'
        ),
      },
      { id: 'ground', label: 'Земля', strokeWidth: 1.5, shape: e(200, 355, 96, 12.5) },

      // Tail feathers peeking out bottom-right
      {
        id: 'tail',
        label: 'Хвостик',
        strokeWidth: 2.5,
        shape: p(
          'M 244 304 L 281 312 C 288 318 288 327 281 330 C 285 335 280 341 271 339 C 266 344 256 343 248 336 L 238 324 Z'
        ),
      },

      // Splayed 3-toed owl feet
      {
        id: 'foot-l',
        label: 'Лапка',
        strokeWidth: 2.4,
        shape: p(
          'M 164 328 L 161 337 C 151 338 145 343 147 349 C 150 352 156 350 161 347 C 156 353 156 359 161 360 C 166 361 170 355 172 350 C 175 356 179 361 184 360 C 189 359 190 353 185 348 C 191 349 197 348 197 343 C 196 339 189 337 183 337 L 180 328 Z'
        ),
      },
      {
        id: 'foot-r',
        label: 'Лапка',
        strokeWidth: 2.4,
        shape: p(
          'M 222 328 L 219 337 C 213 337 206 339 206 343 C 206 348 212 349 218 348 C 214 353 215 359 220 360 C 225 361 229 356 232 350 C 234 355 238 361 243 360 C 248 359 248 353 243 347 C 248 350 254 352 257 349 C 259 343 253 338 243 337 L 238 328 Z'
        ),
      },

      // Left wing tucked at side
      {
        id: 'wing-l',
        label: 'Крильце',
        strokeWidth: 2.7,
        shape: p(
          'M 129 202 C 110 222 101 256 108 282 C 112 296 121 306 131 305 C 139 294 143 266 142 232 Z'
        ),
      },

      // Plump pear-shaped body & cream feathered belly
      {
        id: 'body',
        label: 'Тулуб',
        strokeWidth: 2.9,
        shape: p(
          'M 128 202 C 114 234 114 282 132 312 C 146 332 162 338 174 338 C 186 338 192 336 202 337 C 214 338 222 339 236 337 C 254 334 274 316 284 284 C 292 256 290 224 276 200 Z'
        ),
      },
      {
        id: 'belly',
        label: 'Животик',
        strokeWidth: 2.1,
        shape: p(
          'M 146 218 C 132 246 134 294 156 320 C 174 334 220 336 244 318 C 262 300 268 258 252 218 Z'
        ),
      },

      // Head with sweeping feathery ear tufts & soft crown
      {
        id: 'head',
        label: 'Голівка',
        strokeWidth: 3.0,
        shape: p(
          'M 129 180 C 116 164 118 134 134 108 L 128 98 C 131 94 135 92 139 92 C 128 84 125 71 131 61 C 144 68 156 76 164 82 C 180 71 196 67 202 68 C 210 67 226 71 239 82 C 248 75 260 67 273 61 C 279 71 276 84 265 92 C 269 92 273 94 276 98 L 270 108 C 286 134 288 164 275 180 C 262 196 232 204 202 204 C 172 204 142 196 129 180 Z'
        ),
      },

      // Cream heart-shaped facial disc
      {
        id: 'face-disc',
        label: 'Щічки',
        strokeWidth: 2.0,
        shape: p(
          'M 140 132 C 140 106 166 96 186 104 C 194 107 199 112 201 116 C 203 112 208 107 216 104 C 236 96 262 106 262 132 C 266 156 254 184 226 194 C 214 198 188 198 176 194 C 148 184 136 156 140 132 Z'
        ),
      },

      // Soft rosy cheeks & round glasses lenses
      { id: 'cheek-l', label: 'Щічка', strokeWidth: 1.15, shape: e(156, 165, 12.5, 8.2) },
      { id: 'cheek-r', label: 'Щічка', strokeWidth: 1.15, shape: e(246, 165, 12.5, 8.2) },
      { id: 'lens-l', label: 'Окуляри', strokeWidth: 1.5, shape: c(171, 144, 21.5) },
      { id: 'lens-r', label: 'Окуляри', strokeWidth: 1.5, shape: c(230, 144, 21.5) },

      // Smiling beak (upper golden diamond + open happy mouth)
      {
        id: 'beak',
        label: 'Дзьобик',
        strokeWidth: 2.2,
        shape: p('M 190 158 Q 200 143 210 158 Q 204 166 200 170 Q 196 166 190 158 Z'),
      },
      {
        id: 'beak-mouth',
        label: 'Ротик',
        strokeWidth: 1.8,
        shape: p('M 193 163 Q 200 168 207 163 Q 205 174 200 175 Q 195 174 193 163 Z'),
      },

      // Cozy knitted blue scarf wrap, hanging tail & grouped fringe tassels
      {
        id: 'scarf-wrap',
        label: 'Шарфик',
        strokeWidth: 2.8,
        shape: p(
          'M 122 174 Q 158 196 202 198 Q 246 196 280 174 C 288 188 286 208 274 218 Q 240 232 200 232 Q 160 232 126 218 C 114 206 114 186 122 174 Z'
        ),
      },
      {
        id: 'scarf-end',
        label: 'Край шарфика',
        strokeWidth: 2.6,
        shape: p(
          'M 140 198 C 141 186 146 182 161 184 C 175 186 180 190 181 200 C 177 225 175 253 176 274 C 163 277 146 276 136 272 C 134 248 136 222 140 198 Z'
        ),
      },
      {
        id: 'scarf-fringe',
        label: 'Китички шарфика',
        strokeWidth: 1.8,
        shape: p(
          'M 137 272 C 134 280 134 289 138 291 C 141 290 142 281 142 273 Z M 144 274 C 142 282 142 291 146 293 C 149 292 150 283 149 275 Z M 151 275 C 149 283 150 292 154 294 C 157 293 157 284 156 275 Z M 158 275 C 157 284 158 292 162 294 C 165 292 165 283 163 275 Z M 165 275 C 164 283 166 291 170 293 C 173 291 172 282 170 274 Z M 171 274 C 171 282 173 289 177 290 C 179 288 178 280 176 273 Z'
        ),
      },

      // Hardcover book with pages edge, spine & golden star
      {
        id: 'book-pages',
        label: 'Сторінки',
        strokeWidth: 2.2,
        shape: p('M 186 225 L 241 204 L 249 211 L 195 232 Z'),
      },
      {
        id: 'book-spine',
        label: 'Корінець книжки',
        strokeWidth: 2.4,
        shape: p('M 185 225 L 196 232 L 218 308 L 207 308 C 204 286 192 248 185 225 Z'),
      },
      {
        id: 'book-cover',
        label: 'Книжка',
        strokeWidth: 2.7,
        shape: p('M 196 232 L 250 211 L 273 285 L 218 308 Z'),
      },
      {
        id: 'book-star',
        label: 'Зірочка',
        strokeWidth: 2.3,
        shape: p(
          'M 224.8 237.9 L 231.9 246.1 L 242.7 243.4 L 237.1 252.9 L 243.0 262.3 L 232.1 259.9 L 225.2 268.2 L 224.1 257.2 L 214.0 253.2 L 224.0 248.9 Z'
        ),
      },

      // Right wing wrapping around the right edge of the book (star stays unobstructed)
      {
        id: 'wing-r',
        label: 'Крильце',
        strokeWidth: 2.8,
        shape: p(
          'M 278 202 C 296 218 303 246 295 268 C 288 284 274 290 264 284 C 258 286 250 280 250 272 C 246 268 247 259 254 253 C 254 244 261 236 271 232 C 274 220 275 210 278 202 Z'
        ),
      },
    ],
    groundShadows: [
      { shape: e(200, 356, 66, 6.0), fill: '#6B594B', stroke: 'none', opacity: 0.14 },
    ],
    details: [

      // Happy arched owl eyes with dual catchlights
      {
        shape: p(
          'M 162 146 C 162 136 170 132 175 134 C 181 136 184 142 182 148 C 178 144 168 144 162 146 Z'
        ),
        fill: COLORING_OUTLINE_HEX,
        stroke: 'none',
      },
      { shape: c(170, 139.5, 2.5), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(176, 143, 1.0), fill: '#FFFFFF', stroke: 'none', opacity: 0.9 },
      {
        shape: p(
          'M 219 148 C 217 142 220 136 226 134 C 231 132 239 136 239 146 C 233 144 223 144 219 148 Z'
        ),
        fill: COLORING_OUTLINE_HEX,
        stroke: 'none',
      },
      { shape: c(227, 139.5, 2.5), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(232, 143, 1.0), fill: '#FFFFFF', stroke: 'none', opacity: 0.9 },

      // Smiling lower cheek curves & gentle arched eyebrows
      {
        shape: p('M 159 149 Q 172 142 184 149 M 217 149 Q 229 142 242 149'),
        strokeWidth: 1.9,
        opacity: 0.85,
      },
      {
        shape: p('M 157 115 Q 163 110 169 112 M 232 112 Q 238 110 244 115'),
        strokeWidth: 1.9,
        opacity: 0.9,
      },

      // Gold-rimmed round glasses frames (dark outline under bright gold wire) + glass reflections
      { shape: c(171, 144, 21.5), stroke: '#5C4018', strokeWidth: 4.9 },
      { shape: c(230, 144, 21.5), stroke: '#5C4018', strokeWidth: 4.9 },
      {
        shape: p('M 192.5 142 Q 200.5 135 208.5 142 M 149.5 142 L 132 135 M 251.5 142 L 269 135'),
        stroke: '#5C4018',
        strokeWidth: 4.6,
      },
      { shape: c(171, 144, 21.5), stroke: '#CFA144', strokeWidth: 2.9 },
      { shape: c(230, 144, 21.5), stroke: '#CFA144', strokeWidth: 2.9 },
      {
        shape: p('M 192.5 142 Q 200.5 135 208.5 142 M 149.5 142 L 132 135 M 251.5 142 L 269 135'),
        stroke: '#CFA144',
        strokeWidth: 2.7,
      },
      {
        shape: p('M 158 134 Q 162 128 168 128 M 217 134 Q 221 128 227 128'),
        stroke: '#FFFFFF',
        strokeWidth: 2.0,
        opacity: 0.72,
      },

      // Beak smile corners, nostril ticks & subtle highlight
      {
        shape: p('M 188 159 Q 191 162 194 162 M 206 162 Q 209 162 212 159'),
        strokeWidth: 1.6,
        opacity: 0.85,
      },
      {
        shape: p('M 197 154 L 196.5 156 M 203 154 L 203.5 156'),
        strokeWidth: 1.3,
        opacity: 0.65,
      },
      { shape: p('M 196 150 L 199 147'), stroke: '#FFFFFF', strokeWidth: 1.4, opacity: 0.75 },

      // Chunky knitted scarf chevron/rib texture clipped to scarf-wrap & scarf-end (under book/wing!)
      {
        shape: p(
          'M 124 190 Q 162 210 202 212 Q 242 210 278 190 M 126 204 Q 162 222 200 223 Q 238 222 276 204'
        ),
        strokeWidth: 1.3,
        opacity: 0.36,
        afterRegionId: 'scarf-wrap',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 134 185 L 139 195 M 148 191 L 154 201 M 164 196 L 170 206 M 182 199 L 188 209 M 200 200 L 206 210 M 218 199 L 212 209 M 236 196 L 230 206 M 254 190 L 248 200 M 270 183 L 264 193'
        ),
        strokeWidth: 1.3,
        opacity: 0.38,
        afterRegionId: 'scarf-wrap',
        clipToRegion: true,
      },
      {
        shape: p('M 151 189 C 149 208 148 244 147 268 M 162 189 C 161 208 160 244 159 270 M 172 192 C 171 210 170 246 169 270'),
        strokeWidth: 1.25,
        opacity: 0.34,
        afterRegionId: 'scarf-end',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 144 198 L 151 203 M 143 209 L 150 215 M 142 221 L 149 227 M 141 234 L 148 240 M 140 248 L 147 254 M 139 261 L 146 266 M 154 201 L 161 195 M 153 213 L 160 207 M 153 224 L 160 218 M 152 238 L 159 232 M 151 252 L 158 246 M 151 264 L 158 259 M 164 198 L 171 204 M 163 210 L 170 216 M 163 222 L 169 228 M 162 236 L 168 242 M 162 250 L 168 256 M 162 263 L 168 268'
        ),
        strokeWidth: 1.25,
        opacity: 0.36,
        afterRegionId: 'scarf-end',
        clipToRegion: true,
      },

      // Book page line, decorative cover border & spine ridges (clipped behind gripping wing)
      {
        shape: p('M 190 227 L 243 207'),
        strokeWidth: 1.0,
        opacity: 0.45,
        afterRegionId: 'book-pages',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 248 218 L 245 219 L 204 236 L 222 299 L 261 283 M 246 219 L 253 243'
        ),
        strokeWidth: 1.15,
        opacity: 0.32,
        afterRegionId: 'book-cover',
        clipToRegion: true,
      },
      {
        shape: p('M 199 246 L 204 244 M 203 260 L 208 258 M 208 278 L 213 276'),
        strokeWidth: 1.3,
        opacity: 0.42,
        afterRegionId: 'book-spine',
        clipToRegion: true,
      },

      // Right & left wing feather lines
      {
        shape: p(
          'M 254 253 Q 266 248 278 244 M 250 272 Q 264 265 280 259 M 264 284 Q 278 275 288 265 M 280 228 Q 288 242 284 256'
        ),
        strokeWidth: 1.5,
        opacity: 0.52,
        afterRegionId: 'wing-r',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 122 222 Q 112 246 114 270 M 131 232 Q 121 258 124 286 M 136 250 Q 130 274 132 294'
        ),
        strokeWidth: 1.4,
        opacity: 0.42,
        afterRegionId: 'wing-l',
        clipToRegion: true,
      },

      // Soft V-shaped belly feather flecks & ear-tuft/crown/tail ticks
      {
        shape: p(
          'M 178 252 Q 182 257 186 252 M 196 266 Q 200 271 204 266 M 164 276 Q 168 281 172 276 M 184 290 Q 188 295 192 290 M 200 304 Q 204 309 208 304 M 170 308 Q 174 313 178 308 M 228 310 Q 232 314 236 309'
        ),
        strokeWidth: 1.3,
        opacity: 0.36,
        afterRegionId: 'belly',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 136 70 Q 148 80 154 90 M 268 70 Q 256 80 250 90 M 192 78 Q 201 83 210 78 M 260 322 L 278 326 M 255 330 L 270 335'
        ),
        strokeWidth: 1.35,
        opacity: 0.42,
      },

      // Tiny dark claws on both splayed owl feet
      {
        shape: p(
          'M 148 346 L 145 352 L 150 350 Z M 160 357 L 159 363 L 164 359 Z M 182 357 L 184 363 L 186 356 Z M 194 344 L 199 346 L 195 348 Z'
        ),
        fill: COLORING_OUTLINE_HEX,
        stroke: 'none',
      },
      {
        shape: p(
          'M 209 344 L 204 346 L 208 348 Z M 220 357 L 218 363 L 223 359 Z M 241 357 L 244 363 L 245 356 Z M 255 346 L 260 352 L 254 350 Z'
        ),
        fill: COLORING_OUTLINE_HEX,
        stroke: 'none',
      },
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
      {
        id: 'bg',
        label: 'Тло',
        strokeWidth: 1.4,
        shape: p(
          'M 118 82 C 88 86 64 114 66 146 C 50 176 52 214 68 242 C 62 278 82 314 112 332 C 140 354 176 364 212 362 C 252 362 290 350 314 324 C 338 298 346 258 336 222 C 350 188 344 148 324 120 C 314 88 286 66 254 62 C 232 42 198 40 174 54 C 148 48 128 60 118 82 Z'
        ),
      },
      { id: 'ground', label: 'Земля', strokeWidth: 1.5, shape: e(200, 355, 96, 12.5) },

      // Long sweeping graceful pink tail
      {
        id: 'tail',
        label: 'Хвостик',
        strokeWidth: 2.4,
        shape: p(
          'M 146 314 C 108 324 84 338 86 353 C 88 369 124 377 166 379 C 183 380 194 381 200 383 C 192 377 179 374 164 373 C 126 370 97 362 95 352 C 93 341 116 330 150 322 Z'
        ),
      },

      // Splayed pink mouse feet
      {
        id: 'foot-l',
        label: 'Ліва лапка',
        strokeWidth: 2.2,
        shape: p(
          'M 164 330 L 160 340 C 151 344 144 352 146 356 C 149 357 154 352 158 348 C 154 355 151 361 154 363 C 157 364 161 356 164 350 C 163 358 163 364 166 365 C 169 365 170 357 171 350 C 174 356 176 361 179 360 C 182 359 181 352 178 346 L 180 331 Z'
        ),
      },
      {
        id: 'foot-r',
        label: 'Права лапка',
        strokeWidth: 2.2,
        shape: p(
          'M 222 330 L 222 342 C 232 348 242 359 246 361 C 249 360 247 353 243 348 C 249 354 255 360 258 358 C 260 356 255 349 250 345 C 258 348 265 352 266 349 C 267 346 260 341 252 339 C 244 336 238 334 236 330 Z'
        ),
      },

      // Hanging knitted scarf tail behind right shoulder & grouped tassels
      {
        id: 'scarf-tail',
        label: 'Край шарфика',
        strokeWidth: 2.6,
        shape: p('M 248 198 C 264 206 280 220 294 246 L 274 260 C 264 238 254 224 242 214 Z'),
      },
      {
        id: 'scarf-fringe',
        label: 'Китички шарфика',
        strokeWidth: 1.8,
        shape: p(
          'M 275 258 C 276 266 277 274 281 275 C 283 274 282 265 280 257 Z M 281 255 C 283 263 285 271 289 271 C 291 270 289 261 286 253 Z M 286 251 C 290 259 293 266 297 266 C 299 264 295 256 291 249 Z M 291 247 C 296 254 301 260 304 259 C 306 257 301 250 296 244 Z M 295 243 C 301 248 307 252 310 249 C 311 246 304 242 297 239 Z'
        ),
      },

      // Plump pear-shaped body & soft cream belly
      {
        id: 'body',
        label: 'Тулуб',
        strokeWidth: 2.9,
        shape: p(
          'M 142 204 C 122 238 118 292 142 324 C 156 340 180 344 202 344 C 224 344 250 340 264 322 C 284 294 280 238 258 204 Z'
        ),
      },
      {
        id: 'belly',
        label: 'Животик',
        strokeWidth: 1.8,
        shape: p(
          'M 164 248 C 148 274 152 318 176 334 C 190 340 216 340 232 332 C 254 318 254 274 238 248 Z'
        ),
      },

      // Big round mouse ears with soft pink inner cups
      {
        id: 'ear-l',
        label: 'Ліве вушко',
        strokeWidth: 2.7,
        shape: p('M 128 144 C 110 132 110 100 130 92 C 148 84 166 96 168 118 C 169 134 152 150 128 144 Z'),
      },
      {
        id: 'ear-l-in',
        label: 'Серединка вушка',
        strokeWidth: 1.8,
        shape: p('M 131 138 C 119 129 120 106 134 100 C 146 95 159 105 160 120 C 161 131 148 142 131 138 Z'),
      },
      {
        id: 'ear-r',
        label: 'Праве вушко',
        strokeWidth: 2.7,
        shape: p('M 230 116 C 226 94 242 78 258 84 C 274 90 274 120 258 134 C 246 144 232 134 230 116 Z'),
      },
      {
        id: 'ear-r-in',
        label: 'Серединка вушка',
        strokeWidth: 1.8,
        shape: p('M 236 116 C 234 100 245 89 256 93 C 266 97 266 118 255 128 C 247 134 238 128 236 116 Z'),
      },

      // Wide-cheeked fluffy mouse head & soft cream muzzle
      {
        id: 'head',
        label: 'Голівка',
        strokeWidth: 2.9,
        shape: p(
          'M 140 192 C 127 177 128 158 138 144 C 136 138 139 132 145 128 C 156 111 177 102 200 102 C 225 102 246 114 255 134 C 267 148 270 176 255 193 C 241 206 218 210 200 210 C 180 210 155 204 140 192 Z'
        ),
      },
      {
        id: 'muzzle',
        label: 'Щічки',
        strokeWidth: 1.15,
        shape: p(
          'M 171 178 C 171 163 187 156 206 156 C 224 156 239 165 237 179 C 235 193 221 200 204 200 C 186 200 171 192 171 178 Z'
        ),
      },

      // Sweet pink triangular nose
      {
        id: 'nose',
        label: 'Носик',
        strokeWidth: 1.9,
        shape: p('M 199 170 Q 207 166 215 170 Q 214 177 207 180 Q 200 177 199 170 Z'),
      },

      // Cozy wrapped mustard-yellow knitted scarf
      {
        id: 'scarf-main',
        label: 'Шарфик',
        strokeWidth: 2.8,
        shape: p(
          'M 136 184 Q 170 208 204 208 Q 238 208 260 182 C 268 196 264 218 252 226 Q 226 240 198 238 Q 168 236 142 222 C 130 212 130 196 136 184 Z'
        ),
      },

      // 3D Swiss cheese wedge (angled front face + shaded side + 3 visible holes)
      {
        id: 'cheese-front',
        label: 'Сирок',
        strokeWidth: 2.4,
        shape: p(
          'M 186 229 Q 199 224 207 222 Q 210 227 215 224 Q 218 220 222 217 L 234 221 L 231 262 L 207 276 L 188 265 Z'
        ),
      },
      {
        id: 'cheese-side',
        label: 'Сторона сирку',
        strokeWidth: 2.2,
        shape: p('M 186 229 L 198 235 L 207 276 L 188 265 Z'),
      },
      { id: 'hole-1', label: 'Дірочка сиру', strokeWidth: 1.5, shape: e(211, 236, 4.8, 3.8) },
      { id: 'hole-2', label: 'Дірочка сиру', strokeWidth: 1.4, shape: e(221, 250, 3.6, 4.0) },
      { id: 'hole-3', label: 'Дірочка сиру', strokeWidth: 1.4, shape: e(209, 260, 4.0, 3.4) },

      // Chubby furry forearms trimmed cleanly along the bottom scarf curve & pink hands gripping cheese
      {
        id: 'arm-l',
        label: 'Ліва ручка',
        strokeWidth: 2.6,
        shape: p(
          'M 142 222 C 133 238 140 262 166 262 C 176 262 182 256 182 246 C 177 240 168 239 162 236 C 160 233 159 231 158 229 Q 150 226 142 222 Z'
        ),
      },
      {
        id: 'hand-l',
        label: 'Лапка',
        strokeWidth: 2.0,
        shape: p(
          'M 176 240 C 182 235 191 235 194 240 C 196 244 195 253 190 257 C 184 260 176 258 175 252 Z'
        ),
      },
      {
        id: 'arm-r',
        label: 'Права ручка',
        strokeWidth: 2.6,
        shape: p(
          'M 259 220 C 269 238 262 260 242 261 C 234 261 230 255 230 246 C 234 240 240 239 245 235 C 247 232 248 230 249 228 Q 255 224 259 220 Z'
        ),
      },
      {
        id: 'hand-r',
        label: 'Лапка',
        strokeWidth: 2.0,
        shape: p(
          'M 242 237 C 236 233 228 234 226 239 C 224 244 225 252 230 256 C 235 258 242 255 243 249 Z'
        ),
      },
    ],
    groundShadows: [
      { shape: e(200, 356, 62, 6.0), fill: '#6B594B', stroke: 'none', opacity: 0.14 },
    ],
    details: [

      // Glossy dark expressive eyes with dual catchlights
      { shape: c(176, 149, 7.6), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(173.8, 146.2, 2.6), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(178.6, 151.2, 1.0), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(226, 145, 7.2), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(223.8, 142.2, 2.4), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(228.5, 147.2, 0.95), fill: '#FFFFFF', stroke: 'none' },

      // Soft arched eyebrows & delicate upper eyelid arcs
      { shape: p('M 170 132 Q 177 127 183 130 M 220 128 Q 226 125 232 130'), strokeWidth: 1.7 },
      { shape: p('M 168 145 Q 175 138 184 143 M 218 142 Q 226 135 234 141'), strokeWidth: 1.4 },

      // Nose shine highlight
      { shape: p('M 203 171 Q 207 169 211 171'), stroke: '#FFFFFF', strokeWidth: 1.4, opacity: 0.85 },

      // Philtrum, warm beaming smile, corner dimples & tiny open pink mouth
      { shape: p('M 207 180 L 207 185'), strokeWidth: 1.8 },
      { shape: p('M 184 185 Q 196 196 207 188 Q 218 195 231 182'), strokeWidth: 2.0 },
      { shape: p('M 182 183 Q 183 187 186 188 M 229 180 Q 232 181 233 184'), strokeWidth: 1.4 },
      {
        shape: p('M 197 190 Q 207 195 217 189 Q 213 197 207 198 Q 201 197 197 190 Z'),
        fill: '#E28C8C',
        strokeWidth: 1.4,
      },

      // Delicate long sweeping mouse whiskers (3 each side)
      {
        shape: p(
          'M 172 169 L 118 156 M 172 175 L 112 174 M 175 181 L 125 194 M 237 165 L 290 152 M 237 171 L 296 168 M 235 177 L 284 186'
        ),
        strokeWidth: 1.2,
        opacity: 0.72,
      },

      // Knit garter-stitch rows clipped strictly to scarf-main & scarf-tail (under cheese/arms!)
      {
        shape: p(
          'M 142 198 Q 174 218 206 218 Q 238 216 258 196 M 140 212 Q 172 229 204 229 Q 234 228 256 210'
        ),
        strokeWidth: 1.25,
        opacity: 0.4,
        afterRegionId: 'scarf-main',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 148 196 L 154 202 M 162 204 L 169 209 M 178 210 L 185 213 M 195 212 L 202 213 M 212 211 L 219 209 M 228 207 L 235 203 M 244 200 L 250 194'
        ),
        strokeWidth: 1.3,
        opacity: 0.4,
        afterRegionId: 'scarf-main',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 148 210 L 155 216 M 164 219 L 171 224 M 181 224 L 188 226 M 199 226 L 206 226 M 216 224 L 223 222 M 232 220 L 239 216 M 247 213 L 253 207'
        ),
        strokeWidth: 1.3,
        opacity: 0.4,
        afterRegionId: 'scarf-main',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 258 210 L 266 212 M 266 222 L 274 224 M 274 234 L 282 236 M 280 245 L 288 247 M 252 218 L 260 220 M 260 230 L 268 232 M 268 242 L 276 244'
        ),
        strokeWidth: 1.25,
        opacity: 0.38,
        afterRegionId: 'scarf-tail',
        clipToRegion: true,
      },

      // Little finger creases on both pink hands gripping the cheese
      {
        shape: p(
          'M 183 242 L 194 241 M 183 248 L 194 247 M 183 253 L 192 252 M 226 241 L 236 242 M 226 247 L 236 248 M 228 252 L 236 252'
        ),
        strokeWidth: 1.45,
      },

      // Soft crown & side fur flecks sitting cleanly on the contour
      {
        shape: p(
          'M 186 111 L 190 105 M 200 110 L 202 104 M 214 111 L 216 105 M 136 276 L 130 280 M 140 294 L 134 298 M 264 274 L 270 278 M 260 292 L 266 296'
        ),
        strokeWidth: 1.3,
        opacity: 0.42,
      },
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
      {
        id: 'bg',
        label: 'Тло',
        strokeWidth: 1.4,
        shape: p(
          'M 118 82 C 88 86 64 114 66 146 C 50 176 52 214 68 242 C 62 278 82 314 112 332 C 140 354 176 364 212 362 C 252 362 290 350 314 324 C 338 298 346 258 336 222 C 350 188 344 148 324 120 C 314 88 286 66 254 62 C 232 42 198 40 174 54 C 148 48 128 60 118 82 Z'
        ),
      },
      { id: 'ground', label: 'Земля', strokeWidth: 1.5, shape: e(200, 353, 100, 13) },

      // Sturdy lower badger body with two bowed legs & planted feet
      {
        id: 'body',
        label: 'Тулуб',
        strokeWidth: 2.9,
        shape: p(
          'M 128 268 C 122 298 130 326 144 334 C 150 338 152 342 146 346 C 142 350 148 355 162 355 C 178 355 186 351 186 344 C 186 334 190 324 200 322 C 210 324 214 334 214 344 C 214 351 222 355 238 355 C 252 355 258 350 254 346 C 248 342 250 338 256 334 C 270 326 278 298 272 268 Z'
        ),
      },
      {
        id: 'belly',
        label: 'Животик',
        strokeWidth: 1.7,
        shape: p('M 152 276 C 150 304 166 324 200 324 C 234 324 250 304 248 276 Z'),
      },

      // Cozy knitted olive-green vest with ribbed hem, collar & button placket
      // (Arms are drawn in front of the vest right after the wooden plate so they connect seamlessly!)
      {
        id: 'vest',
        label: 'Жилетка',
        strokeWidth: 2.9,
        shape: p(
          'M 144 156 Q 200 178 256 156 C 268 164 276 176 278 190 C 268 196 262 212 264 232 C 268 248 274 260 276 274 Q 200 294 124 274 C 126 260 132 248 136 232 C 138 212 132 196 122 190 C 124 176 132 164 144 156 Z'
        ),
      },
      {
        id: 'vest-hem',
        label: 'Обідок жилетки',
        strokeWidth: 2.1,
        shape: p('M 124 265 Q 200 284 276 265 L 276 278 Q 200 296 124 278 Z'),
      },
      {
        id: 'vest-collar',
        label: 'Комірець',
        strokeWidth: 2.1,
        shape: p('M 142 154 Q 200 174 258 154 L 254 166 Q 200 186 146 166 Z'),
      },
      {
        id: 'vest-placket',
        label: 'Планка жилетки',
        strokeWidth: 2.0,
        shape: p('M 192 244 L 208 244 L 208 283 Q 200 284 192 283 Z'),
      },
      { id: 'btn-1', label: 'Ґудзик', strokeWidth: 1.8, shape: c(200, 255, 5.5) },
      { id: 'btn-2', label: 'Ґудзик', strokeWidth: 1.8, shape: c(200, 272, 5.5) },

      // Round badger ears (cream outer rim + dark brown inner cup)
      { id: 'ear-l', label: 'Ліве вушко', strokeWidth: 2.6, shape: c(146, 86, 20.5) },
      { id: 'ear-l-in', label: 'Серединка вушка', strokeWidth: 1.9, shape: c(148, 89, 13.5) },
      { id: 'ear-r', label: 'Праве вушко', strokeWidth: 2.6, shape: c(254, 86, 20.5) },
      { id: 'ear-r-in', label: 'Серединка вушка', strokeWidth: 1.9, shape: c(252, 89, 13.5) },

      // Plush striped badger head
      {
        id: 'head',
        label: 'Голівка',
        strokeWidth: 3.0,
        shape: p(
          'M 132 146 C 122 132 126 112 136 100 C 142 74 168 62 200 62 C 232 62 258 74 264 100 C 274 112 278 132 268 146 C 254 168 228 176 200 176 C 172 176 146 168 132 146 Z'
        ),
      },

      // Graceful curved badger eye-stripes framing the eyes softly
      {
        id: 'stripe-l',
        label: 'Смужка',
        strokeWidth: 1.8,
        shape: p(
          'M 140 94 C 150 74 168 64 188 64 C 180 86 181 108 186 128 C 184 134 176 135 168 128 C 160 120 148 124 138 118 C 133 111 135 102 140 94 Z'
        ),
      },
      {
        id: 'stripe-r',
        label: 'Смужка',
        strokeWidth: 1.8,
        shape: p(
          'M 260 94 C 250 74 232 64 212 64 C 220 86 219 108 214 128 C 216 134 224 135 232 128 C 240 120 252 124 262 118 C 267 111 265 102 260 94 Z'
        ),
      },

      // Rosy cheeks & chunky rounded dark-brown nose
      { id: 'cheek-l', label: 'Щічка', strokeWidth: 1.15, shape: e(158, 136, 12.5, 8.5) },
      { id: 'cheek-r', label: 'Щічка', strokeWidth: 1.15, shape: e(242, 136, 12.5, 8.5) },
      {
        id: 'nose',
        label: 'Носик',
        strokeWidth: 2.2,
        shape: p('M 186 134 Q 200 124 214 134 Q 214 146 200 148 Q 186 146 186 134 Z'),
      },

      // Wooden serving plate
      {
        id: 'plate-rim',
        label: 'Край тарілочки',
        strokeWidth: 2.3,
        shape: p('M 144 232 C 144 249 170 258 200 258 C 230 258 256 249 256 232 L 256 228 L 144 228 Z'),
      },
      { id: 'plate-top', label: 'Тарілочка', strokeWidth: 2.2, shape: e(200, 229, 56, 12.5) },
      // Continuous cozy furry arms emerging from vest armholes & gripping the wooden plate edges
      {
        id: 'arm-l',
        label: 'Ліва лапка',
        strokeWidth: 2.8,
        shape: p(
          'M 122 186 C 109 202 105 227 114 242 C 122 254 140 256 155 248 C 162 244 166 236 163 230 C 160 223 151 222 144 225 C 138 227 136 220 138 204 Z'
        ),
      },
      {
        id: 'arm-r',
        label: 'Права лапка',
        strokeWidth: 2.8,
        shape: p(
          'M 278 186 C 291 202 295 227 286 242 C 278 254 260 256 245 248 C 238 244 234 236 237 230 C 240 223 249 222 256 225 C 262 227 264 220 262 204 Z'
        ),
      },

      // Strawberry shortcake slice
      {
        id: 'cake-side',
        label: 'Крем збоку',
        strokeWidth: 2.0,
        shape: p('M 229 190 L 236 194 L 236 228 L 228 233 Z'),
      },
      {
        id: 'cake-bot',
        label: 'Бісквіт',
        strokeWidth: 2.0,
        shape: p('M 168 220 L 229 214 L 229 231 L 168 235 Z'),
      },
      {
        id: 'cake-jam',
        label: 'Полуничний крем',
        strokeWidth: 1.8,
        shape: p('M 168 210 L 229 204 L 229 214 L 168 220 Z'),
      },
      {
        id: 'cake-top',
        label: 'Верх тортика',
        strokeWidth: 2.0,
        shape: p('M 168 197 L 230 191 L 229 204 L 168 210 Z'),
      },
      {
        id: 'cake-cream',
        label: 'Крем зверху',
        strokeWidth: 2.1,
        shape: p('M 166 197 L 207 180 L 236 192 L 229 196 L 167 202 Z'),
      },

      // Mint leaves & 3 plump tapered strawberries
      {
        id: 'cake-leaf',
        label: 'Листочок м’яти',
        strokeWidth: 1.7,
        shape: p(
          'M 210 186 C 216 174 226 171 230 175 C 228 182 220 188 212 189 Z M 214 188 C 224 182 233 182 236 187 C 232 192 222 194 214 191 Z'
        ),
      },
      {
        id: 'berry-2',
        label: 'Полуничка',
        strokeWidth: 1.9,
        shape: p(
          'M 201 171 C 206 175 209 182 206 187 C 203 190 197 190 195 186 C 193 181 196 174 201 171 Z'
        ),
      },
      {
        id: 'berry-1',
        label: 'Полуничка',
        strokeWidth: 1.9,
        shape: p(
          'M 181 180 C 188 181 196 187 196 193 C 195 197 188 198 182 194 C 177 190 177 183 181 180 Z'
        ),
      },
      {
        id: 'berry-3',
        label: 'Полуничка',
        strokeWidth: 1.9,
        shape: p(
          'M 220 180 C 224 183 224 190 219 194 C 213 197 207 196 206 192 C 207 186 213 181 220 180 Z'
        ),
      },
    ],
    groundShadows: [
      { shape: e(200, 355, 68, 6.0), fill: '#6B594B', stroke: 'none', opacity: 0.14 },
    ],
    details: [

      // Warm expressive eyes with dual catchlights
      { shape: c(175, 118, 6.7), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(173, 115.5, 2.2), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(177.2, 120, 0.9), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(225, 118, 6.7), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(223, 115.5, 2.2), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(227.2, 120, 0.9), fill: '#FFFFFF', stroke: 'none' },

      // Soft arched eyebrows
      { shape: p('M 167 106 Q 173 101 179 104 M 221 104 Q 227 101 233 106'), strokeWidth: 1.8 },

      // Nose highlight & broad warm smile with dimples
      { shape: p('M 193 132 Q 200 129 207 132'), stroke: '#FFFFFF', strokeWidth: 1.7, opacity: 0.85 },
      { shape: p('M 200 148 L 200 154'), strokeWidth: 1.8 },
      { shape: p('M 176 150 Q 189 164 200 155 Q 211 164 224 150'), strokeWidth: 2.1 },
      {
        shape: p('M 174 148 Q 175 152 178 153 M 222 153 Q 225 152 226 148 M 192 163 Q 200 166 208 163'),
        strokeWidth: 1.45,
      },

      // Badger whiskers (3 each side)
      {
        shape: p(
          'M 140 130 L 96 122 M 138 138 L 94 138 M 142 146 L 104 156 M 260 130 L 304 122 M 262 138 L 306 138 M 258 146 L 296 156'
        ),
        strokeWidth: 1.25,
        opacity: 0.72,
      },

      // Vest knit ribbing & braids (clipped to collar/hem/vest so plate, cake & arms cover them!)
      {
        shape: p('M 148 161 L 146 168 M 156 165 L 154 172 M 244 165 L 246 172 M 252 161 L 254 168'),
        strokeWidth: 1.2,
        opacity: 0.45,
        afterRegionId: 'vest-collar',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 136 268 L 136 279 M 152 271 L 152 282 M 168 273 L 168 284 M 184 275 L 184 285 M 216 275 L 216 285 M 232 273 L 232 284 M 248 271 L 248 282 M 264 268 L 264 279'
        ),
        strokeWidth: 1.2,
        opacity: 0.45,
        afterRegionId: 'vest-hem',
        clipToRegion: true,
      },

      // Armhole knit trim along shoulder curve where fuzzy arms emerge
      {
        shape: p('M 134 172 C 141 180 144 192 142 204 M 266 172 C 259 180 256 192 258 204'),
        strokeWidth: 1.45,
        opacity: 0.45,
        afterRegionId: 'vest',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 148 250 L 154 256 L 160 250 M 168 252 L 174 258 L 180 252 M 220 252 L 226 258 L 232 252 M 240 250 L 246 256 L 252 250 M 148 184 L 154 190 L 160 184 M 240 184 L 246 190 L 252 184'
        ),
        strokeWidth: 1.2,
        opacity: 0.4,
        afterRegionId: 'vest',
        clipToRegion: true,
      },

      // Button thread holes
      { shape: c(198, 255, 1.0), fill: '#5C4426', stroke: 'none' },
      { shape: c(202, 255, 1.0), fill: '#5C4426', stroke: 'none' },
      { shape: c(198, 272, 1.0), fill: '#5C4426', stroke: 'none' },
      { shape: c(202, 272, 1.0), fill: '#5C4426', stroke: 'none' },

      // Cake cream scallops & strawberry seed specks (reveal nicely when colored)
      {
        shape: p('M 168 216 Q 176 221 184 215 Q 194 220 202 214 Q 212 219 220 213 Q 225 216 229 212'),
        stroke: '#FFFFFF',
        strokeWidth: 1.6,
        opacity: 0.9,
      },
      { shape: c(184, 189, 0.85), fill: '#FFFFFF', stroke: 'none', opacity: 0.92 },
      { shape: c(190, 192, 0.85), fill: '#FFFFFF', stroke: 'none', opacity: 0.92 },
      { shape: c(200, 179, 0.85), fill: '#FFFFFF', stroke: 'none', opacity: 0.92 },
      { shape: c(203, 185, 0.85), fill: '#FFFFFF', stroke: 'none', opacity: 0.92 },
      { shape: c(212, 189, 0.85), fill: '#FFFFFF', stroke: 'none', opacity: 0.92 },
      { shape: c(217, 186, 0.85), fill: '#FFFFFF', stroke: 'none', opacity: 0.92 },

      // Wooden plate rim grain & gripping paw fingers on continuous arms
      {
        shape: p('M 162 245 Q 200 253 238 245'),
        strokeWidth: 1.1,
        opacity: 0.42,
        afterRegionId: 'plate-rim',
        clipToRegion: true,
      },
      {
        shape: p('M 149 232 L 161 231 M 148 238 L 161 237 M 239 231 L 251 232 M 239 237 L 252 238'),
        strokeWidth: 1.55,
      },

      // Crown & cheek fur flecks
      {
        shape: p('M 192 66 L 194 60 M 202 65 L 204 59 M 132 128 L 126 126 M 268 128 L 274 126'),
        strokeWidth: 1.25,
        opacity: 0.42,
      },

      // Planted foot claws sitting cleanly on toes
      {
        shape: p(
          'M 147 350 L 145 356 L 151 354 Z M 156 352 L 155 358 L 160 355 Z M 166 353 L 167 359 L 171 354 Z M 176 352 L 178 357 L 181 352 Z'
        ),
        fill: COLORING_OUTLINE_HEX,
        stroke: 'none',
      },
      {
        shape: p(
          'M 224 352 L 222 357 L 219 352 Z M 234 353 L 233 359 L 229 354 Z M 244 352 L 245 358 L 240 355 Z M 253 350 L 255 356 L 249 354 Z'
        ),
        fill: COLORING_OUTLINE_HEX,
        stroke: 'none',
      },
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
      {
        id: 'bg',
        label: 'Тло',
        strokeWidth: 1.4,
        shape: p(
          'M 118 76 C 88 82 64 112 66 146 C 50 176 52 214 68 242 C 62 278 82 314 112 332 C 140 354 176 364 212 362 C 252 362 290 350 314 324 C 338 298 346 258 336 222 C 350 186 346 144 326 114 C 318 76 292 48 258 46 C 236 30 200 30 176 48 C 148 44 128 56 118 76 Z'
        ),
      },
      {
        id: 'ground',
        label: 'Земля',
        strokeWidth: 1.5,
        shape: e(194, 349, 102, 13),
      },
      // Upturned fluffy tail
      {
        id: 'tail',
        label: 'Хвостик',
        strokeWidth: 2.4,
        shape: p('M 124 186 C 106 184 102 162 114 144 C 122 152 126 168 134 176 Z'),
      },
      {
        id: 'tail-tip',
        label: 'Пухнастий хвостик',
        strokeWidth: 1.5,
        shape: p('M 114 144 C 106 156 106 174 118 182 C 118 168 118 156 114 144 Z'),
      },
      // Far legs & hooves
      {
        id: 'leg-br',
        label: 'Задня ніжка',
        strokeWidth: 2.4,
        shape: p(
          'M 142 224 L 166 222 C 160 238 154 248 152 258 C 158 278 172 304 181 326 L 172 328 C 160 306 146 280 139 258 C 138 246 140 234 142 224 Z'
        ),
      },
      {
        id: 'hoof-br',
        label: 'Копитце',
        strokeWidth: 2.0,
        shape: p('M 172 326 L 182 324 L 189 337 C 185 340 177 340 174 337 Z'),
      },
      {
        id: 'leg-fr',
        label: 'Передня ніжка',
        strokeWidth: 2.4,
        shape: p(
          'M 234 226 L 252 224 C 250 264 252 302 258 334 L 248 336 C 242 302 238 264 234 226 Z'
        ),
      },
      {
        id: 'hoof-fr',
        label: 'Копитце',
        strokeWidth: 2.0,
        shape: p('M 248 334 L 259 332 L 266 346 C 261 349 253 349 249 345 Z'),
      },
      // Body, belly & chest
      {
        id: 'body',
        label: 'Тулуб',
        strokeWidth: 2.8,
        shape: p(
          'M 120 198 C 120 176 146 168 176 172 C 194 174 210 178 224 174 C 228 156 228 140 228 128 L 260 132 C 266 154 268 182 264 206 C 258 230 242 238 222 236 C 204 234 186 228 168 232 C 148 238 124 226 120 198 Z'
        ),
      },
      {
        id: 'belly',
        label: 'Животик',
        strokeWidth: 1.4,
        shape: p('M 164 230 C 180 220 204 220 218 226 C 216 236 196 239 164 230 Z'),
      },
      {
        id: 'chest',
        label: 'Грудка',
        strokeWidth: 1.4,
        shape: p('M 244 156 L 262 156 C 266 178 264 206 254 226 C 246 210 244 184 244 156 Z'),
      },
      // Near legs & hooves
      {
        id: 'leg-bl',
        label: 'Задня ніжка',
        strokeWidth: 2.5,
        shape: p(
          'M 122 204 C 134 212 148 222 152 232 C 146 248 134 260 126 274 C 122 296 122 318 124 336 L 114 336 C 110 316 109 292 114 270 C 118 250 118 228 122 204 Z'
        ),
      },
      {
        id: 'hoof-bl',
        label: 'Копитце',
        strokeWidth: 2.0,
        shape: p('M 114 334 L 125 334 L 130 349 C 125 351 117 351 114 348 Z'),
      },
      {
        id: 'leg-fl',
        label: 'Передня ніжка',
        strokeWidth: 2.5,
        shape: p(
          'M 212 222 C 222 226 232 226 238 222 C 232 258 232 302 238 344 L 228 345 C 220 302 216 260 212 222 Z'
        ),
      },
      {
        id: 'hoof-fl',
        label: 'Копитце',
        strokeWidth: 2.0,
        shape: p('M 227 343 L 239 342 L 245 357 C 240 360 232 360 228 356 Z'),
      },
      // Sky-blue satin ribbon bow
      {
        id: 'ribbon-band',
        label: 'Стрічка',
        strokeWidth: 2.2,
        shape: p('M 232 174 Q 252 184 268 177 L 268 188 Q 252 195 230 185 Z'),
      },
      {
        id: 'bow-tail-l',
        label: 'Край бантика',
        strokeWidth: 2.1,
        shape: p('M 228 182 L 198 194 L 208 198 L 205 208 L 232 188 Z'),
      },
      {
        id: 'bow-tail-r',
        label: 'Край бантика',
        strokeWidth: 2.1,
        shape: p('M 232 184 L 248 214 L 239 211 L 233 221 L 228 186 Z'),
      },
      {
        id: 'bow-l',
        label: 'Бантик',
        strokeWidth: 2.2,
        shape: p('M 228 177 C 216 154 202 152 204 166 C 206 176 216 183 228 182 Z'),
      },
      {
        id: 'bow-r',
        label: 'Бантик',
        strokeWidth: 2.2,
        shape: p('M 234 177 C 248 166 262 169 258 182 C 254 191 242 188 234 183 Z'),
      },
      {
        id: 'bow-knot',
        label: 'Вузлик',
        strokeWidth: 2.1,
        shape: e(232, 180, 6.2, 5.4),
      },
      // Tall expressive ears
      {
        id: 'ear-l',
        label: 'Ліве вушко',
        strokeWidth: 2.5,
        shape: p('M 224 108 C 204 104 186 86 186 71 C 198 67 218 80 232 100 Z'),
      },
      {
        id: 'ear-l-in',
        label: 'Серединка вушка',
        strokeWidth: 1.6,
        shape: p('M 222 104 C 206 100 194 87 193 76 C 203 75 216 84 226 98 Z'),
      },
      {
        id: 'ear-r',
        label: 'Праве вушко',
        strokeWidth: 2.5,
        shape: p('M 262 94 C 266 70 285 52 298 52 C 300 68 291 90 276 102 Z'),
      },
      {
        id: 'ear-r-in',
        label: 'Серединка вушка',
        strokeWidth: 1.6,
        shape: p('M 266 92 C 272 74 284 61 293 61 C 293 73 286 88 275 96 Z'),
      },
      // Head, muzzle, cheek & nose
      {
        id: 'head',
        label: 'Голівка',
        strokeWidth: 2.8,
        shape: p(
          'M 224 106 C 232 88 258 84 274 96 C 282 106 284 118 288 128 C 294 136 294 146 288 152 C 278 160 258 162 242 154 C 228 146 222 128 224 106 Z'
        ),
      },
      {
        id: 'muzzle',
        label: 'Щічки',
        strokeWidth: 0.9,
        shape: p(
          'M 256 142 C 258 131 268 127 278 128 C 288 130 292 138 289 147 C 284 156 268 158 260 154 C 256 151 255 147 256 142 Z'
        ),
      },
      {
        id: 'cheek',
        label: 'Щічка',
        strokeWidth: 1.0,
        shape: e(242, 136, 9.6, 6.0),
      },
      {
        id: 'nose',
        label: 'Носик',
        strokeWidth: 2.0,
        shape: p('M 274 140 Q 282 134 290 139 Q 290 148 282 150 Q 274 148 274 140 Z'),
      },
    ],
    groundShadows: [
      { shape: e(194, 351, 80, 6.5), fill: '#6B594B', stroke: 'none', opacity: 0.14 },
    ],
    details: [

      // Near eye with dual catchlights
      { shape: c(250, 120, 6.7), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(248, 117.5, 2.3), fill: '#FFFFFF', stroke: 'none' },
      { shape: c(252.2, 122, 0.9), fill: '#FFFFFF', stroke: 'none' },
      // Far eye peeking from profile
      { shape: e(281, 117, 2.9, 4.9), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(280.2, 115.2, 1.2), fill: '#FFFFFF', stroke: 'none' },
      // Delicate doe eyelashes & soft eyebrow
      {
        shape: p('M 242 118 Q 249 111 257 116 M 243 116 L 238 113 M 246 114 L 243 110'),
        strokeWidth: 1.55,
      },
      {
        shape: p('M 277 114 Q 281 110 284 112 M 283 113 L 286 110'),
        strokeWidth: 1.45,
      },
      {
        shape: p('M 245 105 Q 251 101 257 104'),
        strokeWidth: 1.25,
        opacity: 0.65,
      },
      // Glossy nose shine & gentle smile
      {
        shape: p('M 278 139 Q 282 137 286 139'),
        stroke: '#FFFFFF',
        strokeWidth: 1.4,
        opacity: 0.85,
      },
      { shape: p('M 264 150 Q 275 157 286 149'), strokeWidth: 1.9 },
      { shape: p('M 262 148 Q 263 151 266 152'), strokeWidth: 1.3 },
      // Satin bow creases
      {
        shape: p('M 218 175 L 210 166 M 244 179 L 252 177 M 225 186 L 214 194 M 234 190 L 238 202'),
        strokeWidth: 1.3,
        opacity: 0.48,
      },
      // Hoof shine lines
      {
        shape: p('M 117 338 L 119 346 M 177 329 L 180 336 M 232 346 L 234 354 M 253 337 L 256 344'),
        stroke: '#FFFFFF',
        strokeWidth: 1.25,
        opacity: 0.72,
      },
      // Ankle dewclaws
      {
        shape: p('M 114 328 L 110 332 M 172 321 L 169 325 M 228 336 L 224 340 M 248 328 L 244 332'),
        strokeWidth: 1.7,
      },
      // Inner ear folds
      {
        shape: p('M 214 96 L 201 85 M 274 88 L 284 72'),
        stroke: '#C98F93',
        strokeWidth: 1.2,
        opacity: 0.7,
      },
      // Magic white fawn spots along back, rump & shoulder (revealed once colored)
      { shape: e(136, 190, 4.2, 3.0), fill: '#FFFFFF', stroke: 'none', opacity: 0.94 },
      { shape: e(149, 184, 4.6, 3.2), fill: '#FFFFFF', stroke: 'none', opacity: 0.94 },
      { shape: e(164, 180, 4.8, 3.3), fill: '#FFFFFF', stroke: 'none', opacity: 0.94 },
      { shape: e(180, 182, 4.5, 3.0), fill: '#FFFFFF', stroke: 'none', opacity: 0.94 },
      { shape: e(196, 186, 4.0, 2.8), fill: '#FFFFFF', stroke: 'none', opacity: 0.94 },
      { shape: e(142, 204, 4.0, 2.9), fill: '#FFFFFF', stroke: 'none', opacity: 0.94 },
      { shape: e(157, 198, 4.6, 3.1), fill: '#FFFFFF', stroke: 'none', opacity: 0.94 },
      { shape: e(173, 196, 4.8, 3.2), fill: '#FFFFFF', stroke: 'none', opacity: 0.94 },
      { shape: e(189, 200, 4.2, 2.9), fill: '#FFFFFF', stroke: 'none', opacity: 0.94 },
      { shape: e(204, 198, 3.8, 2.7), fill: '#FFFFFF', stroke: 'none', opacity: 0.94 },
      { shape: e(215, 208, 3.6, 2.6), fill: '#FFFFFF', stroke: 'none', opacity: 0.94 },
      { shape: e(150, 214, 3.8, 2.7), fill: '#FFFFFF', stroke: 'none', opacity: 0.94 },
      { shape: e(166, 212, 4.2, 2.8), fill: '#FFFFFF', stroke: 'none', opacity: 0.94 },
      { shape: e(182, 212, 3.5, 2.5), fill: '#FFFFFF', stroke: 'none', opacity: 0.94 },
      { shape: e(198, 212, 3.4, 2.4), fill: '#FFFFFF', stroke: 'none', opacity: 0.94 },
      { shape: e(207, 219, 3.0, 2.2), fill: '#FFFFFF', stroke: 'none', opacity: 0.94 },
      { shape: c(130, 204, 2.8), fill: '#FFFFFF', stroke: 'none', opacity: 0.94 },
      // Forehead speckles
      { shape: c(246, 98, 1.8), fill: '#FFFFFF', stroke: 'none', opacity: 0.94 },
      { shape: c(254, 96, 1.7), fill: '#FFFFFF', stroke: 'none', opacity: 0.94 },
      { shape: c(260, 102, 1.7), fill: '#FFFFFF', stroke: 'none', opacity: 0.94 },
      { shape: c(252, 104, 1.4), fill: '#FFFFFF', stroke: 'none', opacity: 0.94 },
    ],
  },
];

export const COTTAGE_COLORING_PAGES: ReadonlyArray<ColoringPageDefinition> = [
  /* -------------------------------------------------------------------------
   * ХАТИНКА ЗАЙЧИКА (cottage-bunny) — детальна версія за cottages/bunny.webp
   * (без самого зайчика: він накладається автоматично з розмальовки зайчика)
   * ------------------------------------------------------------------------- */
  {
    id: 'cottage-bunny',
    kind: 'cottage',
    animalId: 'bunny',
    title: 'Хатинка зайчика',
    referenceImageUrl: '/src/assets/images/cottages/bunny.webp',
    viewBox: '0 0 400 400',
    ownerOverlay: {
      animalId: 'bunny',
      x: 316,
      bottomY: 322,
      scale: 0.302,
      ownerCenterX: 200,
      ownerBottomY: 366,
    },
    regions: [
      /* --- 1. FLUFFY SKY CLOUDS --- */
      {
        id: 'cloud-left',
        label: 'Ліва хмарка',
        strokeWidth: 1.4,
        shape: p(
          'M 42 106 C 32 106 30 92 40 84 C 38 72 48 64 58 66 C 62 50 78 40 94 46 C 102 38 118 42 122 54 C 134 52 146 60 146 72 C 156 78 156 96 144 102 C 130 108 66 108 42 106 Z'
        ),
      },
      {
        id: 'cloud-right',
        label: 'Права хмарка',
        strokeWidth: 1.4,
        shape: p(
          'M 186 58 C 174 58 172 42 184 34 C 186 20 198 14 210 18 C 216 6 232 0 248 0 L 296 0 C 296 16 286 30 272 36 C 266 48 250 56 234 54 C 222 60 202 60 186 58 Z'
        ),
      },

      /* --- 2. DISTANT HORIZON, HILLS & STREAM --- */
      {
        id: 'horizon-ridge',
        label: 'Далекий пагорб',
        strokeWidth: 1.2,
        shape: p('M 70 128 Q 108 116 156 126 L 156 146 L 70 146 Z'),
      },
      {
        id: 'hills-far',
        label: 'Далекі луги',
        strokeWidth: 1.4,
        shape: p('M 48 134 C 82 126 118 130 158 128 L 158 182 L 48 182 Z'),
      },
      {
        id: 'stream',
        label: 'Річечка',
        strokeWidth: 1.4,
        shape: p(
          'M 118 134 C 128 138 134 142 120 146 C 102 151 94 155 110 158 C 126 162 126 166 102 171 C 88 174 78 176 74 179 L 90 183 C 102 176 130 172 138 165 C 144 159 124 156 114 153 C 106 150 120 148 130 144 C 138 140 132 136 122 132 Z'
        ),
      },

      /* --- 3. BACKGROUND TREES (SCALLOPED FLUFFY CANOPIES) --- */
      {
        id: 'tree-m-canopy-1',
        label: 'Крона дерева біля хатки',
        strokeWidth: 1.8,
        shape: p(
          'M 124 162 Q 114 152 120 140 Q 112 126 126 118 Q 124 104 138 98 Q 144 86 158 88 Q 168 78 182 86 Q 196 84 202 96 Q 214 102 208 118 Q 216 132 202 146 L 126 164 Z'
        ),
      },
      {
        id: 'tree-l-trunk',
        label: 'Стовбур дерева',
        strokeWidth: 2.0,
        shape: p('M 34 128 L 48 128 Q 50 152 58 172 L 22 174 Q 30 152 34 128 Z'),
      },
      {
        id: 'tree-l-canopy-1',
        label: 'Крона великого дерева',
        strokeWidth: 2.0,
        shape: p(
          'M 0 64 Q 14 58 24 70 Q 34 56 48 64 Q 60 58 66 74 Q 82 78 82 94 Q 92 106 84 120 Q 86 134 72 138 Q 62 150 48 144 Q 34 152 20 144 Q 8 150 0 140 Z'
        ),
      },
      {
        id: 'tree-l-bush-1',
        label: 'Кущик під деревом',
        strokeWidth: 1.7,
        shape: p(
          'M 0 142 Q 16 138 24 152 Q 36 146 46 156 Q 60 152 68 164 Q 82 162 92 176 L 0 182 Z'
        ),
      },

      /* --- 4. SUNNY MEADOW & SOFTLY TAPERED WINDING PATH --- */
      {
        id: 'meadow-mid',
        label: 'Сонячна галявина',
        strokeWidth: 1.6,
        shape: p(
          'M 0 174 C 46 166 100 168 156 176 L 150 212 C 102 232 52 268 0 302 Z'
        ),
      },
      {
        id: 'meadow-slope-left',
        label: 'Схил біля стежки',
        strokeWidth: 1.6,
        shape: p(
          'M 70 222 C 98 202 128 182 158 170 L 180 214 L 116 286 L 66 276 Z'
        ),
      },
      {
        id: 'path',
        label: 'Стежка',
        strokeWidth: 1.7,
        shape: p(
          'M 74 186 C 64 198 44 216 32 238 C 14 270 10 314 38 352 C 56 376 72 390 84 400 L 400 400 L 400 326 L 236 302 L 112 288 C 76 268 68 238 78 212 C 84 196 86 186 80 184 C 77 183 75 184 74 186 Z'
        ),
      },

      /* --- 5. GRASSY ROOF HILL --- */
      {
        id: 'roof-hill',
        label: 'Трав’яний дах',
        strokeWidth: 2.1,
        shape: p(
          'M 134 156 C 170 124 216 88 268 62 C 314 38 358 26 400 22 L 400 156 C 358 124 318 98 282 92 C 234 96 186 126 134 162 Z'
        ),
      },

      /* --- 6. THATCH ROOF (WITH COZY RAGGED STRAW EAVE EDGE) --- */
      {
        id: 'thatch',
        label: 'Солом’яна стріха',
        strokeWidth: 2.4,
        shape: p(
          'M 126 173 C 166 132 226 92 282 88 C 322 86 362 110 400 152 L 400 190 L 388 178 L 382 182 L 368 164 L 360 168 L 346 150 L 336 154 L 320 138 L 310 140 L 296 128 L 284 130 L 272 126 L 260 131 L 246 130 L 234 137 L 220 138 L 208 147 L 194 149 L 182 158 L 168 160 L 156 170 L 144 173 L 134 184 Z'
        ),
      },
      {
        id: 'eave-shadow',
        label: 'Балка під стріхою',
        strokeWidth: 1.9,
        shape: p(
          'M 176 170 C 218 140 256 126 286 124 C 324 124 358 144 394 176 L 390 190 C 354 158 322 140 286 140 C 254 140 220 154 184 182 Z'
        ),
      },

      /* --- 7. COTTAGE WALLS & STONEWORK --- */
      {
        id: 'wall-main',
        label: 'Стіна хатинки',
        strokeWidth: 2.3,
        shape: p(
          'M 152 178 C 194 144 246 128 286 128 C 324 128 360 150 388 182 L 388 312 L 152 312 Z'
        ),
      },
      {
        id: 'wall-right',
        label: 'Права кам’яна стіна',
        strokeWidth: 2.2,
        shape: p('M 358 176 L 400 176 L 400 314 L 358 314 Z'),
      },

      /* Facade limestone blocks around the door arch & right wall */
      { id: 'stone-r-1', label: 'Камінь стіни', strokeWidth: 1.4, shape: p('M 366 196 C 378 194 394 196 400 198 L 400 220 L 368 220 Z') },
      { id: 'stone-r-2', label: 'Камінь стіни', strokeWidth: 1.4, shape: p('M 364 224 L 400 222 L 400 244 L 364 244 Z') },
      { id: 'stone-r-3', label: 'Камінь стіни', strokeWidth: 1.4, shape: p('M 360 248 L 394 248 L 394 268 L 360 268 Z') },
      { id: 'stone-r-4', label: 'Камінь стіни', strokeWidth: 1.4, shape: p('M 362 272 L 400 272 L 400 292 L 362 292 Z') },
      { id: 'stone-a-1', label: 'Камінь біля дверей', strokeWidth: 1.3, shape: p('M 234 176 Q 246 172 254 178 L 248 194 Q 238 196 232 190 Z') },
      { id: 'stone-a-2', label: 'Камінь біля дверей', strokeWidth: 1.3, shape: p('M 228 198 Q 236 196 244 202 L 240 220 Q 230 222 224 214 Z') },
      { id: 'stone-a-3', label: 'Камінь біля дверей', strokeWidth: 1.3, shape: p('M 228 232 L 240 232 L 242 256 L 228 258 Z') },
      { id: 'stone-a-4', label: 'Камінь біля дверей', strokeWidth: 1.3, shape: p('M 230 264 L 244 262 L 248 286 L 232 288 Z') },
      { id: 'stone-a-5', label: 'Камінь біля дверей', strokeWidth: 1.3, shape: p('M 346 170 Q 358 168 364 178 L 358 194 Q 348 194 344 184 Z') },
      { id: 'stone-a-6', label: 'Камінь біля дверей', strokeWidth: 1.3, shape: p('M 348 202 Q 360 200 364 214 L 356 226 Q 346 224 344 214 Z') },

      /* Left mossy stone retaining wall boulders sloping down hill */
      { id: 'stone-l-1', label: 'Валун', strokeWidth: 1.8, shape: p('M 122 222 C 134 210 156 212 166 226 C 166 240 150 248 134 246 C 122 244 118 232 122 222 Z') },
      { id: 'stone-l-2', label: 'Валун', strokeWidth: 1.8, shape: p('M 86 248 C 96 234 118 232 132 244 C 136 258 122 272 104 274 C 88 274 78 262 86 248 Z') },
      { id: 'stone-l-3', label: 'Валун', strokeWidth: 1.7, shape: p('M 126 250 C 138 242 154 244 162 256 C 160 268 144 276 130 272 C 120 268 118 258 126 250 Z') },
      { id: 'stone-l-4', label: 'Камінь', strokeWidth: 1.6, shape: p('M 108 268 C 118 262 134 264 140 274 C 136 286 118 288 106 282 Z') },
      { id: 'stone-l-5', label: 'Камінь', strokeWidth: 1.6, shape: p('M 80 268 C 88 262 102 264 106 274 C 102 284 86 286 78 280 Z') },
      { id: 'stone-l-6', label: 'Камінь', strokeWidth: 1.5, shape: p('M 142 204 C 150 198 164 200 170 210 C 168 220 154 224 144 218 Z') },

      /* --- 8. WOODEN SUPPORT CORBEL BEAMS --- */
      {
        id: 'corbel-l',
        label: 'Ліва дерев’яна балка',
        strokeWidth: 2.2,
        shape: p('M 222 134 L 246 130 L 246 196 L 234 196 C 234 172 230 156 218 146 Z'),
      },
      {
        id: 'corbel-c',
        label: 'Середня балка',
        strokeWidth: 2.1,
        shape: p('M 272 122 L 288 122 L 288 139 L 272 139 Z'),
      },
      {
        id: 'corbel-r',
        label: 'Права дерев’яна балка',
        strokeWidth: 2.2,
        shape: p('M 326 138 L 350 144 C 344 156 340 172 340 196 L 330 196 L 330 158 Z'),
      },

      /* --- 9. ROUND WINDOW (LEFT) --- */
      { id: 'window-frame', label: 'Рама вікна', strokeWidth: 2.4, shape: c(203, 212, 27) },
      { id: 'window-inner-ring', label: 'Внутрішня рама вікна', strokeWidth: 1.8, shape: c(203, 212, 22) },
      { id: 'window-pane-tl', label: 'Шибка', strokeWidth: 1.0, shape: p('M 183 212 A 20 20 0 0 1 203 192 L 203 212 Z') },
      { id: 'window-pane-tr', label: 'Шибка', strokeWidth: 1.0, shape: p('M 203 192 A 20 20 0 0 1 223 212 L 203 212 Z') },
      { id: 'window-pane-bl', label: 'Шибка', strokeWidth: 1.0, shape: p('M 183 212 L 203 212 L 203 232 A 20 20 0 0 1 183 212 Z') },
      { id: 'window-pane-br', label: 'Шибка', strokeWidth: 1.0, shape: p('M 203 212 L 223 212 A 20 20 0 0 1 203 232 Z') },
      {
        id: 'curtain-l',
        label: 'Ліва фіранка',
        strokeWidth: 1.3,
        shape: p('M 192 195 Q 197 205 194 214 Q 196 221 189 227 A 20 20 0 0 1 183 212 A 20 20 0 0 1 192 195 Z'),
      },
      {
        id: 'curtain-r',
        label: 'Права фіранка',
        strokeWidth: 1.3,
        shape: p('M 214 195 Q 209 205 212 214 Q 210 221 217 227 A 20 20 0 0 0 223 212 A 20 20 0 0 0 214 195 Z'),
      },

      /* --- 10. GRAND ROUND WOODEN DOOR (CENTER-RIGHT) --- */
      {
        id: 'door-frame',
        label: 'Рама дверей',
        strokeWidth: 2.7,
        shape: p('M 239 306 L 239 236 C 239 186 266 154 299 154 C 332 154 358 186 358 236 L 358 306 Z'),
      },
      {
        id: 'door-inner-trim',
        label: 'Внутрішній обідок дверей',
        strokeWidth: 1.9,
        shape: p('M 248 306 L 248 236 C 248 192 271 164 299 164 C 327 164 349 192 349 236 L 349 306 Z'),
      },
      /* 6 vertical wooden door planks */
      { id: 'plank-1', label: 'Дошка дверей', strokeWidth: 1.4, shape: p('M 250 306 L 250 232 C 250 208 256 190 266 179 L 266 306 Z') },
      { id: 'plank-2', label: 'Дошка дверей', strokeWidth: 1.4, shape: p('M 266 306 L 266 179 C 271 173 277 169 283 167 L 283 306 Z') },
      { id: 'plank-3', label: 'Дошка дверей', strokeWidth: 1.4, shape: p('M 283 306 L 283 167 C 288 165 294 164 299 164 L 299 306 Z') },
      { id: 'plank-4', label: 'Дошка дверей', strokeWidth: 1.4, shape: p('M 299 306 L 299 164 C 305 164 310 165 316 167 L 316 306 Z') },
      { id: 'plank-5', label: 'Дошка дверей', strokeWidth: 1.4, shape: p('M 316 306 L 316 167 C 322 169 327 173 332 179 L 332 306 Z') },
      { id: 'plank-6', label: 'Дошка дверей', strokeWidth: 1.4, shape: p('M 332 306 L 332 179 C 342 190 347 208 347 232 L 347 306 Z') },

      /* Door round porthole window */
      { id: 'porthole-frame', label: 'Рама віконця дверей', strokeWidth: 2.0, shape: c(293, 206, 12.5) },
      { id: 'porthole-pane-tl', label: 'Скло віконця', strokeWidth: 0.9, shape: p('M 284 206 A 9 9 0 0 1 293 197 L 293 206 Z') },
      { id: 'porthole-pane-tr', label: 'Скло віконця', strokeWidth: 0.9, shape: p('M 293 197 A 9 9 0 0 1 302 206 L 293 206 Z') },
      { id: 'porthole-pane-bl', label: 'Скло віконця', strokeWidth: 0.9, shape: p('M 284 206 L 293 206 L 293 215 A 9 9 0 0 1 284 206 Z') },
      { id: 'porthole-pane-br', label: 'Скло віконця', strokeWidth: 0.9, shape: p('M 293 206 L 302 206 A 9 9 0 0 1 293 215 Z') },

      /* Door hardware */
      { id: 'keyhole-plate', label: 'Замкова накладка', strokeWidth: 1.5, shape: p('M 251 226 C 254 222 258 222 259 226 L 259 246 C 258 250 254 250 251 246 Z') },
      { id: 'door-knob-l', label: 'Ліва ручка дверей', strokeWidth: 1.5, shape: c(255, 232, 3.6) },
      { id: 'door-knob-c', label: 'Ручка дверей', strokeWidth: 1.7, shape: c(288, 236, 5.2) },
      {
        id: 'hinge-strap',
        label: 'Металева завіса',
        strokeWidth: 1.5,
        shape: p('M 318 212 C 322 208 326 210 330 210 L 347 210 L 347 216 L 330 216 C 326 216 322 218 318 214 Z'),
      },

      /* --- 11. DOORSTEP FLAGSTONES (EXTENDED UNDER BUNNY) & STEPPING STONES --- */
      { id: 'flagstone-1', label: 'Кам’яна плита', strokeWidth: 1.5, shape: p('M 218 312 Q 230 307 244 309 L 252 318 L 220 321 Z') },
      { id: 'flagstone-2', label: 'Кам’яна плита', strokeWidth: 1.5, shape: p('M 244 308 L 274 306 L 278 318 L 254 318 Z') },
      { id: 'flagstone-3', label: 'Кам’яна плита', strokeWidth: 1.5, shape: p('M 276 306 L 310 307 L 312 319 L 280 318 Z') },
      { id: 'flagstone-7', label: 'Кам’яна плита', strokeWidth: 1.5, shape: p('M 312 308 L 344 309 L 344 323 L 312 321 Z') },
      { id: 'flagstone-4', label: 'Кам’яна плита', strokeWidth: 1.5, shape: p('M 209 324 L 241 322 L 244 334 L 213 336 Z') },
      { id: 'flagstone-5', label: 'Кам’яна плита', strokeWidth: 1.5, shape: p('M 244 322 L 277 321 L 279 334 L 246 335 Z') },
      { id: 'flagstone-6', label: 'Кам’яна плита', strokeWidth: 1.5, shape: p('M 280 321 L 314 322 L 312 337 L 280 335 Z') },
      { id: 'stepping-1', label: 'Камінець на стежці', strokeWidth: 1.6, shape: e(258, 348, 18, 6.2) },
      { id: 'stepping-2', label: 'Камінець на стежці', strokeWidth: 1.5, shape: e(262, 372, 14, 5.2) },
      { id: 'pebble-1', label: 'Камінчик', strokeWidth: 1.3, shape: e(184, 338, 6, 3) },
      { id: 'pebble-2', label: 'Камінчик', strokeWidth: 1.3, shape: e(182, 374, 8, 3.5) },
      { id: 'pebble-3', label: 'Камінчик', strokeWidth: 1.3, shape: e(286, 358, 5, 2.6) },

      /* --- 12. CLIMBING ROSE VINE (LUSH SCALLOPED LEAVES & ROSES) & IVY --- */
      {
        id: 'vine-window-foliage',
        label: 'Листя троянд',
        strokeWidth: 1.5,
        shape: p(
          'M 150 250 L 140 242 Q 148 232 142 224 Q 152 216 146 204 Q 156 196 154 184 Q 166 178 170 166 Q 184 166 194 156 Q 204 164 216 164 Q 224 172 218 182 Q 206 188 194 182 Q 182 190 176 198 Q 168 206 172 218 Q 166 228 176 238 Q 184 244 190 256 Q 178 264 164 260 Q 152 262 150 250 Z'
        ),
      },
      { id: 'rose-1', label: 'Троянда', strokeWidth: 1.2, shape: p('M 194 166 Q 199 165 200 170 Q 204 173 200 177 Q 196 180 192 177 Q 187 176 188 171 Q 189 166 194 166 Z') },
      { id: 'rose-2', label: 'Троянда', strokeWidth: 1.2, shape: p('M 174 174 Q 180 173 181 178 Q 185 182 180 186 Q 176 189 172 186 Q 167 184 168 179 Q 169 174 174 174 Z') },
      { id: 'rose-3', label: 'Троянда', strokeWidth: 1.2, shape: p('M 161 193 Q 166 191 168 196 Q 171 200 166 204 Q 162 206 158 203 Q 154 201 155 196 Q 156 192 161 193 Z') },
      { id: 'rose-4', label: 'Троянда', strokeWidth: 1.2, shape: p('M 172 209 Q 177 208 178 213 Q 181 217 177 220 Q 172 222 168 219 Q 165 216 167 212 Q 168 208 172 209 Z') },
      { id: 'rose-5', label: 'Троянда', strokeWidth: 1.2, shape: p('M 154 220 Q 159 218 160 223 Q 163 227 159 230 Q 154 232 150 229 Q 147 226 149 222 Q 150 219 154 220 Z') },
      { id: 'rose-6', label: 'Троянда', strokeWidth: 1.2, shape: p('M 174 238 Q 179 237 180 242 Q 183 246 179 249 Q 174 251 170 248 Q 167 245 169 241 Q 170 237 174 238 Z') },
      { id: 'rose-7', label: 'Троянда', strokeWidth: 1.2, shape: p('M 188 245 Q 192 244 193 248 Q 196 252 192 255 Q 188 256 184 254 Q 181 251 183 248 Q 184 244 188 245 Z') },

      /* Pointed climbing ivy leaves on right stone wall */
      {
        id: 'ivy-right',
        label: 'Плющ на стіні',
        strokeWidth: 1.5,
        shape: p(
          'M 372 168 L 380 172 L 388 164 L 396 172 L 400 170 L 400 256 L 390 252 L 380 262 L 372 248 L 360 244 L 366 230 L 356 220 L 366 208 L 358 194 L 368 184 Z'
        ),
      },

      /* --- 13. ROW OF TERRACOTTA FLOWERPOTS (LEFT) --- */
      /* Pot 1: Far-left greens */
      { id: 'herb-1-foliage', label: 'Зелень у горщику', strokeWidth: 1.4, shape: p('M 106 282 L 102 272 L 109 272 L 112 260 L 119 266 L 126 258 L 128 270 L 134 274 L 130 282 Z') },
      { id: 'pot-1-body', label: 'Горщик', strokeWidth: 1.9, shape: p('M 108 282 L 128 282 L 125 304 L 111 304 Z') },
      { id: 'pot-1-rim', label: 'Обідок горщика', strokeWidth: 1.9, shape: r(106, 278, 24, 6, 2) },

      /* Pot 2: Big Carrot Pot with lush feathery carrot tops & clearly visible plump carrots! */
      {
        id: 'carrot-tops',
        label: 'Бадилля моркви',
        strokeWidth: 1.5,
        shape: p(
          'M 118 274 L 112 262 L 120 260 L 118 246 L 127 252 L 132 238 L 139 248 L 146 236 L 150 249 L 160 241 L 158 255 L 168 254 L 162 265 L 166 274 Z'
        ),
      },
      { id: 'carrot-1', label: 'Морквинка', strokeWidth: 1.5, shape: p('M 126 282 C 125 268 134 267 135 282 Z') },
      { id: 'carrot-2', label: 'Морквинка', strokeWidth: 1.5, shape: p('M 134 282 C 133 264 143 264 143 282 Z') },
      { id: 'carrot-3', label: 'Морквинка', strokeWidth: 1.5, shape: p('M 142 282 C 143 266 151 266 152 282 Z') },
      { id: 'carrot-4', label: 'Морквинка', strokeWidth: 1.5, shape: p('M 150 282 C 151 268 159 269 158 282 Z') },
      { id: 'pot-2-body', label: 'Горщик із морквою', strokeWidth: 2.0, shape: p('M 126 284 L 158 284 L 154 314 L 130 314 Z') },
      { id: 'pot-2-rim', label: 'Обідок горщика', strokeWidth: 2.0, shape: r(123, 279, 38, 7, 2) },

      /* Pot 3: Small leafy herb pot */
      { id: 'herb-3-foliage', label: 'Листя у горщику', strokeWidth: 1.4, shape: p('M 156 294 L 152 282 L 158 280 L 162 270 L 167 278 L 173 272 L 174 282 L 180 286 L 176 294 Z') },
      { id: 'pot-3-body', label: 'Горщик', strokeWidth: 1.9, shape: p('M 157 294 L 175 294 L 172 316 L 160 316 Z') },
      { id: 'pot-3-rim', label: 'Обідок горщика', strokeWidth: 1.9, shape: r(155, 290, 22, 6, 2) },

      /* Pot 4: Medium basil/mint pot */
      { id: 'herb-4-foliage', label: 'М’ята у горщику', strokeWidth: 1.4, shape: p('M 174 300 Q 168 290 176 284 Q 178 274 188 280 Q 196 274 200 284 Q 208 290 200 300 Z') },
      { id: 'pot-4-body', label: 'Горщик', strokeWidth: 1.9, shape: p('M 175 300 L 199 300 L 195 322 L 179 322 Z') },
      { id: 'pot-4-rim', label: 'Обідок горщика', strokeWidth: 1.9, shape: r(173, 296, 28, 6, 2) },

      /* Pot 5: Big Geranium Pot with ruffled flower puffs */
      { id: 'herb-5-foliage', label: 'Листя герані', strokeWidth: 1.5, shape: p('M 196 282 Q 188 274 196 266 Q 198 256 212 260 Q 224 256 228 266 Q 236 274 228 282 Z') },
      { id: 'geranium-1', label: 'Квітка герані', strokeWidth: 1.3, shape: p('M 204 249 Q 209 248 210 253 Q 214 256 209 260 Q 205 263 200 260 Q 196 257 199 252 Q 200 248 204 249 Z') },
      { id: 'geranium-2', label: 'Квітка герані', strokeWidth: 1.3, shape: p('M 216 244 Q 222 243 223 249 Q 227 253 222 257 Q 217 260 212 257 Q 207 253 210 248 Q 212 243 216 244 Z') },
      { id: 'geranium-3', label: 'Квітка герані', strokeWidth: 1.3, shape: p('M 226 252 Q 231 251 232 256 Q 236 260 231 263 Q 226 266 222 262 Q 218 259 221 255 Q 222 251 226 252 Z') },
      { id: 'geranium-4', label: 'Квітка герані', strokeWidth: 1.3, shape: p('M 199 260 Q 204 259 205 264 Q 208 268 204 271 Q 199 273 195 270 Q 191 267 194 263 Q 195 259 199 260 Z') },
      { id: 'pot-5-body', label: 'Горщик із геранню', strokeWidth: 2.0, shape: p('M 198 284 L 228 284 L 224 310 L 202 310 Z') },
      { id: 'pot-5-rim', label: 'Обідок горщика', strokeWidth: 2.0, shape: r(195, 279, 36, 7, 2) },

      /* Pot 6: Tiny doorstep herb pot */
      { id: 'herb-6-foliage', label: 'Маленький кущик', strokeWidth: 1.3, shape: p('M 232 298 L 230 288 L 236 287 L 239 278 L 243 287 L 248 286 L 246 298 Z') },
      { id: 'pot-6-body', label: 'Маленький горщик', strokeWidth: 1.7, shape: p('M 233 298 L 245 298 L 243 310 L 235 310 Z') },
      { id: 'pot-6-rim', label: 'Обідок горщика', strokeWidth: 1.7, shape: r(231, 295, 16, 4.5, 1.5) },

      /* Right large herb pot with tall rosemary sprigs */
      {
        id: 'herb-r-foliage',
        label: 'Трави у правому горщику',
        strokeWidth: 1.5,
        shape: p(
          'M 352 296 L 346 276 L 356 278 L 352 256 L 362 264 L 366 246 L 374 260 L 382 244 L 386 262 L 396 250 L 396 268 L 400 264 L 400 296 Z'
        ),
      },
      { id: 'pot-r-body', label: 'Великий правий горщик', strokeWidth: 2.1, shape: p('M 354 298 L 400 298 L 400 330 L 362 330 Z') },
      { id: 'pot-r-rim', label: 'Обідок правого горщика', strokeWidth: 2.1, shape: r(350, 292, 50, 8, 2.5) },

      /* --- 14. LANTERNS & WICKER HARVEST BASKET --- */
      { id: 'lantern-l-cap', label: 'Дашок ліхтарика', strokeWidth: 1.7, shape: p('M 296 331 L 305 323 L 314 331 Z') },
      { id: 'lantern-l-glass', label: 'Скло ліхтарика', strokeWidth: 1.6, shape: r(298, 331, 14, 18, 1.5) },
      { id: 'lantern-l-flame', label: 'Вогник ліхтарика', strokeWidth: 1.1, shape: p('M 305 337 C 308 340 308 345 305 346 C 302 345 302 340 305 337 Z') },
      { id: 'lantern-l-base', label: 'Підставка ліхтарика', strokeWidth: 1.7, shape: r(296, 349, 18, 4.5, 1.5) },

      { id: 'basket-handle', label: 'Ручка кошика', strokeWidth: 2.3, shape: p('M 326 330 C 326 306 364 306 364 330 L 360 330 C 360 311 330 311 330 330 Z') },
      { id: 'basket-greens', label: 'Зелень у кошику', strokeWidth: 1.4, shape: p('M 326 330 L 324 318 L 333 320 L 338 312 L 346 318 L 354 312 L 362 318 L 364 330 Z') },
      { id: 'apple-basket', label: 'Яблучко в кошику', strokeWidth: 1.6, shape: c(344, 327, 6) },
      { id: 'carrot-basket-1', label: 'Морквинка в кошику', strokeWidth: 1.6, shape: p('M 346 331 L 360 322 C 363 324 363 327 360 329 L 350 334 Z') },
      { id: 'carrot-basket-2', label: 'Морквинка в кошику', strokeWidth: 1.6, shape: p('M 350 334 L 362 328 C 364 330 364 333 361 334 Z') },
      { id: 'basket-body', label: 'Плетений кошик', strokeWidth: 2.1, shape: p('M 322 332 L 368 332 C 366 346 360 354 345 354 C 330 354 324 346 322 332 Z') },
      { id: 'basket-rim', label: 'Обідок кошика', strokeWidth: 2.0, shape: r(320, 328, 50, 5.5, 2.5) },

      { id: 'lantern-r-cap', label: 'Дашок правого ліхтаря', strokeWidth: 1.7, shape: p('M 372 326 L 382 316 L 392 326 Z') },
      { id: 'lantern-r-glass', label: 'Скло правого ліхтаря', strokeWidth: 1.6, shape: r(374, 326, 16, 18, 1.5) },
      { id: 'lantern-r-base', label: 'Підставка ліхтаря', strokeWidth: 1.7, shape: r(372, 344, 20, 4.5, 1.5) },

      /* --- 15. STORYBOOK ROOF WILDFLOWERS (REAL PETALS) --- */
      { id: 'daisy-r1-petal', label: 'Ромашка', strokeWidth: 1.2, shape: p('M 286 32 Q 289 30 290 35 Q 295 34 293 39 Q 297 42 292 44 Q 292 49 287 46 Q 283 50 282 45 Q 277 45 279 40 Q 275 37 280 35 Q 281 30 286 32 Z') },
      { id: 'daisy-r1-center', label: 'Серединка ромашки', strokeWidth: 0.9, shape: c(286, 40, 2.5) },
      { id: 'daisy-r2-petal', label: 'Ромашка', strokeWidth: 1.2, shape: p('M 304 35 Q 307 33 308 37 Q 312 37 311 41 Q 314 44 309 46 Q 309 50 305 47 Q 301 51 300 46 Q 296 46 298 42 Q 294 39 299 37 Q 300 33 304 35 Z') },
      { id: 'daisy-r2-center', label: 'Серединка ромашки', strokeWidth: 0.9, shape: c(304, 42, 2.2) },
      { id: 'daisy-r3-petal', label: 'Ромашка', strokeWidth: 1.2, shape: p('M 336 54 Q 339 52 340 57 Q 345 56 343 61 Q 347 64 342 66 Q 342 71 337 68 Q 333 72 332 67 Q 327 67 329 62 Q 325 59 330 57 Q 331 52 336 54 Z') },
      { id: 'daisy-r3-center', label: 'Серединка ромашки', strokeWidth: 0.9, shape: c(336, 62, 2.4) },

      { id: 'buttercup-r1', label: 'Жовтець', strokeWidth: 1.1, shape: p('M 236 62 Q 241 61 241 66 Q 244 70 239 73 Q 235 75 231 71 Q 228 67 232 64 Q 233 61 236 62 Z') },
      { id: 'buttercup-r2', label: 'Жовтець', strokeWidth: 1.1, shape: p('M 246 52 Q 251 51 251 56 Q 254 60 249 63 Q 245 65 241 61 Q 238 57 242 54 Q 243 51 246 52 Z') },
      { id: 'buttercup-r3', label: 'Жовтець', strokeWidth: 1.1, shape: p('M 324 36 Q 329 35 329 40 Q 332 44 327 47 Q 323 49 319 45 Q 316 41 320 38 Q 321 35 324 36 Z') },
      { id: 'buttercup-r4', label: 'Жовтець', strokeWidth: 1.1, shape: p('M 322 62 Q 327 61 327 66 Q 330 70 325 73 Q 321 75 317 71 Q 314 67 318 64 Q 319 61 322 62 Z') },
      { id: 'buttercup-r5', label: 'Жовтець', strokeWidth: 1.1, shape: p('M 208 103 Q 212 102 212 106 Q 215 110 211 112 Q 207 114 204 110 Q 201 107 204 104 Q 205 102 208 103 Z') },
      { id: 'buttercup-r6', label: 'Жовтець', strokeWidth: 1.1, shape: p('M 198 109 Q 202 108 202 112 Q 204 115 201 117 Q 197 119 194 116 Q 192 113 194 110 Q 195 108 198 109 Z') },

      { id: 'poppy-r1-petal', label: 'Мак на даху', strokeWidth: 1.3, shape: p('M 372 65 Q 379 64 380 71 Q 384 77 377 81 Q 371 84 365 79 Q 361 73 366 68 Q 368 65 372 65 Z') },
      { id: 'poppy-r1-center', label: 'Серединка маку', strokeWidth: 0.9, shape: c(372, 74, 2.5) },
      { id: 'poppy-r2-petal', label: 'Мак на даху', strokeWidth: 1.3, shape: p('M 389 78 Q 395 77 396 84 Q 400 89 393 93 Q 388 95 383 90 Q 379 85 384 80 Q 386 78 389 78 Z') },
      { id: 'poppy-r2-center', label: 'Серединка маку', strokeWidth: 0.9, shape: c(389, 86, 2.3) },
      { id: 'clover-r1', label: 'Конюшина', strokeWidth: 1.1, shape: p('M 352 73 Q 356 72 356 76 Q 359 79 355 82 Q 351 84 348 81 Q 345 78 348 75 Q 349 72 352 73 Z') },
      { id: 'clover-r2', label: 'Конюшина', strokeWidth: 1.1, shape: p('M 364 79 Q 368 78 368 82 Q 371 85 367 88 Q 363 90 360 87 Q 357 84 360 81 Q 361 78 364 79 Z') },

      /* --- 16. FOREGROUND MEADOW CORNER (BOTTOM-LEFT) & RIGHT POPPY --- */
      {
        id: 'grass-fg-left',
        label: 'Травичка на передньому плані',
        strokeWidth: 1.8,
        shape: p(
          'M 0 288 C 36 296 76 318 112 350 C 138 370 162 384 186 400 L 0 400 Z'
        ),
      },
      { id: 'poppy-fg-1-petal', label: 'Червоний мак', strokeWidth: 1.5, shape: p('M 20 291 Q 29 289 31 298 Q 35 306 27 311 Q 20 315 12 310 Q 6 304 12 296 Q 14 291 20 291 Z') },
      { id: 'poppy-fg-1-center', label: 'Серединка маку', strokeWidth: 1.0, shape: c(20, 302, 3) },
      { id: 'poppy-fg-2-petal', label: 'Червоний мак', strokeWidth: 1.5, shape: p('M 39 306 Q 48 304 51 313 Q 55 322 46 327 Q 38 331 30 326 Q 24 319 30 311 Q 33 306 39 306 Z') },
      { id: 'poppy-fg-2-center', label: 'Серединка маку', strokeWidth: 1.0, shape: c(39, 318, 3.2) },

      { id: 'daisy-fg-1-petal', label: 'Ромашка', strokeWidth: 1.3, shape: p('M 16 321 Q 21 319 21 325 Q 28 324 25 329 Q 31 332 24 334 Q 25 339 19 336 Q 16 341 13 336 Q 6 338 9 332 Q 3 329 9 327 Q 9 321 16 321 Z') },
      { id: 'daisy-fg-1-center', label: 'Серединка ромашки', strokeWidth: 1.0, shape: c(16, 330, 3.3) },
      { id: 'daisy-fg-2-petal', label: 'Ромашка', strokeWidth: 1.3, shape: p('M 60 325 Q 65 323 65 329 Q 72 328 69 333 Q 75 336 68 338 Q 69 343 63 340 Q 60 345 57 340 Q 50 342 53 336 Q 47 333 53 331 Q 53 325 60 325 Z') },
      { id: 'daisy-fg-2-center', label: 'Серединка ромашки', strokeWidth: 1.0, shape: c(60, 334, 3.5) },
      { id: 'daisy-fg-3-petal', label: 'Ромашка', strokeWidth: 1.4, shape: p('M 50 345 Q 55 343 56 349 Q 63 348 60 354 Q 66 357 59 360 Q 60 365 53 362 Q 50 367 47 362 Q 39 364 43 357 Q 36 354 43 352 Q 43 345 50 345 Z') },
      { id: 'daisy-fg-3-center', label: 'Серединка ромашки', strokeWidth: 1.0, shape: c(50, 355, 3.6) },
      { id: 'daisy-fg-4-petal', label: 'Ромашка', strokeWidth: 1.4, shape: p('M 26 357 Q 31 355 32 362 Q 40 361 36 367 Q 43 370 35 373 Q 37 379 29 376 Q 26 382 22 376 Q 14 378 18 371 Q 11 367 18 364 Q 18 357 26 357 Z') },
      { id: 'daisy-fg-4-center', label: 'Серединка ромашки', strokeWidth: 1.0, shape: c(26, 368, 4.0) },

      { id: 'buttercup-fg-1', label: 'Жовтець', strokeWidth: 1.2, shape: p('M 80 305 Q 86 304 86 310 Q 90 315 84 318 Q 79 321 74 317 Q 70 312 75 308 Q 76 304 80 305 Z') },
      { id: 'buttercup-fg-2', label: 'Жовтець', strokeWidth: 1.2, shape: p('M 110 330 Q 117 329 117 336 Q 121 342 114 345 Q 109 348 104 343 Q 100 338 105 333 Q 106 330 110 330 Z') },
      { id: 'buttercup-fg-3', label: 'Жовтець', strokeWidth: 1.2, shape: p('M 308 361 Q 314 360 314 366 Q 318 371 312 374 Q 307 377 302 372 Q 298 367 303 363 Q 304 360 308 361 Z') },
      { id: 'buttercup-fg-4', label: 'Жовтець', strokeWidth: 1.2, shape: p('M 326 364 Q 331 363 331 368 Q 334 372 329 375 Q 325 377 321 373 Q 318 369 322 366 Q 323 363 326 364 Z') },

      { id: 'clover-fg-1', label: 'Рожева конюшина', strokeWidth: 1.2, shape: p('M 96 362 Q 102 361 102 367 Q 106 372 100 376 Q 95 379 90 375 Q 86 370 91 366 Q 92 362 96 362 Z') },
      { id: 'clover-fg-2', label: 'Рожева конюшина', strokeWidth: 1.2, shape: p('M 120 369 Q 125 368 125 373 Q 129 378 124 381 Q 119 384 115 380 Q 111 376 116 372 Q 117 368 120 369 Z') },
      { id: 'clover-fg-3', label: 'Рожева конюшина', strokeWidth: 1.2, shape: p('M 136 359 Q 141 358 141 363 Q 145 367 140 370 Q 135 373 131 369 Q 128 366 132 362 Q 133 358 136 359 Z') },
      { id: 'clover-fg-4', label: 'Рожева конюшина', strokeWidth: 1.2, shape: p('M 150 372 Q 155 371 155 376 Q 159 380 154 383 Q 149 386 145 382 Q 142 378 146 374 Q 147 371 150 372 Z') },

      /* Big bottom-right red poppy with leafy base */
      { id: 'poppy-fg-r-leaf', label: 'Листя маку', strokeWidth: 1.4, shape: p('M 374 374 Q 360 384 348 386 Q 362 390 376 382 L 392 390 L 384 376 Z') },
      {
        id: 'poppy-fg-r-petal',
        label: 'Великий мак',
        strokeWidth: 1.7,
        shape: p(
          'M 378 346 Q 390 344 394 356 Q 400 368 388 376 Q 378 383 366 376 Q 355 368 362 356 Q 366 346 378 346 Z'
        ),
      },
      { id: 'poppy-fg-r-center', label: 'Серединка маку', strokeWidth: 1.1, shape: c(378, 362, 4.2) },
    ],
    details: [
      /* Flower stems connecting roof wildflowers firmly into grassy hill */
      {
        shape: p(
          'M 236 73 L 238 88 M 246 63 L 248 80 M 286 48 L 286 72 M 304 49 L 304 68 M 324 47 L 324 62 M 322 73 L 322 86 M 336 70 L 336 86 M 352 82 L 352 94 M 364 88 L 364 98 M 372 82 L 370 100 M 389 94 L 386 112 M 208 112 L 208 124 M 198 117 L 198 128'
        ),
        strokeWidth: 1.15,
        opacity: 0.6,
        afterRegionId: 'roof-hill',
        clipToRegion: false,
      },
      /* Tall grass blades along grassy roof ridge */
      {
        shape: p(
          'M 218 106 L 214 94 M 256 84 L 252 70 M 346 48 L 350 28 M 356 44 L 364 26 M 372 46 L 380 28 M 388 52 L 394 34'
        ),
        strokeWidth: 1.1,
        opacity: 0.55,
      },

      /* Tree bark & leafy texture clipped strictly inside tree canopies */
      {
        shape: p('M 36 138 L 34 166 M 44 136 L 46 168 M 32 168 L 26 172 M 48 168 L 54 172'),
        strokeWidth: 1.35,
        opacity: 0.5,
        afterRegionId: 'tree-l-trunk',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 14 96 Q 22 86 30 96 M 42 88 Q 52 78 60 88 M 24 120 Q 34 110 44 120 M 54 118 Q 64 110 72 118 M 10 132 Q 18 124 26 132'
        ),
        strokeWidth: 1.25,
        opacity: 0.42,
        afterRegionId: 'tree-l-canopy-1',
        clipToRegion: true,
      },
      {
        shape: p('M 134 122 Q 144 112 152 122 M 162 108 Q 174 98 184 108 M 150 136 Q 160 126 170 136'),
        strokeWidth: 1.2,
        opacity: 0.4,
        afterRegionId: 'tree-m-canopy-1',
        clipToRegion: true,
      },

      /* Dense golden straw thatch lines clipped strictly to thatch */
      {
        shape: p(
          'M 142 170 L 154 150 M 154 166 L 168 142 M 168 162 L 182 134 M 184 154 L 198 124 M 200 146 L 214 116 M 216 140 L 230 108 M 232 134 L 246 102 M 248 130 L 260 96 M 264 128 L 274 92 M 280 126 L 286 90 M 296 128 L 298 92 M 310 132 L 314 96 M 324 138 L 328 102 M 338 144 L 344 110 M 352 154 L 360 120 M 366 164 L 376 132 M 380 174 L 390 144'
        ),
        strokeWidth: 1.2,
        opacity: 0.48,
        afterRegionId: 'thatch',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 150 174 L 162 154 M 176 158 L 190 130 M 208 144 L 222 114 M 240 132 L 254 98 M 272 126 L 280 92 M 302 130 L 306 94 M 330 142 L 336 106 M 358 158 L 368 126'
        ),
        strokeWidth: 0.95,
        opacity: 0.35,
        afterRegionId: 'thatch',
        clipToRegion: true,
      },

      /* Woodgrain lines inside curved door frame & corbel beams */
      {
        shape: p('M 244 302 L 244 236 C 244 190 269 159 299 159 C 329 159 354 190 354 236 L 354 302'),
        strokeWidth: 1.2,
        opacity: 0.45,
        afterRegionId: 'door-frame',
        clipToRegion: true,
      },
      {
        shape: p('M 239 140 L 239 192 M 234 150 L 234 176'),
        strokeWidth: 1.1,
        opacity: 0.45,
        afterRegionId: 'corbel-l',
        clipToRegion: true,
      },
      {
        shape: p('M 335 148 L 335 192 M 341 156 L 341 180'),
        strokeWidth: 1.1,
        opacity: 0.45,
        afterRegionId: 'corbel-r',
        clipToRegion: true,
      },

      /* Subtle woodgrain ticks on vertical door planks */
      { shape: p('M 258 206 L 258 286 M 274 186 L 274 292 M 291 174 L 291 188 M 291 256 L 291 294 M 308 176 L 308 286 M 324 192 L 324 274 M 339 204 L 339 282'), strokeWidth: 0.95, opacity: 0.25 },

      /* Window & porthole cross mullions on top of glass panes & curtains */
      { shape: p('M 181 212 L 225 212 M 203 190 L 203 234'), strokeWidth: 2.2 },
      { shape: p('M 284 206 L 302 206 M 293 197 L 293 215'), strokeWidth: 1.8 },

      /* Keyhole dot, doorknob highlight & hinge rivets */
      { shape: c(255.5, 241, 1.3), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: p('M 255.5 241 L 255.5 245'), strokeWidth: 1.4 },
      { shape: c(286.4, 234.4, 1.3), fill: '#FFFFFF', stroke: 'none', opacity: 0.85 },
      { shape: c(343, 213, 1.1), fill: COLORING_OUTLINE_HEX, stroke: 'none' },
      { shape: c(334, 213, 1.1), fill: COLORING_OUTLINE_HEX, stroke: 'none' },

      /* Wicker weave pattern clipped cleanly inside harvest basket body */
      {
        shape: p(
          'M 322 338 L 368 338 M 323 344 L 367 344 M 328 349 L 362 349 M 332 332 L 334 352 M 340 332 L 341 354 M 348 332 L 348 354 M 356 332 L 355 352'
        ),
        strokeWidth: 1.1,
        opacity: 0.45,
        afterRegionId: 'basket-body',
        clipToRegion: true,
      },

      /* Spiral rose petal swirls */
      { shape: p('M 192 172 Q 194 168 197 172 Q 195 176 192 174'), strokeWidth: 0.95, opacity: 0.65 },
      { shape: p('M 172 180 Q 174 176 177 180 Q 175 184 172 182'), strokeWidth: 0.95, opacity: 0.65 },
      { shape: p('M 159 198 Q 161 194 164 198 Q 162 202 159 200'), strokeWidth: 0.95, opacity: 0.65 },
      { shape: p('M 170 214 Q 172 210 175 214 Q 173 218 170 216'), strokeWidth: 0.95, opacity: 0.65 },
      { shape: p('M 152 224 Q 154 220 157 224 Q 155 228 152 226'), strokeWidth: 0.95, opacity: 0.65 },

      /* Ivy leaf vein lines clipped cleanly inside ivy */
      {
        shape: p(
          'M 374 182 Q 382 178 388 186 M 372 204 Q 382 200 390 208 M 376 228 Q 384 224 392 232 M 382 246 Q 388 242 394 248'
        ),
        strokeWidth: 1.1,
        opacity: 0.5,
        afterRegionId: 'ivy-right',
        clipToRegion: true,
      },

      /* Feathery carrot top veins & carrot ridge lines */
      {
        shape: p('M 131 272 L 130 250 M 139 270 L 143 246 M 148 271 L 154 248 M 125 272 L 120 254'),
        strokeWidth: 1.0,
        opacity: 0.48,
        afterRegionId: 'carrot-tops',
        clipToRegion: true,
      },
      { shape: p('M 128 276 L 133 276 M 135 274 L 141 274 M 144 275 L 150 275 M 152 276 L 157 276'), strokeWidth: 1.0, opacity: 0.55 },

      /* Rosemary stem lines clipped cleanly inside right herb pot */
      {
        shape: p('M 362 294 L 355 262 M 370 294 L 368 254 M 379 294 L 382 252 M 388 294 L 394 256'),
        strokeWidth: 1.0,
        opacity: 0.48,
        afterRegionId: 'herb-r-foliage',
        clipToRegion: true,
      },

      /* Lantern window mullion bars & handle loops */
      { shape: p('M 305 331 L 305 349 M 301 323 Q 305 319 309 323'), strokeWidth: 1.2, opacity: 0.7 },
      { shape: p('M 382 326 L 382 344 M 378 316 Q 382 312 386 316'), strokeWidth: 1.2, opacity: 0.7 },

      /* Poppy petal folds & foreground stems */
      { shape: p('M 378 357 L 375 348 M 382 360 L 392 355 M 380 366 L 384 375 M 374 365 L 363 369'), strokeWidth: 1.0, opacity: 0.45 },
      { shape: c(378, 362, 1.3), fill: '#FFFFFF', stroke: 'none', opacity: 0.55 },
      {
        shape: p(
          'M 80 318 L 78 332 M 110 345 L 106 362 M 308 374 L 306 392 M 326 375 L 328 394 M 96 376 L 96 390 M 120 381 L 122 394 M 136 370 L 140 386 M 150 384 L 154 396'
        ),
        strokeWidth: 1.15,
        opacity: 0.55,
        afterRegionId: 'path',
        clipToRegion: false,
      },

      /* Subtle foreground grass tufts & path speckles */
      {
        shape: p(
          'M 102 350 L 98 338 M 108 352 L 108 340 M 148 394 L 146 382 M 156 394 L 160 380 M 224 392 L 222 384 M 298 386 L 296 376 M 304 388 L 308 378'
        ),
        strokeWidth: 1.1,
        opacity: 0.45,
      },
      { shape: c(146, 344, 1.2), fill: COLORING_OUTLINE_HEX, stroke: 'none', opacity: 0.35 },
      { shape: c(198, 358, 1.3), fill: COLORING_OUTLINE_HEX, stroke: 'none', opacity: 0.35 },
      { shape: c(226, 368, 1.2), fill: COLORING_OUTLINE_HEX, stroke: 'none', opacity: 0.35 },
      { shape: c(280, 382, 1.2), fill: COLORING_OUTLINE_HEX, stroke: 'none', opacity: 0.35 },
    ],
  },

  /* -------------------------------------------------------------------------
   * ХАТИНКА ВЕДМЕДИКА (cottage-bear) — детальна версія за cottages/bear.webp
   * (без самого ведмедика: він накладається автоматично з розмальовки ведмедика)
   * ------------------------------------------------------------------------- */
  {
    id: 'cottage-bear',
    kind: 'cottage',
    animalId: 'bear',
    title: 'Хатинка ведмедика',
    referenceImageUrl: '/src/assets/images/cottages/bear.webp',
    viewBox: '0 0 400 400',
    ownerOverlay: {
      animalId: 'bear',
      x: 296,
      bottomY: 350,
      scale: 0.415,
      ownerCenterX: 198,
      ownerBottomY: 361,
    },
    regions: [
      /* --- 1. DISTANT PINES, BIRCHES & FOREST CANOPY --- */
      {
        id: 'pine-far-1',
        label: 'Далека ялинка',
        strokeWidth: 1.2,
        shape: p(
          'M 196 48 L 205 64 L 199 64 L 210 86 L 202 86 L 215 110 L 177 110 L 190 86 L 182 86 L 193 64 L 187 64 Z'
        ),
      },
      {
        id: 'pine-far-2',
        label: 'Далека смерека',
        strokeWidth: 1.3,
        shape: p(
          'M 228 24 L 238 48 L 230 48 L 244 76 L 234 76 L 250 110 L 238 110 L 256 140 L 200 140 L 218 110 L 206 110 L 222 76 L 212 76 L 226 48 L 218 48 Z'
        ),
      },
      {
        id: 'pine-far-3',
        label: 'Високі ялинки',
        strokeWidth: 1.3,
        shape: p(
          'M 284 0 L 302 30 L 292 30 L 312 66 L 298 66 L 320 108 L 306 108 L 326 144 L 254 144 L 274 108 L 260 108 L 278 66 L 268 66 L 284 30 Z'
        ),
      },
      {
        id: 'pine-main',
        label: 'Смерека біля хатинки',
        strokeWidth: 1.75,
        shape: p(
          'M 248 48 L 254 66 L 251 66 L 260 80 L 268 85 L 257 84 L 264 100 L 276 114 L 286 122 L 267 121 L 276 138 L 286 148 L 296 158 L 274 157 L 284 174 L 298 192 L 216 192 L 226 174 L 238 156 L 222 155 L 232 138 L 240 118 L 226 118 L 236 100 L 242 82 L 233 82 L 241 66 L 245 56 Z'
        ),
      },

      /* Right forest slender pine trunks */
      { id: 'trunk-r-1', label: 'Стовбур сосни', strokeWidth: 1.35, shape: p('M 304 0 L 312 0 L 314 236 L 302 236 Z') },
      { id: 'trunk-r-2', label: 'Стовбур сосни', strokeWidth: 1.35, shape: p('M 326 0 L 336 0 L 338 242 L 324 242 Z') },
      { id: 'trunk-r-3', label: 'Стовбур сосни', strokeWidth: 1.35, shape: p('M 346 0 L 354 0 L 356 244 L 344 244 Z') },
      {
        id: 'trunk-r-fg',
        label: 'Велика сосна',
        strokeWidth: 2.0,
        shape: p('M 366 0 L 382 0 Q 382 140 388 262 L 358 262 Q 364 140 366 0 Z'),
      },

      /* Right foreground feathered pine boughs arching in */
      {
        id: 'pine-bough-r-1',
        label: 'Соснові гілки',
        strokeWidth: 1.55,
        shape: p(
          'M 288 0 L 292 14 L 299 11 L 300 26 L 309 22 L 310 38 L 324 34 L 328 45 L 315 47 L 302 44 L 294 52 L 304 64 L 314 60 L 316 74 L 330 70 L 346 78 L 332 88 L 320 84 L 310 92 L 298 92 L 312 104 L 324 100 L 334 114 L 348 108 L 364 116 L 378 128 L 390 124 L 400 138 L 400 0 Z'
        ),
      },
      {
        id: 'pine-bough-r-2',
        label: 'Соснова лапа',
        strokeWidth: 1.55,
        shape: p(
          'M 314 138 L 326 128 L 334 134 L 348 128 L 362 132 L 374 128 L 388 140 L 400 154 L 400 172 L 384 166 L 374 158 L 360 162 L 350 152 L 336 156 L 326 148 Z'
        ),
      },

      /* Left birch trunks & leafy canopies */
      { id: 'birch-l-1', label: 'Берізка', strokeWidth: 1.5, shape: p('M 14 0 L 24 0 L 28 242 L 12 242 Z') },
      { id: 'birch-l-2', label: 'Біла береза', strokeWidth: 1.8, shape: p('M 52 0 L 66 0 L 64 142 L 48 148 Z') },
      {
        id: 'birch-crown-l',
        label: 'Крона берізки',
        strokeWidth: 1.5,
        shape: p(
          'M 0 0 L 104 0 Q 98 18 86 24 Q 88 42 74 48 Q 66 64 52 58 Q 42 70 28 64 Q 14 74 0 62 Z'
        ),
      },
      {
        id: 'pine-bough-l-top',
        label: 'Верхні гілки ялинки',
        strokeWidth: 1.55,
        shape: p(
          'M 134 0 L 190 0 L 180 14 L 184 22 L 168 32 L 170 42 L 154 48 L 144 40 L 136 46 L 132 30 L 124 22 L 134 10 Z'
        ),
      },

      /* Curling chimney smoke (drawn above canopy so it drifts visibly into the sky!) */
      {
        id: 'smoke-plume',
        label: 'Димок із комина',
        strokeWidth: 1.25,
        shape: p(
          'M 88 70 C 80 56 84 42 96 36 C 100 22 116 14 130 20 C 142 6 156 0 174 0 L 194 0 C 184 14 168 20 154 22 C 146 36 130 42 116 40 C 112 52 104 60 98 70 Z'
        ),
      },

      /* Left & right sunlit forest bushes */
      {
        id: 'bush-left',
        label: 'Лівий кущик',
        strokeWidth: 1.7,
        shape: p(
          'M 0 112 Q 18 106 28 122 Q 44 114 54 134 Q 68 142 60 162 Q 66 184 52 204 Q 64 228 46 250 L 0 256 Z'
        ),
      },
      {
        id: 'bush-right-far',
        label: 'Кущі в лісі',
        strokeWidth: 1.6,
        shape: p(
          'M 234 198 Q 252 182 272 194 Q 290 176 312 192 Q 332 180 350 198 Q 372 188 388 206 L 400 202 L 400 262 L 234 262 Z'
        ),
      },

      /* --- 3. MEADOW & WINDING SANDY PATH --- */
      {
        id: 'meadow-main',
        label: 'Зелена галявина',
        strokeWidth: 1.7,
        shape: p(
          'M 0 242 C 42 238 82 246 116 262 L 260 252 C 308 248 358 250 400 258 L 400 400 L 0 400 Z'
        ),
      },
      {
        id: 'path',
        label: 'Стежинка до ганку',
        strokeWidth: 1.5,
        shape: p(
          'M 164 334 C 166 346 188 354 186 368 C 184 382 168 392 156 400 L 268 400 C 266 382 260 364 258 344 C 254 330 242 320 226 318 L 164 334 Z'
        ),
      },
      { id: 'pebble-1', label: 'Камінчик', strokeWidth: 1.1, shape: e(226, 362, 5, 2.4) },
      { id: 'pebble-2', label: 'Камінчик', strokeWidth: 1.1, shape: e(208, 376, 4.2, 2.1) },
      { id: 'pebble-3', label: 'Камінчик', strokeWidth: 1.1, shape: e(240, 386, 5.2, 2.5) },
      { id: 'pebble-4', label: 'Камінчик', strokeWidth: 1.1, shape: e(188, 389, 3.8, 2.0) },

      /* --- 4. LOG CABIN WALLS --- */
      /* Left side wall logs — true 2-point perspective toward VP_L = (-360, 220) */
      {
        id: 'cabin-wall-side',
        label: 'Бічна стіна зі зрубу',
        strokeWidth: 2.1,
        shape: p('M 30 173 L 88 166 L 88 282 L 30 274 Z'),
      },
      /* Side window on left wall — edges converging strictly to VP_L = (-360, 220) */
      {
        id: 'side-win-frame',
        label: 'Рама бічного вікна',
        strokeWidth: 1.8,
        shape: p('M 45 190 L 72 186 L 72 232 L 45 230 Z'),
      },
      { id: 'side-win-pane-1', label: 'Шибка', strokeWidth: 1.3, shape: p('M 49 194 L 57 192.5 L 57 209 L 49 209.5 Z') },
      { id: 'side-win-pane-2', label: 'Шибка', strokeWidth: 1.3, shape: p('M 59 192 L 68 190.5 L 68 208.5 L 59 209 Z') },
      { id: 'side-win-pane-3', label: 'Шибка', strokeWidth: 1.3, shape: p('M 49 212 L 57 211.5 L 57 227 L 49 226.5 Z') },
      { id: 'side-win-pane-4', label: 'Шибка', strokeWidth: 1.3, shape: p('M 59 211.5 L 68 211 L 68 228 L 59 227.5 Z') },

      /* Front main log wall */
      {
        id: 'cabin-wall-front',
        label: 'Передня стіна хатинки',
        strokeWidth: 2.2,
        shape: p('M 90 156 L 244 148 L 244 274 L 90 284 Z'),
      },

      /* Interlocking round log ends — rear left corner (matched to VP_L = (-360, 220)) */
      { id: 'log-end-rl-1', label: 'Кінець колоди', strokeWidth: 1.5, shape: e(31, 173, 4.5, 6.2) },
      { id: 'log-end-rl-2', label: 'Кінець колоди', strokeWidth: 1.5, shape: e(31, 188, 4.5, 6.2) },
      { id: 'log-end-rl-3', label: 'Кінець колоди', strokeWidth: 1.5, shape: e(31, 203, 4.5, 6.2) },
      { id: 'log-end-rl-4', label: 'Кінець колоди', strokeWidth: 1.5, shape: e(31, 217, 4.5, 6.2) },
      { id: 'log-end-rl-5', label: 'Кінець колоди', strokeWidth: 1.5, shape: e(31, 232, 4.5, 6.2) },
      { id: 'log-end-rl-6', label: 'Кінець колоди', strokeWidth: 1.5, shape: e(31, 247, 4.5, 6.2) },
      { id: 'log-end-rl-7', label: 'Кінець колоди', strokeWidth: 1.5, shape: e(31, 262, 4.5, 6.2) },

      /* Interlocking round log ends — front left corner */
      { id: 'log-end-fl-1', label: 'Кінець колоди', strokeWidth: 1.7, shape: e(88, 166, 7.2, 8.2) },
      { id: 'log-end-fl-2', label: 'Кінець колоди', strokeWidth: 1.7, shape: e(88, 183, 7.2, 8.2) },
      { id: 'log-end-fl-3', label: 'Кінець колоди', strokeWidth: 1.7, shape: e(88, 200, 7.2, 8.2) },
      { id: 'log-end-fl-4', label: 'Кінець колоди', strokeWidth: 1.7, shape: e(88, 217, 7.2, 8.2) },
      { id: 'log-end-fl-5', label: 'Кінець колоди', strokeWidth: 1.7, shape: e(88, 234, 7.2, 8.2) },
      { id: 'log-end-fl-6', label: 'Кінець колоди', strokeWidth: 1.7, shape: e(88, 251, 7.2, 8.2) },
      { id: 'log-end-fl-7', label: 'Кінець колоди', strokeWidth: 1.7, shape: e(88, 268, 7.2, 8.2) },

      /* --- 5. FRONT GABLE (VERTICAL PLANKS) & EXPOSED BEAMS --- */
      {
        id: 'gable-wall',
        label: 'Дерев’яний фронтон',
        strokeWidth: 2.2,
        shape: p('M 176 86 L 92 162 L 244 150 Z'),
      },
      { id: 'gable-ridge-log', label: 'Кінцева балка даху', strokeWidth: 1.8, shape: c(176, 102, 8) },
      { id: 'gable-purlin-l', label: 'Ліва балка', strokeWidth: 1.7, shape: e(126, 134, 8, 6, 'rotate(-36 126 134)') },
      { id: 'gable-purlin-r', label: 'Права балка', strokeWidth: 1.7, shape: e(206, 124, 9, 6.5, 'rotate(34 206 124)') },

      /* --- 6. SHINGLED ROOF, BARGEBOARDS & COBBLESTONE CHIMNEY --- */
      {
        id: 'roof-soffit-r',
        label: 'Піддашшя справа',
        strokeWidth: 1.6,
        shape: p('M 176 86 L 244 150 L 258 158 L 176 74 Z'),
      },
      {
        id: 'roof-soffit-l',
        label: 'Піддашшя зліва',
        strokeWidth: 1.6,
        shape: p('M 176 86 L 92 162 L 82 174 L 176 74 Z'),
      },
      {
        id: 'roof-slope-l',
        label: 'Лівий схил даху',
        strokeWidth: 2.4,
        shape: p('M 174 67 L 94 90 L 10 181.5 L 82 174 Z'),
      },
      {
        id: 'roof-bargeboard-l',
        label: 'Ліва дошка даху',
        strokeWidth: 2.2,
        shape: p('M 176 66 L 180 76 L 84 176 L 78 168 Z'),
      },
      {
        id: 'roof-bargeboard-r',
        label: 'Права дошка даху',
        strokeWidth: 2.2,
        shape: p('M 176 66 L 268 152 L 260 160 L 172 76 Z'),
      },

      /* Stone chimney & individual cobblestones */
      {
        id: 'chimney-body',
        label: 'Кам’яний комин',
        strokeWidth: 2.2,
        shape: p('M 82 76 L 108 74 L 108 118 L 93 122 L 82 115 Z'),
      },
      { id: 'chimney-stone-1', label: 'Камінь комина', strokeWidth: 1.15, shape: r(84, 79, 9, 8, 2) },
      { id: 'chimney-stone-2', label: 'Камінь комина', strokeWidth: 1.15, shape: r(95, 78, 10, 8, 2) },
      { id: 'chimney-stone-3', label: 'Камінь комина', strokeWidth: 1.15, shape: r(84, 89, 7, 8, 2) },
      { id: 'chimney-stone-4', label: 'Камінь комина', strokeWidth: 1.15, shape: r(93, 88, 12, 8, 2) },
      { id: 'chimney-stone-5', label: 'Камінь комина', strokeWidth: 1.15, shape: r(84, 99, 11, 8, 2) },
      { id: 'chimney-stone-6', label: 'Камінь комина', strokeWidth: 1.15, shape: r(97, 98, 9, 8, 2) },
      { id: 'chimney-stone-7', label: 'Камінь комина', strokeWidth: 1.15, shape: r(84, 109, 8, 7, 2) },
      { id: 'chimney-stone-8', label: 'Камінь комина', strokeWidth: 1.15, shape: r(94, 108, 12, 8, 2) },
      {
        id: 'chimney-cap',
        label: 'Шапка комина',
        strokeWidth: 2.0,
        shape: p('M 79 68 L 96 65 L 111 69 L 111 77 L 95 79 L 79 75 Z'),
      },

      /* --- 7. FRONT DOOR --- */
      {
        id: 'door-frame',
        label: 'Коробка дверей',
        strokeWidth: 2.2,
        shape: p('M 122 162 L 178 160 L 178 278 L 122 280 Z'),
      },
      {
        id: 'door-lintel',
        label: 'Верхня балка дверей',
        strokeWidth: 2.0,
        shape: r(118, 155, 64, 9, 2),
      },
      {
        id: 'door-panel',
        label: 'Дверцята',
        strokeWidth: 2.1,
        shape: p('M 129 167 L 171 166 L 171 275 L 129 276 Z'),
      },
      {
        id: 'door-win-frame',
        label: 'Рама віконця на дверях',
        strokeWidth: 1.8,
        shape: r(137, 179, 26, 26, 2),
      },
      { id: 'door-pane-1', label: 'Шибка дверей', strokeWidth: 1.3, shape: r(140, 182, 9, 9, 1) },
      { id: 'door-pane-2', label: 'Шибка дверей', strokeWidth: 1.3, shape: r(151, 182, 9, 9, 1) },
      { id: 'door-pane-3', label: 'Шибка дверей', strokeWidth: 1.3, shape: r(140, 193, 9, 9, 1) },
      { id: 'door-pane-4', label: 'Шибка дверей', strokeWidth: 1.3, shape: r(151, 193, 9, 9, 1) },
      { id: 'handle-plate', label: 'Ручка дверей', strokeWidth: 1.4, shape: r(162, 219, 5, 13, 2) },
      { id: 'handle-lever', label: 'Клямка дверей', strokeWidth: 1.3, shape: p('M 164 223 L 156 223 Q 154 224.5 156 226 L 164 226 Z') },

      /* --- 8. FRONT RIGHT WINDOW WITH CURTAINS --- */
      {
        id: 'window-frame',
        label: 'Рама вікна',
        strokeWidth: 2.1,
        shape: p('M 189 179 L 231 177 L 231 232 L 189 234 Z'),
      },
      { id: 'window-lintel', label: 'Карниз над вікном', strokeWidth: 1.8, shape: r(185, 172, 50, 8, 2) },
      { id: 'window-sill', label: 'Підвіконня', strokeWidth: 1.8, shape: p('M 185 231 L 235 229 L 235 237 L 185 239 Z') },
      { id: 'win-pane-1', label: 'Шибка', strokeWidth: 1.2, shape: r(195, 184, 14, 19, 1) },
      { id: 'win-pane-2', label: 'Шибка', strokeWidth: 1.2, shape: r(211, 183, 14, 19, 1) },
      { id: 'win-pane-3', label: 'Шибка', strokeWidth: 1.2, shape: r(195, 205, 14, 21, 1) },
      { id: 'win-pane-4', label: 'Шибка', strokeWidth: 1.2, shape: r(211, 204, 14, 21, 1) },
      {
        id: 'curtain-l',
        label: 'Ліва фіранка',
        strokeWidth: 1.2,
        shape: p('M 195 184 L 204 184 Q 202 199 197 210 Q 199 218 197 226 L 195 226 Z'),
      },
      {
        id: 'curtain-r',
        label: 'Права фіранка',
        strokeWidth: 1.2,
        shape: p('M 225 183 L 216 183 Q 218 198 223 209 Q 221 218 223 225 L 225 225 Z'),
      },

      /* --- 9. HANGING HERB BASKET --- */
      {
        id: 'herb-basket-herbs',
        label: 'Трави у кошику',
        strokeWidth: 1.3,
        shape: p('M 103 201 Q 104 194 111 195 Q 116 193 121 199 Q 115 204 103 201 Z'),
      },
      {
        id: 'herb-basket',
        label: 'Підвісний кошик',
        strokeWidth: 1.7,
        shape: p('M 101 199 Q 112 203 123 199 C 122 214 118 220 112 220 C 106 220 102 214 101 199 Z'),
      },

      /* --- 10. CLIMBING ROSE VINE (RIGHT OF WINDOW) --- */
      {
        id: 'ivy-r-1',
        label: 'Листок троянди',
        strokeWidth: 1.1,
        shape: p('M 218 164 Q 222 158 228 162 Q 224 168 218 164 Z'),
      },
      {
        id: 'ivy-r-2',
        label: 'Листок троянди',
        strokeWidth: 1.1,
        shape: p('M 234 176 Q 241 171 244 178 Q 238 183 234 176 Z'),
      },
      {
        id: 'ivy-r-3',
        label: 'Листок троянди',
        strokeWidth: 1.1,
        shape: p('M 244 190 Q 251 186 254 193 Q 248 197 244 190 Z'),
      },
      {
        id: 'ivy-r-4',
        label: 'Листок троянди',
        strokeWidth: 1.1,
        shape: p('M 236 208 Q 242 202 246 209 Q 240 214 236 208 Z'),
      },
      {
        id: 'ivy-r-5',
        label: 'Листок троянди',
        strokeWidth: 1.1,
        shape: p('M 240 232 Q 248 228 250 236 Q 243 240 240 232 Z'),
      },
      {
        id: 'ivy-r-6',
        label: 'Листок троянди',
        strokeWidth: 1.1,
        shape: p('M 228 242 Q 236 238 238 246 Q 231 249 228 242 Z'),
      },
      {
        id: 'rose-1',
        label: 'Рожева троянда',
        strokeWidth: 1.25,
        shape: p('M 242 184 Q 244 179 248 182 Q 252 181 251 186 Q 253 190 248 191 Q 243 193 241 189 Q 238 186 242 184 Z'),
      },
      {
        id: 'rose-2',
        label: 'Троянда',
        strokeWidth: 1.25,
        shape: p('M 236 200 Q 239 195 243 198 Q 247 198 246 203 Q 246 207 241 207 Q 236 208 235 204 Q 233 201 236 200 Z'),
      },
      {
        id: 'rose-3',
        label: 'Троянда',
        strokeWidth: 1.25,
        shape: p('M 241 217 Q 244 212 248 215 Q 252 215 251 220 Q 251 225 246 225 Q 241 226 240 222 Q 237 219 241 217 Z'),
      },
      {
        id: 'rose-4',
        label: 'Троянда',
        strokeWidth: 1.25,
        shape: p('M 238 248 Q 241 243 245 246 Q 249 246 248 251 Q 247 256 242 256 Q 238 257 237 252 Q 234 249 238 248 Z'),
      },
      { id: 'rose-bud', label: 'Бутон троянди', strokeWidth: 1.15, shape: c(251, 208, 3.8) },

      /* --- 11. WOODEN PORCH DECK & WIDE STEPS --- */
      {
        id: 'porch-gap',
        label: 'Тінь під ганком',
        strokeWidth: 1.4,
        shape: p('M 96 290 L 250 282 L 246 318 L 116 332 L 96 318 Z'),
      },
      {
        id: 'porch-post-l',
        label: 'Опора ганку',
        strokeWidth: 1.9,
        shape: p('M 118 294 L 130 294 L 130 330 L 118 332 Z'),
      },
      {
        id: 'porch-post-far-l',
        label: 'Опора ганку',
        strokeWidth: 1.8,
        shape: p('M 89 286 L 99 286 L 99 318 L 89 318 Z'),
      },
      {
        id: 'porch-deck',
        label: 'Настил ганку',
        strokeWidth: 2.1,
        shape: p('M 84 282 L 258 272 L 262 284 L 128 302 Z'),
      },
      {
        id: 'porch-fascia-l',
        label: 'Бік ганку',
        strokeWidth: 1.9,
        shape: p('M 84 282 L 128 302 L 128 310 L 84 290 Z'),
      },
      {
        id: 'porch-fascia-f',
        label: 'Передній край ганку',
        strokeWidth: 1.9,
        shape: p('M 128 302 L 262 284 L 262 292 L 128 310 Z'),
      },

      /* Two wide wooden steps */
      {
        id: 'step-stringer-l',
        label: 'Ліва боковина східців',
        strokeWidth: 1.9,
        shape: p('M 134 300 L 146 298 L 164 338 L 154 342 Z'),
      },
      {
        id: 'step-stringer-r',
        label: 'Права боковина східців',
        strokeWidth: 1.9,
        shape: p('M 222 288 L 234 286 L 252 324 L 242 328 Z'),
      },
      {
        id: 'step-top-riser',
        label: 'Верхня сходинка (бік)',
        strokeWidth: 1.8,
        shape: p('M 148 310 L 236 298 L 236 306 L 148 318 Z'),
      },
      {
        id: 'step-top-tread',
        label: 'Верхня сходинка',
        strokeWidth: 1.9,
        shape: p('M 140 302 L 226 290 L 236 298 L 148 310 Z'),
      },
      {
        id: 'step-low-riser',
        label: 'Нижня сходинка (бік)',
        strokeWidth: 1.8,
        shape: p('M 160 330 L 248 318 L 248 326 L 160 338 Z'),
      },
      {
        id: 'step-low-tread',
        label: 'Нижня сходинка',
        strokeWidth: 1.9,
        shape: p('M 152 320 L 238 308 L 248 318 L 160 330 Z'),
      },

      /* --- 12. PORCH FLOWERPOTS & HONEY JARS --- */
      /* Left geranium pot with ruffled blossoms */
      {
        id: 'pot-l-body',
        label: 'Горщик з геранню',
        strokeWidth: 1.7,
        shape: p('M 101 268 L 122 268 L 118 288 L 105 288 Z'),
      },
      { id: 'pot-l-rim', label: 'Ободок горщика', strokeWidth: 1.6, shape: r(99, 263, 25, 6, 2) },
      {
        id: 'geranium-l-foliage',
        label: 'Листя герані',
        strokeWidth: 1.3,
        shape: p('M 98 263 Q 92 254 102 252 Q 108 246 116 252 Q 128 252 124 263 Z'),
      },
      {
        id: 'geranium-fl-1',
        label: 'Квітка герані',
        strokeWidth: 1.15,
        shape: p('M 96 244 Q 99 239 103 242 Q 107 241 106 246 Q 108 251 103 251 Q 99 254 97 249 Q 93 247 96 244 Z'),
      },
      {
        id: 'geranium-fl-2',
        label: 'Квітка герані',
        strokeWidth: 1.15,
        shape: p('M 106 237 Q 110 232 114 236 Q 119 235 118 240 Q 120 245 114 246 Q 110 249 107 244 Q 103 241 106 237 Z'),
      },
      {
        id: 'geranium-fl-3',
        label: 'Квітка герані',
        strokeWidth: 1.15,
        shape: p('M 117 244 Q 120 239 124 242 Q 128 242 127 247 Q 128 252 123 252 Q 119 254 117 249 Q 114 247 117 244 Z'),
      },

      /* Upper honey jar on porch deck */
      {
        id: 'honey-1-body',
        label: 'Баночка меду на ганку',
        strokeWidth: 1.8,
        shape: p('M 122 276 Q 119 286 123 292 Q 131 295 139 292 Q 143 286 140 276 Z'),
      },
      {
        id: 'honey-1-cloth',
        label: 'Серветка на баночці',
        strokeWidth: 1.5,
        shape: p('M 120 274 Q 131 267 142 274 L 143 279 Q 131 282 119 279 Z'),
      },

      /* Lower honey jar on porch step */
      {
        id: 'honey-2-body',
        label: 'Баночка меду на сходинці',
        strokeWidth: 1.9,
        shape: p('M 152 302 Q 148 314 153 322 Q 162 326 171 322 Q 175 314 172 302 Z'),
      },
      {
        id: 'honey-2-cloth',
        label: 'Серветка на баночці',
        strokeWidth: 1.6,
        shape: p('M 150 299 Q 162 292 174 299 L 175 306 Q 162 309 149 306 Z'),
      },

      /* Middle-right pot with blue forget-me-nots */
      {
        id: 'pot-m-body',
        label: 'Середній горщик',
        strokeWidth: 1.6,
        shape: p('M 189 258 L 208 258 L 205 275 L 192 275 Z'),
      },
      { id: 'pot-m-rim', label: 'Ободок горщика', strokeWidth: 1.5, shape: r(187, 253, 23, 6, 2) },
      {
        id: 'forget-foliage',
        label: 'Зелень у горщику',
        strokeWidth: 1.2,
        shape: p('M 186 254 Q 190 245 198 247 Q 207 245 210 254 Z'),
      },
      {
        id: 'forget-fl-1',
        label: 'Незабудка',
        strokeWidth: 1.0,
        shape: p('M 188 243 Q 191 239 194 242 Q 197 244 194 247 Q 192 250 189 247 Q 186 246 188 243 Z'),
      },
      {
        id: 'forget-fl-2',
        label: 'Незабудка',
        strokeWidth: 1.0,
        shape: p('M 196 239 Q 199 235 202 238 Q 205 240 202 243 Q 200 246 197 243 Q 194 242 196 239 Z'),
      },
      {
        id: 'forget-fl-3',
        label: 'Незабудка',
        strokeWidth: 1.0,
        shape: p('M 203 245 Q 206 241 209 244 Q 212 246 209 249 Q 207 252 204 249 Q 201 248 203 245 Z'),
      },
      {
        id: 'forget-fl-4',
        label: 'Незабудка',
        strokeWidth: 1.0,
        shape: p('M 192 248 Q 195 244 198 247 Q 200 249 197 252 Q 195 254 192 251 Z'),
      },

      /* Right pot with white daisies */
      {
        id: 'pot-r-body',
        label: 'Правий горщик',
        strokeWidth: 1.7,
        shape: p('M 215 260 L 236 260 L 232 279 L 219 279 Z'),
      },
      { id: 'pot-r-rim', label: 'Ободок горщика', strokeWidth: 1.6, shape: r(213, 255, 25, 6, 2) },
      {
        id: 'daisy-pot-foliage',
        label: 'Листя ромашок',
        strokeWidth: 1.2,
        shape: p('M 211 255 Q 216 244 225 247 Q 235 243 240 255 Z'),
      },
      {
        id: 'daisy-pot-1',
        label: 'Ромашка',
        strokeWidth: 1.0,
        shape: p('M 216 240 Q 218 234 222 238 Q 226 238 224 242 Q 225 246 220 245 Q 216 247 216 243 Q 212 242 216 240 Z'),
      },
      { id: 'daisy-pot-1-center', label: 'Серединка ромашки', strokeWidth: 0.9, shape: c(220, 242, 2.0) },
      {
        id: 'daisy-pot-2',
        label: 'Ромашка',
        strokeWidth: 1.0,
        shape: p('M 226 235 Q 229 229 233 233 Q 237 234 235 238 Q 236 242 231 241 Q 227 243 226 239 Q 223 238 226 235 Z'),
      },
      { id: 'daisy-pot-2-center', label: 'Серединка ромашки', strokeWidth: 0.9, shape: c(231, 237, 2.1) },
      {
        id: 'daisy-pot-3',
        label: 'Ромашка',
        strokeWidth: 1.0,
        shape: p('M 232 245 Q 235 240 239 244 Q 243 245 240 249 Q 241 252 236 251 Q 232 252 232 248 Q 229 247 232 245 Z'),
      },
      { id: 'daisy-pot-3-center', label: 'Серединка ромашки', strokeWidth: 0.9, shape: c(236, 247, 1.9) },

      /* --- 13. FEATHERED FERNS & FOREGROUND WILDFLOWERS --- */
      /* Left serrated fern fronds beside cabin & porch */
      {
        id: 'fern-l-1',
        label: 'Папороть',
        strokeWidth: 1.2,
        shape: p(
          'M 72 292 L 66 280 L 62 282 L 60 270 L 55 271 L 55 258 L 50 259 L 51 246 L 47 246 L 50 234 L 56 243 L 61 241 L 60 253 L 65 252 L 66 264 L 72 262 L 73 276 L 78 274 L 78 290 Z'
        ),
      },
      {
        id: 'fern-l-2',
        label: 'Лист папороті',
        strokeWidth: 1.2,
        shape: p(
          'M 66 294 L 54 288 L 50 290 L 42 281 L 37 283 L 32 272 L 26 272 L 22 258 L 32 262 L 35 258 L 44 268 L 49 265 L 57 276 L 62 273 L 72 288 Z'
        ),
      },
      {
        id: 'fern-l-3',
        label: 'Лист папороті',
        strokeWidth: 1.2,
        shape: p(
          'M 80 292 L 77 278 L 81 275 L 79 264 L 83 261 L 84 250 L 90 242 L 93 254 L 97 256 L 92 268 L 95 272 L 88 282 L 90 286 L 86 292 Z'
        ),
      },

      /* Left foreground tall herb leaves */
      {
        id: 'leaf-fg-l-1',
        label: 'Лісовий листок',
        strokeWidth: 1.3,
        shape: p('M 16 284 Q 10 266 20 252 Q 30 266 22 284 Z'),
      },
      {
        id: 'leaf-fg-l-2',
        label: 'Лісовий листок',
        strokeWidth: 1.3,
        shape: p('M 18 302 Q 0 292 2 276 Q 18 282 20 302 Z'),
      },
      {
        id: 'leaf-fg-l-3',
        label: 'Лісовий листок',
        strokeWidth: 1.3,
        shape: p('M 20 304 Q 36 290 46 278 Q 42 296 24 308 Z'),
      },

      /* Left foreground daisies */
      {
        id: 'daisy-fg-1',
        label: 'Велика ромашка',
        strokeWidth: 1.2,
        shape: p('M 24 326 Q 29 318 34 324 Q 42 323 39 331 Q 44 337 36 338 Q 34 346 28 340 Q 20 344 21 335 Q 14 331 21 327 Z'),
      },
      { id: 'daisy-fg-1-center', label: 'Серединка ромашки', strokeWidth: 1.0, shape: c(29, 332, 3.6) },
      {
        id: 'daisy-fg-2',
        label: 'Ромашка',
        strokeWidth: 1.15,
        shape: p('M 56 338 Q 60 331 65 336 Q 71 336 68 342 Q 72 348 65 348 Q 63 354 58 349 Q 51 352 53 345 Q 48 341 53 338 Z'),
      },
      { id: 'daisy-fg-2-center', label: 'Серединка ромашки', strokeWidth: 0.95, shape: c(60, 343, 3.0) },
      {
        id: 'daisy-fg-3',
        label: 'Ромашка',
        strokeWidth: 1.15,
        shape: p('M 122 348 Q 126 342 130 346 Q 136 346 133 352 Q 137 357 130 357 Q 128 363 123 358 Q 117 361 119 354 Q 114 350 119 348 Z'),
      },
      { id: 'daisy-fg-3-center', label: 'Серединка ромашки', strokeWidth: 0.95, shape: c(126, 352, 2.8) },
      {
        id: 'daisy-fg-4',
        label: 'Ромашка',
        strokeWidth: 1.15,
        shape: p('M 142 346 Q 146 340 150 344 Q 156 344 153 350 Q 156 355 150 355 Q 148 360 144 356 Q 138 358 140 352 Q 135 348 140 346 Z'),
      },
      { id: 'daisy-fg-4-center', label: 'Серединка ромашки', strokeWidth: 0.95, shape: c(146, 350, 2.7) },

      /* Left drooping bluebells */
      { id: 'bluebell-l-1', label: 'Дзвіночок', strokeWidth: 1.2, shape: p('M 76 354 Q 80 346 86 350 Q 86 359 80 364 Q 76 360 76 354 Z') },
      { id: 'bluebell-l-2', label: 'Дзвіночок', strokeWidth: 1.2, shape: p('M 90 346 Q 94 338 100 342 Q 100 351 94 356 Q 90 352 90 346 Z') },
      { id: 'bluebell-l-3', label: 'Дзвіночок', strokeWidth: 1.2, shape: p('M 101 339 Q 106 333 111 338 Q 110 346 105 349 Q 101 345 101 339 Z') },

      /* Bottom-left clover cluster & pink clover puff */
      {
        id: 'clover-1',
        label: 'Конюшина',
        strokeWidth: 1.2,
        shape: p('M 42 368 Q 34 360 40 354 Q 48 356 48 364 Q 56 360 58 368 Q 52 374 46 372 Q 44 380 38 378 Q 34 372 42 368 Z'),
      },
      {
        id: 'clover-2',
        label: 'Конюшина',
        strokeWidth: 1.2,
        shape: p('M 108 374 Q 100 366 106 360 Q 114 362 114 370 Q 122 366 124 374 Q 118 380 112 378 Q 110 386 104 384 Q 100 378 108 374 Z'),
      },
      { id: 'clover-puff', label: 'Квітка конюшини', strokeWidth: 1.2, shape: e(144, 376, 6.2, 5.2) },

      /* Right foreground buttercups */
      {
        id: 'buttercup-1',
        label: 'Жовтець',
        strokeWidth: 1.15,
        shape: p('M 284 364 Q 288 358 292 362 Q 297 363 295 368 Q 296 374 290 373 Q 285 375 284 370 Q 280 368 284 364 Z'),
      },
      { id: 'buttercup-1-center', label: 'Серединка жовтця', strokeWidth: 0.9, shape: c(289, 368, 1.9) },
      {
        id: 'buttercup-2',
        label: 'Жовтець',
        strokeWidth: 1.15,
        shape: p('M 296 376 Q 300 370 304 374 Q 309 375 307 380 Q 308 386 302 385 Q 297 387 296 382 Q 292 380 296 376 Z'),
      },
      { id: 'buttercup-2-center', label: 'Серединка жовтця', strokeWidth: 0.9, shape: c(301, 380, 1.9) },

      /* Right drooping bluebells & tall white daisy */
      { id: 'bluebell-r-1', label: 'Дзвіночок', strokeWidth: 1.2, shape: p('M 346 304 Q 350 298 356 302 Q 355 310 350 314 Q 345 310 346 304 Z') },
      { id: 'bluebell-r-2', label: 'Дзвіночок', strokeWidth: 1.2, shape: p('M 358 312 Q 362 306 368 310 Q 367 318 362 322 Q 357 318 358 312 Z') },
      { id: 'bluebell-r-3', label: 'Дзвіночок', strokeWidth: 1.2, shape: p('M 370 322 Q 374 316 380 320 Q 379 328 374 332 Q 369 328 370 322 Z') },
      {
        id: 'daisy-fg-r',
        label: 'Лісова ромашка',
        strokeWidth: 1.1,
        shape: p('M 380 288 Q 384 282 388 286 Q 393 287 390 292 Q 392 296 386 296 Q 382 298 381 293 Q 377 291 380 288 Z'),
      },
      { id: 'daisy-fg-r-center', label: 'Серединка ромашки', strokeWidth: 0.9, shape: c(385, 291, 2.0) },

      /* Right bottom sweeping feathered fern fronds */
      {
        id: 'fern-r-2',
        label: 'Лист папороті',
        strokeWidth: 1.25,
        shape: p(
          'M 304 374 L 314 366 L 318 368 L 326 359 L 331 362 L 340 355 L 350 356 L 342 365 L 339 369 L 329 375 L 326 378 L 314 384 Z'
        ),
      },
      {
        id: 'fern-r-1',
        label: 'Велика папороть',
        strokeWidth: 1.35,
        shape: p(
          'M 326 400 L 330 386 L 338 384 L 340 370 L 350 368 L 354 354 L 364 352 L 370 340 L 380 338 L 388 328 L 400 324 L 400 352 L 392 356 L 390 364 L 380 368 L 376 378 L 368 382 L 366 392 L 358 400 Z'
        ),
      },
      {
        id: 'fern-r-3',
        label: 'Нижня папороть',
        strokeWidth: 1.35,
        shape: p(
          'M 366 400 L 372 386 L 380 384 L 386 372 L 394 370 L 400 360 L 400 400 Z'
        ),
      },
    ],
    details: [
      /* Birch bark dark horizontal dashes (clipped cleanly to birch trunks) */
      {
        shape: p('M 14 26 L 20 26 M 18 52 L 24 52 M 13 84 L 20 84 M 16 122 L 23 122 M 14 156 L 21 156 M 17 194 L 25 194'),
        strokeWidth: 1.6,
        opacity: 0.72,
        afterRegionId: 'birch-l-1',
        clipToRegion: true,
      },
      {
        shape: p('M 52 22 L 60 22 M 56 44 L 65 44 M 50 70 L 58 70 M 54 96 L 64 96 M 50 118 L 59 118'),
        strokeWidth: 1.8,
        opacity: 0.75,
        afterRegionId: 'birch-l-2',
        clipToRegion: true,
      },

      /* Pine tree trunk bark lines */
      {
        shape: p('M 372 16 L 372 78 M 376 92 L 376 176 M 370 156 L 370 242 M 378 198 L 378 258'),
        strokeWidth: 1.2,
        opacity: 0.45,
        afterRegionId: 'trunk-r-fg',
        clipToRegion: true,
      },

      /* Pine bough needle clusters */
      {
        shape: p(
          'M 304 16 L 320 24 M 322 40 L 348 48 M 316 70 L 352 80 M 332 104 L 372 114 M 372 56 L 396 66'
        ),
        strokeWidth: 1.1,
        opacity: 0.36,
        afterRegionId: 'pine-bough-r-1',
        clipToRegion: true,
      },
      {
        shape: p('M 326 142 L 354 146 L 386 158'),
        strokeWidth: 1.1,
        opacity: 0.36,
        afterRegionId: 'pine-bough-r-2',
        clipToRegion: true,
      },

      /* Main spruce inner branch arcs */
      {
        shape: p(
          'M 248 64 Q 242 74 238 80 M 248 68 Q 256 76 262 82 M 246 92 Q 236 106 230 114 M 250 96 Q 264 108 274 118 M 248 128 Q 236 142 228 152 M 252 132 Q 268 144 282 154 M 246 164 Q 232 178 224 186 M 252 164 Q 270 176 284 186'
        ),
        strokeWidth: 1.1,
        opacity: 0.42,
        afterRegionId: 'pine-main',
        clipToRegion: true,
      },

      /* Soft curling smoke wisps inside smoke plume */
      {
        shape: p('M 94 60 Q 98 46 112 40 M 120 26 Q 138 22 152 10'),
        strokeWidth: 1.0,
        opacity: 0.3,
        afterRegionId: 'smoke-plume',
        clipToRegion: true,
      },

      /* Log cabin side wall horizontal log courses — converging to VP_L = (-360, 220) */
      {
        shape: p(
          'M 28 180.5 L 90 174.5 M 28 195.5 L 90 191.5 M 28 210 L 90 208.5 M 28 224.5 L 90 225.5 M 28 239.5 L 90 242.5 M 28 254.5 L 90 259.5 M 28 268 L 90 275'
        ),
        strokeWidth: 1.45,
        opacity: 0.72,
        afterRegionId: 'cabin-wall-side',
        clipToRegion: true,
      },

      /* Log cabin front wall horizontal log courses (clipped) */
      {
        shape: p(
          'M 88 168 L 246 158 M 88 184 L 246 175 M 88 200 L 246 192 M 88 216 L 246 208 M 88 232 L 246 225 M 88 248 L 246 242 M 88 264 L 246 258'
        ),
        strokeWidth: 1.5,
        opacity: 0.7,
        afterRegionId: 'cabin-wall-front',
        clipToRegion: true,
      },

      /* Subtle log-end growth rings */
      { shape: c(88, 166, 3.2), strokeWidth: 0.9, opacity: 0.45, afterRegionId: 'log-end-fl-1', clipToRegion: true },
      { shape: c(88, 200, 3.2), strokeWidth: 0.9, opacity: 0.45, afterRegionId: 'log-end-fl-3', clipToRegion: true },
      { shape: c(88, 234, 3.2), strokeWidth: 0.9, opacity: 0.45, afterRegionId: 'log-end-fl-5', clipToRegion: true },
      { shape: c(88, 268, 3.2), strokeWidth: 0.9, opacity: 0.45, afterRegionId: 'log-end-fl-7', clipToRegion: true },

      /* Vertical planks on front gable (clipped) */
      {
        shape: p(
          'M 110 144 L 110 162 M 126 128 L 126 160 M 142 114 L 142 159 M 158 100 L 158 158 M 176 86 L 176 156 M 192 100 L 192 155 M 208 114 L 208 154 M 224 128 L 224 152'
        ),
        strokeWidth: 1.35,
        opacity: 0.65,
        afterRegionId: 'gable-wall',
        clipToRegion: true,
      },

      /* Roof wooden shingle rows — bilinearly aligned between ridge (174,67)-(94,90) and eave (82,174)-(10,181.5) */
      {
        shape: p(
          'M 80 105 L 159 85 M 66 121 L 143 103 M 52 136 L 128 121 M 38 151 L 113 138 M 24 166 L 97 156'
        ),
        strokeWidth: 1.25,
        opacity: 0.56,
        afterRegionId: 'roof-slope-l',
        clipToRegion: true,
      },
      /* Staggered shingle tile dividers running parallel to the front/rear roof rakes */
      {
        shape: p(
          'M 140 77 L 125 94 M 114 84 L 99 100 M 128 107 L 113 123 M 102 113 L 87 129 M 77 119 L 62 135 M 113 124 L 98 140 M 87 129 L 72 145 M 62 134 L 47 150 M 98 141 L 83 157 M 72 145 L 57 161 M 47 150 L 32 165 M 83 159 L 68 175 M 57 162 L 42 178 M 32 165 L 17 181'
        ),
        strokeWidth: 1.1,
        opacity: 0.5,
        afterRegionId: 'roof-slope-l',
        clipToRegion: true,
      },

      /* Front door vertical planks & upper rail (clipped) */
      {
        shape: p('M 139 167 L 139 275 M 150 205 L 150 275 M 161 167 L 161 275 M 129 212 L 171 211'),
        strokeWidth: 1.25,
        opacity: 0.52,
        afterRegionId: 'door-panel',
        clipToRegion: true,
      },
      /* Keyhole under door handle */
      { shape: c(164.5, 229.5, 1.1), fill: COLORING_OUTLINE_HEX, stroke: 'none' },

      /* Hanging herb basket weave & suspension cord */
      { shape: p('M 103 198 Q 112 178 121 198'), strokeWidth: 1.3, afterRegionId: 'cabin-wall-front' },
      { shape: c(112, 185, 1.8), fill: COLORING_OUTLINE_HEX, stroke: 'none', afterRegionId: 'cabin-wall-front' },
      {
        shape: p('M 101 206 Q 112 210 123 206 M 102 213 Q 112 216 122 213 M 108 200 L 108 219 M 116 200 L 116 219'),
        strokeWidth: 1.0,
        opacity: 0.52,
        afterRegionId: 'herb-basket',
        clipToRegion: true,
      },

      /* Climbing rose vine winding stem & rose petal swirls */
      {
        shape: p('M 216 164 C 228 164 238 176 242 192 C 246 212 242 232 238 258'),
        strokeWidth: 1.5,
        opacity: 0.78,
        afterRegionId: 'cabin-wall-front',
      },
      { shape: p('M 244 185 Q 247 183 248 187 Q 245 189 243 186'), strokeWidth: 0.9, opacity: 0.6 },
      { shape: p('M 239 201 Q 242 199 243 203 Q 240 205 238 202'), strokeWidth: 0.9, opacity: 0.6 },
      { shape: p('M 244 218 Q 247 216 248 220 Q 245 222 243 219'), strokeWidth: 0.9, opacity: 0.6 },
      { shape: p('M 241 249 Q 244 247 245 251 Q 242 253 240 250'), strokeWidth: 0.9, opacity: 0.6 },

      /* Porch deck board seams (clipped cleanly) */
      {
        shape: p(
          'M 102 288 L 258 276 M 112 293 L 260 280 M 122 298 L 261 284 M 148 278 L 154 298 M 180 276 L 186 294 M 214 274 L 220 290'
        ),
        strokeWidth: 1.15,
        opacity: 0.48,
        afterRegionId: 'porch-deck',
        clipToRegion: true,
      },

      /* Honey jar cloth twine ties & glass highlight arcs */
      { shape: p('M 121 278 Q 131 282 141 278'), strokeWidth: 1.35, opacity: 0.78 },
      { shape: p('M 125 282 Q 124 287 126 290'), strokeWidth: 1.1, stroke: '#FFFFFF', opacity: 0.65 },
      { shape: p('M 151 304 Q 162 308 173 304'), strokeWidth: 1.45, opacity: 0.8 },
      { shape: p('M 155 309 Q 154 316 157 320'), strokeWidth: 1.2, stroke: '#FFFFFF', opacity: 0.65 },

      /* Flower pot leaf, geranium petal swirls & forget-me-not dot centers */
      {
        shape: p('M 101 248 L 106 258 M 112 242 L 111 258 M 122 249 L 116 258'),
        strokeWidth: 1.1,
        opacity: 0.52,
        afterRegionId: 'geranium-l-foliage',
      },
      { shape: c(101, 246, 1.3), fill: '#FFFFFF', stroke: 'none', opacity: 0.55 },
      { shape: c(112, 240, 1.4), fill: '#FFFFFF', stroke: 'none', opacity: 0.55 },
      { shape: c(122, 247, 1.2), fill: '#FFFFFF', stroke: 'none', opacity: 0.55 },
      { shape: c(191, 244, 1.2), fill: '#FFFFFF', strokeWidth: 0.8 },
      { shape: c(199, 240, 1.25), fill: '#FFFFFF', strokeWidth: 0.8 },
      { shape: c(206, 246, 1.2), fill: '#FFFFFF', strokeWidth: 0.8 },
      { shape: c(195, 249, 1.1), fill: '#FFFFFF', strokeWidth: 0.8 },

      /* Fern central midribs */
      {
        shape: p('M 72 290 Q 59 264 50 236 M 66 293 Q 42 276 24 260 M 82 291 Q 84 266 90 244'),
        strokeWidth: 1.05,
        opacity: 0.52,
      },
      {
        shape: p('M 336 398 Q 368 360 398 328'),
        strokeWidth: 1.2,
        opacity: 0.55,
        afterRegionId: 'fern-r-1',
        clipToRegion: true,
      },
      {
        shape: p('M 310 380 Q 328 368 346 358'),
        strokeWidth: 1.05,
        opacity: 0.5,
        afterRegionId: 'fern-r-2',
        clipToRegion: true,
      },

      /* Wildflower stems (arched cleanly over nodding bluebell tops & behind daisies) */
      {
        shape: p(
          'M 29 338 L 28 370 M 60 348 L 62 378 M 126 356 L 128 392 M 146 354 L 150 386 M 74 374 Q 72 342 82 349 M 86 376 Q 86 332 96 340 M 98 372 Q 100 326 108 335 M 289 374 L 286 394 M 301 386 L 298 398 M 342 338 Q 340 296 352 300 M 354 340 Q 354 300 364 308 M 366 342 Q 368 308 376 318 M 385 296 L 384 328'
        ),
        strokeWidth: 1.15,
        opacity: 0.58,
        afterRegionId: 'meadow-main',
      },

      /* Grass tuft accents scattered cleanly across meadow & around bear's feet */
      {
        shape: p(
          'M 12 376 L 8 364 M 18 376 L 19 362 M 72 388 L 68 376 M 78 388 L 80 374 M 168 362 L 164 352 M 266 372 L 264 360 M 272 372 L 276 358 M 322 362 L 320 350 M 268 350 L 265 344 M 332 350 L 336 344'
        ),
        strokeWidth: 1.05,
        opacity: 0.42,
      },
    ],
  },

  /* -------------------------------------------------------------------------
   * ХАТИНКА ЛИСИЧКИ (cottage-fox) — детальна версія за cottages/fox.webp
   * (без самої лисички: вона накладається автоматично з розмальовки лисички)
   * ------------------------------------------------------------------------- */
  {
    id: 'cottage-fox',
    kind: 'cottage',
    animalId: 'fox',
    title: 'Хатинка лисички',
    referenceImageUrl: '/src/assets/images/cottages/fox.webp',
    viewBox: '0 0 400 400',
    ownerOverlay: {
      animalId: 'fox',
      x: 290,
      bottomY: 344,
      scale: 0.34,
      ownerCenterX: 205,
      ownerBottomY: 342,
    },
    regions: [
      /* --- 1. FLUFFY CLOUDS & CURLING CHIMNEY SMOKE --- */
      {
        id: 'cloud-mid',
        label: 'Хмарка',
        strokeWidth: 1.25,
        shape: p(
          'M 176 74 Q 170 60 184 52 Q 192 38 212 42 Q 224 28 242 36 Q 254 46 248 64 Q 232 82 176 74 Z'
        ),
      },
      {
        id: 'cloud-top',
        label: 'Хмарки',
        strokeWidth: 1.25,
        shape: p(
          'M 140 24 Q 134 10 150 4 L 222 0 Q 218 18 202 22 Q 186 34 166 26 Q 152 34 140 24 Z'
        ),
      },
      {
        id: 'smoke-plume',
        label: 'Димок із комина',
        strokeWidth: 1.25,
        shape: p(
          'M 248 76 C 240 62 244 46 258 40 C 264 26 278 16 292 18 C 298 6 310 0 322 0 L 336 0 C 330 16 316 26 302 28 C 296 42 282 52 268 54 C 266 64 260 72 256 76 Z'
        ),
      },

      /* --- 2. DISTANT WOODLAND, GNARLED OAK (LEFT) & BIRCH (RIGHT) --- */
      {
        id: 'forest-far-l',
        label: 'Далекі дерева зліва',
        strokeWidth: 1.35,
        shape: p(
          'M 0 112 Q 28 96 62 118 Q 86 108 106 132 L 106 250 L 0 250 Z'
        ),
      },
      {
        id: 'forest-far-r',
        label: 'Далекий ліс справа',
        strokeWidth: 1.35,
        shape: p(
          'M 276 112 Q 302 98 326 114 Q 350 94 374 118 L 400 114 L 400 246 L 276 246 Z'
        ),
      },
      {
        id: 'trunk-r-far-1',
        label: 'Стовбур дерева',
        strokeWidth: 1.3,
        shape: p('M 332 108 L 340 108 L 342 248 L 330 248 Z'),
      },
      {
        id: 'trunk-r-far-2',
        label: 'Стовбур дерева',
        strokeWidth: 1.3,
        shape: p('M 348 118 L 358 118 Q 360 184 366 252 L 344 252 Q 348 184 348 118 Z'),
      },
      {
        id: 'birch-r',
        label: 'Біла береза',
        strokeWidth: 1.75,
        shape: p('M 380 0 L 392 0 L 396 250 L 376 250 Z'),
      },
      {
        id: 'birch-canopy-r',
        label: 'Крона берези',
        strokeWidth: 1.5,
        shape: p(
          'M 326 0 L 400 0 L 400 144 Q 388 152 374 140 Q 358 150 344 132 Q 326 132 324 112 Q 308 100 318 82 Q 308 62 324 50 Q 312 30 326 18 Z'
        ),
      },

      /* Left slender gnarled oak trunk curving gracefully into reaching branches */
      {
        id: 'oak-trunk-l',
        label: 'Стовбур дуба',
        strokeWidth: 1.9,
        shape: p(
          'M 0 264 C 8 228 14 186 22 138 C 28 96 34 56 36 0 L 58 0 C 54 28 56 48 66 60 C 84 48 106 44 128 50 L 125 58 C 106 54 88 60 72 70 C 56 88 46 122 38 164 C 30 206 24 238 16 266 L 0 266 Z'
        ),
      },
      {
        id: 'oak-canopy-1',
        label: 'Крона дуба',
        strokeWidth: 1.65,
        shape: p(
          'M 0 0 L 146 0 Q 142 18 126 20 Q 124 38 106 34 Q 94 50 76 42 Q 66 58 48 50 Q 34 66 16 58 Q 6 66 0 60 Z'
        ),
      },
      {
        id: 'oak-canopy-2',
        label: 'Дубова гілка',
        strokeWidth: 1.5,
        shape: p(
          'M 92 38 Q 102 26 116 32 Q 130 22 146 30 Q 162 36 158 50 Q 146 60 132 54 Q 118 66 104 56 Q 90 54 92 38 Z'
        ),
      },
      {
        id: 'bush-left',
        label: 'Лівий кущик',
        strokeWidth: 1.65,
        shape: p(
          'M 0 224 Q 18 212 34 226 Q 52 214 68 232 Q 86 236 86 258 L 86 308 L 0 314 Z'
        ),
      },
      {
        id: 'bush-right',
        label: 'Кущі за стежкою',
        strokeWidth: 1.6,
        shape: p(
          'M 294 234 Q 312 220 330 232 Q 350 218 370 234 Q 386 226 400 238 L 400 302 L 294 302 Z'
        ),
      },

      /* --- 3. MEADOW, CONNECTED SIDE TRAIL & ORGANIC COBBLESTONE PATH --- */
      {
        id: 'meadow-main',
        label: 'Лісова галявина',
        strokeWidth: 1.65,
        shape: p('M 0 258 C 92 246 218 242 400 256 L 400 400 L 0 400 Z'),
      },
      {
        id: 'path-branch',
        label: 'Лісова стежечка',
        strokeWidth: 1.35,
        shape: p(
          'M 232 320 C 262 316 294 302 316 286 C 334 272 328 258 342 250 L 354 252 C 344 268 350 288 334 312 C 316 338 292 356 270 364 L 228 334 Z'
        ),
      },
      {
        id: 'path',
        label: 'Доріжка з камінців',
        strokeWidth: 1.55,
        shape: p(
          'M 176 300 L 228 298 C 254 318 280 348 298 400 L 122 400 C 142 364 164 332 176 300 Z'
        ),
      },
      /* Organic, staggered rounded river-stone pavers along main path */
      { id: 'cobble-1', label: 'Камінчик', strokeWidth: 1.1, shape: p('M 183 310 C 184 305 198 304 203 308 C 206 312 199 317 190 316 C 184 315 182 313 183 310 Z') },
      { id: 'cobble-2', label: 'Камінчик', strokeWidth: 1.1, shape: p('M 209 314 C 212 308 224 308 229 312 C 232 317 224 322 216 320 C 210 319 208 317 209 314 Z') },
      { id: 'cobble-3', label: 'Камінчик', strokeWidth: 1.1, shape: p('M 174 326 C 176 320 189 318 195 323 C 199 327 193 333 183 332 C 176 332 173 329 174 326 Z') },
      { id: 'cobble-4', label: 'Камінчик', strokeWidth: 1.1, shape: p('M 201 329 C 203 322 218 320 226 325 C 230 330 221 337 211 336 C 204 335 199 333 201 329 Z') },
      { id: 'cobble-5', label: 'Камінчик', strokeWidth: 1.1, shape: p('M 232 329 C 235 324 244 324 249 329 C 251 334 244 339 237 338 C 232 337 230 333 232 329 Z') },
      { id: 'cobble-6', label: 'Камінчик', strokeWidth: 1.1, shape: p('M 164 344 C 166 337 180 336 189 340 C 194 344 188 352 177 352 C 169 352 162 349 164 344 Z') },
      { id: 'cobble-7', label: 'Камінчик', strokeWidth: 1.1, shape: p('M 197 346 C 200 339 216 339 224 344 C 228 349 220 356 208 356 C 200 355 195 351 197 346 Z') },
      { id: 'cobble-8', label: 'Камінчик', strokeWidth: 1.1, shape: p('M 232 345 C 235 339 249 339 256 345 C 260 351 251 358 240 357 C 233 356 230 351 232 345 Z') },
      { id: 'cobble-9', label: 'Камінчик', strokeWidth: 1.1, shape: p('M 152 365 C 154 358 170 356 179 361 C 185 365 178 373 166 373 C 157 373 150 370 152 365 Z') },
      { id: 'cobble-10', label: 'Камінчик', strokeWidth: 1.1, shape: p('M 187 363 C 190 356 208 356 218 362 C 223 367 215 376 202 375 C 192 375 184 370 187 363 Z') },
      { id: 'cobble-11', label: 'Камінчик', strokeWidth: 1.1, shape: p('M 226 367 C 229 359 248 358 259 364 C 264 369 256 377 242 377 C 231 377 224 372 226 367 Z') },
      { id: 'cobble-12', label: 'Камінчик', strokeWidth: 1.1, shape: p('M 140 385 C 143 377 160 376 172 381 C 178 386 170 394 156 394 C 145 394 138 390 140 385 Z') },
      { id: 'cobble-13', label: 'Камінчик', strokeWidth: 1.1, shape: p('M 181 384 C 184 376 204 376 216 382 C 222 387 213 396 199 396 C 187 396 178 390 181 384 Z') },
      { id: 'cobble-14', label: 'Камінчик', strokeWidth: 1.1, shape: p('M 226 387 C 230 379 250 378 263 384 C 269 390 260 397 245 397 C 233 397 223 392 226 387 Z') },
      { id: 'cobble-15', label: 'Камінчик', strokeWidth: 1.1, shape: p('M 268 386 C 272 382 282 382 286 388 C 288 393 281 397 273 396 C 267 395 266 390 268 386 Z') },

      /* --- 4. HALF-TIMBERED COTTAGE WALLS & STONE PLINTH --- */
      /* Left side wall (closed cleanly up behind left gable — zero gap!) */
      {
        id: 'fox-wall-side',
        label: 'Бічна стіна хатинки',
        strokeWidth: 2.0,
        shape: p('M 58 188 L 146 184 L 146 292 L 58 282 Z'),
      },
      {
        id: 'fox-wall-side-stone',
        label: 'Кам’яний цоколь зліва',
        strokeWidth: 1.7,
        shape: p('M 58 258 L 146 268 L 146 292 L 58 282 Z'),
      },
      /* Left gable upper triangle */
      {
        id: 'fox-gable-l',
        label: 'Лівий фронтон',
        strokeWidth: 2.0,
        shape: p('M 98 106 L 56 196 L 146 190 Z'),
      },
      /* Front main plaster wall + stone plinth */
      {
        id: 'fox-wall-front',
        label: 'Передня стіна хатинки',
        strokeWidth: 2.1,
        shape: p('M 146 196 L 244 196 L 244 298 L 146 296 Z'),
      },
      {
        id: 'fox-wall-front-stone',
        label: 'Кам’яний цоколь',
        strokeWidth: 1.7,
        shape: p('M 146 268 L 176 268 L 176 296 L 146 296 Z'),
      },
      /* Right extension wall */
      {
        id: 'fox-wall-right',
        label: 'Права стіна хатинки',
        strokeWidth: 2.0,
        shape: p('M 238 202 L 304 204 L 304 278 L 238 282 Z'),
      },
      /* Front steep triangular gable */
      {
        id: 'fox-gable-f',
        label: 'Передній фронтон',
        strokeWidth: 2.1,
        shape: p('M 192 124 L 154 198 L 236 198 Z'),
      },

      /* Half-timber oak framing beams */
      { id: 'timber-post-l', label: 'Дерев’яна балка', strokeWidth: 1.5, shape: p('M 54 198 L 62 198 L 62 282 L 54 282 Z') },
      { id: 'timber-post-corner', label: 'Кутова балка', strokeWidth: 1.6, shape: p('M 142 194 L 151 194 L 151 296 L 142 296 Z') },
      { id: 'timber-post-r', label: 'Балка справа', strokeWidth: 1.5, shape: p('M 294 204 L 302 204 L 302 278 L 294 278 Z') },
      { id: 'timber-beam-mid', label: 'Поперечна балка', strokeWidth: 1.5, shape: p('M 146 196 L 238 196 L 238 203 L 146 203 Z') },
      { id: 'timber-diag-l1', label: 'Балка', strokeWidth: 1.35, shape: p('M 62 212 L 80 258 L 74 260 L 58 214 Z') },
      { id: 'timber-diag-l2', label: 'Балка', strokeWidth: 1.35, shape: p('M 142 212 L 122 264 L 116 262 L 136 210 Z') },
      { id: 'timber-diag-f1', label: 'Балка фронтону', strokeWidth: 1.3, shape: p('M 164 198 L 180 156 L 185 158 L 170 198 Z') },
      { id: 'timber-diag-f2', label: 'Балка фронтону', strokeWidth: 1.3, shape: p('M 218 198 L 202 156 L 197 158 L 212 198 Z') },

      /* --- 5. WARM GLOWING WINDOWS --- */
      /* Left gable attic window (aligned to left wall VP_L = (-320, 224)) */
      { id: 'l-attic-frame', label: 'Рама горищного вікна', strokeWidth: 1.7, shape: p('M 86 149 L 108 145 L 108 174 L 86 176.5 Z') },
      { id: 'l-attic-pane-1', label: 'Шибка', strokeWidth: 1.1, shape: p('M 89.5 152.2 L 95.8 151.1 L 95.8 160.8 L 89.5 161.6 Z') },
      { id: 'l-attic-pane-2', label: 'Шибка', strokeWidth: 1.1, shape: p('M 98.2 150.7 L 104.5 149.6 L 104.5 159.7 L 98.2 160.5 Z') },
      { id: 'l-attic-pane-3', label: 'Шибка', strokeWidth: 1.1, shape: p('M 89.5 163.6 L 95.8 162.8 L 95.8 172.2 L 89.5 172.9 Z') },
      { id: 'l-attic-pane-4', label: 'Шибка', strokeWidth: 1.1, shape: p('M 98.2 162.5 L 104.5 161.7 L 104.5 171.3 L 98.2 171.9 Z') },

      /* Left lower window (unobstructed by ivy, matched to left wall VP_L = (-320, 224)) */
      { id: 'l-win-frame', label: 'Рама вікна зліва', strokeWidth: 1.85, shape: p('M 76 218 L 114 216 L 114 257.5 L 76 254.5 Z') },
      { id: 'l-win-sill', label: 'Підвіконня', strokeWidth: 1.6, shape: p('M 73 253.8 L 117 257.3 L 117 263.5 L 73 259.6 Z') },
      { id: 'l-win-pane-1', label: 'Шибка', strokeWidth: 1.1, shape: p('M 80.5 222.5 L 93.5 221.8 L 93.5 236.5 L 80.5 235.9 Z') },
      { id: 'l-win-pane-2', label: 'Шибка', strokeWidth: 1.1, shape: p('M 96 221.7 L 109.5 221 L 109.5 237.2 L 96 236.6 Z') },
      { id: 'l-win-pane-3', label: 'Шибка', strokeWidth: 1.1, shape: p('M 80.5 238.1 L 93.5 238.8 L 93.5 252.4 L 80.5 251.2 Z') },
      { id: 'l-win-pane-4', label: 'Шибка', strokeWidth: 1.1, shape: p('M 96 238.9 L 109.5 239.6 L 109.5 253.8 L 96 252.6 Z') },

      /* Front gable attic window */
      { id: 'f-attic-frame', label: 'Рама вікна на фронтоні', strokeWidth: 1.7, shape: r(180, 150, 22, 27, 2) },
      { id: 'f-attic-pane-1', label: 'Шибка', strokeWidth: 1.15, shape: r(184, 154, 6, 8.5, 1) },
      { id: 'f-attic-pane-2', label: 'Шибка', strokeWidth: 1.15, shape: r(192, 154, 6, 8.5, 1) },
      { id: 'f-attic-pane-3', label: 'Шибка', strokeWidth: 1.15, shape: r(184, 164.5, 6, 8.5, 1) },
      { id: 'f-attic-pane-4', label: 'Шибка', strokeWidth: 1.15, shape: r(192, 164.5, 6, 8.5, 1) },

      /* Right wide cottage window (3x2 warm panes) */
      { id: 'r-win-frame', label: 'Рама правого вікна', strokeWidth: 1.8, shape: r(238, 218, 40, 34, 2) },
      { id: 'r-win-sill', label: 'Підвіконня', strokeWidth: 1.6, shape: r(236, 250, 44, 5.5, 2) },
      { id: 'r-win-pane-1', label: 'Шибка', strokeWidth: 1.05, shape: r(242, 222, 9.5, 12, 1) },
      { id: 'r-win-pane-2', label: 'Шибка', strokeWidth: 1.05, shape: r(253.5, 222, 9.5, 12, 1) },
      { id: 'r-win-pane-3', label: 'Шибка', strokeWidth: 1.05, shape: r(265, 222, 9.5, 12, 1) },
      { id: 'r-win-pane-4', label: 'Шибка', strokeWidth: 1.05, shape: r(242, 236, 9.5, 12, 1) },
      { id: 'r-win-pane-5', label: 'Шибка', strokeWidth: 1.05, shape: r(253.5, 236, 9.5, 12, 1) },
      { id: 'r-win-pane-6', label: 'Шибка', strokeWidth: 1.05, shape: r(265, 236, 9.5, 12, 1) },

      /* --- 6. OPEN BLUE DUTCH DOOR, GOLDEN INTERIOR & STEP --- */
      { id: 'door-frame', label: 'Дверна коробка', strokeWidth: 2.0, shape: r(170, 208, 42, 90, 2) },
      { id: 'door-interior', label: 'Затишне світло всередині', strokeWidth: 1.7, shape: r(176, 213, 30, 46, 1) },
      { id: 'door-lower', label: 'Нижня стулка дверей', strokeWidth: 2.0, shape: r(176, 255, 30, 42, 1) },
      {
        id: 'door-upper',
        label: 'Відкрита стулка дверей',
        strokeWidth: 2.0,
        shape: p('M 208 212 L 236 208 L 236 254 L 208 256 Z'),
      },
      { id: 'door-upper-win-frame', label: 'Рама віконця', strokeWidth: 1.35, shape: p('M 216 220 L 228 218 L 228 238 L 216 239 Z') },
      { id: 'door-upper-pane-1', label: 'Шибка', strokeWidth: 1.0, shape: p('M 218 222 L 221.5 221.5 L 221.5 228 L 218 228.5 Z') },
      { id: 'door-upper-pane-2', label: 'Шибка', strokeWidth: 1.0, shape: p('M 222.5 221 L 226 220.5 L 226 227.5 L 222.5 228 Z') },
      { id: 'door-upper-pane-3', label: 'Шибка', strokeWidth: 1.0, shape: p('M 218 230 L 221.5 229.5 L 221.5 236 L 218 236.5 Z') },
      { id: 'door-upper-pane-4', label: 'Шибка', strokeWidth: 1.0, shape: p('M 222.5 229 L 226 228.5 L 226 235.5 L 222.5 236 Z') },
      { id: 'door-knob', label: 'Ручка дверей', strokeWidth: 1.15, shape: c(181, 268, 2.2) },
      {
        id: 'doorstep',
        label: 'Кам’яна сходинка',
        strokeWidth: 1.8,
        shape: p('M 173 296 L 224 294 L 228 302 L 175 305 Z'),
      },

      /* Hanging wrought-iron wall lantern */
      { id: 'lantern-bracket', label: 'Кріплення ліхтарика', strokeWidth: 1.4, shape: p('M 152 212 Q 158 206 164 214 L 164 220 L 161 220 L 161 215 Q 157 210 153 215 Z') },
      { id: 'lantern-cap', label: 'Дашок ліхтарика', strokeWidth: 1.4, shape: p('M 155 222 L 162 216 L 169 222 Z') },
      { id: 'lantern-glass', label: 'Вогник ліхтарика', strokeWidth: 1.35, shape: p('M 156 222 L 168 222 L 166 236 L 158 236 Z') },
      { id: 'lantern-base', label: 'Дно ліхтарика', strokeWidth: 1.25, shape: p('M 157 236 L 167 236 L 164 240 L 160 240 Z') },

      /* --- 7. COBBLESTONE CHIMNEY & TWIN TERRACOTTA POTS --- */
      { id: 'chimney-pot-l', label: 'Лівий димар', strokeWidth: 1.5, shape: r(248, 70, 6.5, 13, 1.5) },
      { id: 'chimney-pot-r', label: 'Правий димар', strokeWidth: 1.5, shape: r(256, 68, 6.5, 15, 1.5) },
      {
        id: 'chimney-cap',
        label: 'Шапка комина',
        strokeWidth: 1.9,
        shape: p('M 236 82 L 254 78 L 270 84 L 270 91 L 253 94 L 236 89 Z'),
      },
      {
        id: 'chimney-body',
        label: 'Кам’яний комин',
        strokeWidth: 2.0,
        shape: p('M 238 89 L 268 91 L 268 134 L 238 134 Z'),
      },
      { id: 'chimney-stone-1', label: 'Камінь комина', strokeWidth: 1.1, shape: r(240, 93, 10, 7.5, 2) },
      { id: 'chimney-stone-2', label: 'Камінь комина', strokeWidth: 1.1, shape: r(252, 93, 13, 7.5, 2) },
      { id: 'chimney-stone-3', label: 'Камінь комина', strokeWidth: 1.1, shape: r(240, 103, 13, 7.5, 2) },
      { id: 'chimney-stone-4', label: 'Камінь комина', strokeWidth: 1.1, shape: r(255, 103, 10, 7.5, 2) },
      { id: 'chimney-stone-5', label: 'Камінь комина', strokeWidth: 1.1, shape: r(240, 113, 9, 8, 2) },
      { id: 'chimney-stone-6', label: 'Камінь комина', strokeWidth: 1.1, shape: r(251, 113, 14, 8, 2) },

      /* --- 8. GOLDEN THATCHED ROOF WITH STRAIGHT UPPER RIDGE & FRONT DORMER BELOW --- */
      {
        id: 'thatch-main',
        label: 'Солом’яна стріха',
        strokeWidth: 2.3,
        shape: p(
          'M 34 210 C 44 172 64 116 92 84 C 138 92 198 103 260 114 C 284 134 308 168 322 206 L 314 211 L 306 205 L 296 212 L 288 205 L 278 212 L 270 206 L 260 212 L 250 206 L 242 212 L 236 202 C 222 178 208 152 194 140 C 178 152 162 178 148 206 L 138 200 L 130 208 L 122 200 L 114 206 L 124 142 L 100 120 L 74 146 L 62 204 L 54 210 L 46 204 L 40 212 Z'
        ),
      },
      /* Straight upper roof ridge crest running from left gable peak directly to chimney */
      {
        id: 'thatch-ridge',
        label: 'Верхнє ребро стріхи',
        strokeWidth: 1.9,
        shape: p(
          'M 91 84 L 262 114 L 259 122 L 90 92 Z'
        ),
      },

      /* --- 9. LUSH SCALLOPED IVY DRAPES (BELOW UPPER RIDGE!) & TRAILING LEAVES --- */
      {
        id: 'ivy-roof-1',
        label: 'Плющ на даху',
        strokeWidth: 1.2,
        shape: p(
          'M 96 108 Q 96 96 108 98 Q 116 92 126 100 Q 134 102 132 112 Q 126 122 116 116 Q 106 122 98 114 Z'
        ),
      },
      {
        id: 'ivy-roof-2',
        label: 'Зелений плющ',
        strokeWidth: 1.2,
        shape: p(
          'M 128 134 Q 128 122 140 122 Q 150 116 160 122 Q 170 118 176 128 Q 182 136 172 142 Q 162 148 152 142 Q 142 148 132 140 Z'
        ),
      },
      { id: 'ivy-leaf-1', label: 'Листок плюща', strokeWidth: 1.05, shape: p('M 126 144 Q 136 137 138 148 Q 130 155 126 144 Z') },
      { id: 'ivy-leaf-2', label: 'Листок плюща', strokeWidth: 1.05, shape: p('M 114 156 Q 122 148 126 158 Q 118 166 114 156 Z') },
      { id: 'ivy-leaf-3', label: 'Листок плюща', strokeWidth: 1.05, shape: p('M 128 168 Q 137 161 140 171 Q 132 179 128 168 Z') },
      { id: 'ivy-leaf-4', label: 'Листок плюща', strokeWidth: 1.05, shape: p('M 113 182 Q 122 175 126 186 Q 118 193 113 182 Z') },
      { id: 'ivy-leaf-5', label: 'Листок плюща', strokeWidth: 1.05, shape: p('M 125 198 Q 135 191 138 201 Q 130 208 125 198 Z') },
      { id: 'ivy-leaf-6', label: 'Листок плюща', strokeWidth: 1.05, shape: p('M 114 214 Q 124 207 128 218 Q 120 225 114 214 Z') },
      { id: 'ivy-leaf-7', label: 'Листок плюща', strokeWidth: 1.05, shape: p('M 128 228 Q 137 221 139 231 Q 131 238 128 228 Z') },
      { id: 'ivy-leaf-8', label: 'Листок плюща', strokeWidth: 1.05, shape: p('M 118 242 Q 126 236 129 246 Q 122 253 118 242 Z') },
      { id: 'ivy-leaf-9', label: 'Листок плюща', strokeWidth: 1.05, shape: p('M 126 257 Q 134 252 136 262 Q 128 268 126 257 Z') },
      {
        id: 'ivy-roof-r',
        label: 'Плющ біля комина',
        strokeWidth: 1.15,
        shape: p(
          'M 230 132 Q 232 122 244 125 Q 252 120 262 128 Q 272 126 276 136 Q 282 144 274 150 Q 264 154 254 148 Q 244 152 236 144 Z'
        ),
      },

      /* --- 10. DOORWAY SCALLOPED FLOWERING SHRUB & FEATHERED FERNS --- */
      {
        id: 'garden-bush-r',
        label: 'Квітучий кущик біля дверей',
        strokeWidth: 1.35,
        shape: p(
          'M 214 300 Q 208 290 218 282 Q 218 270 232 274 Q 242 264 252 276 Q 264 278 258 292 Q 262 302 248 304 Q 230 306 214 300 Z'
        ),
      },
      {
        id: 'garden-fl-1',
        label: 'Квіточка',
        strokeWidth: 0.9,
        shape: p('M 222 284 Q 225 279 229 282 Q 233 282 230 287 Q 231 292 226 290 Q 222 292 221 287 Z'),
      },
      {
        id: 'garden-fl-2',
        label: 'Квіточка',
        strokeWidth: 0.9,
        shape: p('M 235 276 Q 238 271 242 274 Q 246 274 243 279 Q 244 284 239 282 Q 235 284 234 279 Z'),
      },
      {
        id: 'garden-fl-3',
        label: 'Квіточка',
        strokeWidth: 0.9,
        shape: p('M 246 286 Q 249 281 253 284 Q 257 284 254 289 Q 255 294 250 292 Q 246 294 245 289 Z'),
      },

      /* Graceful feathered fern fronds framing the wild strawberry patch */
      {
        id: 'fern-l-1',
        label: 'Папороть',
        strokeWidth: 1.15,
        shape: p(
          'M 30 348 Q 20 342 15 332 Q 21 334 26 334 Q 14 326 9 316 Q 16 318 22 320 Q 10 310 6 300 Q 14 303 20 307 Q 8 296 7 286 Q 14 290 19 294 Q 12 282 14 274 Q 22 280 24 290 Q 28 282 32 284 Q 30 294 27 302 Q 35 296 40 300 Q 35 310 30 316 Q 40 312 44 318 Q 38 326 32 330 Q 41 328 45 335 Q 37 342 30 348 Z'
        ),
      },
      {
        id: 'fern-l-2',
        label: 'Лист папороті',
        strokeWidth: 1.15,
        shape: p(
          'M 104 324 Q 96 318 90 309 Q 96 311 100 312 Q 89 304 86 294 Q 92 296 97 299 Q 87 288 86 278 Q 92 282 96 286 Q 92 274 96 268 Q 102 274 103 284 Q 108 276 112 280 Q 110 290 107 297 Q 116 292 120 298 Q 115 306 110 311 Q 119 308 122 315 Q 114 322 104 324 Z'
        ),
      },
      {
        id: 'fern-l-3',
        label: 'Лист папороті',
        strokeWidth: 1.1,
        shape: p(
          'M 118 322 Q 118 310 124 306 Q 126 298 134 296 Q 138 288 144 290 Q 144 298 139 305 Q 146 304 146 310 Q 138 316 130 317 Q 126 323 118 322 Z'
        ),
      },

      /* --- 11. WILD STRAWBERRIES, LEAVES & WHITE BLOSSOMS --- */
      /* Left strawberry leaf clumps */
      {
        id: 'straw-leaf-l1',
        label: 'Листя суниці',
        strokeWidth: 1.25,
        shape: p('M 28 362 Q 16 348 26 336 Q 38 340 38 354 Q 52 346 58 358 Q 48 370 36 368 Q 28 378 18 370 Z'),
      },
      {
        id: 'straw-leaf-l2',
        label: 'Листя суниці',
        strokeWidth: 1.25,
        shape: p('M 64 388 Q 50 374 62 362 Q 76 364 78 378 Q 92 372 96 386 Q 82 396 72 392 Q 62 400 54 394 Z'),
      },
      {
        id: 'straw-leaf-l3',
        label: 'Листя суниці',
        strokeWidth: 1.2,
        shape: p('M 84 366 Q 74 352 84 342 Q 94 344 96 356 Q 108 352 110 364 Q 98 374 84 366 Z'),
      },
      /* Left wild red strawberries (plump heart-shaped berries) */
      { id: 'strawberry-l1', label: 'Суничка', strokeWidth: 1.15, shape: p('M 36 342 C 29 341 28 350 36 357 C 44 350 43 341 36 342 Z') },
      { id: 'strawberry-l2', label: 'Суничка', strokeWidth: 1.15, shape: p('M 68 326 C 61 325 60 334 68 341 C 76 334 75 325 68 326 Z') },
      { id: 'strawberry-l3', label: 'Суничка', strokeWidth: 1.15, shape: p('M 80 346 C 73 345 72 354 80 362 C 88 354 87 345 80 346 Z') },
      { id: 'strawberry-l4', label: 'Суничка', strokeWidth: 1.15, shape: p('M 98 348 C 91 347 90 356 98 364 C 106 356 105 347 98 348 Z') },
      { id: 'strawberry-l5', label: 'Суничка', strokeWidth: 1.15, shape: p('M 102 384 C 95 383 94 391 102 397 C 110 391 109 383 102 384 Z') },
      { id: 'strawberry-l6', label: 'Суничка', strokeWidth: 1.15, shape: p('M 54 366 C 47 365 46 374 54 380 C 62 374 61 365 54 366 Z') },
      /* Left white strawberry blossoms */
      {
        id: 'straw-flower-l1',
        label: 'Квіточка суниці',
        strokeWidth: 1.05,
        shape: p('M 14 364 Q 18 358 22 362 Q 28 362 25 368 Q 27 374 21 373 Q 17 377 14 371 Q 9 369 14 364 Z'),
      },
      { id: 'straw-flower-l1-center', label: 'Серединка квітки', strokeWidth: 0.85, shape: c(19, 368, 2.0) },
      {
        id: 'straw-flower-l2',
        label: 'Квіточка суниці',
        strokeWidth: 1.05,
        shape: p('M 18 384 Q 22 378 26 382 Q 32 382 29 388 Q 31 394 25 393 Q 21 397 18 391 Q 13 389 18 384 Z'),
      },
      { id: 'straw-flower-l2-center', label: 'Серединка квітки', strokeWidth: 0.85, shape: c(23, 388, 2.0) },

      /* Right strawberry leaf clumps */
      {
        id: 'straw-leaf-r1',
        label: 'Листя суниці',
        strokeWidth: 1.25,
        shape: p('M 332 372 Q 320 358 332 346 Q 344 350 344 364 Q 358 356 364 368 Q 354 380 342 378 Q 332 388 322 380 Z'),
      },
      {
        id: 'straw-leaf-r2',
        label: 'Листя суниці',
        strokeWidth: 1.25,
        shape: p('M 372 378 Q 358 364 370 352 Q 384 354 386 368 Q 398 364 400 378 L 400 392 Q 384 396 372 386 Z'),
      },
      /* Right wild red strawberries (plump heart-shaped berries) */
      { id: 'strawberry-r1', label: 'Суничка', strokeWidth: 1.15, shape: p('M 312 348 C 305 347 304 356 312 363 C 320 356 319 347 312 348 Z') },
      { id: 'strawberry-r2', label: 'Суничка', strokeWidth: 1.15, shape: p('M 326 358 C 319 357 318 366 326 374 C 334 366 333 357 326 358 Z') },
      { id: 'strawberry-r3', label: 'Суничка', strokeWidth: 1.15, shape: p('M 358 344 C 351 343 350 352 358 360 C 366 352 365 343 358 344 Z') },
      { id: 'strawberry-r4', label: 'Суничка', strokeWidth: 1.15, shape: p('M 372 356 C 365 355 364 364 372 372 C 380 364 379 355 372 356 Z') },
      { id: 'strawberry-r5', label: 'Суничка', strokeWidth: 1.15, shape: p('M 342 380 C 335 379 334 388 342 395 C 350 388 349 379 342 380 Z') },
      /* Right white strawberry blossoms */
      {
        id: 'straw-flower-r1',
        label: 'Квіточка суниці',
        strokeWidth: 1.05,
        shape: p('M 338 334 Q 342 328 346 332 Q 352 332 349 338 Q 351 344 345 343 Q 341 347 338 341 Q 333 339 338 334 Z'),
      },
      { id: 'straw-flower-r1-center', label: 'Серединка квітки', strokeWidth: 0.85, shape: c(343, 338, 2.0) },
      {
        id: 'straw-flower-r2',
        label: 'Квіточка суниці',
        strokeWidth: 1.05,
        shape: p('M 384 340 Q 388 334 392 338 Q 398 338 395 344 Q 397 350 391 349 Q 387 353 384 347 Q 379 345 384 340 Z'),
      },
      { id: 'straw-flower-r2-center', label: 'Серединка квітки', strokeWidth: 0.85, shape: c(389, 344, 2.0) },
    ],
    details: [
      /* Birch bark dark dashes on right birch tree */
      {
        shape: p('M 380 28 L 386 28 M 385 54 L 392 54 M 379 86 L 386 86 M 384 124 L 393 124 M 378 162 L 387 162 M 383 200 L 393 200 M 378 228 L 386 228'),
        strokeWidth: 1.65,
        opacity: 0.72,
        afterRegionId: 'birch-r',
        clipToRegion: true,
      },

      /* Oak bark texture lines */
      {
        shape: p('M 42 18 C 38 64 30 122 18 192 M 50 32 C 46 72 38 112 30 154 M 62 66 Q 82 58 106 54'),
        strokeWidth: 1.2,
        opacity: 0.42,
        afterRegionId: 'oak-trunk-l',
        clipToRegion: true,
      },

      /* Soft smoke wisps */
      {
        shape: p('M 254 68 Q 258 52 272 44 M 284 32 Q 302 24 316 10'),
        strokeWidth: 1.0,
        opacity: 0.3,
        afterRegionId: 'smoke-plume',
        clipToRegion: true,
      },

      /* Stone masonry seams on plinth walls (clipped cleanly) */
      {
        shape: p(
          'M 58 268 L 146 278 M 58 276 L 146 286 M 80 262 L 80 272 M 106 264 L 106 274 M 128 266 L 128 276 M 92 272 L 92 282 M 118 276 L 118 286'
        ),
        strokeWidth: 1.15,
        opacity: 0.52,
        afterRegionId: 'fox-wall-side-stone',
        clipToRegion: true,
      },
      {
        shape: p('M 146 278 L 176 278 M 146 287 L 176 287 M 160 268 L 160 278 M 154 278 L 154 287 M 168 278 L 168 287'),
        strokeWidth: 1.15,
        opacity: 0.52,
        afterRegionId: 'fox-wall-front-stone',
        clipToRegion: true,
      },

      /* Golden straw thatch direction lines + clear straight roof ridge & front dormer arch */
      {
        shape: p(
          'M 96 96 L 48 196 M 114 98 L 70 186 M 136 101 L 122 196 M 160 105 L 144 196 M 184 109 L 176 124 M 208 113 L 236 198 M 228 117 L 258 202 M 248 120 L 280 202 M 266 130 L 298 202 M 280 144 L 312 200'
        ),
        strokeWidth: 1.2,
        opacity: 0.42,
        afterRegionId: 'thatch-main',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 106 87 L 105 94 M 126 91 L 125 98 M 146 94 L 145 101 M 166 98 L 165 105 M 186 101 L 185 108 M 206 105 L 205 112 M 226 108 L 225 115 M 246 112 L 245 119'
        ),
        strokeWidth: 1.05,
        opacity: 0.48,
        afterRegionId: 'thatch-ridge',
        clipToRegion: true,
      },
      /* Front dormer arch projecting forward below the main straight ridge crest */
      {
        shape: p('M 152 196 C 166 154 180 124 194 118 C 208 124 224 154 238 198 M 152 118 C 138 148 128 176 122 200'),
        strokeWidth: 1.5,
        opacity: 0.72,
        afterRegionId: 'thatch-ridge',
      },

      /* Trailing ivy vine stem linking the staggered leaves cleanly down the corner */
      {
        shape: p('M 134 124 C 118 148 134 170 119 192 C 114 214 134 232 124 260'),
        strokeWidth: 1.35,
        opacity: 0.72,
        afterRegionId: 'fox-wall-side',
      },

      /* Warm golden doorway interior plank & arch hint */
      {
        shape: p('M 186 213 L 186 255 M 196 213 L 196 255 M 178 232 Q 191 224 204 232'),
        strokeWidth: 1.15,
        opacity: 0.45,
        afterRegionId: 'door-interior',
        clipToRegion: true,
      },

      /* Blue Dutch door vertical plank lines */
      {
        shape: p('M 186 255 L 186 297 M 196 255 L 196 297 M 176 262 L 206 262 M 176 290 L 206 290'),
        strokeWidth: 1.1,
        opacity: 0.45,
        afterRegionId: 'door-lower',
        clipToRegion: true,
      },
      {
        shape: p('M 212 246 L 234 244'),
        strokeWidth: 1.05,
        opacity: 0.45,
        afterRegionId: 'door-upper',
        clipToRegion: true,
      },
      { shape: c(232, 240, 1.4), fill: COLORING_OUTLINE_HEX, stroke: 'none' },

      /* Hanging lantern vertical mullion */
      { shape: p('M 162 222 L 162 236'), strokeWidth: 1.0, opacity: 0.65, afterRegionId: 'lantern-glass', clipToRegion: true },

      /* Fern central midribs curving gracefully along each frond */
      {
        shape: p('M 30 346 Q 23 310 15 278 M 104 322 Q 98 296 96 272 M 120 320 Q 132 305 142 293'),
        strokeWidth: 0.95,
        opacity: 0.55,
      },

      /* Wild strawberry stems linking every berry & blossom down into the leaf clumps */
      {
        shape: p(
          'M 36 342 L 32 362 M 68 326 L 64 366 M 80 346 L 84 362 M 98 348 L 96 364 M 102 384 L 90 384 M 54 366 L 46 364 M 19 370 L 24 378 M 23 390 L 32 396 M 312 348 L 326 366 M 326 358 L 334 372 M 358 344 L 352 368 M 372 356 L 376 376 M 342 380 L 338 372 M 343 340 L 340 356 M 389 346 L 386 362'
        ),
        strokeWidth: 1.15,
        opacity: 0.58,
        afterRegionId: 'meadow-main',
      },

      /* Strawberry 3-point leafy calyx caps & delicate pale seed dots */
      {
        shape: p(
          'M 32 343 L 34 346 L 36 343 L 38 346 L 40 343 M 64 327 L 66 330 L 68 327 L 70 330 L 72 327 M 76 347 L 78 350 L 80 347 L 82 350 L 84 347 M 94 349 L 96 352 L 98 349 L 100 352 L 102 349 M 98 385 L 100 388 L 102 385 L 104 388 L 106 385 M 50 367 L 52 370 L 54 367 L 56 370 L 58 367 M 308 349 L 310 352 L 312 349 L 314 352 L 316 349 M 322 359 L 324 362 L 326 359 L 328 362 L 330 359 M 354 345 L 356 348 L 358 345 L 360 348 L 362 345 M 368 357 L 370 360 L 372 357 L 374 360 L 376 357 M 338 381 L 340 384 L 342 381 L 344 384 L 346 381'
        ),
        strokeWidth: 1.05,
        opacity: 0.85,
      },
      {
        shape: p(
          'M 34 349 L 34.4 349.8 M 38 350 L 38.4 350.8 M 36 353 L 36.3 353.8 M 66 333 L 66.4 333.8 M 70 334 L 70.4 334.8 M 68 337 L 68.3 337.8 M 78 353 L 78.4 353.8 M 82 354 L 82.4 354.8 M 80 357 L 80.3 357.8 M 96 355 L 96.4 355.8 M 100 356 L 100.4 356.8 M 98 359 L 98.3 359.8 M 310 355 L 310.4 355.8 M 314 356 L 314.4 356.8 M 324 365 L 324.4 365.8 M 328 366 L 328.4 366.8 M 356 351 L 356.4 351.8 M 360 352 L 360.4 352.8 M 370 363 L 370.4 363.8 M 374 364 L 374.4 364.8 M 340 387 L 340.4 387.8 M 344 388 L 344.4 388.8'
        ),
        strokeWidth: 1.25,
        stroke: '#FFF4C8',
        opacity: 0.85,
      },

      /* Subtle grass tufts near foreground meadow & strawberry patches */
      {
        shape: p(
          'M 122 356 L 118 344 M 128 356 L 130 342 M 148 332 L 146 322 M 154 334 L 158 324 M 266 318 L 264 308 M 274 320 L 278 310 M 306 388 L 302 376 M 364 394 L 368 382'
        ),
        strokeWidth: 1.0,
        opacity: 0.42,
      },
    ],
  },

  /* -------------------------------------------------------------------------
   * ХАТИНКА БІЛОЧКИ (cottage-squirrel) — детальна версія за cottages/squirrel.webp
   * (без самої білочки: вона накладається автоматично з розмальовки білочки)
   * ------------------------------------------------------------------------- */
  {
    id: 'cottage-squirrel',
    kind: 'cottage',
    animalId: 'squirrel',
    title: 'Хатинка білочки',
    referenceImageUrl: '/src/assets/images/cottages/squirrel.webp',
    viewBox: '0 0 400 400',
    ownerOverlay: {
      animalId: 'squirrel',
      x: 346,
      bottomY: 324,
      scale: 0.33,
      ownerCenterX: 199,
      ownerBottomY: 353,
    },
    regions: [
      /* --- 1. DISTANT AUTUMN FOREST & BACKDROP --- */
      {
        id: 'forest-bg-l',
        label: 'Осінній ліс',
        strokeWidth: 1.25,
        shape: p('M 0 0 L 400 0 L 400 286 L 0 286 Z'),
      },
      { id: 'far-tree-1', label: 'Стовбур дерева', strokeWidth: 1.1, shape: p('M 24 88 L 36 88 L 34 228 L 22 228 Z') },
      { id: 'far-tree-2', label: 'Стовбур дерева', strokeWidth: 1.1, shape: p('M 64 116 L 78 116 L 76 232 L 62 232 Z') },
      { id: 'far-tree-3', label: 'Стовбур дерева', strokeWidth: 1.1, shape: p('M 332 96 L 344 96 L 342 236 L 330 236 Z') },
      { id: 'far-tree-4', label: 'Стовбур дерева', strokeWidth: 1.1, shape: p('M 366 108 L 382 108 L 384 238 L 364 238 Z') },

      /* Distant mossy bushes left & right */
      {
        id: 'bush-far-l',
        label: 'Осінній кущик',
        strokeWidth: 1.35,
        shape: p('M 0 202 Q 20 190 36 204 Q 56 196 72 212 Q 86 218 84 252 L 0 256 Z'),
      },
      {
        id: 'bush-far-r',
        label: 'Кущик біля лісу',
        strokeWidth: 1.35,
        shape: p('M 326 202 Q 344 190 362 204 Q 382 194 400 208 L 400 262 L 326 262 Z'),
      },

      /* Distant miniature woodland mushrooms left */
      { id: 'far-mush-s1', label: 'Ніжка грибочка', strokeWidth: 0.9, shape: p('M 42 226 L 45 226 L 46 238 L 41 238 Z') },
      { id: 'far-mush-c1', label: 'Шапинка грибочка', strokeWidth: 0.95, shape: p('M 37 227 Q 43.5 218 50 227 Z') },
      { id: 'far-mush-s2', label: 'Ніжка грибочка', strokeWidth: 0.9, shape: p('M 62 218 L 65 218 L 66 232 L 61 232 Z') },
      { id: 'far-mush-c2', label: 'Шапинка грибочка', strokeWidth: 0.95, shape: p('M 55 219 Q 63.5 208 72 219 Z') },

      /* --- 2. ANCIENT OAK TREE, ROOTS & SWEEPING BRANCHES --- */
      {
        id: 'oak-trunk-main',
        label: 'Велетенський дуб',
        strokeWidth: 2.1,
        shape: p(
          'M 10 262 C 32 246 56 226 78 204 C 98 184 108 160 112 136 C 90 124 62 110 26 104 L 0 98 L 0 82 C 34 86 68 96 98 112 C 92 84 68 62 34 46 L 0 36 L 0 18 C 46 32 84 54 114 88 C 122 58 114 26 104 0 L 182 0 C 176 28 176 54 186 68 C 216 32 260 12 318 0 L 352 0 C 296 18 250 42 214 78 C 246 72 288 68 336 78 C 362 84 382 96 400 108 L 400 124 C 378 112 356 98 326 92 C 282 84 246 92 214 104 L 214 252 L 152 276 L 122 282 C 110 264 96 254 86 270 C 70 282 54 294 34 286 C 50 270 68 254 78 238 C 54 254 30 266 10 278 L 0 268 Z'
        ),
      },

      /* Layered autumn oak leaf canopies */
      {
        id: 'autumn-canopy-tl',
        label: 'Осіннє листя',
        strokeWidth: 1.55,
        shape: p(
          'M 0 0 L 124 0 Q 120 18 104 22 Q 108 38 92 42 Q 86 58 68 54 Q 64 70 46 64 Q 36 80 18 72 Q 6 82 0 74 Z'
        ),
      },
      {
        id: 'autumn-canopy-tm',
        label: 'Осіння крона',
        strokeWidth: 1.5,
        shape: p(
          'M 148 0 L 284 0 Q 278 20 260 22 Q 250 38 232 34 Q 218 48 200 40 Q 186 50 172 36 Q 152 38 148 18 Z'
        ),
      },
      {
        id: 'autumn-canopy-tr',
        label: 'Золоте листя',
        strokeWidth: 1.55,
        shape: p(
          'M 294 0 L 400 0 L 400 94 Q 382 100 370 86 Q 354 96 340 80 Q 324 88 312 72 Q 294 74 292 56 Q 278 44 288 28 Q 282 12 294 0 Z'
        ),
      },
      {
        id: 'autumn-canopy-l',
        label: 'Листя на гілці',
        strokeWidth: 1.45,
        shape: p(
          'M 0 92 Q 22 84 36 100 Q 52 96 60 112 Q 72 122 58 134 Q 42 146 28 136 Q 12 148 0 136 Z'
        ),
      },
      {
        id: 'autumn-canopy-r',
        label: 'Багряне листя',
        strokeWidth: 1.45,
        shape: p(
          'M 340 108 Q 356 96 374 106 Q 390 98 400 112 L 400 166 Q 382 172 370 158 Q 352 164 342 148 Q 326 142 332 124 Q 326 112 340 108 Z'
        ),
      },

      /* --- 3. GROUND, MOSSY BANKS, STREAM & WINDING GARDEN PATH --- */
      {
        id: 'meadow-main',
        label: 'Осіння галявина',
        strokeWidth: 1.55,
        shape: p('M 0 248 C 110 240 250 240 400 252 L 400 400 L 0 400 Z'),
      },
      {
        id: 'stream-main',
        label: 'Лісовий струмок',
        strokeWidth: 1.6,
        shape: p(
          'M 0 296 C 48 310 92 326 146 334 C 194 342 246 352 288 378 L 328 400 L 182 400 C 138 374 96 352 48 340 L 0 330 Z'
        ),
      },
      {
        id: 'meadow-bank-l',
        label: 'Лівий берег струмка',
        strokeWidth: 1.5,
        shape: p('M 0 326 C 42 334 86 352 130 374 L 184 400 L 0 400 Z'),
      },
      {
        id: 'path-bridge-l',
        label: 'Стежка до містка',
        strokeWidth: 1.4,
        shape: p('M 6 356 Q 28 334 62 324 Q 88 320 104 342 Q 90 364 62 372 Q 30 378 6 356 Z'),
      },
      { id: 'bridge-cobble-1', label: 'Камінчик', strokeWidth: 1.0, shape: p('M 56 336 C 60 332 70 332 74 337 C 76 341 68 345 61 344 C 55 342 54 339 56 336 Z') },
      { id: 'bridge-cobble-2', label: 'Камінчик', strokeWidth: 1.0, shape: p('M 76 342 C 80 338 91 339 95 344 C 96 348 88 352 80 350 C 75 349 74 345 76 342 Z') },
      { id: 'bridge-cobble-3', label: 'Камінчик', strokeWidth: 1.0, shape: p('M 42 346 C 46 342 58 343 62 348 C 63 353 54 356 46 354 C 41 353 40 349 42 346 Z') },
      { id: 'bridge-cobble-4', label: 'Камінчик', strokeWidth: 1.0, shape: p('M 64 352 C 69 348 80 349 84 354 C 85 359 76 362 68 360 C 63 359 62 355 64 352 Z') },

      /* Main right garden cobblestone path */
      {
        id: 'path-main',
        label: 'Кам’яна доріжка',
        strokeWidth: 1.45,
        shape: p(
          'M 222 308 L 324 274 C 354 272 384 278 400 288 L 400 326 C 362 330 322 336 286 338 C 254 340 226 332 214 322 Z'
        ),
      },
      { id: 'cobble-1', label: 'Камінчик', strokeWidth: 1.0, shape: p('M 250 302 C 254 298 265 298 269 302 C 271 306 263 310 255 309 C 249 308 248 305 250 302 Z') },
      { id: 'cobble-2', label: 'Камінчик', strokeWidth: 1.0, shape: p('M 274 298 C 278 294 289 294 293 298 C 295 302 287 306 279 305 C 274 304 272 301 274 298 Z') },
      { id: 'cobble-3', label: 'Камінчик', strokeWidth: 1.0, shape: p('M 298 292 C 302 288 313 288 316 293 C 318 297 310 300 303 299 C 298 298 296 295 298 292 Z') },
      { id: 'cobble-4', label: 'Камінчик', strokeWidth: 1.0, shape: p('M 232 314 C 236 309 248 309 253 314 C 255 319 246 323 238 322 C 231 320 230 317 232 314 Z') },
      { id: 'cobble-5', label: 'Камінчик', strokeWidth: 1.0, shape: p('M 258 313 C 263 308 276 308 281 313 C 283 318 274 322 265 321 C 258 320 256 317 258 313 Z') },
      { id: 'cobble-6', label: 'Камінчик', strokeWidth: 1.0, shape: p('M 286 309 C 291 304 304 304 308 309 C 310 314 301 318 293 317 C 286 316 284 313 286 309 Z') },
      { id: 'cobble-7', label: 'Камінчик', strokeWidth: 1.0, shape: p('M 314 303 C 318 298 330 298 334 303 C 336 308 327 312 320 311 C 314 310 312 307 314 303 Z') },
      { id: 'cobble-8', label: 'Камінчик', strokeWidth: 1.0, shape: p('M 252 326 C 257 321 271 321 276 326 C 278 331 268 336 259 335 C 252 333 250 329 252 326 Z') },
      { id: 'cobble-9', label: 'Камінчик', strokeWidth: 1.0, shape: p('M 282 323 C 287 318 300 318 305 323 C 307 328 297 333 288 332 C 282 330 280 326 282 323 Z') },
      { id: 'cobble-10', label: 'Камінчик', strokeWidth: 1.0, shape: p('M 310 319 C 315 314 328 314 333 320 C 335 325 325 329 316 328 C 310 327 308 323 310 319 Z') },

      /* --- 4. CHIMNEY & CURLING SMOKE --- */
      {
        id: 'smoke-plume',
        label: 'Димок із комина',
        strokeWidth: 1.15,
        shape: p(
          'M 290 100 C 282 88 282 74 294 68 C 300 56 314 48 328 50 C 336 38 350 34 360 40 C 358 54 346 66 332 68 C 324 80 310 88 302 100 Z'
        ),
      },
      { id: 'chimney-cap', label: 'Шапка комина', strokeWidth: 1.75, shape: p('M 276 98 L 294 94 L 310 100 L 310 106 L 293 109 L 276 105 Z') },
      { id: 'chimney-body', label: 'Кам’яний комин', strokeWidth: 1.85, shape: p('M 279 106 L 308 107 L 308 156 L 279 156 Z') },
      { id: 'chimney-stone-1', label: 'Камінь комина', strokeWidth: 1.0, shape: r(281, 110, 11, 7, 1.5) },
      { id: 'chimney-stone-2', label: 'Камінь комина', strokeWidth: 1.0, shape: r(294, 110, 12, 7, 1.5) },
      { id: 'chimney-stone-3', label: 'Камінь комина', strokeWidth: 1.0, shape: r(281, 119, 13, 7, 1.5) },
      { id: 'chimney-stone-4', label: 'Камінь комина', strokeWidth: 1.0, shape: r(296, 119, 10, 7, 1.5) },
      { id: 'chimney-stone-5', label: 'Камінь комина', strokeWidth: 1.0, shape: r(281, 128, 10, 7.5, 1.5) },
      { id: 'chimney-stone-6', label: 'Камінь комина', strokeWidth: 1.0, shape: r(293, 128, 13, 7.5, 1.5) },

      /* --- 5. COZY COTTAGE WALLS (LEFT WALL ALIGNED TO VP_L = (-220, 224)) --- */
      {
        id: 'sq-wall-side',
        label: 'Бічна стіна хатинки',
        strokeWidth: 1.9,
        shape: p('M 136 188 L 204 186 L 204 266 L 136 259 Z'),
      },
      {
        id: 'sq-wall-side-stone',
        label: 'Кам’яний цоколь',
        strokeWidth: 1.55,
        shape: p('M 136 244 L 204 248 L 204 266 L 136 259 Z'),
      },
      {
        id: 'sq-gable-l',
        label: 'Лівий фронтон',
        strokeWidth: 1.9,
        shape: p('M 166 124 L 134 196 L 204 190 Z'),
      },
      {
        id: 'sq-wall-front',
        label: 'Передня стіна хатинки',
        strokeWidth: 2.0,
        shape: p('M 204 194 L 320 194 L 320 278 L 204 274 Z'),
      },
      {
        id: 'sq-gable-f',
        label: 'Передній фронтон',
        strokeWidth: 2.0,
        shape: p('M 266 138 L 208 202 L 324 198 Z'),
      },

      /* Timber framing beams */
      { id: 'timber-post-l', label: 'Балка зліва', strokeWidth: 1.4, shape: p('M 133 194 L 140 194 L 140 259 L 133 259 Z') },
      { id: 'timber-post-mid', label: 'Кутова балка', strokeWidth: 1.5, shape: p('M 200 190 L 209 190 L 209 274 L 200 274 Z') },
      { id: 'timber-post-r', label: 'Балка справа', strokeWidth: 1.45, shape: p('M 314 196 L 322 196 L 322 278 L 314 278 Z') },
      { id: 'timber-beam-f', label: 'Поперечна балка', strokeWidth: 1.4, shape: p('M 208 194 L 322 194 L 322 201 L 208 201 Z') },
      { id: 'timber-diag-f1', label: 'Балка фронтону', strokeWidth: 1.25, shape: p('M 226 196 L 246 158 L 251 160 L 232 196 Z') },
      { id: 'timber-diag-f2', label: 'Балка фронтону', strokeWidth: 1.25, shape: p('M 304 196 L 284 158 L 279 160 L 298 196 Z') },

      /* Left windows aligned strictly to VP_L = (-220, 224) */
      { id: 'l-attic-frame', label: 'Рама горищного вікна', strokeWidth: 1.5, shape: p('M 156 157.5 L 176 154 L 176 180 L 156 182.2 Z') },
      { id: 'l-attic-pane-1', label: 'Шибка', strokeWidth: 1.0, shape: p('M 159 160.2 L 164.8 159.2 L 164.8 168.4 L 159 169.1 Z') },
      { id: 'l-attic-pane-2', label: 'Шибка', strokeWidth: 1.0, shape: p('M 167.2 158.8 L 173 157.8 L 173 167.4 L 167.2 168.1 Z') },
      { id: 'l-attic-pane-3', label: 'Шибка', strokeWidth: 1.0, shape: p('M 159 170.8 L 164.8 170.1 L 164.8 178.5 L 159 179.1 Z') },
      { id: 'l-attic-pane-4', label: 'Шибка', strokeWidth: 1.0, shape: p('M 167.2 169.8 L 173 169.1 L 173 177.6 L 167.2 178.2 Z') },

      { id: 'l-win-frame', label: 'Рама вікна зліва', strokeWidth: 1.7, shape: p('M 148 205.8 L 184 204 L 184 240 L 148 238.6 Z') },
      { id: 'l-win-sill', label: 'Підвіконня', strokeWidth: 1.45, shape: p('M 145 238 L 187 239.6 L 187 245 L 145 242.8 Z') },
      { id: 'l-win-pane-1', label: 'Шибка', strokeWidth: 1.0, shape: p('M 152 209.5 L 164.5 208.9 L 164.5 222.5 L 152 222.2 Z') },
      { id: 'l-win-pane-2', label: 'Шибка', strokeWidth: 1.0, shape: p('M 167.2 208.7 L 180 208 L 180 222.8 L 167.2 222.6 Z') },
      { id: 'l-win-pane-3', label: 'Шибка', strokeWidth: 1.0, shape: p('M 152 224.2 L 164.5 224.5 L 164.5 236.2 L 152 235.3 Z') },
      { id: 'l-win-pane-4', label: 'Шибка', strokeWidth: 1.0, shape: p('M 167.2 224.6 L 180 224.8 L 180 237 L 167.2 236.3 Z') },

      /* Front gable attic window */
      { id: 'f-attic-frame', label: 'Вікно на фронтоні', strokeWidth: 1.6, shape: r(258, 162, 22, 24, 2) },
      { id: 'f-attic-pane-1', label: 'Шибка', strokeWidth: 1.0, shape: r(262, 166, 6, 7, 1) },
      { id: 'f-attic-pane-2', label: 'Шибка', strokeWidth: 1.0, shape: r(270, 166, 6, 7, 1) },
      { id: 'f-attic-pane-3', label: 'Шибка', strokeWidth: 1.0, shape: r(262, 175, 6, 7, 1) },
      { id: 'f-attic-pane-4', label: 'Шибка', strokeWidth: 1.0, shape: r(270, 175, 6, 7, 1) },

      /* --- 6. ARCHED WOODEN DOOR, GLOWING INTERIOR, LANTERN & STEPS --- */
      {
        id: 'door-frame',
        label: 'Дверна арка',
        strokeWidth: 2.0,
        shape: p('M 244 276 L 244 232 A 28 28 0 0 1 300 232 L 300 278 Z'),
      },
      {
        id: 'door-interior',
        label: 'Тепле світло всередині',
        strokeWidth: 1.65,
        shape: p('M 250 275 L 250 234 A 22 22 0 0 1 294 234 L 294 276 Z'),
      },
      {
        id: 'door-panel',
        label: 'Відчинені двері',
        strokeWidth: 1.9,
        shape: p('M 250 275 L 250 234 A 19 22 0 0 1 280 218 L 280 278 Z'),
      },
      { id: 'door-porthole-frame', label: 'Рама віконця дверей', strokeWidth: 1.25, shape: e(265, 236, 7.5, 9) },
      { id: 'door-porthole-pane', label: 'Шибка дверей', strokeWidth: 1.0, shape: e(265, 236, 5.2, 6.6) },
      { id: 'door-knob', label: 'Ручка дверей', strokeWidth: 1.1, shape: c(275, 254, 2.1) },
      { id: 'doorstep-top', label: 'Верхня сходинка', strokeWidth: 1.6, shape: p('M 248 274 L 308 276 L 312 284 L 246 282 Z') },
      { id: 'doorstep-front', label: 'Нижня сходинка', strokeWidth: 1.6, shape: p('M 244 282 L 312 284 L 314 292 L 242 290 Z') },

      /* Hanging wrought-iron wall lantern */
      { id: 'lantern-bracket', label: 'Кріплення ліхтарика', strokeWidth: 1.3, shape: p('M 228 214 Q 234 208 240 216 L 240 221 L 237 221 L 237 217 Q 233 212 229 217 Z') },
      { id: 'lantern-cap', label: 'Дашок ліхтарика', strokeWidth: 1.3, shape: p('M 232 222 L 238 217 L 244 222 Z') },
      { id: 'lantern-glass', label: 'Вогник ліхтарика', strokeWidth: 1.25, shape: p('M 233 222 L 243 222 L 241.5 234 L 234.5 234 Z') },
      { id: 'lantern-base', label: 'Дно ліхтарика', strokeWidth: 1.15, shape: p('M 234 234 L 242 234 L 240 238 L 236 238 Z') },

      /* --- 7. GOLDEN THATCHED ROOF WITH CRISP RIDGE & AUTUMN LEAVES --- */
      {
        id: 'thatch-main',
        label: 'Солом’яна стріха',
        strokeWidth: 2.25,
        shape: p(
          'M 116 198 C 126 164 142 128 164 114 C 194 118 228 122 252 128 C 282 134 316 162 342 198 L 334 204 L 326 198 L 316 205 L 308 198 L 300 205 L 292 196 C 282 174 274 156 266 146 C 254 158 238 178 222 204 L 214 198 L 206 206 L 198 198 L 190 204 L 198 156 L 166 128 L 140 156 L 132 198 L 124 204 Z'
        ),
      },
      {
        id: 'thatch-ridge',
        label: 'Верхнє ребро стріхи',
        strokeWidth: 1.85,
        shape: p('M 162 114 C 194 117 228 122 254 128 L 250 135 C 224 130 192 125 164 122 Z'),
      },
      /* Drifting autumn oak leaves resting on thatch */
      { id: 'roof-leaf-1', label: 'Осінній листочок', strokeWidth: 1.0, shape: p('M 182 132 Q 190 124 196 130 Q 192 138 182 132 Z') },
      { id: 'roof-leaf-2', label: 'Осінній листочок', strokeWidth: 1.0, shape: p('M 218 158 Q 228 148 234 158 Q 224 166 218 158 Z') },
      { id: 'roof-leaf-3', label: 'Осінній листочок', strokeWidth: 1.0, shape: p('M 294 164 Q 304 156 308 166 Q 298 172 294 164 Z') },

      /* Ivy vines draping left corner (clear of attic window) & right doorway arch */
      { id: 'ivy-l-1', label: 'Листок плюща', strokeWidth: 1.05, shape: p('M 136 174 Q 144 166 148 176 Q 140 184 136 174 Z') },
      { id: 'ivy-l-2', label: 'Листок плюща', strokeWidth: 1.05, shape: p('M 134 192 Q 144 184 146 195 Q 138 202 134 192 Z') },
      { id: 'ivy-l-3', label: 'Листок плюща', strokeWidth: 1.05, shape: p('M 140 208 Q 148 202 150 212 Q 142 218 140 208 Z') },
      { id: 'ivy-l-4', label: 'Листок плюща', strokeWidth: 1.05, shape: p('M 134 224 Q 142 218 144 228 Q 136 234 134 224 Z') },
      { id: 'ivy-r-1', label: 'Листок плюща', strokeWidth: 1.05, shape: p('M 284 206 Q 294 198 298 208 Q 288 216 284 206 Z') },
      { id: 'ivy-r-2', label: 'Листок плюща', strokeWidth: 1.05, shape: p('M 296 220 Q 306 214 308 224 Q 298 232 296 220 Z') },
      { id: 'ivy-r-3', label: 'Листок плюща', strokeWidth: 1.05, shape: p('M 290 236 Q 300 230 302 240 Q 292 246 290 236 Z') },
      { id: 'ivy-r-4', label: 'Листок плюща', strokeWidth: 1.05, shape: p('M 300 250 Q 308 244 310 254 Q 302 260 300 250 Z') },

      /* --- 8. GLOWING ACORN STRING LIGHTS --- */
      /* Left garland (3 acorns) */
      { id: 'acorn-cap-1', label: 'Шапочка жолудя', strokeWidth: 1.0, shape: p('M 35 126 Q 41 120 47 126 L 46 130 L 36 130 Z') },
      { id: 'acorn-bulb-1', label: 'Ліхтарик-жолудь', strokeWidth: 1.05, shape: p('M 36.5 130 C 35 136 38 141 41 142 C 44 141 47 136 45.5 130 Z') },
      { id: 'acorn-cap-2', label: 'Шапочка жолудя', strokeWidth: 1.0, shape: p('M 52 132 Q 58 126 64 132 L 63 136 L 53 136 Z') },
      { id: 'acorn-bulb-2', label: 'Ліхтарик-жолудь', strokeWidth: 1.05, shape: p('M 53.5 136 C 52 142 55 147 58 148 C 61 147 64 142 62.5 136 Z') },
      { id: 'acorn-cap-3', label: 'Шапочка жолудя', strokeWidth: 1.0, shape: p('M 76 128 Q 82 122 88 128 L 87 132 L 77 132 Z') },
      { id: 'acorn-bulb-3', label: 'Ліхтарик-жолудь', strokeWidth: 1.05, shape: p('M 77.5 132 C 76 138 79 143 82 144 C 85 143 88 138 86.5 132 Z') },

      /* Center garland arching above cottage roof (5 acorns) */
      { id: 'acorn-cap-4', label: 'Шапочка жолудя', strokeWidth: 1.0, shape: p('M 129 82 Q 135 76 141 82 L 140 86 L 130 86 Z') },
      { id: 'acorn-bulb-4', label: 'Ліхтарик-жолудь', strokeWidth: 1.05, shape: p('M 130.5 86 C 129 92 132 97 135 98 C 138 97 141 92 139.5 86 Z') },
      { id: 'acorn-cap-5', label: 'Шапочка жолудя', strokeWidth: 1.0, shape: p('M 152 86 Q 158 80 164 86 L 163 90 L 153 90 Z') },
      { id: 'acorn-bulb-5', label: 'Ліхтарик-жолудь', strokeWidth: 1.05, shape: p('M 153.5 90 C 152 96 155 101 158 102 C 161 101 164 96 162.5 90 Z') },
      { id: 'acorn-cap-6', label: 'Шапочка жолудя', strokeWidth: 1.0, shape: p('M 176 74 Q 182 68 188 74 L 187 78 L 177 78 Z') },
      { id: 'acorn-bulb-6', label: 'Ліхтарик-жолудь', strokeWidth: 1.05, shape: p('M 177.5 78 C 176 84 179 89 182 90 C 185 89 188 84 186.5 78 Z') },
      { id: 'acorn-cap-7', label: 'Шапочка жолудя', strokeWidth: 1.0, shape: p('M 200 54 Q 206 48 212 54 L 211 58 L 201 58 Z') },
      { id: 'acorn-bulb-7', label: 'Ліхтарик-жолудь', strokeWidth: 1.05, shape: p('M 201.5 58 C 200 64 203 69 206 70 C 209 69 212 64 210.5 58 Z') },
      { id: 'acorn-cap-8', label: 'Шапочка жолудя', strokeWidth: 1.0, shape: p('M 246 38 Q 252 32 258 38 L 257 42 L 247 42 Z') },
      { id: 'acorn-bulb-8', label: 'Ліхтарик-жолудь', strokeWidth: 1.05, shape: p('M 247.5 42 C 246 48 249 53 252 54 C 255 53 258 48 256.5 42 Z') },

      /* Right garland (3 acorns) */
      { id: 'acorn-cap-9', label: 'Шапочка жолудя', strokeWidth: 1.0, shape: p('M 316 86 Q 322 80 328 86 L 327 90 L 317 90 Z') },
      { id: 'acorn-bulb-9', label: 'Ліхтарик-жолудь', strokeWidth: 1.05, shape: p('M 317.5 90 C 316 96 319 101 322 102 C 325 101 328 96 326.5 90 Z') },
      { id: 'acorn-cap-10', label: 'Шапочка жолудя', strokeWidth: 1.0, shape: p('M 336 92 Q 342 86 348 92 L 347 96 L 337 96 Z') },
      { id: 'acorn-bulb-10', label: 'Ліхтарик-жолудь', strokeWidth: 1.05, shape: p('M 337.5 96 C 336 102 339 107 342 108 C 345 107 348 102 346.5 96 Z') },
      { id: 'acorn-cap-11', label: 'Шапочка жолудя', strokeWidth: 1.0, shape: p('M 358 86 Q 364 80 370 86 L 369 90 L 359 90 Z') },
      { id: 'acorn-bulb-11', label: 'Ліхтарик-жолудь', strokeWidth: 1.05, shape: p('M 359.5 90 C 358 96 361 101 364 102 C 367 101 370 96 368.5 90 Z') },

      /* --- 9. FIREWOOD, BARREL, PUMPKINS, POTS & ACORN BASKET --- */
      { id: 'barrel-body', label: 'Бочечка', strokeWidth: 1.3, shape: p('M 122 252 Q 120 264 124 274 L 138 274 Q 142 264 140 252 Z') },
      { id: 'barrel-lid', label: 'Кришка бочечки', strokeWidth: 1.2, shape: e(131, 252, 9, 3.2) },

      /* Firewood stack along left stone plinth */
      { id: 'log-end-1', label: 'Полінце', strokeWidth: 1.05, shape: c(144, 266, 5.2) },
      { id: 'log-end-2', label: 'Полінце', strokeWidth: 1.05, shape: c(154, 267, 5.2) },
      { id: 'log-end-3', label: 'Полінце', strokeWidth: 1.05, shape: c(164, 268, 5.2) },
      { id: 'log-end-4', label: 'Полінце', strokeWidth: 1.05, shape: c(174, 269, 5.2) },
      { id: 'log-end-5', label: 'Полінце', strokeWidth: 1.05, shape: c(149, 258, 5.0) },
      { id: 'log-end-6', label: 'Полінце', strokeWidth: 1.05, shape: c(159, 259, 5.0) },
      { id: 'log-end-7', label: 'Полінце', strokeWidth: 1.05, shape: c(169, 260, 5.0) },

      /* Potted heather */
      { id: 'heather-1', label: 'Верес', strokeWidth: 1.05, shape: p('M 192 262 Q 190 242 198 248 Q 204 234 210 248 Q 218 240 216 262 Z') },
      { id: 'pot-heather', label: 'Горщик', strokeWidth: 1.35, shape: p('M 194 260 L 216 260 L 213 280 L 197 280 Z') },
      { id: 'pot-heather-rim', label: 'Обідок горщика', strokeWidth: 1.2, shape: r(192, 258, 26, 4.5, 1.5) },

      /* Pair of cozy autumn pumpkins */
      { id: 'pumpkin-big-stem', label: 'Хвостик гарбуза', strokeWidth: 1.15, shape: p('M 222 266 Q 223 259 226 258 L 228 260 Q 226 263 226 267 Z') },
      { id: 'pumpkin-big', label: 'Великий гарбуз', strokeWidth: 1.4, shape: p('M 212 280 C 210 267 219 264 224 267 C 230 264 238 267 236 280 C 236 288 212 288 212 280 Z') },
      { id: 'pumpkin-small-stem', label: 'Хвостик гарбузика', strokeWidth: 1.0, shape: p('M 240 272 Q 241 267 243 266 L 245 268 Q 243 270 243 273 Z') },
      { id: 'pumpkin-small', label: 'Гарбузик', strokeWidth: 1.3, shape: p('M 233 282 C 232 273 238 270 242 273 C 246 270 251 273 250 282 C 249 288 234 288 233 282 Z') },

      /* Wicker basket full of acorns */
      { id: 'basket-acorn-1', label: 'Жолудь', strokeWidth: 0.9, shape: c(252, 286, 3.2) },
      { id: 'basket-acorn-2', label: 'Жолудь', strokeWidth: 0.9, shape: c(258, 284, 3.4) },
      { id: 'basket-acorn-3', label: 'Жолудь', strokeWidth: 0.9, shape: c(265, 285, 3.3) },
      { id: 'basket-acorn-4', label: 'Жолудь', strokeWidth: 0.9, shape: c(271, 287, 3.1) },
      { id: 'acorn-basket', label: 'Кошик із жолудями', strokeWidth: 1.4, shape: p('M 246 288 L 276 288 L 272 302 L 250 302 Z') },
      { id: 'basket-rim', label: 'Край кошика', strokeWidth: 1.2, shape: e(261, 288, 15, 3.2) },

      /* Potted flowers right of doorstep */
      { id: 'flower-r-1', label: 'Квітка в горщику', strokeWidth: 0.95, shape: p('M 304 252 Q 308 244 313 248 Q 318 244 317 251 Q 320 257 313 257 Q 307 259 304 252 Z') },
      { id: 'flower-r-2', label: 'Квітка в горщику', strokeWidth: 0.95, shape: p('M 316 248 Q 320 241 324 245 Q 329 242 328 249 Q 330 255 324 255 Q 318 256 316 248 Z') },
      { id: 'pot-flower-r', label: 'Горщик', strokeWidth: 1.35, shape: p('M 307 262 L 327 262 L 324 278 L 310 278 Z') },
      { id: 'pot-flower-r-rim', label: 'Обідок горщика', strokeWidth: 1.15, shape: r(305, 260, 24, 4, 1.5) },

      /* --- 10. ARCHED WOODEN FOOTBRIDGE OVER BROOK --- */
      { id: 'bridge-stone-base', label: 'Кам’яна опора містка', strokeWidth: 1.65, shape: p('M 178 322 L 222 332 L 222 356 L 178 342 Z') },
      { id: 'bridge-rail-back', label: 'Дальні бильця містка', strokeWidth: 1.5, shape: p('M 62 310 C 108 282 158 278 212 302 L 212 309 C 158 285 108 289 62 316 Z') },
      { id: 'bridge-deck', label: 'Настил містка', strokeWidth: 2.0, shape: p('M 58 332 C 110 296 166 294 230 322 L 222 335 C 166 310 112 312 66 346 Z') },
      { id: 'bridge-post-1', label: 'Стовпчик містка', strokeWidth: 1.35, shape: p('M 84 307 L 91 305 L 91 325 L 84 328 Z') },
      { id: 'bridge-post-2', label: 'Стовпчик містка', strokeWidth: 1.35, shape: p('M 122 291 L 129 289 L 129 310 L 122 312 Z') },
      { id: 'bridge-post-3', label: 'Стовпчик містка', strokeWidth: 1.35, shape: p('M 164 287 L 171 287 L 171 308 L 164 307 Z') },
      { id: 'bridge-post-4', label: 'Стовпчик містка', strokeWidth: 1.35, shape: p('M 206 297 L 213 299 L 213 321 L 206 318 Z') },
      { id: 'bridge-rail-front', label: 'Передні бильця містка', strokeWidth: 1.75, shape: p('M 74 313 C 122 280 176 278 228 304 L 228 312 C 176 286 122 288 74 321 Z') },

      /* --- 11. CATTAILS (BEHIND STONES), STREAM ROCKS, TOADSTOOLS & ASTERS --- */
      /* Cattails rising beside stream (tucked behind river boulders) */
      { id: 'cattail-head-1', label: 'Очерет', strokeWidth: 1.05, shape: e(154, 344, 3.0, 9.5) },
      { id: 'cattail-head-2', label: 'Очерет', strokeWidth: 1.05, shape: e(166, 336, 3.0, 9.5) },
      { id: 'cattail-head-3', label: 'Очерет', strokeWidth: 1.05, shape: e(286, 340, 3.0, 10.5) },
      { id: 'cattail-head-4', label: 'Очерет', strokeWidth: 1.05, shape: e(298, 336, 3.0, 10.5) },

      { id: 'stream-rock-1', label: 'Камінь біля води', strokeWidth: 1.25, shape: p('M 148 378 Q 160 364 176 372 Q 186 382 174 390 Q 154 392 148 378 Z') },
      { id: 'stream-rock-2', label: 'Камінь біля води', strokeWidth: 1.25, shape: p('M 278 390 Q 292 378 308 386 Q 316 396 300 400 L 280 400 Z') },
      { id: 'stream-rock-3', label: 'Камінчик', strokeWidth: 1.15, shape: p('M 222 356 Q 232 346 244 352 Q 248 360 236 364 Q 222 364 222 356 Z') },
      { id: 'water-leaf-1', label: 'Листочок на воді', strokeWidth: 0.95, shape: p('M 198 376 Q 208 370 214 378 Q 204 384 198 376 Z') },
      { id: 'water-leaf-2', label: 'Листочок на воді', strokeWidth: 0.95, shape: p('M 232 384 Q 240 378 246 386 Q 238 390 232 384 Z') },

      /* Left foreground toadstool mushrooms */
      { id: 'mush-s1', label: 'Ніжка гриба', strokeWidth: 1.25, shape: p('M 18 328 L 24 328 L 25 344 L 17 344 Z') },
      { id: 'mush-c1', label: 'Шапинка гриба', strokeWidth: 1.35, shape: p('M 8 328 Q 21 310 34 328 Z') },
      { id: 'mush-spot-1', label: 'Цяточка', strokeWidth: 0.8, shape: c(16, 323, 1.8) },
      { id: 'mush-spot-2', label: 'Цяточка', strokeWidth: 0.8, shape: c(25, 321, 2.0) },
      { id: 'mush-s2', label: 'Ніжка гриба', strokeWidth: 1.25, shape: p('M 22 362 L 29 362 L 30 384 L 21 384 Z') },
      { id: 'mush-c2', label: 'Шапинка гриба', strokeWidth: 1.35, shape: p('M 10 364 Q 25.5 344 41 364 Z') },
      { id: 'mush-spot-3', label: 'Цяточка', strokeWidth: 0.8, shape: c(19, 358, 2.0) },
      { id: 'mush-spot-4', label: 'Цяточка', strokeWidth: 0.8, shape: c(30, 356, 2.2) },
      { id: 'mush-s3', label: 'Ніжка гриба', strokeWidth: 1.15, shape: p('M 42 374 L 47 374 L 48 390 L 41 390 Z') },
      { id: 'mush-c3', label: 'Шапинка гриба', strokeWidth: 1.25, shape: p('M 33 375 Q 44.5 360 56 375 Z') },

      /* Right foreground feathered ferns & purple asters */
      {
        id: 'fern-r-1',
        label: 'Папороть',
        strokeWidth: 1.15,
        shape: p(
          'M 326 398 Q 320 386 322 374 Q 328 378 331 382 Q 324 368 326 356 Q 332 362 336 366 Q 330 352 334 342 Q 340 348 342 356 Q 344 344 349 340 Q 350 352 346 360 Q 356 354 360 360 Q 352 370 346 374 Q 356 370 358 378 Q 348 386 340 388 Q 348 390 346 398 Z'
        ),
      },
      { id: 'aster-1', label: 'Айстра', strokeWidth: 1.0, shape: p('M 352 354 Q 356 346 362 352 Q 370 350 366 358 Q 370 366 362 364 Q 356 370 353 362 Q 345 360 352 354 Z') },
      { id: 'aster-1-center', label: 'Серединка айстри', strokeWidth: 0.85, shape: c(359, 358, 2.5) },
      { id: 'aster-2', label: 'Айстра', strokeWidth: 1.0, shape: p('M 378 344 Q 382 336 388 342 Q 396 340 392 348 Q 396 356 388 354 Q 382 360 379 352 Q 371 350 378 344 Z') },
      { id: 'aster-2-center', label: 'Серединка айстри', strokeWidth: 0.85, shape: c(385, 348, 2.5) },
      { id: 'aster-3', label: 'Айстра', strokeWidth: 1.0, shape: p('M 372 374 Q 376 366 382 372 Q 390 370 386 378 Q 390 386 382 384 Q 376 390 373 382 Q 365 380 372 374 Z') },
      { id: 'aster-3-center', label: 'Серединка айстри', strokeWidth: 0.85, shape: c(379, 378, 2.5) },
      { id: 'aster-4', label: 'Айстра', strokeWidth: 1.0, shape: p('M 344 384 Q 348 377 353 382 Q 360 381 357 388 Q 360 394 353 392 Q 348 397 345 390 Q 339 388 344 384 Z') },
      { id: 'aster-4-center', label: 'Серединка айстри', strokeWidth: 0.85, shape: c(351, 388, 2.3) },

      /* Drifting autumn leaves in the air & on ground */
      { id: 'falling-leaf-1', label: 'Листочок у повітрі', strokeWidth: 0.95, shape: p('M 46 168 Q 52 158 58 168 Q 50 176 46 168 Z') },
      { id: 'falling-leaf-2', label: 'Листочок у повітрі', strokeWidth: 0.95, shape: p('M 342 156 Q 350 146 356 156 Q 348 164 342 156 Z') },
      { id: 'falling-leaf-3', label: 'Опалий листочок', strokeWidth: 0.95, shape: p('M 84 374 Q 94 366 98 376 Q 88 382 84 374 Z') },
      { id: 'falling-leaf-4', label: 'Опалий листочок', strokeWidth: 0.95, shape: p('M 256 346 Q 266 340 270 348 Q 260 354 256 346 Z') },
    ],
    details: [
      /* Acorn string light cords */
      {
        shape: p('M 26 116 Q 58 136 96 118'),
        strokeWidth: 1.05,
        opacity: 0.72,
      },
      {
        shape: p('M 122 68 Q 186 92 268 28'),
        strokeWidth: 1.1,
        opacity: 0.72,
      },
      {
        shape: p('M 308 76 Q 344 98 384 74'),
        strokeWidth: 1.05,
        opacity: 0.72,
      },

      /* Oak bark swirling texture lines */
      {
        shape: p(
          'M 134 12 C 138 66 124 124 100 184 C 82 224 54 248 22 266 M 156 18 C 154 78 144 134 118 192 M 188 78 C 228 48 274 28 326 12 M 216 92 C 266 78 322 76 376 102'
        ),
        strokeWidth: 1.15,
        opacity: 0.42,
        afterRegionId: 'oak-trunk-main',
        clipToRegion: true,
      },

      /* Soft smoke wisps */
      {
        shape: p('M 294 94 Q 294 78 310 68 M 320 56 Q 336 46 348 38'),
        strokeWidth: 0.95,
        opacity: 0.3,
        afterRegionId: 'smoke-plume',
        clipToRegion: true,
      },

      /* Stone masonry seams on left wall plinth */
      {
        shape: p('M 136 252 L 204 257 M 154 245 L 154 253 M 176 247 L 176 255 M 164 254 L 164 262 M 188 256 L 188 264'),
        strokeWidth: 1.05,
        opacity: 0.48,
        afterRegionId: 'sq-wall-side-stone',
        clipToRegion: true,
      },

      /* Golden straw thatch direction lines */
      {
        shape: p(
          'M 164 122 L 128 194 M 180 124 L 174 148 M 198 126 L 204 192 M 218 130 L 228 190 M 240 134 L 246 164 M 266 138 L 298 196 M 286 144 L 318 198 M 306 154 L 332 196'
        ),
        strokeWidth: 1.15,
        opacity: 0.4,
        afterRegionId: 'thatch-main',
        clipToRegion: true,
      },
      /* Ridge cap cross-lashing dashes */
      {
        shape: p('M 176 116 L 176 123 M 194 118 L 194 125 M 212 121 L 211 128 M 230 124 L 229 131 M 246 127 L 245 134'),
        strokeWidth: 1.0,
        opacity: 0.45,
        afterRegionId: 'thatch-ridge',
        clipToRegion: true,
      },
      /* Roof wing-to-main valley seam */
      {
        shape: p('M 248 135 C 234 158 220 180 206 206'),
        strokeWidth: 1.35,
        opacity: 0.62,
        afterRegionId: 'thatch-ridge',
      },

      /* Ivy vine stems */
      {
        shape: p('M 142 170 C 134 190 144 210 138 232'),
        strokeWidth: 1.15,
        opacity: 0.65,
        afterRegionId: 'sq-wall-side',
      },
      {
        shape: p('M 290 202 C 304 218 294 238 306 258'),
        strokeWidth: 1.15,
        opacity: 0.65,
        afterRegionId: 'sq-wall-front',
      },

      /* Door planks & porthole cross */
      {
        shape: p('M 259 224 L 259 276 M 271 218 L 271 277'),
        strokeWidth: 1.05,
        opacity: 0.45,
        afterRegionId: 'door-panel',
        clipToRegion: true,
      },
      {
        shape: p('M 265 229 L 265 243 M 260 236 L 270 236'),
        strokeWidth: 1.0,
        opacity: 0.72,
        afterRegionId: 'door-porthole-pane',
        clipToRegion: true,
      },

      /* Lantern mullion */
      { shape: p('M 238 222 L 238 234'), strokeWidth: 0.95, opacity: 0.6, afterRegionId: 'lantern-glass', clipToRegion: true },

      /* Barrel hoops */
      { shape: p('M 122 258 Q 131 261 140 258 M 122 268 Q 131 271 140 268'), strokeWidth: 1.0, opacity: 0.62, afterRegionId: 'barrel-body', clipToRegion: true },

      /* Pumpkin ribs */
      {
        shape: p('M 224 267 L 224 286 M 218 267 Q 214 277 219 286 M 230 267 Q 234 277 229 286'),
        strokeWidth: 0.95,
        opacity: 0.48,
        afterRegionId: 'pumpkin-big',
        clipToRegion: true,
      },
      {
        shape: p('M 242 273 L 242 287 M 238 273 Q 235 280 239 286 M 246 273 Q 249 280 245 286'),
        strokeWidth: 0.9,
        opacity: 0.46,
        afterRegionId: 'pumpkin-small',
        clipToRegion: true,
      },

      /* Basket weave lines */
      {
        shape: p('M 247 293 L 275 293 M 249 298 L 273 298 M 255 288 L 255 302 M 261 288 L 261 302 M 267 288 L 267 302'),
        strokeWidth: 0.9,
        opacity: 0.48,
        afterRegionId: 'acorn-basket',
        clipToRegion: true,
      },

      /* Bridge deck plank seams */
      {
        shape: p(
          'M 78 320 L 84 334 M 96 312 L 102 325 M 114 305 L 119 318 M 134 301 L 136 313 M 154 299 L 154 312 M 174 302 L 172 314 M 194 308 L 190 321 M 212 316 L 207 328'
        ),
        strokeWidth: 1.1,
        opacity: 0.52,
        afterRegionId: 'bridge-deck',
        clipToRegion: true,
      },

      /* Bridge stone abutment seams */
      {
        shape: p('M 178 331 L 222 342 M 192 325 L 192 335 M 208 329 L 208 339 M 200 337 L 200 347'),
        strokeWidth: 1.05,
        opacity: 0.52,
        afterRegionId: 'bridge-stone-base',
        clipToRegion: true,
      },

      /* Stream water shimmer ripples */
      {
        shape: p(
          'M 18 312 Q 36 316 52 322 M 96 336 Q 118 342 138 346 M 142 356 Q 164 360 182 368 M 198 362 Q 214 366 226 372 M 234 374 Q 256 382 272 392'
        ),
        strokeWidth: 1.0,
        opacity: 0.42,
        afterRegionId: 'stream-main',
        clipToRegion: true,
      },

      /* Cattail slender stems & curved reed blades (tucked behind river boulders) */
      {
        shape: p(
          'M 154 353 L 152 374 M 166 345 L 164 372 M 152 372 Q 144 354 140 340 M 160 374 Q 170 356 176 344 M 286 350 L 284 384 M 298 346 L 296 384 M 284 382 Q 272 362 266 344 M 294 384 Q 308 364 316 346'
        ),
        strokeWidth: 1.1,
        opacity: 0.65,
        afterRegionId: 'cattail-head-4',
      },

      /* Fern central midrib */
      { shape: p('M 332 396 Q 338 368 346 344'), strokeWidth: 0.95, opacity: 0.55 },

      /* Flower stems in right pot */
      { shape: p('M 314 260 L 311 255 M 318 260 L 323 253'), strokeWidth: 1.0, opacity: 0.62 },
    ],
  },

  /* -------------------------------------------------------------------------
   * ХАТИНКА ЇЖАЧКА (cottage-hedgehog) — детальна версія за cottages/hedgehog.webp
   * (без самого їжачка: він накладається автоматично з розмальовки їжачка)
   * ------------------------------------------------------------------------- */
  {
    id: 'cottage-hedgehog',
    kind: 'cottage',
    animalId: 'hedgehog',
    title: 'Хатинка їжачка',
    referenceImageUrl: '/src/assets/images/cottages/hedgehog.webp',
    viewBox: '0 0 400 400',
    ownerOverlay: {
      animalId: 'hedgehog',
      x: 294,
      bottomY: 326,
      scale: 0.33,
      ownerCenterX: 180,
      ownerBottomY: 335,
    },
    regions: [
      /* --- 1. SOFT AUTUMN CLOUDS & DISTANT ORCHARD HILLS --- */
      {
        id: 'cloud-1',
        label: 'Хмарка',
        strokeWidth: 1.15,
        shape: p('M 176 70 Q 174 52 192 48 Q 204 30 226 40 Q 244 26 260 44 Q 274 48 270 66 Q 246 76 176 70 Z'),
      },
      {
        id: 'cloud-2',
        label: 'Хмарки',
        strokeWidth: 1.15,
        shape: p('M 274 82 Q 276 66 292 64 Q 306 50 324 64 Q 338 66 336 82 Z'),
      },
      {
        id: 'hill-far-l',
        label: 'Осінні пагорби',
        strokeWidth: 1.3,
        shape: p('M 0 190 Q 48 170 96 186 Q 134 178 154 202 L 154 282 L 0 282 Z'),
      },
      {
        id: 'hill-far-r',
        label: 'Далекий сад',
        strokeWidth: 1.3,
        shape: p('M 262 196 Q 306 178 348 190 Q 378 180 400 192 L 400 286 L 262 286 Z'),
      },
      /* Distant orchard trees with proper trunks */
      { id: 'far-orchard-trunk-l', label: 'Стовбур яблуньки', strokeWidth: 1.15, shape: p('M 59 194 L 66 194 L 68 232 L 57 232 Z') },
      { id: 'far-orchard-l', label: 'Деревце вдалині', strokeWidth: 1.2, shape: p('M 42 200 Q 30 190 38 176 Q 42 162 58 164 Q 70 152 84 166 Q 98 170 94 186 Q 100 198 84 202 Q 62 208 42 200 Z') },
      { id: 'far-orchard-trunk-r', label: 'Стовбур яблуньки', strokeWidth: 1.15, shape: p('M 332 198 L 339 198 L 342 242 L 329 242 Z') },
      { id: 'far-orchard-r', label: 'Осіння яблунька', strokeWidth: 1.2, shape: p('M 308 202 Q 296 190 306 176 Q 312 160 328 164 Q 340 152 354 166 Q 370 172 364 188 Q 370 202 354 206 Q 332 212 308 202 Z') },
      /* Slender white birch clearly visible beside left apple tree */
      { id: 'birch-l', label: 'Біла береза', strokeWidth: 1.45, shape: p('M 30 92 L 42 92 L 38 258 L 26 258 Z') },

      /* --- 2. CHIMNEY & CURLING SMOKE --- */
      {
        id: 'smoke-plume',
        label: 'Димок із комина',
        strokeWidth: 1.15,
        shape: p(
          'M 239 54 C 234 42 242 28 256 26 C 262 12 276 4 294 0 L 316 0 C 304 16 286 24 274 30 C 268 42 258 50 248 54 Z'
        ),
      },
      { id: 'chimney-cap', label: 'Шапка комина', strokeWidth: 1.65, shape: p('M 230 52 L 246 48 L 260 54 L 260 60 L 246 62 L 230 58 Z') },
      { id: 'chimney-body', label: 'Кам’яний комин', strokeWidth: 1.75, shape: p('M 232 58 L 258 60 L 258 92 L 232 92 Z') },
      { id: 'chimney-stone-1', label: 'Камінь комина', strokeWidth: 0.95, shape: r(234, 62, 10, 6.5, 1.5) },
      { id: 'chimney-stone-2', label: 'Камінь комина', strokeWidth: 0.95, shape: r(246, 62, 10, 6.5, 1.5) },
      { id: 'chimney-stone-3', label: 'Камінь комина', strokeWidth: 0.95, shape: r(234, 71, 12, 6.5, 1.5) },
      { id: 'chimney-stone-4', label: 'Камінь комина', strokeWidth: 0.95, shape: r(248, 71, 8, 6.5, 1.5) },

      /* --- 3. MEADOW & DIRT GARDEN PATH --- */
      {
        id: 'meadow-main',
        label: 'Осіння галявина',
        strokeWidth: 1.55,
        shape: p('M 0 250 C 98 236 256 238 400 254 L 400 400 L 0 400 Z'),
      },
      {
        id: 'path-main',
        label: 'Лісова стежечка',
        strokeWidth: 1.4,
        shape: p('M 192 292 L 284 290 C 304 318 292 356 276 400 L 104 400 C 130 356 164 322 192 292 Z'),
      },

      /* --- 4. SHINGLED COTTAGE ROOF & THREE GABLE DORMERS --- */
      {
        id: 'roof-l-slope',
        label: 'Лівий схил даху',
        strokeWidth: 2.0,
        shape: p('M 122 132 L 160 66 L 210 56 L 210 134 Z'),
      },
      {
        id: 'roof-r-slope',
        label: 'Правий схил даху',
        strokeWidth: 2.0,
        shape: p('M 210 56 L 258 68 L 286 132 L 210 134 Z'),
      },
      {
        id: 'roof-ridge',
        label: 'Гребінь даху',
        strokeWidth: 1.7,
        shape: p('M 158 64 L 210 50 L 210 59 L 160 72 Z'),
      },

      /* Left dormer gable & glowing window */
      { id: 'dormer-l-roof', label: 'Дашок лівого віконця', strokeWidth: 1.75, shape: p('M 134 106 L 154 74 L 176 104 L 170 109 L 154 84 L 140 110 Z') },
      { id: 'dormer-l-wall', label: 'Стіна мансарди', strokeWidth: 1.5, shape: p('M 140 108 L 154 84 L 168 106 L 168 128 L 140 128 Z') },
      { id: 'dormer-l-frame', label: 'Рама віконця', strokeWidth: 1.25, shape: r(147, 94, 14, 18, 1.5) },
      { id: 'dormer-l-pane-1', label: 'Шибка', strokeWidth: 0.9, shape: r(149.5, 96.5, 3.8, 5.8, 0.8) },
      { id: 'dormer-l-pane-2', label: 'Шибка', strokeWidth: 0.9, shape: r(154.7, 96.5, 3.8, 5.8, 0.8) },
      { id: 'dormer-l-pane-3', label: 'Шибка', strokeWidth: 0.9, shape: r(149.5, 103.7, 3.8, 5.8, 0.8) },
      { id: 'dormer-l-pane-4', label: 'Шибка', strokeWidth: 0.9, shape: r(154.7, 103.7, 3.8, 5.8, 0.8) },

      /* Right dormer gable & glowing window */
      { id: 'dormer-r-roof', label: 'Дашок правого віконця', strokeWidth: 1.75, shape: p('M 238 106 L 258 78 L 280 110 L 274 114 L 258 88 L 244 110 Z') },
      { id: 'dormer-r-wall', label: 'Стіна мансарди', strokeWidth: 1.5, shape: p('M 244 108 L 258 88 L 272 110 L 272 130 L 244 130 Z') },
      { id: 'dormer-r-frame', label: 'Рама віконця', strokeWidth: 1.25, shape: r(252, 97, 13, 17, 1.5) },
      { id: 'dormer-r-pane-1', label: 'Шибка', strokeWidth: 0.9, shape: r(254.2, 99.2, 3.6, 5.5, 0.8) },
      { id: 'dormer-r-pane-2', label: 'Шибка', strokeWidth: 0.9, shape: r(259.2, 99.2, 3.6, 5.5, 0.8) },
      { id: 'dormer-r-pane-3', label: 'Шибка', strokeWidth: 0.9, shape: r(254.2, 106.2, 3.6, 5.5, 0.8) },
      { id: 'dormer-r-pane-4', label: 'Шибка', strokeWidth: 0.9, shape: r(259.2, 106.2, 3.6, 5.5, 0.8) },

      /* Central tall front gable & attic window */
      { id: 'stump-gable-f', label: 'Передній фронтон', strokeWidth: 1.85, shape: p('M 210 58 L 168 134 L 250 134 Z') },
      { id: 'gable-roof-l', label: 'Лівий карниз фронтону', strokeWidth: 1.85, shape: p('M 164 128 L 210 50 L 210 60 L 172 132 Z') },
      { id: 'gable-roof-r', label: 'Правий карниз фронтону', strokeWidth: 1.85, shape: p('M 210 50 L 254 128 L 246 132 L 210 60 Z') },
      { id: 'timber-g-l', label: 'Балка фронтону', strokeWidth: 1.25, shape: p('M 182 130 L 196 86 L 201 88 L 188 130 Z') },
      { id: 'timber-g-r', label: 'Балка фронтону', strokeWidth: 1.25, shape: p('M 236 130 L 222 86 L 217 88 L 230 130 Z') },
      { id: 'f-attic-frame', label: 'Вікно на фронтоні', strokeWidth: 1.55, shape: r(198, 96, 22, 24, 2) },
      { id: 'f-attic-pane-1', label: 'Шибка', strokeWidth: 1.0, shape: r(201.5, 99.5, 6.2, 7.2, 1) },
      { id: 'f-attic-pane-2', label: 'Шибка', strokeWidth: 1.0, shape: r(210, 99.5, 6.2, 7.2, 1) },
      { id: 'f-attic-pane-3', label: 'Шибка', strokeWidth: 1.0, shape: r(201.5, 108.5, 6.2, 7.2, 1) },
      { id: 'f-attic-pane-4', label: 'Шибка', strokeWidth: 1.0, shape: r(210, 108.5, 6.2, 7.2, 1) },

      /* --- 5. GIANT HOLLOW TREE STUMP COTTAGE BODY & ORGANIC TAPERED ROOTS --- */
      {
        id: 'stump-main',
        label: 'Казковий пеньок-хатинка',
        strokeWidth: 2.3,
        shape: p(
          'M 42 280 C 68 268 96 242 106 202 C 102 184 94 166 84 156 C 80 148 88 144 96 154 L 106 168 L 98 128 L 94 114 C 95 100 105 102 114 118 C 120 128 130 126 142 128 C 154 128 164 124 176 122 C 186 116 196 128 206 128 C 218 130 228 122 242 124 C 254 126 266 130 278 122 C 288 114 294 102 302 106 C 306 110 304 122 298 142 L 290 184 C 296 226 318 258 354 282 C 348 286 336 284 324 278 C 308 270 296 262 288 254 L 284 288 L 122 292 C 118 284 116 276 114 270 C 98 284 78 298 56 308 C 52 306 54 302 60 296 C 74 284 86 272 94 260 C 78 272 58 282 42 284 Z'
        ),
      },

      /* Scalloped autumn leaf wreath hanging above the arched door */
      {
        id: 'wreath-outer',
        label: 'Осінній віночок',
        strokeWidth: 1.45,
        shape: p(
          'M 208 151 Q 214 149 217 154 Q 223 154 223 160 Q 229 164 225 170 Q 229 176 223 180 Q 223 186 217 186 Q 213 191 208 189 Q 203 191 199 186 Q 193 186 193 180 Q 187 176 191 170 Q 187 164 193 160 Q 193 154 199 154 Q 202 149 208 151 Z'
        ),
      },
      { id: 'wreath-inner', label: 'Серединка віночка', strokeWidth: 1.25, shape: c(208, 170, 8.2) },

      /* --- 6. GLOWING WINDOWS, ARCHED WOODEN DOOR & LANTERNS --- */
      /* Left glowing window with windowsill & tiny pots */
      { id: 'l-win-frame', label: 'Рама вікна зліва', strokeWidth: 1.8, shape: r(120, 206, 42, 46, 2) },
      { id: 'l-win-pane-1', label: 'Шибка', strokeWidth: 1.05, shape: r(125, 211, 14, 16, 1) },
      { id: 'l-win-pane-2', label: 'Шибка', strokeWidth: 1.05, shape: r(142, 211, 14, 16, 1) },
      { id: 'l-win-pane-3', label: 'Шибка', strokeWidth: 1.05, shape: r(125, 230, 14, 16, 1) },
      { id: 'l-win-pane-4', label: 'Шибка', strokeWidth: 1.05, shape: r(142, 230, 14, 16, 1) },
      { id: 'l-win-sill', label: 'Підвіконня', strokeWidth: 1.55, shape: r(116, 250, 50, 6.5, 2) },
      { id: 'sill-pot-1', label: 'Глечик на підвіконні', strokeWidth: 1.05, shape: p('M 122 248 C 120 242 124 238 126 238 C 128 238 132 242 130 248 Z') },
      { id: 'sill-pot-2', label: 'Горщичок', strokeWidth: 1.05, shape: p('M 148 242 L 158 242 L 156.5 250 L 149.5 250 Z') },

      /* Right glowing window */
      { id: 'r-win-frame', label: 'Рама вікна справа', strokeWidth: 1.8, shape: r(254, 206, 36, 42, 2) },
      { id: 'r-win-pane-1', label: 'Шибка', strokeWidth: 1.0, shape: r(258, 210, 12.5, 15, 1) },
      { id: 'r-win-pane-2', label: 'Шибка', strokeWidth: 1.0, shape: r(273, 210, 12.5, 15, 1) },
      { id: 'r-win-pane-3', label: 'Шибка', strokeWidth: 1.0, shape: r(258, 228, 12.5, 15, 1) },
      { id: 'r-win-pane-4', label: 'Шибка', strokeWidth: 1.0, shape: r(273, 228, 12.5, 15, 1) },
      { id: 'r-win-sill', label: 'Підвіконня', strokeWidth: 1.55, shape: r(250, 246, 44, 6, 2) },

      /* Arched wooden door with strap hinges & porthole */
      {
        id: 'door-frame',
        label: 'Дверна арка',
        strokeWidth: 2.0,
        shape: p('M 182 294 L 182 226 A 29 26 0 0 1 240 226 L 240 294 Z'),
      },
      {
        id: 'door-panel',
        label: 'Дерев’яні двері',
        strokeWidth: 1.9,
        shape: p('M 188 293 L 188 228 A 23 20 0 0 1 234 228 L 234 293 Z'),
      },
      { id: 'door-win-frame', label: 'Рама віконця дверей', strokeWidth: 1.25, shape: p('M 203 228 L 203 220 A 8 7 0 0 1 219 220 L 219 228 Z') },
      { id: 'door-win-pane', label: 'Шибка дверей', strokeWidth: 0.95, shape: p('M 205.5 226 L 205.5 221 A 5.5 5 0 0 1 216.5 221 L 216.5 226 Z') },
      { id: 'hinge-1', label: 'Завіса дверей', strokeWidth: 1.05, shape: r(188, 236, 18, 4, 1.5) },
      { id: 'hinge-2', label: 'Завіса дверей', strokeWidth: 1.05, shape: r(188, 274, 18, 4, 1.5) },
      { id: 'door-knob', label: 'Ручка дверей', strokeWidth: 1.05, shape: c(226, 256, 2.5) },

      /* Hanging wall lantern & standing stoop lantern (fully clear of hedgehog) */
      { id: 'lantern-h-cap', label: 'Дашок ліхтарика', strokeWidth: 1.25, shape: p('M 244 220 L 250 214 L 256 220 Z') },
      { id: 'lantern-h-glass', label: 'Вогник ліхтарика', strokeWidth: 1.2, shape: p('M 245 220 L 255 220 L 254 234 L 246 234 Z') },
      { id: 'lantern-h-base', label: 'Дно ліхтарика', strokeWidth: 1.15, shape: p('M 246 234 L 254 234 L 252 238 L 248 238 Z') },
      { id: 'lantern-s-cap', label: 'Ліхтар на ґанку', strokeWidth: 1.25, shape: p('M 239 276 L 246 270 L 253 276 Z') },
      { id: 'lantern-s-glass', label: 'Світло ліхтаря', strokeWidth: 1.2, shape: p('M 240 276 L 252 276 L 251 292 L 241 292 Z') },
      { id: 'lantern-s-base', label: 'Підставка ліхтаря', strokeWidth: 1.15, shape: r(239, 291, 14, 4.5, 1.5) },

      /* Stone stoop & 3 flat stepping stones */
      { id: 'doorstep', label: 'Кам’яна сходинка', strokeWidth: 1.65, shape: p('M 184 292 L 248 292 L 256 300 L 182 300 Z') },
      { id: 'step-stone-1', label: 'Камінь стежки', strokeWidth: 1.2, shape: p('M 206 306 C 210 301 224 301 230 306 C 232 311 220 315 212 314 C 206 312 204 309 206 306 Z') },
      { id: 'step-stone-2', label: 'Камінь стежки', strokeWidth: 1.2, shape: p('M 232 310 C 236 305 250 305 256 310 C 258 315 246 319 238 318 C 232 316 230 313 232 310 Z') },
      { id: 'step-stone-3', label: 'Камінь стежки', strokeWidth: 1.2, shape: p('M 218 320 C 222 315 238 315 244 320 C 246 325 234 329 224 328 C 218 326 216 323 218 320 Z') },

      /* Autumn ivy leaves climbing left side of doorway */
      { id: 'ivy-leaf-1', label: 'Осінній листочок', strokeWidth: 1.0, shape: p('M 164 274 Q 172 266 176 276 Q 168 282 164 274 Z') },
      { id: 'ivy-leaf-2', label: 'Осінній листочок', strokeWidth: 1.0, shape: p('M 170 256 Q 178 248 182 258 Q 174 264 170 256 Z') },
      { id: 'ivy-leaf-3', label: 'Осінній листочок', strokeWidth: 1.0, shape: p('M 164 238 Q 172 230 176 240 Q 168 246 164 238 Z') },
      { id: 'ivy-leaf-4', label: 'Осінній листочок', strokeWidth: 1.0, shape: p('M 172 218 Q 180 212 182 222 Q 174 226 172 218 Z') },
      { id: 'ivy-leaf-5', label: 'Осінній листочок', strokeWidth: 1.0, shape: p('M 168 200 Q 176 194 180 204 Q 172 210 168 200 Z') },
      { id: 'ivy-leaf-6', label: 'Осінній листочок', strokeWidth: 1.0, shape: p('M 182 186 Q 190 178 194 188 Q 186 194 182 186 Z') },

      /* --- 7. ORGANIC FRAMING APPLE TREES & HANGING APPLES --- */
      {
        id: 'apple-tree-l',
        label: 'Ліва яблунька',
        strokeWidth: 1.95,
        shape: p(
          'M 0 0 L 46 0 C 44 26 50 50 64 68 C 92 56 124 44 156 42 L 154 50 C 122 54 92 66 64 82 C 42 104 28 140 24 184 L 22 260 C 26 266 30 272 34 276 L 0 278 Z'
        ),
      },
      {
        id: 'apple-canopy-l1',
        label: 'Крона яблуньки',
        strokeWidth: 1.5,
        shape: p('M 0 0 L 146 0 Q 140 18 122 20 Q 112 36 94 32 Q 78 46 60 36 Q 42 50 24 40 Q 10 52 0 44 Z'),
      },
      {
        id: 'apple-canopy-l2',
        label: 'Осіннє листя',
        strokeWidth: 1.4,
        shape: p('M 114 34 Q 124 22 140 28 Q 156 22 168 34 Q 178 44 166 54 Q 150 60 136 52 Q 118 58 114 44 Z'),
      },
      {
        id: 'apple-tree-r',
        label: 'Права яблунька',
        strokeWidth: 2.0,
        shape: p(
          'M 400 0 L 352 0 C 356 28 348 54 328 70 C 314 76 298 80 284 84 L 286 92 C 306 86 324 82 340 80 C 358 100 368 134 372 184 C 374 240 368 290 356 326 C 344 346 326 360 308 372 C 322 368 348 354 370 330 L 372 380 L 400 380 Z'
        ),
      },
      {
        id: 'apple-canopy-r1',
        label: 'Крона яблуньки',
        strokeWidth: 1.5,
        shape: p('M 278 0 L 400 0 L 400 84 Q 380 90 368 76 Q 350 86 336 70 Q 316 78 304 60 Q 286 60 284 42 Q 270 28 278 0 Z'),
      },
      {
        id: 'apple-canopy-r2',
        label: 'Осіннє листя',
        strokeWidth: 1.4,
        shape: p('M 282 70 Q 294 58 312 66 Q 328 60 338 74 Q 348 86 334 96 Q 318 102 304 94 Q 286 98 282 82 Z'),
      },

      /* Hanging red & golden apples dangling cleanly along canopies & branches */
      { id: 'hang-apple-l1', label: 'Яблучко', strokeWidth: 1.1, shape: c(28, 54, 7.2) },
      { id: 'hang-apple-l2', label: 'Яблучко', strokeWidth: 1.1, shape: c(58, 48, 7.0) },
      { id: 'hang-apple-l3', label: 'Яблучко', strokeWidth: 1.1, shape: c(138, 66, 7.0) },
      { id: 'hang-apple-l4', label: 'Яблучко', strokeWidth: 1.1, shape: c(84, 78, 7.6) },
      { id: 'hang-apple-l5', label: 'Яблучко', strokeWidth: 1.1, shape: c(108, 74, 7.2) },
      { id: 'hang-apple-r1', label: 'Яблучко', strokeWidth: 1.1, shape: c(294, 102, 6.8) },
      { id: 'hang-apple-r2', label: 'Яблучко', strokeWidth: 1.1, shape: c(348, 92, 7.0) },
      { id: 'hang-apple-r3', label: 'Яблучко', strokeWidth: 1.1, shape: c(314, 109, 7.2) },
      { id: 'hang-apple-r4', label: 'Яблучко', strokeWidth: 1.1, shape: c(334, 106, 6.8) },
      { id: 'hang-apple-r5', label: 'Яблучко', strokeWidth: 1.1, shape: c(332, 132, 7.2) },
      { id: 'hang-apple-r6', label: 'Яблучко', strokeWidth: 1.1, shape: c(356, 128, 7.0) },

      /* --- 8. SPLIT FIREWOOD, PUMPKINS, JUG, FERNS, FLOWERS & LEAVES --- */
      /* Split firewood stack tucked neatly under left stump root */
      { id: 'log-side-1', label: 'Полінце', strokeWidth: 1.05, shape: p('M 104 294 L 122 284 L 128 292 L 110 302 Z') },
      { id: 'log-side-2', label: 'Полінце', strokeWidth: 1.05, shape: p('M 114 300 L 134 290 L 140 298 L 120 308 Z') },
      { id: 'log-side-3', label: 'Полінце', strokeWidth: 1.05, shape: p('M 108 286 L 126 276 L 132 284 L 114 294 Z') },
      { id: 'log-end-1', label: 'Зріз полінця', strokeWidth: 1.0, shape: c(107, 298, 4.8) },
      { id: 'log-end-2', label: 'Зріз полінця', strokeWidth: 1.0, shape: c(117, 304, 4.8) },
      { id: 'log-end-3', label: 'Зріз полінця', strokeWidth: 1.0, shape: c(111, 290, 4.6) },

      /* Cozy grounded pumpkins & clay jug tucked behind/beside doorway */
      { id: 'pumpkin-far-l', label: 'Гарбузик', strokeWidth: 1.25, shape: p('M 66 286 C 65 276 71 273 76 276 C 80 273 86 276 85 286 C 84 292 67 292 66 286 Z') },
      { id: 'door-jug', label: 'Глечик біля дверей', strokeWidth: 1.15, shape: p('M 176 278 C 172 282 172 292 176 294 L 185 294 C 189 292 189 282 185 278 L 183.5 272 L 177.5 272 Z') },
      { id: 'pumpkin-l1-stem', label: 'Хвостик гарбуза', strokeWidth: 1.05, shape: p('M 164 288 Q 165 282 167 281 L 169 283 Q 167 286 167 289 Z') },
      { id: 'pumpkin-l1', label: 'Великий гарбуз', strokeWidth: 1.4, shape: p('M 152 304 C 150 290 160 286 166 290 C 172 286 182 290 180 304 C 179 312 153 312 152 304 Z') },
      { id: 'pumpkin-l2-stem', label: 'Хвостик гарбузика', strokeWidth: 1.0, shape: p('M 146 298 Q 147 293 149 292 L 151 294 Q 149 296 149 299 Z') },
      { id: 'pumpkin-l2', label: 'Гарбузик', strokeWidth: 1.3, shape: p('M 137 310 C 136 300 142 297 148 300 C 153 297 159 300 158 310 C 157 316 138 316 137 310 Z') },

      /* Left foreground feathered ferns & daisies */
      {
        id: 'fern-l-1',
        label: 'Папороть',
        strokeWidth: 1.15,
        shape: p(
          'M 50 384 Q 40 374 34 364 Q 42 366 46 366 Q 34 356 30 344 Q 38 348 44 350 Q 32 338 30 326 Q 38 330 43 334 Q 34 320 36 310 Q 44 318 46 328 Q 50 318 54 322 Q 52 332 50 340 Q 58 334 62 340 Q 56 350 52 356 Q 60 354 64 360 Q 56 372 50 384 Z'
        ),
      },
      {
        id: 'fern-l-2',
        label: 'Лист папороті',
        strokeWidth: 1.05,
        shape: p('M 68 386 Q 66 370 72 356 Q 76 346 84 342 Q 86 350 80 358 Q 88 358 88 364 Q 80 370 76 376 Q 82 378 78 384 Z'),
      },
      { id: 'flower-l1', label: 'Ромашка', strokeWidth: 1.0, shape: p('M 14 374 Q 18 366 24 372 Q 32 370 28 378 Q 32 386 24 384 Q 18 390 15 382 Q 7 380 14 374 Z') },
      { id: 'flower-l1-center', label: 'Серединка квітки', strokeWidth: 0.85, shape: c(21, 378, 2.5) },
      { id: 'flower-l2', label: 'Осіння квітка', strokeWidth: 1.0, shape: p('M 54 372 Q 58 364 64 370 Q 72 368 68 376 Q 72 384 64 382 Q 58 388 55 380 Q 47 378 54 372 Z') },
      { id: 'flower-l2-center', label: 'Серединка квітки', strokeWidth: 0.85, shape: c(61, 376, 2.5) },
      { id: 'flower-l3', label: 'Ромашка', strokeWidth: 0.95, shape: p('M 90 344 Q 94 337 99 342 Q 106 341 103 348 Q 106 354 99 352 Q 94 357 91 350 Q 85 348 90 344 Z') },
      { id: 'flower-l3-center', label: 'Серединка квітки', strokeWidth: 0.8, shape: c(97, 348, 2.2) },

      /* Right foreground leafy autumn shrub & blossom */
      {
        id: 'shrub-r',
        label: 'Осінній кущик',
        strokeWidth: 1.3,
        shape: p('M 326 400 Q 320 382 336 372 Q 338 356 354 356 Q 362 340 378 348 Q 390 338 400 352 L 400 400 Z'),
      },
      { id: 'shrub-r-leaf', label: 'Осінній листок', strokeWidth: 1.0, shape: p('M 342 368 Q 354 354 366 364 Q 356 376 342 368 Z') },
      { id: 'flower-r1', label: 'Ромашка', strokeWidth: 0.95, shape: p('M 304 348 Q 308 341 313 346 Q 320 345 317 352 Q 320 358 313 356 Q 308 361 305 354 Q 299 352 304 348 Z') },
      { id: 'flower-r1-center', label: 'Серединка квітки', strokeWidth: 0.8, shape: c(311, 352, 2.2) },

      /* Scattered fallen autumn leaves on ground path */
      { id: 'falling-leaf-1', label: 'Опалий листочок', strokeWidth: 0.95, shape: p('M 118 344 Q 126 336 132 344 Q 124 350 118 344 Z') },
      { id: 'falling-leaf-2', label: 'Опалий листочок', strokeWidth: 0.95, shape: p('M 170 368 Q 180 360 184 370 Q 174 376 170 368 Z') },
      { id: 'falling-leaf-3', label: 'Опалий листочок', strokeWidth: 0.95, shape: p('M 232 356 Q 242 348 246 358 Q 236 364 232 356 Z') },
      { id: 'falling-leaf-4', label: 'Опалий листочок', strokeWidth: 0.95, shape: p('M 258 378 Q 268 370 272 380 Q 262 386 258 378 Z') },
      { id: 'falling-leaf-5', label: 'Опалий листочок', strokeWidth: 0.95, shape: p('M 140 386 Q 150 378 156 388 Q 146 394 140 386 Z') },
      { id: 'falling-leaf-6', label: 'Опалий листочок', strokeWidth: 0.95, shape: p('M 198 346 Q 208 338 212 348 Q 202 354 198 346 Z') },
      { id: 'falling-leaf-7', label: 'Опалий листочок', strokeWidth: 0.95, shape: p('M 212 384 Q 222 376 226 386 Q 216 392 212 384 Z') },
    ],
    details: [
      /* Birch bark dark dashes */
      {
        shape: p('M 30 112 L 36 112 M 34 140 L 40 140 M 29 170 L 35 170 M 32 200 L 38 200 M 27 230 L 34 230'),
        strokeWidth: 1.35,
        opacity: 0.72,
        afterRegionId: 'birch-l',
        clipToRegion: true,
      },

      /* Soft smoke wisps */
      {
        shape: p('M 244 46 Q 248 34 262 28 M 272 20 Q 286 12 296 2'),
        strokeWidth: 0.95,
        opacity: 0.3,
        afterRegionId: 'smoke-plume',
        clipToRegion: true,
      },

      /* Roof shingle parallel courses */
      {
        shape: p(
          'M 148 84 L 208 72 M 136 100 L 208 88 M 126 116 L 208 104 M 168 80 L 166 94 M 190 76 L 188 90 M 156 97 L 154 111 M 178 93 L 176 107'
        ),
        strokeWidth: 1.05,
        opacity: 0.48,
        afterRegionId: 'roof-l-slope',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 212 72 L 264 84 M 212 88 L 274 100 M 212 104 L 282 116 M 234 77 L 236 91 M 252 81 L 254 95 M 224 91 L 226 105 M 244 95 L 246 109'
        ),
        strokeWidth: 1.05,
        opacity: 0.48,
        afterRegionId: 'roof-r-slope',
        clipToRegion: true,
      },

      /* Stump vertical bark grooves & cute spiral knot */
      {
        shape: p(
          'M 118 134 C 118 174 116 216 108 256 M 134 136 C 132 168 130 198 128 206 M 164 138 C 166 172 164 218 162 264 M 184 134 C 186 156 184 176 182 192 M 234 136 C 236 156 238 176 236 196 M 252 134 C 254 164 252 196 250 206 M 274 132 C 276 170 278 214 288 252 M 242 184 C 246 180 250 184 248 188 C 246 191 241 188 242 184'
        ),
        strokeWidth: 1.15,
        opacity: 0.42,
        afterRegionId: 'stump-main',
        clipToRegion: true,
      },

      /* Autumn wreath subtle leaf scallops */
      {
        shape: p('M 208 153 L 208 161 M 220 158 L 214 164 M 225 170 L 217 170 M 220 182 L 214 176 M 208 187 L 208 179 M 196 182 L 202 176 M 191 170 L 199 170 M 196 158 L 202 164'),
        strokeWidth: 0.95,
        opacity: 0.45,
        afterRegionId: 'wreath-outer',
        clipToRegion: true,
      },

      /* Door planks & porthole cross */
      {
        shape: p('M 200 220 L 200 292 M 211 212 L 211 292 M 222 220 L 222 292'),
        strokeWidth: 1.0,
        opacity: 0.42,
        afterRegionId: 'door-panel',
        clipToRegion: true,
      },
      {
        shape: p('M 211 215 L 211 226 M 205.5 222 L 216.5 222'),
        strokeWidth: 0.95,
        opacity: 0.72,
        afterRegionId: 'door-win-pane',
        clipToRegion: true,
      },

      /* Lantern mullions */
      { shape: p('M 250 220 L 250 234'), strokeWidth: 0.95, opacity: 0.6, afterRegionId: 'lantern-h-glass', clipToRegion: true },
      { shape: p('M 246 276 L 246 292'), strokeWidth: 0.95, opacity: 0.6, afterRegionId: 'lantern-s-glass', clipToRegion: true },

      /* Trailing ivy vine stem left of door */
      {
        shape: p('M 168 280 C 180 258 164 234 176 210 C 180 198 188 188 192 182'),
        strokeWidth: 1.15,
        opacity: 0.65,
        afterRegionId: 'stump-main',
      },

      /* Apple tree bark lines clipped strictly inside trunks */
      {
        shape: p('M 28 38 C 24 70 18 116 14 178'),
        strokeWidth: 1.1,
        opacity: 0.42,
        afterRegionId: 'apple-tree-l',
        clipToRegion: true,
      },
      {
        shape: p('M 378 78 C 378 134 382 198 378 278'),
        strokeWidth: 1.1,
        opacity: 0.42,
        afterRegionId: 'apple-tree-r',
        clipToRegion: true,
      },
      /* Delicate curved twig supporting right lower apples + apple stems */
      {
        shape: p('M 362 110 Q 344 114 328 122 M 358 112 Q 358 117 356 121'),
        strokeWidth: 1.25,
        opacity: 0.72,
      },
      {
        shape: p('M 28 47 Q 29 42 32 39 M 58 41 Q 60 36 62 34 M 138 59 Q 139 53 141 51 M 84 71 Q 85 65 88 63 M 108 67 Q 109 61 112 58 M 294 95 Q 294 90 296 86 M 348 85 Q 347 79 344 76 M 314 102 Q 314 96 315 92 M 334 99 Q 333 93 332 90 M 332 125 Q 331 122 329 121'),
        strokeWidth: 1.15,
        opacity: 0.78,
      },

      /* Pumpkin ribs */
      {
        shape: p('M 166 290 L 166 310 M 159 290 Q 155 300 160 310 M 173 290 Q 177 300 172 310'),
        strokeWidth: 0.95,
        opacity: 0.48,
        afterRegionId: 'pumpkin-l1',
        clipToRegion: true,
      },
      {
        shape: p('M 148 300 L 148 314 M 143 300 Q 140 307 144 314 M 153 300 Q 156 307 152 314'),
        strokeWidth: 0.9,
        opacity: 0.46,
        afterRegionId: 'pumpkin-l2',
        clipToRegion: true,
      },

      /* Fern midribs */
      { shape: p('M 50 382 Q 46 348 42 316 M 68 386 Q 74 366 80 348'), strokeWidth: 0.95, opacity: 0.55 },
    ],
  },

  /* -------------------------------------------------------------------------
   * ХАТИНКА СОВЕНЯТИ (cottage-owl) — детальна версія за cottages/owl.webp
   * (без самого совеняти: воно накладається автоматично з розмальовки совеняти)
   * ------------------------------------------------------------------------- */
  {
    id: 'cottage-owl',
    kind: 'cottage',
    animalId: 'owl',
    title: 'Хатинка совеняти',
    referenceImageUrl: '/src/assets/images/cottages/owl.webp',
    viewBox: '0 0 400 400',
    ownerOverlay: {
      animalId: 'owl',
      x: 334,
      bottomY: 326,
      scale: 0.31,
      ownerCenterX: 202,
      ownerBottomY: 361,
    },
    regions: [
      /* --- 1. STARRY NIGHT SKY, CRESCENT MOON & TWINKLING STARS --- */
      {
        id: 'sky-main',
        label: 'Зоряне нічне небо',
        strokeWidth: 0,
        shape: p('M 0 0 L 400 0 L 400 280 L 0 280 Z'),
      },
      {
        id: 'moon-crescent',
        label: 'Місяць',
        strokeWidth: 1.5,
        shape: p('M 118 32 C 88 26 70 54 84 74 C 96 86 118 82 126 68 C 108 72 94 60 98 46 C 100 38 108 34 118 32 Z'),
      },
      /* Sparkling 5-point stars scattered across the night sky */
      { id: 'star-1', label: 'Зірочка', strokeWidth: 1.0, shape: p('M 42 26 L 44 31 L 49 31 L 45 34 L 46.5 39 L 42 36 L 37.5 39 L 39 34 L 35 31 L 40 31 Z') },
      { id: 'star-2', label: 'Зірочка', strokeWidth: 1.0, shape: p('M 174 44 L 176.5 50 L 183 50 L 178 54 L 179.5 60 L 174 56.5 L 168.5 60 L 170 54 L 165 50 L 171.5 50 Z') },
      { id: 'star-3', label: 'Зірочка', strokeWidth: 1.0, shape: p('M 136 88 L 138 92 L 143 92 L 139 95 L 140.5 100 L 136 97 L 131.5 100 L 133 95 L 129 92 L 134 92 Z') },
      { id: 'star-4', label: 'Зірочка', strokeWidth: 1.0, shape: p('M 92 108 L 94 112 L 99 112 L 95 115 L 96.5 120 L 92 117 L 87.5 120 L 89 115 L 85 112 L 90 112 Z') },
      { id: 'star-5', label: 'Зірочка', strokeWidth: 1.0, shape: p('M 326 24 L 329 31 L 336 31 L 330.5 35.5 L 332.5 42 L 326 38 L 319.5 42 L 321.5 35.5 L 316 31 L 323 31 Z') },
      { id: 'star-6', label: 'Зірочка', strokeWidth: 1.0, shape: p('M 354 64 L 356 69 L 361 69 L 357 72 L 358.5 77 L 354 74 L 349.5 77 L 351 72 L 347 69 L 352 69 Z') },
      { id: 'star-7', label: 'Зірочка', strokeWidth: 1.0, shape: p('M 276 16 L 278 20 L 282 20 L 279 23 L 280 27 L 276 24.5 L 272 27 L 273 23 L 270 20 L 274 20 Z') },
      { id: 'star-8', label: 'Зірочка', strokeWidth: 0.95, shape: p('M 196 22 L 197.5 26 L 201.5 26 L 198.5 28.5 L 199.5 32.5 L 196 30 L 192.5 32.5 L 193.5 28.5 L 190.5 26 L 194.5 26 Z') },

      /* --- 2. DISTANT SPRUCE FOREST SILHOUETTES & BIRCH TREES --- */
      {
        id: 'forest-bg-l',
        label: 'Дальній ліс',
        strokeWidth: 1.2,
        shape: p(
          'M 0 156 Q 8 150 14 142 Q 10 144 6 142 Q 16 134 20 124 Q 24 134 32 142 Q 28 144 24 142 Q 30 150 38 156 Q 46 146 50 134 Q 46 136 42 134 Q 50 128 54 116 Q 58 128 66 134 Q 62 136 58 134 Q 64 146 72 154 Q 78 146 82 136 Q 78 138 74 136 Q 80 132 84 126 Q 88 132 94 138 Q 90 140 86 138 Q 92 148 100 156 Q 106 146 110 134 Q 114 146 126 164 L 128 266 L 0 266 Z'
        ),
      },
      {
        id: 'forest-bg-r',
        label: 'Дальні смереки',
        strokeWidth: 1.2,
        shape: p(
          'M 294 176 Q 304 164 310 148 Q 306 150 302 148 Q 312 138 316 126 Q 320 138 328 148 Q 324 150 320 148 Q 326 160 334 166 Q 340 152 344 138 Q 340 140 336 138 Q 344 128 348 114 Q 352 128 360 138 Q 356 140 352 138 Q 358 152 364 160 Q 370 144 374 128 Q 370 130 366 128 Q 374 118 378 104 Q 382 120 390 132 L 400 146 L 400 268 L 294 268 Z'
        ),
      },
      /* Slender white birch behind left corner of cottage */
      {
        id: 'birch-canopy-l',
        label: 'Зелене деревце зліва',
        strokeWidth: 1.25,
        shape: p(
          'M 70 218 Q 58 206 70 194 Q 68 178 84 176 Q 94 162 110 172 Q 124 168 124 186 Q 134 202 118 218 Z'
        ),
      },
      /* Slender white birch peeking gracefully beside the right tower */
      { id: 'birch-r', label: 'Біла берізка', strokeWidth: 1.35, shape: p('M 314 106 L 323 106 L 320 262 L 311 262 Z') },
      {
        id: 'birch-canopy-r',
        label: 'Крона берізки',
        strokeWidth: 1.3,
        shape: p(
          'M 290 146 Q 278 134 290 122 Q 286 106 302 102 Q 308 86 322 92 Q 332 80 344 92 Q 358 96 352 112 Q 364 122 354 136 Q 366 148 352 160 Q 356 174 340 178 Q 330 192 316 184 Q 300 182 296 168 Q 282 162 290 146 Z'
        ),
      },

      /* --- 3. MEADOW, MOONLIGHT STREAM & COBBLESTONE WALKWAY --- */
      {
        id: 'meadow-main',
        label: 'Нічна галявина',
        strokeWidth: 1.5,
        shape: p('M 0 250 C 98 238 258 240 400 256 L 400 400 L 0 400 Z'),
      },
      {
        id: 'stream-r',
        label: 'Лісовий струмок',
        strokeWidth: 1.25,
        shape: p('M 352 276 C 368 272 384 268 400 278 L 400 296 C 382 284 366 284 352 288 Z'),
      },
      /* Main cobblestone garden path + curving left branch */
      {
        id: 'path-main',
        label: 'Кам’яна стежка',
        strokeWidth: 1.4,
        shape: p(
          'M 218 320 L 296 320 C 306 344 294 374 282 400 L 146 400 C 166 378 178 360 176 348 C 148 336 118 324 94 304 L 112 296 C 140 312 174 322 218 320 Z'
        ),
      },
      /* Flat rounded cobblestones along path */
      { id: 'cobble-1', label: 'Камінець стежки', strokeWidth: 1.05, shape: e(236, 338, 12, 5.5) },
      { id: 'cobble-2', label: 'Камінець стежки', strokeWidth: 1.05, shape: e(264, 339, 13, 5.5) },
      { id: 'cobble-3', label: 'Камінець стежки', strokeWidth: 1.05, shape: e(220, 353, 13, 6) },
      { id: 'cobble-4', label: 'Камінець стежки', strokeWidth: 1.05, shape: e(250, 354, 15, 6.2) },
      { id: 'cobble-5', label: 'Камінець стежки', strokeWidth: 1.05, shape: e(278, 355, 11, 5.5) },
      { id: 'cobble-6', label: 'Камінець стежки', strokeWidth: 1.05, shape: e(202, 369, 13, 6.5) },
      { id: 'cobble-7', label: 'Камінець стежки', strokeWidth: 1.05, shape: e(234, 370, 15, 6.5) },
      { id: 'cobble-8', label: 'Камінець стежки', strokeWidth: 1.05, shape: e(264, 371, 13, 6.2) },
      { id: 'cobble-9', label: 'Камінець стежки', strokeWidth: 1.05, shape: e(182, 386, 15, 7) },
      { id: 'cobble-10', label: 'Камінець стежки', strokeWidth: 1.05, shape: e(216, 387, 16, 7) },
      { id: 'cobble-11', label: 'Камінець стежки', strokeWidth: 1.05, shape: e(252, 388, 15, 7) },
      { id: 'cobble-12', label: 'Камінець стежки', strokeWidth: 1.05, shape: e(166, 334, 11, 5) },
      { id: 'cobble-13', label: 'Камінець стежки', strokeWidth: 1.05, shape: e(138, 320, 10, 4.5) },
      { id: 'cobble-14', label: 'Камінець стежки', strokeWidth: 1.05, shape: e(114, 306, 8.5, 4) },

      /* --- 4. OBSERVATORY TOWER, UPWARD-ARCHED BALCONY & DOMED ROOF --- */
      /* Small stone chimney peeking behind left side of balcony */
      {
        id: 'smoke-plume',
        label: 'Димок із комина',
        strokeWidth: 1.05,
        shape: p('M 186 105 Q 182 96 189 91 Q 188 82 196 79 Q 197 68 205 69 Q 211 74 205 83 Q 209 92 200 96 Q 198 102 194 105 Z'),
      },
      { id: 'chimney-cap', label: 'Шапка комина', strokeWidth: 1.5, shape: p('M 180 108 L 190 104 L 200 108 L 200 113 L 180 113 Z') },
      { id: 'chimney-body', label: 'Кам’яний комин', strokeWidth: 1.6, shape: p('M 182 113 L 198 113 L 198 136 L 182 136 Z') },
      { id: 'chimney-stone-1', label: 'Камінь комина', strokeWidth: 0.9, shape: r(184, 116, 6, 5.5, 1) },
      { id: 'chimney-stone-2', label: 'Камінь комина', strokeWidth: 0.9, shape: r(191, 116, 5.5, 5.5, 1) },
      { id: 'chimney-stone-3', label: 'Камінь комина', strokeWidth: 0.9, shape: r(184, 123, 8, 5.5, 1) },

      /* Right-side lower slate roof wing emerging from behind the stone tower */
      {
        id: 'roof-right-wing',
        label: 'Правий схил даху',
        strokeWidth: 2.0,
        shape: p('M 278 172 L 302 172 C 310 190 318 208 329 226 L 296 230 L 278 214 Z'),
      },
      { id: 'roof-right-eave', label: 'Карниз даху справа', strokeWidth: 1.5, shape: p('M 294 226 L 331 224 L 329 231 L 294 233 Z') },

      /* Round stone tower base */
      { id: 'tower-wall', label: 'Кам’яна вежа', strokeWidth: 2.0, shape: p('M 218 132 L 288 132 L 292 222 L 214 222 Z') },
      { id: 'tower-win-frame', label: 'Рама вікна вежі', strokeWidth: 1.4, shape: p('M 262 184 L 262 162 A 8.5 8.5 0 0 1 279 162 L 279 184 Z') },
      { id: 'tower-win-pane', label: 'Вікно вежі', strokeWidth: 1.0, shape: p('M 265 181 L 265 163 A 5.5 5.5 0 0 1 276 163 L 276 181 Z') },
      { id: 'tower-win-box', label: 'Квітничок вежі', strokeWidth: 1.05, shape: r(260, 182, 21, 5.5, 1.5) },

      /* Climbing green ivy tucked on right shoulder of stone tower */
      {
        id: 'tower-ivy',
        label: 'Плющ на вежі',
        strokeWidth: 1.15,
        shape: p(
          'M 276 220 Q 272 206 280 196 Q 278 184 288 182 Q 294 188 292 200 Q 300 206 296 220 Z'
        ),
      },

      /* Wraparound wooden balcony cornice & floor arching UPWARD (looking up at tower!) */
      { id: 'balcony-corbel', label: 'Карниз балкону', strokeWidth: 1.6, shape: p('M 206 138 Q 250 123 294 138 L 288 147 Q 250 133 212 147 Z') },
      { id: 'corbel-1', label: 'Кронштейн балкону', strokeWidth: 1.1, shape: p('M 216 144 L 222 142 L 222 152 L 218 153 Z') },
      { id: 'corbel-2', label: 'Кронштейн балкону', strokeWidth: 1.1, shape: p('M 232 138 L 238 137 L 238 147 L 234 148 Z') },
      { id: 'corbel-3', label: 'Кронштейн балкону', strokeWidth: 1.1, shape: p('M 247 136 L 253 136 L 253 146 L 247 146 Z') },
      { id: 'corbel-4', label: 'Кронштейн балкону', strokeWidth: 1.1, shape: p('M 262 137 L 268 138 L 266 148 L 262 147 Z') },
      { id: 'corbel-5', label: 'Кронштейн балкону', strokeWidth: 1.1, shape: p('M 278 142 L 284 144 L 282 153 L 278 152 Z') },
      { id: 'balcony-deck', label: 'Балкон вежі', strokeWidth: 1.75, shape: p('M 202 132 Q 250 116 298 132 L 298 138 Q 250 122 202 138 Z') },

      /* Upper observatory turret wall & glowing arched door/window */
      { id: 'turret-wall', label: 'Стіна обсерваторії', strokeWidth: 1.95, shape: p('M 216 82 L 284 82 L 284 128 Q 250 117 216 128 Z') },
      { id: 'turret-win-l-frame', label: 'Дверцята балкону', strokeWidth: 1.35, shape: p('M 222 124 L 222 98 A 8 8 0 0 1 238 98 L 238 122 Z') },
      { id: 'turret-win-l-pane', label: 'Світло балкону', strokeWidth: 0.95, shape: p('M 225 110 L 225 99 A 5 5 0 0 1 235 99 L 235 110 Z') },
      { id: 'turret-win-r-frame', label: 'Рама вікна', strokeWidth: 1.35, shape: p('M 255 112 L 255 98 A 8 8 0 0 1 271 98 L 271 112 Z') },
      { id: 'turret-win-r-pane', label: 'Світло вікна', strokeWidth: 0.95, shape: p('M 258 110 L 258 99 A 5 5 0 0 1 268 99 L 268 110 Z') },

      /* Curved railing top band arching UPWARD in exact harmony with dome rim & deck */
      { id: 'balcony-rail-top', label: 'Перила балкону', strokeWidth: 1.45, shape: p('M 203 117 Q 250 101 297 117 L 297 122 Q 250 106 203 122 Z') },

      /* Domed slate-blue observatory roof with skylight slit & spire */
      { id: 'dome-rim', label: 'Обідок купола', strokeWidth: 1.8, shape: p('M 208 82 Q 250 70 292 82 L 292 87 Q 250 75 208 87 Z') },
      { id: 'dome-main', label: 'Купол обсерваторії', strokeWidth: 2.1, shape: p('M 213 81 C 213 50 231 38 250 38 C 269 38 287 50 287 81 Q 250 69 213 81 Z') },
      { id: 'dome-slit', label: 'Віконце телескопа', strokeWidth: 1.5, shape: p('M 224 78 C 225 58 232 44 242 40 L 246 42 C 238 46 234 58 234 76 Z') },
      { id: 'dome-pane', label: 'Сяйво купола', strokeWidth: 1.0, shape: p('M 226.5 72 L 227.5 62 L 233 62 L 233 72 Z') },
      { id: 'dome-finial', label: 'Шпиль купола', strokeWidth: 1.45, shape: p('M 245 38 L 250 24 L 255 38 Z') },

      /* --- 5. LEFT HALF-TIMBERED WALL, MAIN SLATE ROOF, DORMER & FRONT GABLE --- */
      /* Consistent VP_L gentle slope (-0.06 up-right) across left wall horizontals */
      { id: 'l-wall-gable', label: 'Ліва стіна будиночка', strokeWidth: 1.9, shape: p('M 106 212 L 135 126 L 170 202 L 170 288 L 106 292 Z') },
      { id: 'timber-l-1', label: 'Дерев’яна балка', strokeWidth: 1.25, shape: p('M 118 206 L 131 146 L 136 148 L 124 208 Z') },
      { id: 'timber-l-2', label: 'Дерев’яна балка', strokeWidth: 1.25, shape: p('M 157 203 L 141 146 L 136 148 L 151 205 Z') },
      /* Upper left window & flower box */
      { id: 'l-up-win-frame', label: 'Рама верхнього вікна', strokeWidth: 1.45, shape: p('M 130 194 L 130 168 L 152 166 L 152 192 Z') },
      { id: 'l-up-win-pane-1', label: 'Шибка', strokeWidth: 0.9, shape: r(133, 170, 7, 9, 0.8) },
      { id: 'l-up-win-pane-2', label: 'Шибка', strokeWidth: 0.9, shape: r(142, 169, 7, 9, 0.8) },
      { id: 'l-up-win-pane-3', label: 'Шибка', strokeWidth: 0.9, shape: r(133, 181, 7, 9, 0.8) },
      { id: 'l-up-win-pane-4', label: 'Шибка', strokeWidth: 0.9, shape: r(142, 180, 7, 9, 0.8) },
      { id: 'l-up-box', label: 'Квітничок', strokeWidth: 1.15, shape: p('M 126 194 L 156 191 L 156 198 L 126 201 Z') },
      { id: 'l-up-flowers', label: 'Квіти на підвіконні', strokeWidth: 0.95, shape: p('M 127 194 Q 132 187 138 191 Q 144 185 150 190 Q 155 186 156 191 Z') },
      /* Lower slate awning aligned cleanly with left wall VP_L + cute curved brackets */
      { id: 'l-awning', label: 'Піддашшя', strokeWidth: 1.75, shape: p('M 110 218 L 154 214 L 160 226 L 100 232 Z') },
      { id: 'awn-bracket-l', label: 'Підпора піддашшя', strokeWidth: 1.1, shape: p('M 106 231 L 116 230 L 116 246 Q 112 237 106 231 Z') },
      { id: 'awn-bracket-r', label: 'Підпора піддашшя', strokeWidth: 1.1, shape: p('M 148 227 L 158 226 L 158 242 Q 154 233 148 227 Z') },
      { id: 'l-lo-win-frame', label: 'Рама нижнього вікна', strokeWidth: 1.65, shape: p('M 120 272 L 120 239 L 156 236 L 156 269 Z') },
      { id: 'l-lo-win-pane-1', label: 'Шибка', strokeWidth: 0.95, shape: r(123.5, 241.5, 13, 12.5, 0.8) },
      { id: 'l-lo-win-pane-2', label: 'Шибка', strokeWidth: 0.95, shape: r(139, 240, 13, 12.5, 0.8) },
      { id: 'l-lo-win-pane-3', label: 'Шибка', strokeWidth: 0.95, shape: r(123.5, 256, 13, 12.5, 0.8) },
      { id: 'l-lo-win-pane-4', label: 'Шибка', strokeWidth: 0.95, shape: r(139, 254.5, 13, 12.5, 0.8) },
      { id: 'l-lo-box', label: 'Ящик із квітами', strokeWidth: 1.2, shape: p('M 116 272 L 160 268 L 160 275 L 116 279 Z') },
      { id: 'l-lo-flowers', label: 'Квіти на вікні', strokeWidth: 1.0, shape: p('M 118 272 Q 124 264 130 269 Q 138 262 146 267 Q 152 262 159 268 Z') },

      /* Main steep blue-slate shingled roof (ridge slope dy/dx ≈ +0.29 to tower) */
      {
        id: 'roof-main',
        label: 'Черепичний дах',
        strokeWidth: 2.2,
        shape: p('M 134 114 L 214 138 L 236 164 L 208 214 C 194 218 178 214 162 206 L 134 128 Z'),
      },
      { id: 'roof-ridge', label: 'Гребінь даху', strokeWidth: 1.8, shape: p('M 130 112 L 138 109 L 218 134 L 214 140 Z') },
      { id: 'l-bargeboard', label: 'Карниз фронтону', strokeWidth: 1.9, shape: p('M 98 212 C 110 180 124 144 134 110 L 140 114 C 130 148 116 184 106 214 Z') },

      /* Central slate dormer with real 3D left roof plane & flower box, cleanly above porch slope */
      { id: 'dormer-roof-l', label: 'Лівий схил віконця', strokeWidth: 1.5, shape: p('M 181 165 L 197 141 L 207 143 L 191 169 Z') },
      { id: 'dormer-roof', label: 'Дашок віконця', strokeWidth: 1.65, shape: p('M 187 169 L 203 141 L 221 167 L 215 171 L 203 151 L 193 173 Z') },
      { id: 'dormer-wall', label: 'Стіна віконця', strokeWidth: 1.45, shape: p('M 191 171 L 203 151 L 215 169 L 215 186 L 191 186 Z') },
      { id: 'dormer-win-frame', label: 'Рама віконця', strokeWidth: 1.2, shape: p('M 197 177 L 197 164 A 6 6 0 0 1 209 164 L 209 177 Z') },
      { id: 'dormer-win-pane', label: 'Світло віконця', strokeWidth: 0.9, shape: p('M 199 175 L 199 165 A 4 4 0 0 1 207 165 L 207 175 Z') },
      { id: 'dormer-box', label: 'Квітничок', strokeWidth: 1.0, shape: r(195, 177, 16, 5, 1) },

      /* Left slate roof slope extending cleanly behind front entrance gable */
      {
        id: 'f-roof-slope-l',
        label: 'Лівий схил ґанку',
        strokeWidth: 1.9,
        shape: p('M 176 226 C 194 202 212 176 230 154 L 250 150 L 206 228 Z'),
      },

      /* Steep front entrance gable with concave-flared storybook roof edges */
      { id: 'front-gable', label: 'Передній фронтон', strokeWidth: 1.9, shape: p('M 250 156 L 206 226 L 296 226 Z') },
      { id: 'f-gable-roof-l', label: 'Лівий карниз ґанку', strokeWidth: 1.9, shape: p('M 196 228 C 214 202 232 174 250 148 L 250 159 C 236 182 222 206 208 232 Z') },
      { id: 'f-gable-roof-r', label: 'Правий карниз ґанку', strokeWidth: 1.9, shape: p('M 250 148 C 268 174 286 202 304 228 L 294 232 C 280 206 264 182 250 159 Z') },
      { id: 'f-attic-win-frame', label: 'Вікно над дверима', strokeWidth: 1.45, shape: p('M 241 214 L 241 196 A 9 9 0 0 1 259 196 L 259 214 Z') },
      { id: 'f-attic-win-pane', label: 'Шибка над дверима', strokeWidth: 0.95, shape: p('M 244 211 L 244 197 A 6 6 0 0 1 256 197 L 256 211 Z') },

      /* --- 6. GRAND ARCHED DOORWAY, SIDE WINDOW, ROSE GARLAND & LANTERNS --- */
      { id: 'door-wall-base', label: 'Стіна біля дверей', strokeWidth: 1.95, shape: p('M 190 226 L 296 226 L 296 320 L 190 320 Z') },
      /* Charming tiny arched side window tucked between middle pine & left lantern */
      { id: 'side-win-frame', label: 'Бічне віконце', strokeWidth: 1.2, shape: p('M 194 274 L 194 260 A 5 5 0 0 1 204 260 L 204 274 Z') },
      { id: 'side-win-pane', label: 'Світло віконця', strokeWidth: 0.85, shape: p('M 196 272 L 196 261 A 3 3 0 0 1 202 261 L 202 272 Z') },
      {
        id: 'door-arch-stone',
        label: 'Кам’яна арка дверей',
        strokeWidth: 2.0,
        shape: p('M 218 320 L 218 258 A 32 30 0 0 1 282 258 L 282 320 Z'),
      },
      {
        id: 'door-panel',
        label: 'Дерев’яні двері',
        strokeWidth: 1.9,
        shape: p('M 227 320 L 227 260 A 23 22 0 0 1 273 260 L 273 320 Z'),
      },
      { id: 'door-win-frame', label: 'Рама віконця дверей', strokeWidth: 1.25, shape: p('M 243 266 L 243 256 A 7 7 0 0 1 257 256 L 257 266 Z') },
      { id: 'door-win-pane', label: 'Шибка дверей', strokeWidth: 0.95, shape: p('M 245.5 264 L 245.5 257 A 4.5 4.5 0 0 1 254.5 257 L 254.5 264 Z') },
      { id: 'hinge-1', label: 'Завіса дверей', strokeWidth: 1.0, shape: r(227, 274, 18, 4, 1.5) },
      { id: 'hinge-2', label: 'Завіса дверей', strokeWidth: 1.0, shape: r(227, 304, 18, 4, 1.5) },
      { id: 'door-knob', label: 'Ручка дверей', strokeWidth: 1.05, shape: c(265, 286, 2.8) },

      /* Lush scalloped ivy & rose garland arching over doorway */
      {
        id: 'door-garland',
        label: 'Гірлянда з плюща',
        strokeWidth: 1.3,
        shape: p(
          'M 210 264 Q 208 242 222 232 Q 232 216 250 220 Q 268 216 278 232 Q 292 242 288 266 Q 278 262 276 248 Q 264 232 250 232 Q 234 232 222 248 Q 220 262 210 264 Z'
        ),
      },
      { id: 'garland-rose-1', label: 'Трояндочка', strokeWidth: 0.9, shape: c(224, 236, 4.2) },
      { id: 'garland-rose-2', label: 'Трояндочка', strokeWidth: 0.9, shape: c(250, 224, 4.5) },
      { id: 'garland-rose-3', label: 'Трояндочка', strokeWidth: 0.9, shape: c(274, 236, 4.2) },
      { id: 'garland-rose-4', label: 'Трояндочка', strokeWidth: 0.9, shape: c(284, 254, 3.8) },

      /* Two flanking glowing wall lanterns */
      { id: 'lantern-l-cap', label: 'Ліхтарик зліва', strokeWidth: 1.2, shape: p('M 206 248 L 213 242 L 220 248 Z') },
      { id: 'lantern-l-glass', label: 'Світло ліхтарика', strokeWidth: 1.1, shape: p('M 207.5 248 L 218.5 248 L 217 262 L 209 262 Z') },
      { id: 'lantern-l-base', label: 'Дно ліхтарика', strokeWidth: 1.05, shape: p('M 209 262 L 217 262 L 215 266 L 211 266 Z') },
      { id: 'lantern-r-cap', label: 'Ліхтарик справа', strokeWidth: 1.2, shape: p('M 281 248 L 288 242 L 295 248 Z') },
      { id: 'lantern-r-glass', label: 'Світло ліхтарика', strokeWidth: 1.1, shape: p('M 282.5 248 L 293.5 248 L 292 262 L 284 262 Z') },
      { id: 'lantern-r-base', label: 'Дно ліхтарика', strokeWidth: 1.05, shape: p('M 284 262 L 292 262 L 290 266 L 286 266 Z') },

      /* Two curved stone front steps & potted doorway plant */
      { id: 'doorstep-1', label: 'Верхня сходинка', strokeWidth: 1.55, shape: p('M 222 318 L 280 318 L 286 325 L 216 325 Z') },
      { id: 'doorstep-2', label: 'Нижня сходинка', strokeWidth: 1.6, shape: p('M 216 325 L 286 325 L 292 332 L 210 332 Z') },
      { id: 'door-pot', label: 'Горщик із рослиною', strokeWidth: 1.2, shape: p('M 200 310 L 216 310 L 214 326 L 202 326 Z') },
      { id: 'door-plant', label: 'Зелена рослина', strokeWidth: 1.15, shape: p('M 196 310 Q 194 296 206 294 Q 208 284 218 292 Q 224 298 218 310 Z') },

      /* --- 7. LUSH DROOPING STORYBOOK SPRUCE PINE TREES --- */
      {
        id: 'pine-far-l',
        label: 'Велика ялинка зліва',
        strokeWidth: 1.75,
        shape: p(
          'M 0 274 L 22 274 C 24 264 26 254 28 248 Q 52 254 74 244 Q 56 238 42 222 Q 56 226 68 218 Q 52 212 40 194 Q 52 198 62 190 Q 48 184 38 166 Q 48 170 56 162 Q 44 156 36 138 Q 44 142 50 134 Q 40 128 34 112 Q 38 114 42 108 Q 34 100 30 70 C 24 96 18 106 14 108 Q 18 112 22 110 Q 16 124 8 134 Q 14 138 20 136 Q 12 150 2 162 L 0 162 Z'
        ),
      },
      {
        id: 'pine-far-r',
        label: 'Велика ялинка справа',
        strokeWidth: 1.75,
        shape: p(
          'M 400 276 L 382 276 C 380 264 378 256 376 248 Q 356 254 338 244 Q 352 238 364 222 Q 352 226 342 218 Q 356 212 366 194 Q 356 198 346 190 Q 360 184 368 168 Q 360 172 352 164 Q 364 156 372 140 Q 364 144 358 136 Q 368 130 374 114 Q 370 116 366 110 Q 374 102 380 82 C 384 100 388 108 394 112 L 400 136 Z'
        ),
      },
      {
        id: 'pine-mid-l',
        label: 'Ялинка біля хатинки',
        strokeWidth: 1.65,
        shape: p(
          'M 130 318 Q 146 312 158 302 Q 144 304 136 296 Q 152 292 162 278 Q 148 282 142 274 Q 156 270 166 254 Q 154 258 148 250 Q 162 246 168 230 Q 160 232 156 226 Q 166 220 170 206 Q 164 206 162 200 Q 168 196 172 182 C 176 196 180 200 184 202 Q 180 206 176 206 Q 182 220 190 228 Q 184 232 178 230 Q 186 246 196 252 Q 190 258 180 254 Q 188 270 200 276 Q 192 282 182 278 Q 190 294 202 300 Q 194 306 182 302 Q 190 312 198 318 Q 178 328 164 322 Q 146 328 130 318 Z'
        ),
      },

      /* --- 8. FOREGROUND MOSSY ROCK, OWL PERCH STONE WALL & ROSES --- */
      /* Left mossy stone bank & wildflowers */
      { id: 'rock-l', label: 'Камінь із мохом', strokeWidth: 1.5, shape: p('M 0 316 Q 36 320 68 340 Q 98 356 112 384 L 116 400 L 0 400 Z') },
      { id: 'rock-moss-l', label: 'Зелений мох', strokeWidth: 1.25, shape: p('M 0 316 Q 28 314 52 328 Q 76 336 92 356 Q 74 358 58 346 Q 34 342 18 332 L 0 330 Z') },
      { id: 'flower-l1', label: 'Квіточка', strokeWidth: 0.95, shape: p('M 48 302 Q 52 296 56 300 Q 62 300 59 306 Q 60 312 54 310 Q 50 313 48 308 Q 43 306 48 302 Z') },
      { id: 'flower-l1-center', label: 'Серединка квітки', strokeWidth: 0.8, shape: c(53, 305, 2.0) },
      { id: 'flower-l2', label: 'Квіточка', strokeWidth: 0.95, shape: p('M 122 362 Q 126 356 130 360 Q 136 360 133 366 Q 134 372 128 370 Q 124 373 122 368 Q 117 366 122 362 Z') },
      { id: 'flower-l2-center', label: 'Серединка квітки', strokeWidth: 0.8, shape: c(127, 365, 2.0) },
      { id: 'flower-l3', label: 'Квіточка', strokeWidth: 0.95, shape: p('M 136 382 Q 140 376 144 380 Q 150 380 147 386 Q 148 392 142 390 Q 138 393 136 388 Q 131 386 136 382 Z') },
      { id: 'flower-l3-center', label: 'Серединка квітки', strokeWidth: 0.8, shape: c(141, 385, 2.0) },

      /* Low mossy stone garden wall on right — Owl owner perches right on top! */
      { id: 'stone-wall-r', label: 'Моховий мур', strokeWidth: 1.65, shape: p('M 294 326 L 376 324 L 382 400 L 288 400 Z') },
      { id: 'wall-moss-r', label: 'Мох на мурі', strokeWidth: 1.25, shape: p('M 292 324 Q 312 318 336 322 Q 358 316 378 322 Q 376 332 360 330 Q 340 334 318 330 Q 298 334 292 324 Z') },

      /* Bottom-right lush rose bush framing the owl's perch */
      { id: 'rose-bush-r', label: 'Кущ троянд', strokeWidth: 1.35, shape: p('M 338 400 Q 334 374 352 362 Q 360 342 380 346 Q 392 334 400 348 L 400 400 Z') },
      { id: 'rose-r1', label: 'Рожева троянда', strokeWidth: 1.0, shape: p('M 366 362 Q 364 352 374 351 Q 384 352 384 362 Q 382 371 373 370 Q 364 370 366 362 Z') },
      { id: 'rose-r2', label: 'Рожева троянда', strokeWidth: 1.0, shape: p('M 382 344 Q 380 334 390 333 Q 399 334 399 344 Q 397 353 389 352 Q 380 352 382 344 Z') },
      { id: 'rose-r3', label: 'Рожева троянда', strokeWidth: 1.0, shape: p('M 352 382 Q 350 372 360 371 Q 370 372 370 382 Q 368 391 359 390 Q 350 390 352 382 Z') },
    ],
    details: [
      /* Tiny distant twinkling dots in the night sky */
      {
        shape: p('M 64 56 L 65 56 M 148 34 L 149 34 M 214 58 L 215 58 M 302 52 L 303 52 M 342 96 L 343 96 M 66 86 L 67 86 M 156 102 L 157 102'),
        strokeWidth: 2.2,
        opacity: 0.72,
        afterRegionId: 'sky-main',
      },

      /* Birch bark dark dashes */
      {
        shape: p('M 314 126 L 319 126 M 317 152 L 322 152 M 313 182 L 318 182 M 316 212 L 321 212 M 312 238 L 318 238'),
        strokeWidth: 1.2,
        opacity: 0.72,
        afterRegionId: 'birch-r',
        clipToRegion: true,
      },

      /* Soft interior foliage texture strokes */
      {
        shape: p('M 84 196 Q 94 188 106 192 M 96 208 Q 108 202 118 206'),
        strokeWidth: 0.95,
        opacity: 0.28,
        afterRegionId: 'birch-canopy-l',
        clipToRegion: true,
      },
      {
        shape: p('M 304 128 Q 318 118 334 124 M 310 154 Q 326 146 344 152 M 326 106 Q 338 100 348 106'),
        strokeWidth: 1.0,
        opacity: 0.28,
        afterRegionId: 'birch-canopy-r',
        clipToRegion: true,
      },

      /* Moonlight stream ripples */
      {
        shape: p('M 362 279 Q 378 274 394 282 M 370 286 Q 384 284 396 292'),
        strokeWidth: 0.95,
        opacity: 0.45,
        afterRegionId: 'stream-r',
        clipToRegion: true,
      },

      /* Observatory tower masonry courses */
      {
        shape: p(
          'M 222 156 Q 250 146 286 156 M 220 176 Q 250 166 288 176 M 218 196 Q 250 186 290 196 M 242 152 L 242 172 M 266 152 L 266 172 M 234 172 L 234 192'
        ),
        strokeWidth: 0.95,
        opacity: 0.36,
        afterRegionId: 'tower-wall',
        clipToRegion: true,
      },

      /* Turret masonry lines & perspective-spaced vertical balusters along UPWARD arc */
      {
        shape: p('M 218 96 Q 250 86 282 96 M 218 112 Q 250 102 282 112'),
        strokeWidth: 0.9,
        opacity: 0.32,
        afterRegionId: 'turret-wall',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 205 122 L 205 133 M 211 119 L 211 130 M 220 116 L 220 127 M 232 113 L 232 124 M 244 111 L 244 122 M 256 111 L 256 122 M 268 113 L 268 124 M 280 116 L 280 127 M 289 119 L 289 130 M 295 122 L 295 133'
        ),
        strokeWidth: 1.25,
        opacity: 0.72,
        afterRegionId: 'balcony-rail-top',
      },

      /* Observatory dome curved metal ribs */
      {
        shape: p('M 250 38 C 248 50 248 64 248 73 M 250 38 C 262 48 268 60 269 75 M 250 38 C 272 46 280 58 282 78'),
        strokeWidth: 1.05,
        opacity: 0.48,
        afterRegionId: 'dome-main',
        clipToRegion: true,
      },

      /* Main roof slate shingle courses strictly PARALLEL to ridge (dy/dx = +0.29) */
      {
        shape: p(
          'M 134 134 L 224 160 M 140 152 L 230 178 M 146 170 L 236 196 M 152 188 L 226 210 M 156 122 L 152 139 M 176 128 L 172 145 M 196 134 L 192 151 M 166 143 L 162 160 M 186 149 L 182 166 M 206 155 L 202 172 M 156 158 L 152 175 M 176 164 L 172 181 M 196 170 L 192 187 M 166 179 L 162 196'
        ),
        strokeWidth: 0.95,
        opacity: 0.46,
        afterRegionId: 'roof-main',
        clipToRegion: true,
      },
      /* Right roof wing slate shingle courses tilted subtly down-right */
      {
        shape: p(
          'M 282 184 L 310 187 M 286 198 L 318 201 M 292 212 L 325 215 M 298 186 L 301 200 M 305 200 L 309 214 M 290 212 L 293 224'
        ),
        strokeWidth: 0.9,
        opacity: 0.46,
        afterRegionId: 'roof-right-wing',
        clipToRegion: true,
      },
      /* Front porch left slate roof slope courses with staggered shingle joints */
      {
        shape: p(
          'M 210 182 L 236 178 M 198 196 L 228 192 M 186 210 L 220 206 M 220 181 L 212 194 M 208 195 L 199 208 M 224 193 L 215 207 M 196 209 L 188 222'
        ),
        strokeWidth: 0.9,
        opacity: 0.45,
        afterRegionId: 'f-roof-slope-l',
        clipToRegion: true,
      },
      /* Lower left awning slate tile ribs */
      {
        shape: p('M 122 217 L 118 230 M 136 216 L 134 228 M 148 215 L 148 227'),
        strokeWidth: 0.85,
        opacity: 0.48,
        afterRegionId: 'l-awning',
        clipToRegion: true,
      },

      /* Drooping conifer bough internal texture lines */
      {
        shape: p('M 28 148 Q 38 158 46 164 M 24 182 Q 36 196 50 204 M 20 214 Q 36 228 56 234'),
        strokeWidth: 1.0,
        opacity: 0.34,
        afterRegionId: 'pine-far-l',
        clipToRegion: true,
      },
      {
        shape: p('M 378 150 Q 370 160 362 166 M 382 184 Q 370 198 358 206 M 384 216 Q 370 230 352 236'),
        strokeWidth: 1.0,
        opacity: 0.34,
        afterRegionId: 'pine-far-r',
        clipToRegion: true,
      },
      {
        shape: p('M 168 232 Q 160 242 152 248 M 176 232 Q 184 242 190 248 M 166 266 Q 156 276 146 284 M 178 266 Q 186 276 194 284'),
        strokeWidth: 0.95,
        opacity: 0.36,
        afterRegionId: 'pine-mid-l',
        clipToRegion: true,
      },

      /* Door plank seams & porthole cross */
      {
        shape: p('M 239 246 L 239 318 M 250 238 L 250 318 M 261 246 L 261 318'),
        strokeWidth: 1.0,
        opacity: 0.42,
        afterRegionId: 'door-panel',
        clipToRegion: true,
      },
      {
        shape: p('M 250 252 L 250 264 M 245.5 258 L 254.5 258'),
        strokeWidth: 0.9,
        opacity: 0.72,
        afterRegionId: 'door-win-pane',
        clipToRegion: true,
      },

      /* Lantern & arched window mullions */
      { shape: p('M 270.5 157 L 270.5 181 M 265 170 L 276 170'), strokeWidth: 0.9, opacity: 0.65, afterRegionId: 'tower-win-pane', clipToRegion: true },
      { shape: p('M 230 94 L 230 110 M 225 102 L 235 102'), strokeWidth: 0.85, opacity: 0.65, afterRegionId: 'turret-win-l-pane', clipToRegion: true },
      { shape: p('M 263 94 L 263 110 M 258 102 L 268 102'), strokeWidth: 0.85, opacity: 0.65, afterRegionId: 'turret-win-r-pane', clipToRegion: true },
      { shape: p('M 250 191 L 250 211 M 244 202 L 256 202'), strokeWidth: 0.9, opacity: 0.65, afterRegionId: 'f-attic-win-pane', clipToRegion: true },
      { shape: p('M 203 160 L 203 175 M 199 168 L 207 168'), strokeWidth: 0.85, opacity: 0.65, afterRegionId: 'dormer-win-pane', clipToRegion: true },
      { shape: p('M 213 248 L 213 262'), strokeWidth: 0.9, opacity: 0.6, afterRegionId: 'lantern-l-glass', clipToRegion: true },
      { shape: p('M 288 248 L 288 262'), strokeWidth: 0.9, opacity: 0.6, afterRegionId: 'lantern-r-glass', clipToRegion: true },

      /* Mossy stone wall masonry joints */
      {
        shape: p('M 288 348 L 374 346 M 286 372 L 376 370 M 316 326 L 316 348 M 346 326 L 346 348 M 302 348 L 302 372 M 332 348 L 332 372'),
        strokeWidth: 1.0,
        opacity: 0.44,
        afterRegionId: 'stone-wall-r',
        clipToRegion: true,
      },

      /* Subtle spiral centers on corner roses */
      { shape: p('M 374 360 C 371 358 372 364 376 363'), strokeWidth: 0.85, opacity: 0.55, afterRegionId: 'rose-r1', clipToRegion: true },
      { shape: p('M 390 342 C 387 340 388 346 392 345'), strokeWidth: 0.85, opacity: 0.55, afterRegionId: 'rose-r2', clipToRegion: true },
      { shape: p('M 360 380 C 357 378 358 384 362 383'), strokeWidth: 0.85, opacity: 0.55, afterRegionId: 'rose-r3', clipToRegion: true },
    ],
  },

  /* -------------------------------------------------------------------------
   * ХАТИНКА МИШКИ (cottage-mouse) — детальна версія за cottages/mouse.webp
   * (без самої мишки: вона накладається автоматично з розмальовки мишки)
   * ------------------------------------------------------------------------- */
  {
    id: 'cottage-mouse',
    kind: 'cottage',
    animalId: 'mouse',
    title: 'Хатинка мишки',
    referenceImageUrl: '/src/assets/images/cottages/mouse.webp',
    viewBox: '0 0 400 400',
    ownerOverlay: {
      animalId: 'mouse',
      x: 312,
      bottomY: 334,
      scale: 0.29,
      ownerCenterX: 198,
      ownerBottomY: 364,
    },
    regions: [
      /* --- 1. SUNLIT FOREST BACKDROP & DISTANT TREE TRUNKS --- */
      {
        id: 'forest-sky',
        label: 'Сонячний ліс',
        strokeWidth: 0,
        shape: p('M 0 0 L 400 0 L 400 265 L 0 265 Z'),
      },
      { id: 'bg-trunk-1', label: 'Стовбур у лісі', strokeWidth: 1.0, shape: p('M 82 0 L 102 0 L 94 260 L 74 260 Z') },
      { id: 'bg-trunk-2', label: 'Стовбур у лісі', strokeWidth: 1.0, shape: p('M 138 0 L 158 0 L 152 248 L 132 248 Z') },
      { id: 'bg-trunk-3', label: 'Стовбур у лісі', strokeWidth: 1.0, shape: p('M 192 0 L 210 0 L 208 168 L 190 168 Z') },
      { id: 'bg-trunk-4', label: 'Стовбур у лісі', strokeWidth: 1.0, shape: p('M 272 0 L 296 0 L 290 140 L 268 140 Z') },

      /* Distant soft sunlit upper canopies */
      {
        id: 'tree-l-canopy-bg',
        label: 'Крона лісу',
        strokeWidth: 1.15,
        shape: p(
          'M 0 0 L 184 0 Q 178 20 164 26 Q 158 46 138 44 Q 128 64 106 58 Q 96 76 74 70 Q 64 94 42 90 Q 28 112 10 108 L 0 118 Z'
        ),
      },
      {
        id: 'tree-r-canopy-bg',
        label: 'Крона лісу',
        strokeWidth: 1.15,
        shape: p(
          'M 218 0 L 400 0 L 400 132 Q 382 126 368 112 Q 350 116 338 96 Q 320 98 308 78 Q 288 78 276 60 Q 254 58 246 38 Q 228 32 218 0 Z'
        ),
      },

      /* Hero leaning oak tree on left with reaching crooked boughs */
      {
        id: 'tree-l-trunk',
        label: 'Дуб зліва',
        strokeWidth: 1.85,
        shape: p(
          'M 0 0 L 66 0 C 60 28 56 52 68 64 C 88 48 116 30 148 22 C 122 38 94 58 72 80 C 54 98 40 124 26 154 L 0 212 Z'
        ),
      },
      /* Scalloped oak leaf clusters hugging branches */
      {
        id: 'tree-l-canopy-1',
        label: 'Дубове листя',
        strokeWidth: 1.25,
        shape: p(
          'M 64 78 Q 62 64 76 64 Q 84 52 98 60 Q 112 56 116 70 Q 124 80 112 90 Q 106 102 90 98 Q 76 106 66 94 Q 54 88 64 78 Z'
        ),
      },
      {
        id: 'tree-l-canopy-2',
        label: 'Дубове листя',
        strokeWidth: 1.2,
        shape: p(
          'M 34 128 Q 34 114 48 116 Q 58 104 70 112 Q 84 110 86 124 Q 96 134 84 144 Q 76 156 62 150 Q 48 158 38 146 Q 24 140 34 128 Z'
        ),
      },
      {
        id: 'tree-l-canopy-3',
        label: 'Дубове листя',
        strokeWidth: 1.15,
        shape: p(
          'M 102 22 Q 108 6 124 12 Q 138 2 148 16 Q 162 18 156 32 Q 146 44 130 38 Q 112 46 102 32 Z'
        ),
      },

      /* Hero stout tree trunk on right behind metal chimney */
      {
        id: 'tree-r-trunk',
        label: 'Дерево справа',
        strokeWidth: 1.85,
        shape: p(
          'M 314 0 L 400 0 L 400 164 L 348 156 C 338 118 332 82 324 46 C 314 58 298 68 282 72 C 296 58 310 42 318 24 Z'
        ),
      },
      /* Hanging bluebells perched under right branch */
      { id: 'bell-r-1', label: 'Дзвіночок', strokeWidth: 1.0, shape: p('M 332 92 Q 326 100 326 110 Q 332 106 336 110 Q 338 100 332 92 Z') },
      { id: 'bell-r-2', label: 'Дзвіночок', strokeWidth: 1.0, shape: p('M 342 88 Q 336 96 336 106 Q 342 102 346 106 Q 348 96 342 88 Z') },
      { id: 'bell-r-3', label: 'Дзвіночок', strokeWidth: 1.0, shape: p('M 354 86 Q 348 94 348 104 Q 354 100 358 104 Q 360 94 354 86 Z') },

      /* --- 2. UPPER THATCHED COTTAGE ROOF, CHIMNEYS & PORTHOLE WINDOWS --- */
      /* Left cobblestone chimney */
      { id: 'chimney-l-body', label: 'Кам’яний комин', strokeWidth: 1.55, shape: p('M 196 66 L 216 62 L 218 100 L 194 100 Z') },
      { id: 'chimney-l-cap', label: 'Шапка комина', strokeWidth: 1.35, shape: p('M 193 62 L 219 58 L 220 65 L 192 68 Z') },
      { id: 'chimney-l-pot-1', label: 'Труба комина', strokeWidth: 1.15, shape: p('M 200 50 L 207 49 L 207 62 L 200 63 Z') },
      { id: 'chimney-l-pot-2', label: 'Труба комина', strokeWidth: 1.15, shape: p('M 209 53 L 215 52 L 215 61 L 209 62 Z') },
      /* Right metal stovepipe chimney tucked neatly behind thatch roof */
      {
        id: 'chimney-r-pipe',
        label: 'Металевий димар',
        strokeWidth: 1.45,
        shape: p('M 294 94 L 303 86 L 307 62 L 315 62 L 311 90 L 296 100 Z'),
      },
      { id: 'chimney-r-cap', label: 'Ковпак димаря', strokeWidth: 1.35, shape: p('M 301 60 L 311 52 L 321 60 L 317 63 L 305 63 Z') },

      /* Upper curved pale stone wall tucked under thatch brow */
      {
        id: 'upper-wall',
        label: 'Стіна верхнього поверху',
        strokeWidth: 1.9,
        shape: p('M 174 114 Q 246 78 334 106 L 338 148 L 170 158 Z'),
      },
      /* Three glowing round upper porthole windows — all fully visible above hillside! */
      { id: 'up-win-l-frame', label: 'Рама верхнього віконця', strokeWidth: 1.45, shape: e(191, 130, 10, 12) },
      { id: 'up-win-l-pane', label: 'Світло верхнього віконця', strokeWidth: 0.95, shape: e(191, 130, 7, 9) },
      { id: 'up-win-c-frame', label: 'Рама центрального вікна', strokeWidth: 1.65, shape: c(242, 121, 15.5) },
      { id: 'up-win-c-pane', label: 'Світло центрального вікна', strokeWidth: 1.0, shape: c(242, 121, 11.5) },
      { id: 'up-win-r-frame', label: 'Рама правого віконця', strokeWidth: 1.45, shape: e(313, 116, 10.5, 11.5) },
      { id: 'up-win-r-pane', label: 'Світло правого віконця', strokeWidth: 0.95, shape: e(313, 116, 7.5, 8.5) },

      /* Flared wavy thatched roof + rounded ridge crown */
      {
        id: 'thatch-main',
        label: 'Солом’яний дах',
        strokeWidth: 2.15,
        shape: p(
          'M 164 128 C 176 108 198 86 220 74 C 244 62 276 62 298 76 C 318 88 334 100 346 112 C 328 106 314 98 294 100 C 276 102 268 98 246 96 C 226 96 214 106 202 114 C 188 122 174 124 164 128 Z'
        ),
      },
      {
        id: 'thatch-cap',
        label: 'Верхівка солом’яного даху',
        strokeWidth: 1.85,
        shape: p(
          'M 224 72 C 232 58 248 54 264 56 C 278 58 286 64 290 74 C 270 68 246 68 224 72 Z'
        ),
      },
      {
        id: 'thatch-moss-1',
        label: 'Мох на даху',
        strokeWidth: 1.1,
        shape: p('M 272 80 Q 280 74 288 78 Q 296 76 298 84 Q 302 90 294 94 Q 284 96 278 90 Q 268 88 272 80 Z'),
      },
      {
        id: 'thatch-moss-2',
        label: 'Мох на даху',
        strokeWidth: 1.0,
        shape: p('M 216 82 Q 222 76 230 80 Q 236 82 232 88 Q 226 94 218 88 Z'),
      },

      /* --- 3. MEADOW GROUND, SEAMLESS PATH + PATIO & GRASSY HILLSIDE --- */
      /* Base meadow & left clearing sit BELOW the cottage wall & hillside! */
      {
        id: 'meadow-main',
        label: 'Лісова галявина',
        strokeWidth: 1.35,
        shape: p('M 0 198 C 44 198 78 214 108 240 L 400 240 L 400 400 L 0 400 Z'),
      },

      /* Lush grassy hillside burrow mound sweeping down over the stone entry */
      {
        id: 'hill-slope-main',
        label: 'Трав’яний пагорб-дах',
        strokeWidth: 1.9,
        shape: p(
          'M 72 246 C 88 212 106 184 132 164 C 158 144 188 138 226 136 C 270 132 316 126 356 122 L 400 118 L 400 226 L 366 206 C 314 176 254 156 196 200 C 166 222 142 254 126 286 L 72 276 Z'
        ),
      },
      /* Cute arched side window nestled into the grassy hillside */
      { id: 'hill-win-frame', label: 'Віконце в пагорбі', strokeWidth: 1.45, shape: e(134, 188, 10, 11.5) },
      { id: 'hill-win-pane', label: 'Світло віконця в пагорбі', strokeWidth: 0.95, shape: e(134, 188, 7, 8.5) },

      /* Delicate serrated fern fronds & wildflowers sprouting on the hillside brow */
      {
        id: 'hill-fern-l',
        label: 'Папороть на пагорбі',
        strokeWidth: 1.05,
        shape: p(
          'M 140 154 L 134 146 L 138 144 L 130 138 L 135 136 L 126 128 L 136 132 L 135 126 L 142 138 L 145 152 Z M 148 150 L 146 140 L 150 136 L 148 128 L 153 126 L 154 114 L 158 126 L 162 128 L 159 136 L 162 140 L 156 150 Z'
        ),
      },
      {
        id: 'hill-flower-1',
        label: 'Квіточка на пагорбі',
        strokeWidth: 0.95,
        shape: p('M 224 146 Q 228 140 232 144 Q 238 144 235 150 Q 236 156 230 154 Q 226 157 224 152 Q 219 150 224 146 Z'),
      },
      {
        id: 'hill-flower-2',
        label: 'Квіточка на пагорбі',
        strokeWidth: 0.95,
        shape: p('M 254 140 Q 258 134 262 138 Q 268 138 265 144 Q 266 150 260 148 Q 256 151 254 146 Q 249 144 254 140 Z'),
      },
      {
        id: 'hill-flower-3',
        label: 'Квіточка на пагорбі',
        strokeWidth: 0.95,
        shape: p('M 288 148 Q 292 142 296 146 Q 302 146 299 152 Q 300 158 294 156 Q 290 159 288 154 Q 283 152 288 148 Z'),
      },

      /* --- 4. STONE ENTRY FACADE, TIMBER BROW, IVY, DOOR & PORTHOLES --- */
      {
        id: 'front-stone-wall',
        label: 'Кам’яна стіна входу',
        strokeWidth: 1.95,
        shape: p('M 148 232 C 186 168 298 154 374 202 L 400 206 L 400 318 L 148 318 Z'),
      },
      /* Curved thick wooden brow beam crowning the front burrow entrance */
      {
        id: 'door-brow-arch',
        label: 'Дерев’яний козирок',
        strokeWidth: 1.9,
        shape: p(
          'M 144 236 C 188 164 294 146 376 196 L 368 208 C 292 162 194 178 154 244 Z'
        ),
      },
      /* Scalloped trailing ivy vines draping naturally over the brow */
      {
        id: 'brow-ivy-l',
        label: 'Плющ на козирку',
        strokeWidth: 1.15,
        shape: p(
          'M 176 212 Q 170 200 180 194 Q 178 182 190 180 Q 198 168 210 176 Q 220 178 214 190 Q 204 190 202 200 Q 192 198 188 208 Q 180 218 176 212 Z'
        ),
      },
      {
        id: 'brow-ivy-c',
        label: 'Плющ на козирку',
        strokeWidth: 1.15,
        shape: p(
          'M 230 166 Q 242 152 256 160 Q 268 150 280 160 Q 294 162 290 174 Q 278 178 272 170 Q 262 180 250 172 Q 238 178 230 166 Z'
        ),
      },
      {
        id: 'brow-ivy-r',
        label: 'Плющ на козирку',
        strokeWidth: 1.15,
        shape: p(
          'M 294 184 Q 302 172 314 178 Q 326 174 334 186 Q 346 190 338 202 Q 332 212 322 202 Q 316 212 308 200 Q 298 198 294 184 Z'
        ),
      },

      /* Lower flanking glowing round porthole windows */
      { id: 'lo-win-l-frame', label: 'Рама лівого віконця', strokeWidth: 1.55, shape: c(186, 224, 15) },
      { id: 'lo-win-l-pane', label: 'Світло лівого віконця', strokeWidth: 1.0, shape: c(186, 224, 11) },
      { id: 'lo-win-r-frame', label: 'Рама правого віконця', strokeWidth: 1.55, shape: c(306, 224, 14.5) },
      { id: 'lo-win-r-pane', label: 'Світло правого віконця', strokeWidth: 1.0, shape: c(306, 224, 10.5) },

      /* Hanging warm iron wall lantern */
      { id: 'lantern-bracket', label: 'Кріплення ліхтарика', strokeWidth: 1.2, shape: p('M 340 202 L 340 214') },
      { id: 'lantern-cap', label: 'Дашок ліхтарика', strokeWidth: 1.2, shape: p('M 332 218 L 340 211 L 348 218 Z') },
      { id: 'lantern-glass', label: 'Світло ліхтарика', strokeWidth: 1.1, shape: p('M 334 218 L 346 218 L 344 234 L 336 234 Z') },
      { id: 'lantern-base', label: 'Дно ліхтарика', strokeWidth: 1.05, shape: p('M 336 234 L 344 234 L 342 238 L 338 238 Z') },

      /* Grand arched wooden door — FULLY visible from arch down to doorstep! */
      {
        id: 'door-arch-stone',
        label: 'Кам’яна арка дверей',
        strokeWidth: 1.95,
        shape: p('M 208 308 L 208 238 A 39 40 0 0 1 286 238 L 286 308 Z'),
      },
      {
        id: 'door-panel',
        label: 'Дерев’яні двері',
        strokeWidth: 1.9,
        shape: p('M 218 308 L 218 240 A 29 31 0 0 1 276 240 L 276 308 Z'),
      },
      { id: 'door-win-frame', label: 'Віконце дверей', strokeWidth: 1.4, shape: c(247, 232, 11.5) },
      { id: 'door-win-pane', label: 'Світло віконця дверей', strokeWidth: 0.95, shape: c(247, 232, 8) },
      { id: 'hinge-1', label: 'Завіса дверей', strokeWidth: 1.05, shape: r(218, 250, 16, 4.5, 1.5) },
      { id: 'hinge-2', label: 'Завіса дверей', strokeWidth: 1.05, shape: r(218, 286, 16, 4.5, 1.5) },

      /* --- 5. SEAMLESS CURVING STONE PATH & FLAGSTONE PATIO --- */
      {
        id: 'meadow-bank-l',
        label: 'Трав’яний схил',
        strokeWidth: 1.4,
        shape: p('M 0 198 C 46 212 72 232 90 256 C 118 292 148 316 198 314 L 198 332 L 154 334 L 74 282 L 0 230 Z'),
      },
      {
        id: 'path-main',
        label: 'Кам’яна стежка і дворик',
        strokeWidth: 1.5,
        shape: p(
          'M 22 204 C 54 216 80 234 94 256 C 122 296 154 316 206 312 L 400 310 L 400 400 L 58 400 C 66 368 82 334 88 300 C 72 266 46 236 18 214 Z'
        ),
      },
      /* Step sits cleanly ON TOP of path-main right beneath the wooden door */
      { id: 'doorstep', label: 'Поріг', strokeWidth: 1.55, shape: p('M 212 306 L 282 306 L 288 314 L 206 314 Z') },

      /* Rounded cobblestones winding down the path & wide patio flagstones */
      { id: 'cobble-1', label: 'Камінець стежки', strokeWidth: 1.0, shape: e(56, 224, 9, 4) },
      { id: 'cobble-2', label: 'Камінець стежки', strokeWidth: 1.0, shape: e(76, 238, 10, 4.2) },
      { id: 'cobble-3', label: 'Камінець стежки', strokeWidth: 1.0, shape: e(92, 256, 11, 4.5) },
      { id: 'cobble-4', label: 'Камінець стежки', strokeWidth: 1.0, shape: e(78, 276, 12, 4.8) },
      { id: 'cobble-5', label: 'Камінець стежки', strokeWidth: 1.0, shape: e(104, 282, 11, 4.8) },
      { id: 'cobble-6', label: 'Камінець стежки', strokeWidth: 1.0, shape: e(98, 306, 13, 5.2) },
      { id: 'cobble-7', label: 'Камінець стежки', strokeWidth: 1.0, shape: e(126, 314, 13, 5.2) },
      { id: 'cobble-8', label: 'Камінець стежки', strokeWidth: 1.0, shape: e(114, 336, 14, 5.8) },
      { id: 'cobble-9', label: 'Камінець стежки', strokeWidth: 1.0, shape: e(146, 342, 15, 6) },
      { id: 'cobble-10', label: 'Камінець стежки', strokeWidth: 1.0, shape: e(132, 366, 16, 6.2) },
      { id: 'cobble-11', label: 'Камінець стежки', strokeWidth: 1.0, shape: e(168, 366, 16, 6.2) },
      { id: 'cobble-12', label: 'Камінець стежки', strokeWidth: 1.0, shape: e(154, 388, 16, 6.5) },
      { id: 'flagstone-1', label: 'Плитка дворика', strokeWidth: 1.05, shape: e(258, 324, 16, 5.2) },
      { id: 'flagstone-2', label: 'Плитка дворика', strokeWidth: 1.05, shape: e(276, 334, 18, 6) },
      { id: 'flagstone-3', label: 'Плитка дворика', strokeWidth: 1.05, shape: e(318, 336, 18, 6) },
      { id: 'flagstone-4', label: 'Плитка дворика', strokeWidth: 1.05, shape: e(258, 354, 19, 6.5) },
      { id: 'flagstone-5', label: 'Плитка дворика', strokeWidth: 1.05, shape: e(302, 356, 20, 6.5) },
      { id: 'flagstone-6', label: 'Плитка дворика', strokeWidth: 1.05, shape: e(216, 364, 18, 6.5) },
      { id: 'flagstone-7', label: 'Плитка дворика', strokeWidth: 1.05, shape: e(244, 382, 20, 6.8) },
      { id: 'flagstone-8', label: 'Плитка дворика', strokeWidth: 1.05, shape: e(288, 384, 20, 6.8) },

      /* Left foreground mossy grass bank overlapping left side of winding path cleanly */
      {
        id: 'meadow-fg-l',
        label: 'Ліва галявина',
        strokeWidth: 1.35,
        shape: p('M 0 216 C 32 238 64 268 82 302 C 88 336 68 370 58 400 L 0 400 Z'),
      },

      /* --- 6. DOORWAY FLOWERPOTS, WOODEN BENCH & BROOM --- */
      /* Left terracotta pot with lush clustered red geraniums */
      {
        id: 'geranium-leaves',
        label: 'Листя герані',
        strokeWidth: 1.15,
        shape: p(
          'M 186 290 Q 178 278 190 272 Q 194 260 208 264 Q 218 258 226 270 Q 236 274 230 288 Q 222 296 208 294 Q 194 298 186 290 Z'
        ),
      },
      {
        id: 'geranium-bloom-1',
        label: 'Червона герань',
        strokeWidth: 0.9,
        shape: p('M 190 274 Q 192 266 198 270 Q 204 266 206 274 Q 202 280 196 278 Q 190 280 190 274 Z'),
      },
      {
        id: 'geranium-bloom-2',
        label: 'Червона герань',
        strokeWidth: 0.9,
        shape: p('M 210 268 Q 212 260 218 264 Q 224 260 226 268 Q 222 274 216 272 Q 210 274 210 268 Z'),
      },
      {
        id: 'geranium-bloom-3',
        label: 'Червона герань',
        strokeWidth: 0.9,
        shape: p('M 200 280 Q 202 272 208 276 Q 214 272 216 280 Q 212 286 206 284 Q 200 286 200 280 Z'),
      },
      { id: 'pot-geranium', label: 'Горщик із геранню', strokeWidth: 1.35, shape: p('M 192 292 L 222 292 L 218 318 L 196 318 Z') },
      { id: 'pot-geranium-rim', label: 'Обідок горщика', strokeWidth: 1.25, shape: r(190, 288, 34, 6, 1.5) },

      /* Smaller green herb pot stepping forward beside the door */
      {
        id: 'herb-bush',
        label: 'Зелень у горщику',
        strokeWidth: 1.15,
        shape: p('M 222 316 Q 216 302 228 298 Q 236 288 244 298 Q 256 302 248 316 Z'),
      },
      { id: 'pot-herb', label: 'Горщик із зеленню', strokeWidth: 1.3, shape: p('M 222 316 L 248 316 L 244 338 L 226 338 Z') },
      { id: 'pot-herb-rim', label: 'Обідок горщика', strokeWidth: 1.2, shape: r(220, 312, 30, 5.5, 1.5) },

      /* Right wooden bench, bench herb pot, side pot & besom broom */
      { id: 'bench-leg-l', label: 'Ніжка лавки', strokeWidth: 1.25, shape: p('M 336 294 L 342 294 L 340 318 L 334 318 Z') },
      { id: 'bench-leg-r', label: 'Ніжка лавки', strokeWidth: 1.25, shape: p('M 382 296 L 388 296 L 390 322 L 384 322 Z') },
      { id: 'bench-top', label: 'Дерев’яна лавка', strokeWidth: 1.5, shape: p('M 330 286 L 396 292 L 396 299 L 330 293 Z') },
      {
        id: 'bench-plant',
        label: 'Травичка на лавці',
        strokeWidth: 1.1,
        shape: p('M 338 272 Q 332 258 344 254 Q 350 244 358 254 Q 370 258 362 272 Z'),
      },
      { id: 'pot-bench', label: 'Горщик на лавці', strokeWidth: 1.25, shape: p('M 340 272 L 362 272 L 359 289 L 343 289 Z') },
      { id: 'pot-bench-rim', label: 'Обідок горщика', strokeWidth: 1.15, shape: r(338, 269, 26, 4.5, 1.2) },

      {
        id: 'side-plant',
        label: 'Рослина біля лавки',
        strokeWidth: 1.15,
        shape: p('M 378 308 Q 372 290 380 272 Q 388 256 394 272 Q 400 288 394 308 Z'),
      },
      { id: 'pot-side', label: 'Горщик біля лавки', strokeWidth: 1.35, shape: p('M 372 308 L 398 308 L 394 334 L 376 334 Z') },
      { id: 'pot-side-rim', label: 'Обідок горщика', strokeWidth: 1.25, shape: r(370, 304, 30, 5.5, 1.5) },

      { id: 'broom-handle', label: 'Держак мітли', strokeWidth: 1.2, shape: p('M 366 300 L 374 244 L 378 245 L 370 301 Z') },
      { id: 'broom-bristles', label: 'Віничок мітли', strokeWidth: 1.3, shape: p('M 364 300 L 372 301 L 376 328 L 352 325 Z') },
      { id: 'broom-band', label: 'Мотузочка мітли', strokeWidth: 1.0, shape: p('M 363 304 L 373 305 L 373 309 L 362 308 Z') },

      /* --- 7. GRACEFUL FERN, MOSSY BOULDERS & STORYBOOK WILDFLOWERS --- */
      {
        id: 'fern-r',
        label: 'Папороть справа',
        strokeWidth: 1.15,
        shape: p(
          'M 352 198 L 360 186 L 364 190 L 370 176 L 374 184 L 384 170 L 386 180 L 398 172 L 390 188 L 398 192 L 384 198 L 390 206 L 374 206 L 376 214 L 362 206 Z'
        ),
      },
      /* Mossy rocks framing the winding path */
      { id: 'rock-l', label: 'Камінь із мохом', strokeWidth: 1.45, shape: p('M 0 296 Q 28 292 48 312 Q 54 328 42 340 L 0 342 Z') },
      { id: 'rock-m', label: 'Камінь біля стежки', strokeWidth: 1.35, shape: p('M 148 282 Q 164 268 184 278 Q 192 292 178 302 Q 158 304 148 282 Z') },

      /* Left pink foxglove bells (stem drawn cleanly as detail below) */
      { id: 'foxglove-l-1', label: 'Рожева квітка', strokeWidth: 1.0, shape: p('M 10 166 Q 16 156 22 166 Q 22 174 16 174 Q 10 174 10 166 Z') },
      { id: 'foxglove-l-2', label: 'Рожева квітка', strokeWidth: 1.0, shape: p('M 8 180 Q 15 170 22 180 Q 22 188 15 188 Q 8 188 8 180 Z') },
      { id: 'foxglove-l-3', label: 'Рожева квітка', strokeWidth: 1.0, shape: p('M 12 194 Q 19 184 26 194 Q 26 202 19 202 Q 12 202 12 194 Z') },
      { id: 'foxglove-l-4', label: 'Рожева квітка', strokeWidth: 1.0, shape: p('M 10 208 Q 17 198 24 208 Q 24 218 17 218 Q 10 218 10 208 Z') },

      /* Bottom-right pink foxglove bells */
      { id: 'foxglove-br-1', label: 'Рожева квітка', strokeWidth: 1.05, shape: p('M 360 342 Q 368 332 374 344 Q 374 352 366 352 Q 358 352 360 342 Z') },
      { id: 'foxglove-br-2', label: 'Рожева квітка', strokeWidth: 1.05, shape: p('M 362 358 Q 372 346 378 360 Q 378 368 370 368 Q 362 368 362 358 Z') },
      { id: 'foxglove-br-3', label: 'Рожева квітка', strokeWidth: 1.05, shape: p('M 372 372 Q 382 360 388 374 Q 388 384 380 384 Q 372 384 372 372 Z') },
      { id: 'foxglove-br-4', label: 'Рожева квітка', strokeWidth: 1.05, shape: p('M 362 386 Q 372 374 378 388 Q 378 396 370 396 Q 362 396 362 386 Z') },

      /* Mid-path foxglove bells */
      { id: 'foxglove-m-1', label: 'Рожева квітка', strokeWidth: 0.95, shape: p('M 132 238 Q 137 228 142 238 Q 142 246 137 246 Q 132 246 132 238 Z') },
      { id: 'foxglove-m-2', label: 'Рожева квітка', strokeWidth: 0.95, shape: p('M 130 250 Q 135 240 140 250 Q 140 258 135 258 Q 130 258 130 250 Z') },
      { id: 'foxglove-m-3', label: 'Рожева квітка', strokeWidth: 0.95, shape: p('M 135 262 Q 140 252 145 262 Q 145 270 140 270 Q 135 270 135 262 Z') },

      /* Left drooping bluebells */
      { id: 'bluebell-1', label: 'Блакитний дзвіночок', strokeWidth: 0.95, shape: p('M 26 254 Q 20 264 20 272 Q 26 268 30 272 Q 32 262 26 254 Z') },
      { id: 'bluebell-2', label: 'Блакитний дзвіночок', strokeWidth: 0.95, shape: p('M 36 252 Q 30 262 30 270 Q 36 266 40 270 Q 42 260 36 252 Z') },
      { id: 'bluebell-3', label: 'Блакитний дзвіночок', strokeWidth: 0.95, shape: p('M 48 254 Q 42 264 42 272 Q 48 268 52 272 Q 54 262 48 254 Z') },

      /* Foreground white daisies & orange meadow poppies */
      { id: 'daisy-1-petal', label: 'Ромашка', strokeWidth: 0.95, shape: p('M 16 322 Q 20 312 26 318 Q 34 316 32 324 Q 38 332 30 334 Q 26 342 20 336 Q 12 338 14 330 Q 8 324 16 322 Z') },
      { id: 'daisy-1-center', label: 'Серединка ромашки', strokeWidth: 0.85, shape: c(23, 327, 3.6) },
      { id: 'daisy-2-petal', label: 'Ромашка', strokeWidth: 0.95, shape: p('M 38 356 Q 42 346 48 352 Q 56 350 54 358 Q 60 366 52 368 Q 48 376 42 370 Q 34 372 36 364 Q 30 358 38 356 Z') },
      { id: 'daisy-2-center', label: 'Серединка ромашки', strokeWidth: 0.85, shape: c(45, 361, 4.0) },
      { id: 'poppy-1-petal', label: 'Польовий мак', strokeWidth: 0.95, shape: p('M 54 326 Q 60 316 68 322 Q 76 322 72 332 Q 74 340 64 338 Q 54 340 54 326 Z') },
      { id: 'poppy-1-center', label: 'Серединка маку', strokeWidth: 0.8, shape: c(63, 330, 2.6) },
      { id: 'poppy-2-petal', label: 'Польовий мак', strokeWidth: 0.95, shape: p('M 74 372 Q 80 362 88 368 Q 96 368 92 378 Q 94 386 84 384 Q 74 386 74 372 Z') },
      { id: 'poppy-2-center', label: 'Серединка маку', strokeWidth: 0.8, shape: c(83, 376, 2.6) },
      { id: 'forget-1', label: 'Незабудка', strokeWidth: 0.9, shape: p('M 52 380 Q 56 374 60 378 Q 66 378 63 384 Q 64 390 58 388 Q 54 391 52 386 Q 47 384 52 380 Z') },
      { id: 'forget-1-center', label: 'Серединка квітки', strokeWidth: 0.75, shape: c(57, 383, 1.8) },
      { id: 'forget-2', label: 'Незабудка', strokeWidth: 0.9, shape: p('M 304 376 Q 308 370 312 374 Q 318 374 315 380 Q 316 386 310 384 Q 306 387 304 382 Q 299 380 304 376 Z') },
      { id: 'forget-2-center', label: 'Серединка квітки', strokeWidth: 0.75, shape: c(309, 379, 1.8) },
    ],
    details: [
      /* Bark grain lines on hero trees */
      {
        shape: p('M 16 40 Q 22 92 14 148 M 36 24 Q 40 72 28 118 M 62 72 Q 92 52 126 36'),
        strokeWidth: 1.0,
        opacity: 0.34,
        afterRegionId: 'tree-l-trunk',
        clipToRegion: true,
      },
      {
        shape: p('M 338 14 Q 350 76 356 142 M 364 12 Q 374 82 378 148 M 388 18 Q 394 86 394 150'),
        strokeWidth: 1.0,
        opacity: 0.34,
        afterRegionId: 'tree-r-trunk',
        clipToRegion: true,
      },
      /* Delicate curved twig for upper-right hanging bluebells (unfillable stroke!) */
      {
        shape: p('M 378 86 Q 350 70 328 94'),
        strokeWidth: 1.35,
        opacity: 0.78,
        afterRegionId: 'tree-r-trunk',
      },

      /* Radiating thatch straw texture strokes */
      {
        shape: p(
          'M 218 80 L 184 120 M 234 74 L 204 108 M 250 70 L 244 96 M 266 70 L 274 96 M 282 74 L 304 100 M 298 82 L 328 106 M 204 94 L 174 124 M 258 72 L 256 96'
        ),
        strokeWidth: 0.95,
        opacity: 0.42,
        afterRegionId: 'thatch-main',
        clipToRegion: true,
      },
      {
        shape: p('M 238 68 L 244 58 M 254 68 L 258 56 M 270 68 L 272 58'),
        strokeWidth: 0.9,
        opacity: 0.42,
        afterRegionId: 'thatch-cap',
        clipToRegion: true,
      },

      /* Chimney stones */
      {
        shape: p('M 196 76 L 216 74 M 195 88 L 217 86 M 206 66 L 206 76 M 202 76 L 202 88 M 210 76 L 210 86'),
        strokeWidth: 0.9,
        opacity: 0.42,
        afterRegionId: 'chimney-l-body',
        clipToRegion: true,
      },

      /* Soft stone wall masonry on upper & front walls */
      {
        shape: p('M 182 138 Q 246 116 326 132 M 214 114 L 214 134 M 284 112 L 284 132'),
        strokeWidth: 0.9,
        opacity: 0.30,
        afterRegionId: 'upper-wall',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 164 258 L 208 258 M 162 284 L 208 284 M 286 258 L 368 258 M 286 284 L 366 284 M 174 236 L 174 258 M 322 258 L 322 284 M 348 236 L 348 258'
        ),
        strokeWidth: 0.95,
        opacity: 0.34,
        afterRegionId: 'front-stone-wall',
        clipToRegion: true,
      },
      /* Wooden brow grain arc */
      {
        shape: p('M 150 240 C 192 172 292 154 372 202'),
        strokeWidth: 0.95,
        opacity: 0.4,
        afterRegionId: 'door-brow-arch',
        clipToRegion: true,
      },

      /* Door planks & wrought-iron curly door handle */
      {
        shape: p('M 232 220 L 232 306 M 247 210 L 247 306 M 262 220 L 262 306'),
        strokeWidth: 1.0,
        opacity: 0.42,
        afterRegionId: 'door-panel',
        clipToRegion: true,
      },
      {
        shape: p('M 267 256 C 272 256 272 264 267 268 C 263 272 269 278 267 282'),
        strokeWidth: 1.65,
        opacity: 0.88,
        afterRegionId: 'door-panel',
      },
      /* Stone arch voussoirs around doorway */
      {
        shape: p(
          'M 218 228 L 210 222 M 232 212 L 228 202 M 247 206 L 247 196 M 262 212 L 266 202 M 276 228 L 284 222 M 208 256 L 218 256 M 208 282 L 218 282 M 276 256 L 286 256 M 276 282 L 286 282'
        ),
        strokeWidth: 0.95,
        opacity: 0.42,
        afterRegionId: 'door-arch-stone',
        clipToRegion: true,
      },

      /* Round porthole window crosses */
      { shape: p('M 191 121 L 191 139 M 184 130 L 198 130'), strokeWidth: 0.9, opacity: 0.72, afterRegionId: 'up-win-l-pane', clipToRegion: true },
      { shape: p('M 242 109.5 L 242 132.5 M 230.5 121 L 253.5 121'), strokeWidth: 1.05, opacity: 0.75, afterRegionId: 'up-win-c-pane', clipToRegion: true },
      { shape: p('M 313 107.5 L 313 124.5 M 305.5 116 L 320.5 116'), strokeWidth: 0.9, opacity: 0.72, afterRegionId: 'up-win-r-pane', clipToRegion: true },
      { shape: p('M 134 179.5 L 134 196.5 M 127 188 L 141 188'), strokeWidth: 0.9, opacity: 0.72, afterRegionId: 'hill-win-pane', clipToRegion: true },
      { shape: p('M 186 213 L 186 235 M 175 224 L 197 224'), strokeWidth: 1.0, opacity: 0.75, afterRegionId: 'lo-win-l-pane', clipToRegion: true },
      { shape: p('M 306 213.5 L 306 234.5 M 295.5 224 L 316.5 224'), strokeWidth: 1.0, opacity: 0.75, afterRegionId: 'lo-win-r-pane', clipToRegion: true },
      { shape: p('M 247 224 L 247 240 M 239 232 L 255 232'), strokeWidth: 0.95, opacity: 0.75, afterRegionId: 'door-win-pane', clipToRegion: true },
      { shape: p('M 340 218 L 340 234'), strokeWidth: 0.9, opacity: 0.62, afterRegionId: 'lantern-glass', clipToRegion: true },

      /* Delicate flower stems drawn strictly as crisp strokes behind blossoms */
      {
        shape: p('M 18 228 L 16 156 M 18 282 Q 26 244 48 250 M 140 278 L 136 228 M 378 400 L 366 334'),
        strokeWidth: 1.4,
        opacity: 0.78,
        afterRegionId: 'meadow-fg-l',
      },

      /* Grass & hillside texture tufts */
      {
        shape: p('M 164 166 Q 170 158 176 164 M 196 154 Q 204 146 212 152 M 310 138 Q 318 130 326 136 M 112 222 Q 118 214 126 220'),
        strokeWidth: 0.95,
        opacity: 0.36,
        afterRegionId: 'hill-slope-main',
        clipToRegion: true,
      },
      /* Subtle leaf-vein curls inside ivy vines */
      {
        shape: p('M 184 196 Q 194 188 204 182'),
        strokeWidth: 0.85,
        opacity: 0.36,
        afterRegionId: 'brow-ivy-l',
        clipToRegion: true,
      },
      {
        shape: p('M 244 164 Q 260 162 276 166'),
        strokeWidth: 0.85,
        opacity: 0.36,
        afterRegionId: 'brow-ivy-c',
        clipToRegion: true,
      },
      {
        shape: p('M 304 184 Q 318 188 330 194'),
        strokeWidth: 0.85,
        opacity: 0.36,
        afterRegionId: 'brow-ivy-r',
        clipToRegion: true,
      },
      /* Broom straw texture lines */
      {
        shape: p('M 366 308 L 358 324 M 368 308 L 364 326 M 370 308 L 370 327'),
        strokeWidth: 0.85,
        opacity: 0.55,
        afterRegionId: 'broom-bristles',
        clipToRegion: true,
      },
      /* Right fern spine */
      {
        shape: p('M 354 198 Q 374 188 394 174'),
        strokeWidth: 1.0,
        opacity: 0.45,
        afterRegionId: 'fern-r',
        clipToRegion: true,
      },
    ],
  },

  /* -------------------------------------------------------------------------
   * ХАТИНКА БОРСУЧКА (cottage-badger) — детальна версія за cottages/badger.webp
   * (без самого борсучка: він накладається автоматично з розмальовки борсучка)
   * ------------------------------------------------------------------------- */
  {
    id: 'cottage-badger',
    kind: 'cottage',
    animalId: 'badger',
    title: 'Хатинка борсучка',
    referenceImageUrl: '/src/assets/images/cottages/badger.webp',
    viewBox: '0 0 400 400',
    ownerOverlay: {
      animalId: 'badger',
      x: 316,
      bottomY: 298,
      scale: 0.275,
      ownerCenterX: 200,
      ownerBottomY: 355,
    },
    regions: [
      /* --- 1. FOREST SKY, DISTANT TRUNKS & FRAMING OAK/MAPLE CANOPIES --- */
      {
        id: 'forest-sky',
        label: 'Лісове небо',
        strokeWidth: 0,
        shape: p('M 0 0 L 400 0 L 400 220 L 0 220 Z'),
      },
      /* Distant forest canopy backdrop (no hard vertical sky slot!) */
      {
        id: 'bg-forest-l',
        label: 'Дальній ліс',
        strokeWidth: 1.15,
        shape: p(
          'M 0 0 L 210 0 Q 204 28 214 54 Q 198 84 206 116 L 200 212 L 0 212 Z'
        ),
      },
      {
        id: 'bg-forest-r',
        label: 'Дальні дерева',
        strokeWidth: 1.15,
        shape: p('M 252 0 L 400 0 L 400 100 L 244 128 Q 238 96 250 72 Q 240 42 252 0 Z'),
      },
      /* Distant woodland trunks extending cleanly into upper canopies */
      { id: 'bg-trunk-1', label: 'Стовбур у лісі', strokeWidth: 1.0, shape: p('M 83 0 L 92 0 L 95 212 L 77 212 Z') },
      { id: 'bg-trunk-2', label: 'Стовбур у лісі', strokeWidth: 1.0, shape: p('M 119 0 L 128 0 L 131 212 L 114 212 Z') },
      { id: 'bg-trunk-3', label: 'Стовбур у лісі', strokeWidth: 1.0, shape: p('M 167 0 L 177 0 L 179 196 L 162 196 Z') },

      /* Hero leaning oak tree on left */
      {
        id: 'tree-l-trunk',
        label: 'Дуб зліва',
        strokeWidth: 1.85,
        shape: p(
          'M 0 0 L 58 0 C 52 28 52 54 62 72 C 88 52 120 34 156 26 C 128 42 96 64 70 86 C 56 106 44 140 36 184 L 22 222 L 0 222 Z'
        ),
      },
      /* Lush scalloped oak leaf clusters framing upper-left */
      {
        id: 'oak-canopy-1',
        label: 'Дубове листя',
        strokeWidth: 1.25,
        shape: p(
          'M 0 0 L 186 0 Q 186 18 168 24 Q 162 42 142 40 Q 130 58 110 52 Q 96 72 74 64 Q 56 80 34 74 Q 14 82 0 72 Z'
        ),
      },
      {
        id: 'oak-canopy-2',
        label: 'Дубове листя',
        strokeWidth: 1.2,
        shape: p(
          'M 122 58 Q 124 44 138 46 Q 148 34 162 42 Q 176 38 182 52 Q 196 58 188 72 Q 178 84 162 78 Q 148 88 136 76 Q 118 76 122 58 Z'
        ),
      },
      {
        id: 'oak-canopy-3',
        label: 'Дубове листя',
        strokeWidth: 1.2,
        shape: p(
          'M 42 132 Q 44 118 58 120 Q 68 108 82 116 Q 94 114 98 128 Q 110 136 98 148 Q 88 158 74 152 Q 60 160 48 148 Q 34 144 42 132 Z'
        ),
      },

      /* --- 2. STONE CHIMNEY & CURLING SMOKE --- */
      {
        id: 'smoke-plume',
        label: 'Димок із комина',
        strokeWidth: 1.05,
        shape: p(
          'M 200 54 Q 194 44 202 36 Q 202 24 212 20 Q 214 6 226 0 L 246 0 Q 238 14 230 24 Q 226 38 214 44 Q 212 52 206 54 Z'
        ),
      },
      { id: 'chimney-pot-1', label: 'Труба комина', strokeWidth: 1.15, shape: p('M 197 54 L 205 53 L 205 68 L 197 69 Z') },
      { id: 'chimney-pot-2', label: 'Труба комина', strokeWidth: 1.15, shape: p('M 207 58 L 214 57 L 214 68 L 207 69 Z') },
      { id: 'chimney-cap', label: 'Шапка комина', strokeWidth: 1.45, shape: p('M 189 68 L 219 64 L 220 71 L 188 74 Z') },
      { id: 'chimney-body', label: 'Кам’яний комин', strokeWidth: 1.6, shape: p('M 192 73 L 217 70 L 219 108 L 191 112 Z') },

      /* --- 3. MEADOW & WINDING STEPPING-STONE PATH (under cottage & porch) --- */
      {
        id: 'meadow-main',
        label: 'Лісова галявина',
        strokeWidth: 1.35,
        shape: p('M 0 184 C 60 198 112 208 168 206 L 400 206 L 400 400 L 0 400 Z'),
      },
      /* Soft mossy woodland path curving down from upper-left clearing to bottom-center */
      {
        id: 'path-dirt',
        label: 'Лісова стежка',
        strokeWidth: 1.35,
        shape: p(
          'M 72 212 C 94 226 116 246 140 268 C 176 298 218 312 268 314 C 282 344 268 378 258 400 L 122 400 C 122 364 114 328 94 294 C 78 264 62 238 56 220 C 54 212 64 208 72 212 Z'
        ),
      },

      /* --- 4. STONE COTTAGE WALL, DIAMOND WINDOWS, MOSSY ROOF & DORMER --- */
      {
        id: 'wall-main',
        label: 'Кам’яна стіна хатинки',
        strokeWidth: 2.0,
        shape: p('M 162 172 L 400 172 L 400 296 L 162 292 Z'),
      },
      /* Left double diamond-leaded glowing window */
      { id: 'win-l-frame', label: 'Рама лівого вікна', strokeWidth: 1.6, shape: p('M 172 192 L 222 190 L 222 238 L 172 236 Z') },
      { id: 'win-l-pane-1', label: 'Шибка', strokeWidth: 0.95, shape: p('M 176 196 L 195 195 L 195 232 L 176 232 Z') },
      { id: 'win-l-pane-2', label: 'Шибка', strokeWidth: 0.95, shape: p('M 199 195 L 218 194 L 218 233 L 199 232 Z') },
      { id: 'win-l-sill', label: 'Підвіконня', strokeWidth: 1.35, shape: p('M 169 235 L 225 237 L 225 243 L 169 241 Z') },

      /* Right diamond-leaded glowing window */
      { id: 'win-r-frame', label: 'Рама правого вікна', strokeWidth: 1.6, shape: p('M 364 192 L 400 192 L 400 242 L 364 240 Z') },
      { id: 'win-r-pane', label: 'Шибка', strokeWidth: 0.95, shape: p('M 368 196 L 400 196 L 400 237 L 368 236 Z') },
      { id: 'win-r-sill', label: 'Підвіконня', strokeWidth: 1.35, shape: p('M 360 239 L 400 241 L 400 247 L 360 245 Z') },

      /* Thick lush mossy sloping roof sweeping from right down-left */
      {
        id: 'roof-main',
        label: 'Моховий дах',
        strokeWidth: 2.2,
        shape: p(
          'M 134 176 C 154 134 184 100 220 88 L 400 58 L 400 184 L 134 186 Z'
        ),
      },
      /* Scalloped thick moss overhanging along left roof eave */
      {
        id: 'moss-eave-l',
        label: 'Мох на карнизі',
        strokeWidth: 1.35,
        shape: p(
          'M 130 178 Q 134 166 146 168 Q 158 158 172 166 Q 186 160 198 168 Q 212 162 224 170 L 224 184 Q 204 190 184 184 Q 162 192 146 184 Q 134 188 130 178 Z'
        ),
      },
      {
        id: 'moss-patch-1',
        label: 'Пляма моху',
        strokeWidth: 1.1,
        shape: p('M 238 106 Q 254 94 274 100 Q 292 92 308 102 Q 300 116 280 112 Q 258 118 238 106 Z'),
      },

      /* Cute mossy central roof dormer */
      {
        id: 'dormer-wall',
        label: 'Стіна віконця на даху',
        strokeWidth: 1.5,
        shape: p('M 192 128 L 222 124 L 222 158 L 192 160 Z'),
      },
      { id: 'dormer-win-frame', label: 'Рама віконця', strokeWidth: 1.3, shape: p('M 197 132 L 217 130 L 217 154 L 197 156 Z') },
      { id: 'dormer-win-pane-1', label: 'Шибка', strokeWidth: 0.9, shape: p('M 200 135 L 206 134 L 206 151 L 200 152 Z') },
      { id: 'dormer-win-pane-2', label: 'Шибка', strokeWidth: 0.9, shape: p('M 209 134 L 214 133 L 214 150 L 209 151 Z') },
      {
        id: 'dormer-roof',
        label: 'Моховий дашок віконця',
        strokeWidth: 1.65,
        shape: p(
          'M 180 132 C 192 114 214 108 234 114 L 230 124 C 212 118 196 124 186 136 Z'
        ),
      },

      /* --- 5. TIMBER-FRAMED GABLED FRONT PORCH, OPEN DOOR & LANTERN --- */
      /* Warm shadowy stone interior wall behind porch posts */
      { id: 'porch-interior', label: 'Стіна ганку', strokeWidth: 1.6, shape: p('M 228 186 L 352 186 L 352 294 L 228 294 Z') },
      /* Timber door surround & glowing warm interior opening */
      { id: 'door-frame', label: 'Дверна рама', strokeWidth: 1.85, shape: p('M 264 198 L 326 198 L 326 296 L 264 296 Z') },
      { id: 'door-interior', label: 'Тепле світло в дверях', strokeWidth: 1.2, shape: p('M 271 204 L 319 204 L 319 294 L 271 294 Z') },
      /* Dark wooden door swung inward to the left */
      { id: 'door-open', label: 'Відчинені двері', strokeWidth: 1.65, shape: p('M 271 204 L 296 208 L 296 286 L 271 294 Z') },
      { id: 'door-win-pane', label: 'Віконце дверей', strokeWidth: 0.9, shape: p('M 281 224 L 290 225 L 290 238 L 281 238 Z') },

      /* Hanging warm iron wall lantern inside left of porch (bracket drawn as crisp stroke detail) */
      { id: 'lantern-cap', label: 'Дашок ліхтарика', strokeWidth: 1.15, shape: p('M 245 208 L 252 202 L 259 208 Z') },
      { id: 'lantern-glass', label: 'Світло ліхтарика', strokeWidth: 1.05, shape: p('M 247 208 L 257 208 L 256 222 L 248 222 Z') },
      { id: 'lantern-base', label: 'Дно ліхтарика', strokeWidth: 1.0, shape: p('M 248 222 L 256 222 L 254 226 L 250 226 Z') },

      /* Half-timbered front gable triangle + thick mossy overhanging roof */
      { id: 'porch-gable', label: 'Фронтон ганку', strokeWidth: 1.85, shape: p('M 226 186 L 292 128 L 358 186 Z') },
      { id: 'timber-c', label: 'Балка фронтону', strokeWidth: 1.25, shape: p('M 288 134 L 296 134 L 296 184 L 288 184 Z') },
      { id: 'timber-l', label: 'Балка фронтону', strokeWidth: 1.25, shape: p('M 262 158 L 290 182 L 284 185 L 256 162 Z') },
      { id: 'timber-r', label: 'Балка фронтону', strokeWidth: 1.25, shape: p('M 322 158 L 294 182 L 300 185 L 328 162 Z') },
      { id: 'porch-beam', label: 'Поперечна балка ганку', strokeWidth: 1.5, shape: p('M 222 182 L 362 182 L 362 192 L 222 192 Z') },

      {
        id: 'porch-roof-l',
        label: 'Моховий дах ганку',
        strokeWidth: 2.0,
        shape: p('M 212 188 C 236 162 262 136 292 114 L 292 130 C 266 150 242 172 224 196 Z'),
      },
      {
        id: 'porch-roof-r',
        label: 'Моховий дах ганку',
        strokeWidth: 2.0,
        shape: p('M 292 114 C 322 136 348 162 372 188 L 360 196 C 342 172 318 150 292 130 Z'),
      },

      /* Sturdy wooden porch support posts + small stone plinth bases */
      { id: 'porch-post-l', label: 'Стовп ганку', strokeWidth: 1.6, shape: p('M 226 192 L 236 192 L 236 286 L 226 286 Z') },
      { id: 'post-base-l', label: 'Підставка стовпа', strokeWidth: 1.3, shape: p('M 223 285 L 239 285 L 239 294 L 223 294 Z') },
      { id: 'porch-post-r', label: 'Стовп ганку', strokeWidth: 1.6, shape: p('M 346 192 L 356 192 L 356 296 L 346 296 Z') },
      { id: 'post-base-r', label: 'Підставка стовпа', strokeWidth: 1.3, shape: p('M 343 294 L 359 294 L 359 304 L 343 304 Z') },

      /* Stacked firewood logs tucked beside right porch post */
      { id: 'log-1', label: 'Поліно', strokeWidth: 1.05, shape: p('M 364 282 L 378 274 L 382 280 L 368 288 Z') },
      { id: 'log-2', label: 'Поліно', strokeWidth: 1.05, shape: p('M 376 280 L 392 272 L 396 278 L 380 286 Z') },
      { id: 'log-3', label: 'Поліно', strokeWidth: 1.05, shape: p('M 362 290 L 376 282 L 380 288 L 366 296 Z') },
      { id: 'log-4', label: 'Поліно', strokeWidth: 1.05, shape: p('M 374 288 L 390 280 L 394 286 L 378 294 Z') },
      { id: 'log-end-1', label: 'Зріз поліна', strokeWidth: 0.9, shape: c(364, 286, 4.2) },
      { id: 'log-end-2', label: 'Зріз поліна', strokeWidth: 0.9, shape: c(375, 284, 4.2) },
      { id: 'log-end-3', label: 'Зріз поліна', strokeWidth: 0.9, shape: c(362, 294, 4.4) },
      { id: 'log-end-4', label: 'Зріз поліна', strokeWidth: 0.9, shape: c(373, 292, 4.4) },
      { id: 'log-end-5', label: 'Зріз поліна', strokeWidth: 0.9, shape: c(384, 290, 4.2) },

      /* Flat stone porch deck & front step where the badger stands! */
      { id: 'porch-deck', label: 'Кам’яний ганок', strokeWidth: 1.65, shape: p('M 206 290 L 362 296 L 362 310 L 204 304 Z') },
      { id: 'porch-step-front', label: 'Сходинка ганку', strokeWidth: 1.5, shape: p('M 204 304 L 362 310 L 362 318 L 204 312 Z') },

      /* --- 6. PORCH POTS, STEPPING STONES & FOREGROUND BOTANICALS --- */
      /* Left porch terracotta pot with blooming red geraniums */
      {
        id: 'geranium-leaves',
        label: 'Листя герані',
        strokeWidth: 1.1,
        shape: p('M 208 278 Q 202 268 214 264 Q 222 256 232 264 Q 240 270 232 280 Z'),
      },
      { id: 'geranium-bloom-1', label: 'Червона герань', strokeWidth: 0.9, shape: p('M 210 268 Q 214 260 220 264 Q 224 270 218 274 Q 210 276 210 268 Z') },
      { id: 'geranium-bloom-2', label: 'Червона герань', strokeWidth: 0.9, shape: p('M 222 260 Q 226 252 232 256 Q 236 262 230 266 Q 222 268 222 260 Z') },
      { id: 'geranium-bloom-3', label: 'Червона герань', strokeWidth: 0.9, shape: p('M 222 272 Q 226 264 232 268 Q 236 274 230 278 Q 222 280 222 272 Z') },
      { id: 'pot-geranium', label: 'Горщик із геранню', strokeWidth: 1.25, shape: p('M 212 280 L 234 280 L 230 298 L 216 298 Z') },
      { id: 'pot-geranium-rim', label: 'Обідок горщика', strokeWidth: 1.15, shape: r(210, 276, 26, 5, 1.2) },

      /* Taller terracotta pot with feathery green fern beside left post */
      {
        id: 'porch-fern',
        label: 'Папороть у горщику',
        strokeWidth: 1.05,
        shape: p(
          'M 244 268 L 234 254 L 240 256 L 238 242 L 245 250 L 248 238 L 252 250 L 260 242 L 256 256 L 264 254 L 254 268 Z'
        ),
      },
      { id: 'pot-fern', label: 'Горщик із папороттю', strokeWidth: 1.25, shape: p('M 240 268 L 260 268 L 257 290 L 243 290 Z') },
      { id: 'pot-fern-rim', label: 'Обідок горщика', strokeWidth: 1.15, shape: r(238, 264, 24, 5, 1.2) },

      /* Mossy flat stepping stones leading right up to porch deck */
      { id: 'step-stone-1', label: 'Камінець стежки', strokeWidth: 1.1, shape: e(82, 232, 11, 4.0) },
      { id: 'step-stone-2', label: 'Камінець стежки', strokeWidth: 1.1, shape: e(96, 248, 13, 4.6) },
      { id: 'step-stone-3', label: 'Камінець стежки', strokeWidth: 1.1, shape: e(101, 268, 14, 5.0) },
      { id: 'step-stone-4', label: 'Камінець стежки', strokeWidth: 1.15, shape: e(117, 287, 16, 5.6) },
      { id: 'step-stone-5', label: 'Камінець стежки', strokeWidth: 1.2, shape: e(135, 309, 19, 6.6) },
      { id: 'step-stone-6', label: 'Камінець стежки', strokeWidth: 1.2, shape: e(161, 330, 21, 7.2) },
      { id: 'step-stone-7', label: 'Камінець стежки', strokeWidth: 1.25, shape: e(202, 352, 26, 8.8) },
      { id: 'step-stone-8', label: 'Камінець стежки', strokeWidth: 1.2, shape: e(240, 326, 22, 7.2) },
      { id: 'step-stone-9', label: 'Камінець стежки', strokeWidth: 1.25, shape: e(216, 384, 26, 8.5) },

      /* Overhanging upper-right maple/oak boughs framing the mossy roof */
      {
        id: 'maple-canopy-1',
        label: 'Листя справа',
        strokeWidth: 1.25,
        shape: p(
          'M 256 0 L 400 0 L 400 108 Q 382 102 368 88 Q 350 96 336 78 Q 318 82 304 64 Q 284 62 272 44 Q 252 38 256 0 Z'
        ),
      },
      {
        id: 'maple-canopy-2',
        label: 'Листя справа',
        strokeWidth: 1.2,
        shape: p(
          'M 326 112 Q 332 96 346 98 Q 358 84 374 92 Q 390 88 400 104 L 400 142 Q 382 146 370 132 Q 354 140 344 126 Q 326 128 326 112 Z'
        ),
      },

      /* Lush foreground serrated ferns & meadow flowers framing bottom corners */
      {
        id: 'fern-l',
        label: 'Папороть зліва',
        strokeWidth: 1.15,
        shape: p(
          'M 0 218 L 16 210 L 12 220 L 28 216 L 20 228 L 36 228 L 24 238 L 38 244 L 18 248 L 28 258 L 0 258 Z'
        ),
      },
      {
        id: 'bush-l-fg',
        label: 'Зелень зліва',
        strokeWidth: 1.25,
        shape: p('M 0 326 Q 28 318 52 338 Q 76 348 92 372 Q 112 378 122 400 L 0 400 Z'),
      },
      {
        id: 'fern-r-1',
        label: 'Папороть справа',
        strokeWidth: 1.2,
        shape: p(
          'M 318 400 L 322 382 L 330 388 L 336 368 L 344 376 L 354 354 L 362 364 L 376 344 L 380 356 L 398 338 L 394 362 L 400 368 L 382 384 L 388 400 Z'
        ),
      },
      {
        id: 'fern-r-2',
        label: 'Папороть справа',
        strokeWidth: 1.15,
        shape: p(
          'M 358 400 L 368 386 L 376 392 L 388 374 L 394 384 L 400 378 L 400 400 Z'
        ),
      },

      /* Foreground wildflowers (white daisies, yellow buttercups, pink blossoms) */
      { id: 'daisy-1-petal', label: 'Ромашка', strokeWidth: 0.9, shape: p('M 14 282 Q 18 274 22 278 Q 28 278 26 284 Q 30 290 24 290 Q 20 296 16 290 Q 10 290 14 282 Z') },
      { id: 'daisy-1-center', label: 'Серединка ромашки', strokeWidth: 0.8, shape: c(20, 285, 2.4) },
      { id: 'daisy-2-petal', label: 'Ромашка', strokeWidth: 0.9, shape: p('M 54 328 Q 58 320 62 324 Q 68 324 66 330 Q 70 336 64 336 Q 60 342 56 336 Q 50 336 54 328 Z') },
      { id: 'daisy-2-center', label: 'Серединка ромашки', strokeWidth: 0.8, shape: c(60, 331, 2.4) },
      { id: 'buttercup-1', label: 'Жовта квітка', strokeWidth: 0.9, shape: p('M 84 352 Q 88 344 92 348 Q 98 348 96 354 Q 100 360 94 360 Q 90 366 86 360 Q 80 360 84 352 Z') },
      { id: 'buttercup-1-center', label: 'Серединка квітки', strokeWidth: 0.75, shape: c(90, 355, 2.0) },
      { id: 'buttercup-2', label: 'Жовта квітка', strokeWidth: 0.9, shape: p('M 102 332 Q 106 324 110 328 Q 116 328 114 334 Q 118 340 112 340 Q 108 346 104 340 Q 98 340 102 332 Z') },
      { id: 'buttercup-2-center', label: 'Серединка квітки', strokeWidth: 0.75, shape: c(108, 335, 2.0) },
      { id: 'poppy-r-1', label: 'Рожева квітка', strokeWidth: 0.95, shape: p('M 358 328 Q 362 320 368 324 Q 374 322 374 330 Q 376 338 368 336 Q 360 338 358 328 Z') },
      { id: 'poppy-r-1-center', label: 'Серединка квітки', strokeWidth: 0.75, shape: c(367, 330, 2.0) },
      { id: 'poppy-r-2', label: 'Рожева квітка', strokeWidth: 0.9, shape: p('M 380 318 Q 384 310 390 314 Q 396 312 396 320 Q 398 328 390 326 Q 382 328 380 318 Z') },
      { id: 'poppy-r-2-center', label: 'Серединка квітки', strokeWidth: 0.75, shape: c(389, 320, 2.0) },
    ],
    details: [
      /* Oak bark texture lines */
      {
        shape: p('M 18 44 Q 24 110 14 176 M 40 24 Q 46 82 30 142 M 66 72 Q 100 50 134 36'),
        strokeWidth: 1.0,
        opacity: 0.34,
        afterRegionId: 'tree-l-trunk',
        clipToRegion: true,
      },
      /* Chimney stone joints */
      {
        shape: p('M 192 84 L 218 82 M 192 96 L 218 94 M 204 72 L 204 84 M 200 84 L 200 96 M 210 84 L 210 96 M 206 95 L 206 108'),
        strokeWidth: 0.9,
        opacity: 0.42,
        afterRegionId: 'chimney-body',
        clipToRegion: true,
      },
      /* Mossy roof texture wisps */
      {
        shape: p(
          'M 164 148 Q 178 136 196 140 M 248 136 Q 272 122 296 128 M 322 108 Q 346 94 374 100 M 334 142 Q 358 130 386 136 M 298 86 Q 320 76 346 82'
        ),
        strokeWidth: 0.95,
        opacity: 0.34,
        afterRegionId: 'roof-main',
        clipToRegion: true,
      },
      /* Stone cottage wall masonry courses */
      {
        shape: p(
          'M 164 204 L 228 204 M 164 222 L 228 222 M 164 256 L 228 256 M 164 274 L 228 274 M 356 206 L 400 206 M 356 224 L 400 224 M 356 258 L 400 258 M 356 276 L 400 276 M 176 242 L 176 256 M 198 242 L 198 256 M 184 256 L 184 274 M 208 256 L 208 274 M 174 274 L 174 292 M 196 274 L 196 292 M 368 244 L 368 258 M 390 244 L 390 258 M 378 258 L 378 276 M 366 276 L 366 294 M 388 276 L 388 294'
        ),
        strokeWidth: 0.95,
        opacity: 0.38,
        afterRegionId: 'wall-main',
        clipToRegion: true,
      },
      /* Diamond leadlight mullions inside glowing windows */
      {
        shape: p(
          'M 176 208 L 190 195 M 176 226 L 195 206 M 184 232 L 195 220 M 186 195 L 195 206 M 176 206 L 195 226 M 176 220 L 188 232'
        ),
        strokeWidth: 0.85,
        opacity: 0.65,
        afterRegionId: 'win-l-pane-1',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 199 208 L 213 194 M 199 226 L 218 206 M 208 232 L 218 220 M 208 194 L 218 206 M 199 206 L 218 226 M 199 220 L 210 232'
        ),
        strokeWidth: 0.85,
        opacity: 0.65,
        afterRegionId: 'win-l-pane-2',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 368 210 L 382 196 M 368 228 L 398 196 M 382 236 L 400 216 M 378 196 L 400 218 M 368 208 L 396 236 M 368 224 L 380 236'
        ),
        strokeWidth: 0.85,
        opacity: 0.65,
        afterRegionId: 'win-r-pane',
        clipToRegion: true,
      },
      /* Dormer window horizontal crossbars */
      { shape: p('M 200 143 L 206 142'), strokeWidth: 0.85, opacity: 0.65, afterRegionId: 'dormer-win-pane-1', clipToRegion: true },
      { shape: p('M 209 142 L 214 141'), strokeWidth: 0.85, opacity: 0.65, afterRegionId: 'dormer-win-pane-2', clipToRegion: true },
      /* Open door plank & window mullions */
      { shape: p('M 278 206 L 278 292 M 288 207 L 288 288'), strokeWidth: 0.9, opacity: 0.45, afterRegionId: 'door-open', clipToRegion: true },
      { shape: p('M 285.5 224 L 285.5 238 M 281 231 L 290 231'), strokeWidth: 0.85, opacity: 0.7, afterRegionId: 'door-win-pane', clipToRegion: true },
      { shape: p('M 252 208 L 252 222'), strokeWidth: 0.9, opacity: 0.6, afterRegionId: 'lantern-glass', clipToRegion: true },
      /* Crisp wrought-iron hanging lantern bracket */
      { shape: p('M 244 196 Q 252 194 252 204'), strokeWidth: 1.35, opacity: 0.85, afterRegionId: 'porch-interior' },
      /* Subtle interior canopy wisps */
      { shape: p('M 140 62 Q 154 54 168 62 M 148 72 Q 160 68 172 72'), strokeWidth: 0.9, opacity: 0.28, afterRegionId: 'oak-canopy-2', clipToRegion: true },
      { shape: p('M 346 116 Q 364 106 382 114 M 356 128 Q 372 122 388 128'), strokeWidth: 0.9, opacity: 0.28, afterRegionId: 'maple-canopy-2', clipToRegion: true },

      /* Stone porch deck flagstone seams */
      {
        shape: p('M 244 292 L 240 306 M 284 294 L 280 308 M 326 296 L 322 308 M 224 300 L 344 304'),
        strokeWidth: 0.95,
        opacity: 0.42,
        afterRegionId: 'porch-deck',
        clipToRegion: true,
      },
      /* Porch stone interior subtle masonry */
      {
        shape: p('M 232 224 L 264 224 M 232 248 L 264 248 M 326 226 L 350 226 M 326 250 L 350 250'),
        strokeWidth: 0.9,
        opacity: 0.34,
        afterRegionId: 'porch-interior',
        clipToRegion: true,
      },
      /* Porch fern & foreground fern central spines */
      { shape: p('M 248 268 L 248 242'), strokeWidth: 0.9, opacity: 0.45, afterRegionId: 'porch-fern', clipToRegion: true },
      { shape: p('M 2 240 Q 16 232 32 222'), strokeWidth: 0.95, opacity: 0.42, afterRegionId: 'fern-l', clipToRegion: true },
      { shape: p('M 332 396 Q 362 372 392 346'), strokeWidth: 1.0, opacity: 0.45, afterRegionId: 'fern-r-1', clipToRegion: true },
      /* Subtle concentric ring dots on log ends */
      { shape: p('M 364 286 L 364.5 286 M 375 284 L 375.5 284 M 362 294 L 362.5 294 M 373 292 L 373.5 292 M 384 290 L 384.5 290'), strokeWidth: 1.5, opacity: 0.55, afterRegionId: 'log-end-5' },
    ],
  },

  /* -------------------------------------------------------------------------
   * ХАТИНКА ОЛЕНЯТКА (cottage-deer) — детальна версія за cottages/deer.webp
   * (без самого оленятка: воно накладається автоматично з розмальовки оленятка)
   * ------------------------------------------------------------------------- */
  {
    id: 'cottage-deer',
    kind: 'cottage',
    animalId: 'deer',
    title: 'Хатинка оленятка',
    referenceImageUrl: '/src/assets/images/cottages/deer.webp',
    viewBox: '0 0 400 400',
    ownerOverlay: {
      animalId: 'deer',
      x: 294,
      bottomY: 312,
      scale: 0.295,
      ownerCenterX: 201,
      ownerBottomY: 358,
    },
    regions: [
      /* --- 1. SUNLIT SKY, CLOUDS, DISTANT HILLS & SPRUCE/BIRCH TREES --- */
      {
        id: 'sky-main',
        label: 'Ранкове небо',
        strokeWidth: 0,
        shape: p('M 0 0 L 400 0 L 400 220 L 0 220 Z'),
      },
      {
        id: 'cloud-l',
        label: 'Хмарка',
        strokeWidth: 0.9,
        shape: p('M 92 64 Q 96 44 118 46 Q 134 26 164 34 Q 186 24 202 44 Q 218 46 218 64 Q 204 76 184 72 Q 160 78 138 72 Q 108 78 92 64 Z'),
      },
      {
        id: 'cloud-r',
        label: 'Хмарка',
        strokeWidth: 0.9,
        shape: p('M 206 96 Q 214 80 232 84 Q 248 72 268 82 Q 288 80 292 98 Q 290 112 272 114 Q 252 122 232 114 Q 210 116 206 96 Z'),
      },

      /* Distant sunlit forest pines on right */
      {
        id: 'pine-far-1',
        label: 'Дальня ялинка',
        strokeWidth: 1.0,
        shape: p('M 282 114 L 268 140 L 276 140 L 260 168 L 270 168 L 254 196 L 310 196 L 294 168 L 304 168 L 288 140 L 296 140 Z'),
      },
      {
        id: 'pine-far-2',
        label: 'Дальня ялинка',
        strokeWidth: 1.0,
        shape: p('M 318 122 L 306 144 L 313 144 L 300 168 L 308 168 L 296 196 L 340 196 L 328 168 L 336 168 L 323 144 L 330 144 Z'),
      },
      {
        id: 'pine-far-3',
        label: 'Дальня ялинка',
        strokeWidth: 1.0,
        shape: p('M 358 128 L 348 148 L 354 148 L 342 172 L 350 172 L 338 196 L 378 196 L 366 172 L 374 172 L 362 148 L 368 148 Z'),
      },
      {
        id: 'pine-far-4',
        label: 'Дальня ялинка',
        strokeWidth: 1.0,
        shape: p('M 388 106 L 378 130 L 384 130 L 372 158 L 380 158 L 368 188 L 400 188 L 400 106 Z'),
      },
      /* Soft distant woodland foliage behind the cottage */
      {
        id: 'bg-bush-m',
        label: 'Дальній ліс',
        strokeWidth: 1.05,
        shape: p('M 196 112 Q 212 96 232 104 Q 250 96 266 118 Q 278 136 270 168 L 196 168 Z'),
      },
      {
        id: 'bg-forest-r',
        label: 'Дальні кущі',
        strokeWidth: 1.05,
        shape: p('M 244 190 Q 258 164 282 168 Q 298 152 322 166 Q 344 156 364 174 Q 382 162 400 174 L 400 212 L 244 212 Z'),
      },
      {
        id: 'bg-forest-l',
        label: 'Дальні кущі',
        strokeWidth: 1.05,
        shape: p('M 0 120 Q 16 106 32 116 Q 48 102 68 122 L 68 220 L 0 220 Z'),
      },

      /* Hero oak tree on left */
      {
        id: 'tree-l-trunk',
        label: 'Дуб зліва',
        strokeWidth: 1.75,
        shape: p(
          'M 14 0 L 44 0 C 40 36 42 74 44 108 C 56 96 70 82 88 76 C 72 90 54 112 42 132 C 36 158 34 190 36 226 L 6 226 C 12 184 14 144 10 108 C 6 94 2 84 0 76 L 14 78 C 16 54 16 26 14 0 Z'
        ),
      },
      {
        id: 'oak-canopy-1',
        label: 'Крона дерева',
        strokeWidth: 1.2,
        shape: p(
          'M 0 0 L 146 0 Q 146 18 128 24 Q 124 44 106 42 Q 94 60 76 52 Q 62 66 44 60 Q 28 74 12 66 Q 2 70 0 58 Z'
        ),
      },
      {
        id: 'oak-canopy-2',
        label: 'Листя зліва',
        strokeWidth: 1.15,
        shape: p('M 0 92 Q 16 84 26 98 Q 36 112 22 126 Q 10 136 0 128 Z'),
      },
      {
        id: 'oak-canopy-3',
        label: 'Листя за хатинкою',
        strokeWidth: 1.1,
        shape: p('M 98 62 Q 112 48 128 56 Q 142 50 148 66 Q 146 82 128 84 Q 104 86 98 62 Z'),
      },

      /* Right framing white birch trunk & overhanging canopy */
      {
        id: 'birch-trunk',
        label: 'Береза справа',
        strokeWidth: 1.35,
        shape: p('M 378 0 L 392 0 C 386 64 380 134 374 206 L 362 206 C 368 136 374 64 378 0 Z'),
      },
      {
        id: 'birch-branch',
        label: 'Гілка справа',
        strokeWidth: 1.45,
        shape: p(
          'M 340 0 L 352 0 C 360 16 376 28 400 32 L 400 44 C 378 40 364 34 352 24 C 344 30 336 34 328 38 C 334 26 338 14 340 0 Z'
        ),
      },
      {
        id: 'birch-canopy-1',
        label: 'Листя берези',
        strokeWidth: 1.15,
        shape: p(
          'M 272 0 L 400 0 L 400 72 Q 382 78 368 62 Q 350 68 338 52 Q 320 56 308 38 Q 290 42 280 24 Q 266 18 272 0 Z'
        ),
      },
      {
        id: 'birch-canopy-2',
        label: 'Гілка з листям',
        strokeWidth: 1.1,
        shape: p('M 308 66 Q 320 52 336 58 Q 352 50 362 66 Q 354 84 334 80 Q 312 84 308 66 Z'),
      },

      /* Distant sunlit rolling meadow hill */
      {
        id: 'hill-far',
        label: 'Сонячний пагорб',
        strokeWidth: 1.1,
        shape: p('M 230 222 C 282 204 342 184 400 176 L 400 256 L 230 256 Z'),
      },

      /* --- 2. MEADOW & WINDING STEPPING-STONE PATH --- */
      {
        id: 'meadow-main',
        label: 'Квітуча галявина',
        strokeWidth: 1.25,
        shape: p('M 0 218 L 400 202 L 400 400 L 0 400 Z'),
      },
      {
        id: 'path-dirt',
        label: 'Стежка до ганку',
        strokeWidth: 1.25,
        shape: p(
          'M 206 276 L 258 276 C 254 306 228 334 212 362 C 218 378 244 390 278 400 L 106 400 C 102 374 114 348 142 330 C 172 312 198 296 206 276 Z'
        ),
      },

      /* --- 3. CHIMNEY & SMOKE --- */
      {
        id: 'smoke-plume',
        label: 'Димок із комина',
        strokeWidth: 0.95,
        shape: p('M 84 58 Q 76 44 86 30 Q 86 14 96 0 L 116 0 Q 112 18 104 32 Q 100 48 94 58 Z'),
      },
      { id: 'chimney-pot-1', label: 'Труба комина', strokeWidth: 1.1, shape: p('M 81 58 L 89 58 L 89 72 L 81 72 Z') },
      { id: 'chimney-pot-2', label: 'Труба комина', strokeWidth: 1.1, shape: p('M 91 60 L 98 60 L 98 72 L 91 72 Z') },
      { id: 'chimney-cap', label: 'Шапка комина', strokeWidth: 1.35, shape: p('M 74 72 L 104 70 L 104 78 L 74 80 Z') },
      { id: 'chimney-body', label: 'Кам’яний комин', strokeWidth: 1.55, shape: p('M 77 79 L 101 77 L 104 134 L 78 138 Z') },

      /* --- 4. HALF-TIMBERED THATCHED COTTAGE --- */
      /* Left receding plaster wall + stone plinth */
      { id: 'wall-side', label: 'Бічна стіна', strokeWidth: 1.8, shape: p('M 46 172 L 106 164 L 106 282 L 46 266 Z') },
      { id: 'stone-wall-l', label: 'Кам’яний цоколь', strokeWidth: 1.45, shape: p('M 46 244 L 106 254 L 106 282 L 46 266 Z') },

      /* Side window with wooden shutters & flower box */
      { id: 'win-s-frame', label: 'Рама вікна', strokeWidth: 1.25, shape: p('M 60 198 L 78 196 L 78 232 L 60 232 Z') },
      { id: 'win-s-pane', label: 'Шибка', strokeWidth: 0.85, shape: p('M 62 201 L 76 199 L 76 229 L 62 229 Z') },
      { id: 'shutter-s-l', label: 'Віконниця', strokeWidth: 1.05, shape: p('M 52 199 L 60 198 L 60 232 L 52 231 Z') },
      { id: 'shutter-s-r', label: 'Віконниця', strokeWidth: 1.05, shape: p('M 78 196 L 85 196 L 85 231 L 78 232 Z') },
      { id: 'box-s-leaves', label: 'Зелень у ящику', strokeWidth: 0.9, shape: p('M 54 228 Q 58 220 66 224 Q 72 218 80 226 L 80 234 L 54 234 Z') },
      { id: 'box-s-bloom-1', label: 'Квіти', strokeWidth: 0.8, shape: c(61, 226, 2.8) },
      { id: 'box-s-bloom-2', label: 'Квіти', strokeWidth: 0.8, shape: c(68, 224, 2.8) },
      { id: 'box-s-bloom-3', label: 'Квіти', strokeWidth: 0.8, shape: c(74, 227, 2.6) },
      { id: 'box-side', label: 'Ящик для квітів', strokeWidth: 1.05, shape: p('M 55 232 L 80 232 L 79 240 L 56 239 Z') },

      /* Front gable plaster wall + stone plinth */
      { id: 'wall-front', label: 'Передня стіна хатинки', strokeWidth: 2.0, shape: p('M 102 152 L 166 78 L 236 164 L 236 286 L 102 284 Z') },
      { id: 'stone-wall-f', label: 'Кам’яний фундамент', strokeWidth: 1.5, shape: p('M 102 254 L 188 258 L 188 286 L 102 284 Z') },

      /* Half-timbering framing beams on front & side walls */
      { id: 'timber-side-v', label: 'Дерев’яна балка', strokeWidth: 1.15, shape: p('M 46 172 L 52 171 L 52 245 L 46 244 Z') },
      { id: 'timber-side-top', label: 'Дерев’яна балка', strokeWidth: 1.1, shape: p('M 46 241 L 106 250 L 106 256 L 46 246 Z') },
      { id: 'timber-corner-l', label: 'Кутова балка', strokeWidth: 1.25, shape: p('M 100 156 L 107 156 L 107 256 L 100 256 Z') },
      { id: 'timber-mid-h', label: 'Поперечна балка', strokeWidth: 1.2, shape: p('M 102 164 L 228 164 L 228 171 L 102 171 Z') },
      { id: 'timber-up-h', label: 'Поперечна балка', strokeWidth: 1.15, shape: p('M 124 128 L 204 128 L 204 134 L 124 134 Z') },
      { id: 'timber-low-h', label: 'Балка цоколю', strokeWidth: 1.2, shape: p('M 102 251 L 188 255 L 188 261 L 102 257 Z') },
      { id: 'timber-gable-l', label: 'Балка фронтону', strokeWidth: 1.15, shape: p('M 128 128 L 135 128 L 160 88 L 154 85 Z') },
      { id: 'timber-gable-r', label: 'Балка фронтону', strokeWidth: 1.15, shape: p('M 194 128 L 201 128 L 176 85 L 170 88 Z') },
      { id: 'timber-f-v1', label: 'Дерев’яна балка', strokeWidth: 1.15, shape: p('M 122 171 L 128 171 L 128 254 L 122 254 Z') },
      { id: 'timber-f-v2', label: 'Дерев’яна балка', strokeWidth: 1.15, shape: p('M 168 171 L 174 171 L 174 256 L 168 256 Z') },

      /* Upper gable window, shutters & red geranium box */
      { id: 'win-up-frame', label: 'Рама верхнього вікна', strokeWidth: 1.35, shape: r(154, 114, 28, 30, 1) },
      { id: 'win-up-pane-1', label: 'Шибка', strokeWidth: 0.85, shape: r(157, 117, 10, 22, 0.5) },
      { id: 'win-up-pane-2', label: 'Шибка', strokeWidth: 0.85, shape: r(169, 117, 10, 22, 0.5) },
      { id: 'shutter-up-l', label: 'Віконниця', strokeWidth: 1.15, shape: r(142, 114, 12, 29, 1) },
      { id: 'shutter-up-r', label: 'Віконниця', strokeWidth: 1.15, shape: r(182, 114, 12, 29, 1) },
      {
        id: 'box-up-leaves',
        label: 'Листя у ящику',
        strokeWidth: 0.95,
        shape: p('M 142 142 Q 148 134 156 138 Q 166 132 176 138 Q 186 134 192 142 Q 194 150 184 152 Q 174 156 164 152 Q 152 156 142 150 Z'),
      },
      { id: 'box-up-bloom-1', label: 'Червона квітка', strokeWidth: 0.8, shape: c(153, 140, 3.0) },
      { id: 'box-up-bloom-2', label: 'Червона квітка', strokeWidth: 0.8, shape: c(162, 138, 3.2) },
      { id: 'box-up-bloom-3', label: 'Червона квітка', strokeWidth: 0.8, shape: c(172, 139, 3.2) },
      { id: 'box-up-bloom-4', label: 'Червона квітка', strokeWidth: 0.8, shape: c(181, 141, 2.8) },
      { id: 'box-up', label: 'Ящик для квітів', strokeWidth: 1.1, shape: p('M 145 144 L 190 144 L 188 153 L 147 153 Z') },

      /* Lower front window, wooden shutters & flower box */
      { id: 'win-f-frame', label: 'Рама вікна', strokeWidth: 1.45, shape: r(132, 198, 32, 34, 1) },
      { id: 'win-f-pane-1', label: 'Шибка', strokeWidth: 0.9, shape: r(135, 201, 12, 27, 0.5) },
      { id: 'win-f-pane-2', label: 'Шибка', strokeWidth: 0.9, shape: r(149, 201, 12, 27, 0.5) },
      { id: 'shutter-f-l', label: 'Віконниця', strokeWidth: 1.2, shape: r(118, 198, 14, 34, 1) },
      { id: 'shutter-f-r', label: 'Віконниця', strokeWidth: 1.2, shape: r(164, 198, 14, 34, 1) },
      {
        id: 'box-f-leaves',
        label: 'Листя у ящику',
        strokeWidth: 0.95,
        shape: p('M 122 230 Q 130 220 140 226 Q 148 218 158 226 Q 168 220 174 230 Q 174 240 162 242 Q 148 246 134 242 Q 120 240 122 230 Z'),
      },
      { id: 'box-f-bloom-1', label: 'Червона квітка', strokeWidth: 0.8, shape: c(134, 228, 3.2) },
      { id: 'box-f-bloom-2', label: 'Червона квітка', strokeWidth: 0.8, shape: c(144, 226, 3.4) },
      { id: 'box-f-bloom-3', label: 'Червона квітка', strokeWidth: 0.8, shape: c(154, 227, 3.2) },
      { id: 'box-f-bloom-4', label: 'Червона квітка', strokeWidth: 0.8, shape: c(163, 229, 3.0) },
      { id: 'box-f', label: 'Ящик для квітів', strokeWidth: 1.15, shape: p('M 124 233 L 172 233 L 170 244 L 126 244 Z') },

      /* Solid golden thatched roof sloping steeply both sides (zero sky gaps) */
      {
        id: 'roof-l-slope',
        label: 'Солом’яний дах',
        strokeWidth: 2.15,
        shape: p('M 20 184 C 48 140 88 94 164 56 L 174 68 L 106 168 L 46 184 Q 32 192 20 184 Z'),
      },
      {
        id: 'roof-r-slope',
        label: 'Солом’яний дах',
        strokeWidth: 2.0,
        shape: p('M 164 56 L 174 58 C 216 96 248 134 274 172 Q 264 184 252 178 L 226 172 L 166 72 Z'),
      },
      {
        id: 'thatch-front-l',
        label: 'Схил стріхи',
        strokeWidth: 1.85,
        shape: p('M 94 166 C 118 128 142 94 164 56 L 170 72 C 148 106 126 138 108 172 Q 98 174 94 166 Z'),
      },
      {
        id: 'thatch-front-r',
        label: 'Схил стріхи',
        strokeWidth: 1.85,
        shape: p('M 164 56 L 172 56 C 194 94 218 128 242 168 Q 236 176 226 172 C 206 138 186 106 168 72 Z'),
      },

      /* Climbing pink roses hugging the left corner beam & lower thatch edge */
      {
        id: 'rose-leaves-1',
        label: 'Листя троянд',
        strokeWidth: 0.9,
        shape: p('M 84 242 Q 78 232 88 228 Q 92 218 102 222 Q 112 224 108 236 Q 100 248 84 242 Z'),
      },
      {
        id: 'rose-leaves-2',
        label: 'Листя троянд',
        strokeWidth: 0.9,
        shape: p('M 88 212 Q 84 200 94 196 Q 102 186 112 194 Q 122 192 120 204 Q 114 216 98 214 Z'),
      },
      {
        id: 'rose-leaves-3',
        label: 'Листя троянд',
        strokeWidth: 0.9,
        shape: p('M 102 182 Q 98 170 110 166 Q 118 158 128 166 Q 140 164 140 176 Q 130 186 112 184 Z'),
      },
      { id: 'rose-bloom-1', label: 'Троянда', strokeWidth: 0.85, shape: c(92, 236, 4.0) },
      { id: 'rose-bloom-2', label: 'Троянда', strokeWidth: 0.85, shape: c(102, 226, 3.8) },
      { id: 'rose-bloom-3', label: 'Троянда', strokeWidth: 0.85, shape: c(94, 204, 4.0) },
      { id: 'rose-bloom-4', label: 'Троянда', strokeWidth: 0.85, shape: c(109, 198, 4.2) },
      { id: 'rose-bloom-5', label: 'Троянда', strokeWidth: 0.85, shape: c(116, 174, 3.8) },
      { id: 'rose-bloom-6', label: 'Троянда', strokeWidth: 0.85, shape: c(131, 171, 3.6) },
      { id: 'rose-bloom-7', label: 'Троянда', strokeWidth: 0.85, shape: c(109, 168, 3.4) },

      /* --- 5. THATCHED FRONT PORCH, ARCHED DOOR, LANTERN & PROPS --- */
      { id: 'porch-interior', label: 'Стіна всередині ганку', strokeWidth: 1.5, shape: p('M 188 194 L 246 194 L 246 278 L 188 278 Z') },
      {
        id: 'door-frame',
        label: 'Дверна арка',
        strokeWidth: 1.5,
        shape: p('M 200 274 L 200 214 Q 216 196 232 214 L 232 274 Z'),
      },
      {
        id: 'door-main',
        label: 'Дерев’яні двері',
        strokeWidth: 1.45,
        shape: p('M 204 274 L 204 218 Q 216 202 228 218 L 228 274 Z'),
      },
      { id: 'door-win-pane', label: 'Віконце дверей', strokeWidth: 0.85, shape: p('M 212 222 L 220 222 L 220 236 L 212 236 Z') },

      /* Porch side railings & carved timber posts */
      { id: 'porch-rail-l', label: 'Бильця ганку', strokeWidth: 1.15, shape: p('M 188 248 L 200 248 L 200 274 L 188 274 Z') },
      { id: 'porch-rail-r', label: 'Бильця ганку', strokeWidth: 1.15, shape: p('M 232 248 L 248 248 L 248 274 L 232 274 Z') },
      { id: 'porch-post-l', label: 'Стовп ганку', strokeWidth: 1.5, shape: p('M 182 198 L 190 198 L 190 278 L 182 278 Z') },
      { id: 'porch-post-r', label: 'Стовп ганку', strokeWidth: 1.5, shape: p('M 244 198 L 252 198 L 252 278 L 244 278 Z') },

      /* Half-timbered porch gable & thatched canopy */
      { id: 'porch-gable', label: 'Фронтон ганку', strokeWidth: 1.7, shape: p('M 182 196 L 218 158 L 254 196 Z') },
      { id: 'porch-beam-h', label: 'Балка ганку', strokeWidth: 1.3, shape: p('M 178 192 L 258 192 L 258 200 L 178 200 Z') },
      { id: 'timber-porch-c', label: 'Балка фронтону', strokeWidth: 1.1, shape: p('M 215 162 L 221 162 L 221 192 L 215 192 Z') },
      { id: 'timber-porch-l', label: 'Балка фронтону', strokeWidth: 1.05, shape: p('M 196 178 L 216 191 L 211 194 L 191 181 Z') },
      { id: 'timber-porch-r', label: 'Балка фронтону', strokeWidth: 1.05, shape: p('M 240 178 L 220 191 L 225 194 L 245 181 Z') },
      {
        id: 'porch-roof-l',
        label: 'Дашок ганку',
        strokeWidth: 1.85,
        shape: p('M 170 192 C 186 174 202 158 218 144 L 220 158 C 204 172 190 186 178 200 Z'),
      },
      {
        id: 'porch-roof-r',
        label: 'Дашок ганку',
        strokeWidth: 1.85,
        shape: p('M 218 144 C 234 158 250 174 266 192 L 256 200 C 244 186 232 172 218 158 Z'),
      },

      /* Hanging wrought-iron lantern on left wall */
      { id: 'lantern-cap', label: 'Дашок ліхтарика', strokeWidth: 1.05, shape: p('M 174 218 L 180 212 L 186 218 Z') },
      { id: 'lantern-glass', label: 'Світло ліхтарика', strokeWidth: 0.95, shape: p('M 176 218 L 184 218 L 183 228 L 177 228 Z') },
      { id: 'lantern-base', label: 'Дно ліхтарика', strokeWidth: 0.9, shape: p('M 177 228 L 183 228 L 181 232 L 179 232 Z') },

      /* Doorstep, welcome mat, potted plants, watering can & basket */
      { id: 'doorstep', label: 'Поріг ганку', strokeWidth: 1.35, shape: p('M 186 272 L 256 272 L 256 280 L 186 280 Z') },
      { id: 'welcome-mat', label: 'Килимок', strokeWidth: 1.15, shape: p('M 210 278 L 256 278 L 260 288 L 204 288 Z') },

      { id: 'pot-l-leaves', label: 'Квіти в горщику', strokeWidth: 0.9, shape: p('M 178 274 Q 176 264 184 266 Q 190 258 196 266 Q 204 264 200 274 Z') },
      { id: 'pot-l-bloom', label: 'Квіточка', strokeWidth: 0.8, shape: c(190, 266, 3.0) },
      { id: 'pot-l', label: 'Горщик', strokeWidth: 1.15, shape: p('M 182 276 L 198 276 L 196 290 L 184 290 Z') },
      { id: 'pot-l-rim', label: 'Обідок горщика', strokeWidth: 1.0, shape: r(180, 273, 20, 4, 1) },

      { id: 'pot-r-leaves', label: 'Квіти в горщику', strokeWidth: 0.9, shape: p('M 232 262 Q 230 252 238 254 Q 244 248 250 256 Q 256 254 252 264 Z') },
      { id: 'pot-r-bloom', label: 'Квіточка', strokeWidth: 0.8, shape: c(242, 256, 2.8) },
      { id: 'pot-r', label: 'Горщик', strokeWidth: 1.1, shape: p('M 235 264 L 249 264 L 247 276 L 237 276 Z') },
      { id: 'pot-r-rim', label: 'Обідок горщика', strokeWidth: 0.95, shape: r(233, 261, 18, 3.5, 1) },

      /* Cute blue-grey watering can on grass left of steps */
      { id: 'watering-can-spout', label: 'Носик лійки', strokeWidth: 1.05, shape: p('M 156 286 L 144 274 L 147 271 L 158 282 Z') },
      { id: 'watering-can-body', label: 'Лійка', strokeWidth: 1.2, shape: p('M 155 276 L 171 276 L 173 292 L 153 292 Z') },

      /* Wicker basket resting beside porch right */
      { id: 'basket-body', label: 'Кошик', strokeWidth: 1.15, shape: p('M 252 270 Q 252 284 263 284 Q 274 284 274 270 Z') },

      /* --- 6. STEPPING STONES --- */
      { id: 'step-stone-1', label: 'Камінець', strokeWidth: 0.95, shape: e(222, 294, 8, 2.8) },
      { id: 'step-stone-2', label: 'Камінець', strokeWidth: 0.95, shape: e(238, 296, 8.5, 3.0) },
      { id: 'step-stone-3', label: 'Камінець', strokeWidth: 0.95, shape: e(216, 304, 10, 3.2) },
      { id: 'step-stone-4', label: 'Камінець', strokeWidth: 0.95, shape: e(233, 308, 9.5, 3.2) },
      { id: 'step-stone-5', label: 'Камінець', strokeWidth: 1.0, shape: e(206, 318, 11, 3.5) },
      { id: 'step-stone-6', label: 'Камінець', strokeWidth: 1.0, shape: e(222, 326, 10, 3.4) },
      { id: 'step-stone-7', label: 'Камінець', strokeWidth: 1.0, shape: e(186, 336, 12, 3.8) },
      { id: 'step-stone-8', label: 'Камінець', strokeWidth: 1.0, shape: e(166, 354, 13, 4.0) },
      { id: 'step-stone-9', label: 'Камінець', strokeWidth: 1.05, shape: e(194, 372, 13, 4.2) },
      { id: 'step-stone-10', label: 'Камінець', strokeWidth: 1.1, shape: e(158, 386, 14, 4.5) },
      { id: 'step-stone-11', label: 'Камінець', strokeWidth: 1.05, shape: e(228, 390, 12, 4.0) },

      /* --- 7. GARDEN BORDERS, HYDRANGEAS, FOXGLOVES, LUPINES & DAISIES --- */
      /* Left hydrangea bush, yellow shrub & soft lavender clump */
      { id: 'hydrangea-bush', label: 'Кущ гортензії', strokeWidth: 1.15, shape: p('M 0 228 Q 28 224 46 244 Q 68 248 74 274 L 0 284 Z') },
      { id: 'hydrangea-1', label: 'Гортензія', strokeWidth: 0.9, shape: p('M 12 248 Q 10 238 20 238 Q 28 234 30 244 Q 34 252 24 256 Q 14 258 12 248 Z') },
      { id: 'hydrangea-2', label: 'Гортензія', strokeWidth: 0.9, shape: p('M 34 246 Q 34 236 42 238 Q 50 236 52 246 Q 52 256 42 256 Q 34 256 34 246 Z') },
      { id: 'hydrangea-3', label: 'Гортензія', strokeWidth: 0.9, shape: p('M 26 266 Q 24 258 34 256 Q 42 256 44 266 Q 42 276 34 274 Q 24 276 26 266 Z') },
      { id: 'hydrangea-4', label: 'Гортензія', strokeWidth: 0.9, shape: p('M 48 264 Q 48 256 56 256 Q 64 256 64 264 Q 64 272 56 272 Q 48 272 48 264 Z') },
      { id: 'bush-yellow-l', label: 'Кущик із квітами', strokeWidth: 1.05, shape: p('M 54 274 Q 66 258 82 268 Q 92 268 88 286 L 54 286 Z') },
      {
        id: 'lavender-clump',
        label: 'Лаванда',
        strokeWidth: 0.9,
        shape: p('M 88 290 Q 82 274 88 266 Q 94 274 92 286 Q 96 262 100 258 Q 104 262 102 286 Q 106 262 110 262 Q 114 268 110 286 Q 116 268 120 272 Q 122 280 118 290 Z'),
      },

      /* Left foreground tiered foxgloves & lupines */
      {
        id: 'foxglove-l-1',
        label: 'Наперстянка',
        strokeWidth: 0.9,
        shape: p('M 14 316 Q 10 310 14 304 Q 8 298 14 292 Q 10 286 16 278 Q 22 286 18 292 Q 24 298 18 304 Q 22 310 18 316 Z'),
      },
      {
        id: 'foxglove-l-2',
        label: 'Наперстянка',
        strokeWidth: 0.9,
        shape: p('M 30 326 Q 26 320 30 314 Q 24 308 30 302 Q 26 296 32 286 Q 38 296 34 302 Q 40 308 34 314 Q 38 320 34 326 Z'),
      },
      {
        id: 'lupine-l-1',
        label: 'Люпин',
        strokeWidth: 0.9,
        shape: p('M 54 322 Q 48 314 52 306 Q 48 298 54 290 Q 52 282 58 272 Q 64 282 62 290 Q 68 298 64 306 Q 68 314 62 322 Z'),
      },

      /* Mid-right foxglove near porch & far-right lupines (clear of deer!) */
      {
        id: 'foxglove-r-1',
        label: 'Рожева квітка',
        strokeWidth: 0.9,
        shape: p('M 260 258 Q 254 250 258 242 Q 254 234 260 226 Q 258 218 264 210 Q 270 218 268 226 Q 274 234 270 242 Q 274 250 268 258 Z'),
      },
      {
        id: 'lupine-r-1',
        label: 'Рожевий люпин',
        strokeWidth: 0.9,
        shape: p('M 342 266 Q 336 258 340 250 Q 336 242 342 234 Q 340 224 346 218 Q 352 224 350 234 Q 356 242 352 250 Q 356 258 350 266 Z'),
      },
      {
        id: 'lupine-r-2',
        label: 'Блакитний люпин',
        strokeWidth: 0.9,
        shape: p('M 362 264 Q 356 254 360 246 Q 356 236 362 228 Q 360 218 366 208 Q 372 218 370 228 Q 376 236 372 246 Q 376 254 370 264 Z'),
      },
      {
        id: 'lupine-r-3',
        label: 'Блакитний люпин',
        strokeWidth: 0.9,
        shape: p('M 382 262 Q 376 252 380 244 Q 376 234 382 226 Q 380 216 386 206 Q 392 216 390 226 Q 396 234 392 244 Q 396 252 390 262 Z'),
      },

      /* Foreground leafy garden beds */
      {
        id: 'bush-r-mid',
        label: 'Кущик справа',
        strokeWidth: 1.05,
        shape: p('M 352 344 Q 346 296 360 278 Q 374 264 388 268 Q 396 258 400 266 L 400 344 Z'),
      },
      {
        id: 'bush-fg-l',
        label: 'Квіткова зелень',
        strokeWidth: 1.1,
        shape: p('M 0 330 Q 28 320 50 342 Q 76 348 88 378 Q 104 382 108 400 L 0 400 Z'),
      },
      {
        id: 'bush-fg-r',
        label: 'Квіткова зелень',
        strokeWidth: 1.1,
        shape: p('M 272 400 Q 288 372 316 364 Q 344 338 368 334 Q 388 310 400 302 L 400 400 Z'),
      },

      /* Foreground scalloped white daisies framing left & right corners */
      { id: 'daisy-1-petal', label: 'Ромашка', strokeWidth: 0.85, shape: p('M 10 347 Q 13 339 18 343 Q 24 341 22 348 Q 26 354 20 355 Q 17 361 12 356 Q 6 355 10 347 Z') },
      { id: 'daisy-1-center', label: 'Серединка ромашки', strokeWidth: 0.7, shape: c(16, 350, 2.5) },
      { id: 'daisy-2-petal', label: 'Ромашка', strokeWidth: 0.85, shape: p('M 32 363 Q 35 355 40 359 Q 46 357 44 364 Q 48 370 42 371 Q 39 377 34 372 Q 28 371 32 363 Z') },
      { id: 'daisy-2-center', label: 'Серединка ромашки', strokeWidth: 0.7, shape: c(38, 366, 2.5) },
      { id: 'daisy-3-petal', label: 'Ромашка', strokeWidth: 0.85, shape: p('M 62 355 Q 65 347 70 351 Q 76 349 74 356 Q 78 362 72 363 Q 69 369 64 364 Q 58 363 62 355 Z') },
      { id: 'daisy-3-center', label: 'Серединка ромашки', strokeWidth: 0.7, shape: c(68, 358, 2.4) },
      { id: 'daisy-4-petal', label: 'Ромашка', strokeWidth: 0.85, shape: p('M 78 379 Q 81 371 86 375 Q 92 373 90 380 Q 94 386 88 387 Q 85 393 80 388 Q 74 387 78 379 Z') },
      { id: 'daisy-4-center', label: 'Серединка ромашки', strokeWidth: 0.7, shape: c(84, 382, 2.4) },

      { id: 'daisy-5-petal', label: 'Ромашка', strokeWidth: 0.85, shape: p('M 280 333 Q 283 325 288 329 Q 294 327 292 334 Q 296 340 290 341 Q 287 347 282 342 Q 276 341 280 333 Z') },
      { id: 'daisy-5-center', label: 'Серединка ромашки', strokeWidth: 0.7, shape: c(286, 336, 2.3) },
      { id: 'daisy-6-petal', label: 'Ромашка', strokeWidth: 0.85, shape: p('M 312 341 Q 315 333 320 337 Q 326 335 324 342 Q 328 348 322 349 Q 319 355 314 350 Q 308 349 312 341 Z') },
      { id: 'daisy-6-center', label: 'Серединка ромашки', strokeWidth: 0.7, shape: c(318, 344, 2.4) },
      { id: 'daisy-7-petal', label: 'Ромашка', strokeWidth: 0.85, shape: p('M 340 325 Q 343 317 348 321 Q 354 319 352 326 Q 356 332 350 333 Q 347 339 342 334 Q 336 333 340 325 Z') },
      { id: 'daisy-7-center', label: 'Серединка ромашки', strokeWidth: 0.7, shape: c(346, 328, 2.3) },
      { id: 'daisy-8-petal', label: 'Ромашка', strokeWidth: 0.85, shape: p('M 368 353 Q 371 345 376 349 Q 382 347 380 354 Q 384 360 378 361 Q 375 367 370 362 Q 364 361 368 353 Z') },
      { id: 'daisy-8-center', label: 'Серединка ромашки', strokeWidth: 0.7, shape: c(374, 356, 2.4) },
      { id: 'daisy-9-petal', label: 'Ромашка', strokeWidth: 0.85, shape: p('M 332 373 Q 335 365 340 369 Q 346 367 344 374 Q 348 380 342 381 Q 339 387 334 382 Q 328 381 332 373 Z') },
      { id: 'daisy-9-center', label: 'Серединка ромашки', strokeWidth: 0.7, shape: c(338, 376, 2.4) },
      { id: 'daisy-10-petal', label: 'Ромашка', strokeWidth: 0.85, shape: p('M 300 383 Q 303 375 308 379 Q 314 377 312 384 Q 316 390 310 391 Q 307 397 302 392 Q 296 391 300 383 Z') },
      { id: 'daisy-10-center', label: 'Серединка ромашки', strokeWidth: 0.7, shape: c(306, 386, 2.3) },

      /* Soft scalloped pink & yellow blossoms in bottom corners */
      { id: 'flower-pink-l', label: 'Рожева квітка', strokeWidth: 0.85, shape: p('M 48 379 Q 51 371 56 375 Q 62 373 60 380 Q 64 386 58 387 Q 55 393 50 388 Q 44 387 48 379 Z') },
      { id: 'flower-pink-r1', label: 'Рожева квітка', strokeWidth: 0.85, shape: p('M 358 379 Q 361 371 366 375 Q 372 373 370 380 Q 374 386 368 387 Q 365 393 360 388 Q 354 387 358 379 Z') },
      { id: 'flower-pink-r2', label: 'Рожева квітка', strokeWidth: 0.85, shape: p('M 382 369 Q 385 361 390 365 Q 396 363 394 370 Q 398 376 392 377 Q 389 383 384 378 Q 378 377 382 369 Z') },
      { id: 'flower-yel-r', label: 'Жовта квітка', strokeWidth: 0.8, shape: p('M 274 365 Q 277 357 282 361 Q 288 359 286 366 Q 290 372 284 373 Q 281 379 276 374 Q 270 373 274 365 Z') },
    ],
    details: [
      /* Oak bark texture */
      {
        shape: p('M 24 20 Q 28 84 22 146 M 32 150 Q 26 184 24 218 M 44 114 Q 62 96 80 84'),
        strokeWidth: 0.95,
        opacity: 0.34,
        afterRegionId: 'tree-l-trunk',
        clipToRegion: true,
      },
      /* Characteristic dark horizontal birch bark dashes */
      {
        shape: p(
          'M 378 24 L 386 24 M 374 52 L 383 52 M 373 84 L 382 84 M 369 116 L 378 116 M 366 146 L 375 146 M 364 176 L 372 176'
        ),
        strokeWidth: 1.5,
        opacity: 0.72,
        afterRegionId: 'birch-trunk',
        clipToRegion: true,
      },
      /* Chimney stonework courses */
      {
        shape: p('M 78 90 L 102 88 M 78 102 L 102 100 M 78 114 L 103 112 M 78 126 L 103 124 M 90 78 L 90 90 M 85 90 L 85 102 M 94 102 L 94 114 M 87 114 L 87 126'),
        strokeWidth: 0.85,
        opacity: 0.44,
        afterRegionId: 'chimney-body',
        clipToRegion: true,
      },
      /* Stone plinth masonry courses on side & front foundation */
      {
        shape: p('M 48 256 L 104 264 M 48 266 L 104 274 M 68 248 L 68 260 M 88 260 L 88 272'),
        strokeWidth: 0.85,
        opacity: 0.42,
        afterRegionId: 'stone-wall-l',
        clipToRegion: true,
      },
      {
        shape: p('M 104 266 L 186 270 M 104 276 L 186 280 M 126 256 L 126 266 M 156 258 L 156 268 M 118 266 L 118 276 M 146 268 L 146 278 M 172 269 L 172 279'),
        strokeWidth: 0.85,
        opacity: 0.42,
        afterRegionId: 'stone-wall-f',
        clipToRegion: true,
      },
      /* Golden thatched roof straw strokes */
      {
        shape: p(
          'M 148 70 Q 108 116 64 166 M 156 80 Q 118 126 78 172 M 136 66 Q 92 110 42 168 M 118 82 Q 80 120 34 176'
        ),
        strokeWidth: 0.9,
        opacity: 0.36,
        afterRegionId: 'roof-l-slope',
        clipToRegion: true,
      },
      {
        shape: p(
          'M 176 66 Q 214 106 250 156 M 186 78 Q 222 116 258 164 M 198 102 Q 228 134 256 172'
        ),
        strokeWidth: 0.9,
        opacity: 0.36,
        afterRegionId: 'roof-r-slope',
        clipToRegion: true,
      },
      {
        shape: p('M 186 184 Q 198 168 214 152 M 194 188 Q 206 174 218 160'),
        strokeWidth: 0.85,
        opacity: 0.36,
        afterRegionId: 'porch-roof-l',
        clipToRegion: true,
      },
      {
        shape: p('M 224 152 Q 240 168 252 184 M 220 160 Q 232 174 244 188'),
        strokeWidth: 0.85,
        opacity: 0.36,
        afterRegionId: 'porch-roof-r',
        clipToRegion: true,
      },
      /* Diamond leadlight mullions inside cottage windows */
      {
        shape: p('M 62 212 L 72 200 M 62 226 L 76 210 M 64 200 L 76 214 M 62 214 L 74 228'),
        strokeWidth: 0.75,
        opacity: 0.62,
        afterRegionId: 'win-s-pane',
        clipToRegion: true,
      },
      {
        shape: p('M 157 128 L 166 117 M 158 139 L 167 127 M 158 118 L 167 129 M 157 128 L 166 139'),
        strokeWidth: 0.75,
        opacity: 0.62,
        afterRegionId: 'win-up-pane-1',
        clipToRegion: true,
      },
      {
        shape: p('M 169 128 L 178 117 M 170 139 L 179 127 M 170 118 L 179 129 M 169 128 L 178 139'),
        strokeWidth: 0.75,
        opacity: 0.62,
        afterRegionId: 'win-up-pane-2',
        clipToRegion: true,
      },
      {
        shape: p('M 135 212 L 146 201 M 135 224 L 147 211 M 137 201 L 147 212 M 135 213 L 146 226'),
        strokeWidth: 0.8,
        opacity: 0.62,
        afterRegionId: 'win-f-pane-1',
        clipToRegion: true,
      },
      {
        shape: p('M 149 212 L 160 201 M 149 224 L 161 211 M 151 201 L 161 212 M 149 213 L 160 226'),
        strokeWidth: 0.8,
        opacity: 0.62,
        afterRegionId: 'win-f-pane-2',
        clipToRegion: true,
      },
      /* Wooden shutter vertical planks & cute diamond cutouts */
      { shape: p('M 148 114 L 148 142 M 146 122 L 148 124 L 146 126 L 144 124 Z'), strokeWidth: 0.8, opacity: 0.45, afterRegionId: 'shutter-up-l', clipToRegion: true },
      { shape: p('M 188 114 L 188 142 M 188 122 L 190 124 L 188 126 L 186 124 Z'), strokeWidth: 0.8, opacity: 0.45, afterRegionId: 'shutter-up-r', clipToRegion: true },
      { shape: p('M 124 198 L 124 232 M 122 208 L 125 211 L 122 214 L 119 211 Z'), strokeWidth: 0.85, opacity: 0.45, afterRegionId: 'shutter-f-l', clipToRegion: true },
      { shape: p('M 171 198 L 171 232 M 171 208 L 174 211 L 171 214 L 168 211 Z'), strokeWidth: 0.85, opacity: 0.45, afterRegionId: 'shutter-f-r', clipToRegion: true },
      /* Arched door planks, window leadlight & handle */
      {
        shape: p('M 212 208 L 212 274 M 220 208 L 220 274 M 208 248 L 208.5 248'),
        strokeWidth: 0.85,
        opacity: 0.42,
        afterRegionId: 'door-main',
        clipToRegion: true,
      },
      {
        shape: p('M 212 229 L 220 229 M 216 222 L 216 236'),
        strokeWidth: 0.75,
        opacity: 0.65,
        afterRegionId: 'door-win-pane',
        clipToRegion: true,
      },
      /* Wrought-iron lantern wall bracket & central bar */
      { shape: p('M 176 208 Q 180 206 180 214'), strokeWidth: 1.25, opacity: 0.85, afterRegionId: 'wall-front' },
      { shape: p('M 180 218 L 180 228'), strokeWidth: 0.8, opacity: 0.6, afterRegionId: 'lantern-glass', clipToRegion: true },
      /* Delicate climbing rose stem curving gently along left wall corner */
      {
        shape: p('M 96 254 C 90 234 94 216 102 198 C 110 182 118 172 132 170'),
        strokeWidth: 1.15,
        opacity: 0.52,
        afterRegionId: 'rose-leaves-3',
      },
      /* Porch railing pickets */
      { shape: p('M 192 252 L 192 274 M 196 252 L 196 274'), strokeWidth: 0.85, opacity: 0.45, afterRegionId: 'porch-rail-l', clipToRegion: true },
      { shape: p('M 237 252 L 237 274 M 242 252 L 242 274'), strokeWidth: 0.85, opacity: 0.45, afterRegionId: 'porch-rail-r', clipToRegion: true },
      /* Watering can curved handle & wicker basket weave */
      { shape: p('M 157 276 Q 163 268 169 276 M 171 278 Q 178 282 172 288'), strokeWidth: 1.15, opacity: 0.82, afterRegionId: 'watering-can-body' },
      { shape: p('M 253 274 Q 263 277 273 274 M 255 279 Q 263 282 271 279 M 254 270 Q 263 256 272 270'), strokeWidth: 0.95, opacity: 0.65, afterRegionId: 'basket-body' },
      /* Welcome mat subtle inner border */
      { shape: p('M 212 281 L 254 281 L 256 285 L 208 285 Z'), strokeWidth: 0.75, opacity: 0.45, afterRegionId: 'welcome-mat' },
      /* Delicate green stems grounding the foxgloves and lupines */
      {
        shape: p('M 16 314 L 16 334 M 32 324 L 32 344 M 58 320 L 58 346 M 264 256 L 264 274 M 346 264 L 346 294 M 366 262 L 366 286 M 386 260 L 386 282'),
        strokeWidth: 1.25,
        opacity: 0.52,
        afterRegionId: 'meadow-main',
      },
      /* Two tiny fluttering honeybees above the sunlit meadow (clear of clouds) */
      {
        shape: p('M 304 82 Q 300 77 305 76 Q 308 79 306 82 M 310 82 Q 314 77 309 76 Q 306 79 308 82'),
        strokeWidth: 0.75,
        fill: '#ffffff',
        opacity: 0.9,
        afterRegionId: 'cloud-r',
      },
      {
        shape: e(307, 85, 3.6, 2.5),
        strokeWidth: 0.8,
        fill: '#f5d259',
        opacity: 0.95,
        afterRegionId: 'cloud-r',
      },
      {
        shape: p('M 320 107 Q 316 102 321 101 Q 324 104 322 107 M 326 107 Q 330 102 325 101 Q 322 104 324 107'),
        strokeWidth: 0.75,
        fill: '#ffffff',
        opacity: 0.9,
        afterRegionId: 'cloud-r',
      },
      {
        shape: e(323, 110, 3.6, 2.5),
        strokeWidth: 0.8,
        fill: '#f5d259',
        opacity: 0.95,
        afterRegionId: 'cloud-r',
      },
    ],
  },
];

export type ColoringStateMap = Partial<Record<string, Record<string, string>>>;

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

const HEX_COLOR_RE = /^#[0-9A-F]{6}$/;

export function loadCustomColors(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(COLORING_CUSTOM_COLORS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const unique: string[] = [];
    for (const item of parsed) {
      if (typeof item !== 'string') continue;
      const upper = item.trim().toUpperCase();
      if (HEX_COLOR_RE.test(upper) && !unique.includes(upper)) {
        unique.push(upper);
        if (unique.length >= MAX_CUSTOM_COLORS) break;
      }
    }
    return unique;
  } catch {
    return [];
  }
}

export function saveCustomColors(colors: ReadonlyArray<string>): void {
  if (typeof window === 'undefined') return;
  try {
    const normalized: string[] = [];
    for (const item of colors) {
      const upper = item.trim().toUpperCase();
      if (HEX_COLOR_RE.test(upper) && !normalized.includes(upper)) {
        normalized.push(upper);
        if (normalized.length >= MAX_CUSTOM_COLORS) break;
      }
    }
    window.localStorage.setItem(COLORING_CUSTOM_COLORS_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // ignore storage quota errors
  }
}

export function getAllColoringPages(): ColoringPageDefinition[] {
  return [...COLORING_PAGES, ...COTTAGE_COLORING_PAGES];
}

export function getAllColoringPageKeys(): string[] {
  return getAllColoringPages().map(getColoringPageKey);
}

export function getColoringPageByKey(pageKey: string): ColoringPageDefinition | null {
  return getAllColoringPages().find((p) => getColoringPageKey(p) === pageKey) ?? null;
}

export function normalizePurchasedColoringKeys(saved: unknown): string[] {
  if (!Array.isArray(saved)) return [];
  const valid = new Set(getAllColoringPageKeys());
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of saved) {
    if (typeof item === 'string' && valid.has(item) && !seen.has(item)) {
      seen.add(item);
      result.push(item);
    }
  }
  return result;
}

export interface PurchaseColoringResult {
  ok: boolean;
  reason?: 'not_found' | 'not_enough_stars';
  nextStars: number;
  nextPurchasedColoringKeys: string[];
}

export function tryPurchaseColoringPage(
  stars: number,
  purchasedColoringKeys: readonly string[],
  pageKey: string
): PurchaseColoringResult {
  const page = getColoringPageByKey(pageKey);
  if (!page) {
    return {
      ok: false,
      reason: 'not_found',
      nextStars: stars,
      nextPurchasedColoringKeys: [...purchasedColoringKeys],
    };
  }
  if (purchasedColoringKeys.includes(pageKey)) {
    return {
      ok: true,
      nextStars: stars,
      nextPurchasedColoringKeys: [...purchasedColoringKeys],
    };
  }
  const cost = getColoringStarCost(page);
  if (stars < cost) {
    return {
      ok: false,
      reason: 'not_enough_stars',
      nextStars: stars,
      nextPurchasedColoringKeys: [...purchasedColoringKeys],
    };
  }
  return {
    ok: true,
    nextStars: stars - cost,
    nextPurchasedColoringKeys: [...purchasedColoringKeys, pageKey],
  };
}

