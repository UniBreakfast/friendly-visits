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
    details: [
      // Soft warm-gray translucent volume shading (storybook depth, non-fillable)
      { shape: p('M 140 202 Q 200 222 259 200 L 258 209 Q 200 230 141 212 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.13 },
      { shape: p('M 142 232 Q 198 247 254 232 L 252 241 Q 198 256 144 242 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.12 },
      { shape: p('M 164 291 L 236 291 C 234 299 166 299 164 291 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.14 },
      { shape: e(200, 361, 62, 6.5), fill: '#6B594B', stroke: 'none', opacity: 0.14 },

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

      // Soft cozy wool knit braids (gentle curved V-stitches — warm & uncluttered)
      {
        shape: p(
          'M 146 207 Q 150 212 154 208 M 160 210 Q 165 215 169 211 M 176 213 Q 181 218 186 214 M 193 214 Q 198 219 203 214 M 210 213 Q 215 218 220 212 M 244 207 Q 248 211 253 206'
        ),
        strokeWidth: 1.5,
        opacity: 0.45,
      },
      {
        shape: p(
          'M 148 224 Q 153 220 158 225 M 165 227 Q 170 223 175 228 M 182 229 Q 187 225 192 230 M 199 230 Q 204 226 209 230 M 216 228 Q 221 224 226 228'
        ),
        strokeWidth: 1.5,
        opacity: 0.45,
      },
      {
        shape: p('M 255 218 Q 261 221 260 227 M 266 227 Q 272 230 271 236 M 277 237 Q 283 240 282 246'),
        strokeWidth: 1.5,
        opacity: 0.45,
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
    details: [
      // Soft warm-gray translucent volume shading (storybook depth, non-fillable)
      { shape: p('M 144 156 Q 198 176 254 156 L 254 166 Q 198 184 143 166 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.13 },
      { shape: p('M 136 172 Q 194 202 255 174 L 254 184 Q 194 210 135 182 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.12 },
      { shape: p('M 122 276 Q 200 291 274 274 L 272 285 Q 200 301 124 287 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.13 },
      { shape: p('M 204 238 C 218 249 248 249 264 238 C 258 250 218 252 204 238 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.14 },
      { shape: e(200, 357, 72, 6.5), fill: '#6B594B', stroke: 'none', opacity: 0.14 },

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

      // Cozy vest textures: gentle collar ribs, bottom hem ribs, soft curved knit braids
      {
        shape: p('M 146 158 L 148 173 M 157 166 L 158 181 M 170 173 L 170 187 M 242 174 L 244 161 M 252 168 L 254 155'),
        strokeWidth: 1.3,
        opacity: 0.4,
      },
      {
        shape: p(
          'M 129 266 L 129 278 M 145 270 L 145 281 M 161 272 L 161 283 M 177 273 L 177 284 M 193 273 L 193 285 M 209 273 L 209 285 M 248 270 L 248 281 M 263 267 L 263 278'
        ),
        strokeWidth: 1.3,
        opacity: 0.4,
      },
      {
        shape: p(
          'M 136 250 Q 141 256 146 250 M 136 258 Q 141 264 146 258 M 168 252 Q 173 258 178 252 M 168 260 Q 173 266 178 260 M 198 253 Q 203 259 208 253 M 198 261 Q 203 267 208 261 M 250 250 Q 255 256 260 250 M 250 258 Q 255 264 260 258'
        ),
        strokeWidth: 1.4,
        opacity: 0.38,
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
    details: [
      // Soft warm-gray translucent volume shading (storybook depth, non-fillable)
      { shape: p('M 176 102 Q 214 118 256 128 L 253 135 Q 212 124 172 109 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.12 },
      { shape: p('M 179 177 Q 208 186 233 176 L 231 186 Q 208 195 180 186 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.13 },
      { shape: p('M 188 286 Q 221 299 254 286 C 248 299 194 300 188 286 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.14 },
      { shape: p('M 98 228 C 96 258 112 280 144 284 C 156 284 164 278 166 271 C 142 276 112 264 98 228 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.12 },
      { shape: e(208, 343, 46, 5.5), fill: '#6B594B', stroke: 'none', opacity: 0.14 },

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
      { shape: p('M 186 92 Q 218 96 248 116'), strokeWidth: 1.4, opacity: 0.45 },
      { shape: c(178, 68, 2.2), fill: '#CC3B32', strokeWidth: 1.1 },
      { shape: c(272, 118, 2.2), fill: '#CC3B32', strokeWidth: 1.1 },

      // Delicate white glossy berry highlights (appear magically once berries are colored!)
      { shape: c(207, 239, 1.5), fill: '#FFFFFF', stroke: 'none', opacity: 0.72 },
      { shape: c(220, 237, 1.5), fill: '#FFFFFF', stroke: 'none', opacity: 0.72 },
      { shape: c(233, 239, 1.5), fill: '#FFFFFF', stroke: 'none', opacity: 0.72 },
      { shape: c(214, 248, 1.4), fill: '#FFFFFF', stroke: 'none', opacity: 0.72 },
      { shape: c(227, 249, 1.4), fill: '#FFFFFF', stroke: 'none', opacity: 0.72 },

      // Delicate wicker weave horizontal bands & staggered vertical ribs
      {
        shape: p('M 186 268 Q 221 274 256 268 M 189 278 Q 221 284 253 278 M 195 287 Q 221 292 247 287'),
        strokeWidth: 1.25,
        opacity: 0.42,
      },
      {
        shape: p(
          'M 200 261 L 200 270 M 214 262 L 214 271 M 228 262 L 228 271 M 242 260 L 242 269 M 194 270 L 194 279 M 208 271 L 208 280 M 222 271 L 222 280 M 236 271 L 236 280 M 202 280 L 202 288 M 216 281 L 216 289 M 230 281 L 230 289'
        ),
        strokeWidth: 1.15,
        opacity: 0.32,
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
    details: [
      // Soft warm-gray translucent volume shading (storybook depth, non-fillable)
      { shape: p('M 153 196 Q 204 212 252 194 L 250 202 Q 204 220 154 205 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.13 },
      { shape: p('M 134 276 Q 202 292 269 275 L 267 285 Q 202 301 136 286 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.13 },
      { shape: p('M 82 184 C 78 214 82 264 114 298 C 126 308 138 312 146 312 L 146 290 C 122 288 102 264 98 218 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.12 },
      { shape: e(216, 351, 68, 6.0), fill: '#6B594B', stroke: 'none', opacity: 0.14 },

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

      // Cozy sweater ribbing ticks on turtleneck collar & green bottom hem
      {
        shape: p(
          'M 162 192 L 160 206 M 176 197 L 175 211 M 192 200 L 192 214 M 208 200 L 208 214 M 224 198 L 225 212 M 240 194 L 243 207'
        ),
        strokeWidth: 1.25,
        opacity: 0.42,
      },
      {
        shape: p(
          'M 142 268 L 142 280 M 158 271 L 158 283 M 174 273 L 174 285 M 190 274 L 190 286 M 206 274 L 206 286 M 222 273 L 222 285 M 238 271 L 238 283 M 254 268 L 254 280'
        ),
        strokeWidth: 1.25,
        opacity: 0.42,
      },

      // Acorn cap scale texture (gentle diamond crosshatch)
      {
        shape: p(
          'M 222 196 L 232 212 M 234 190 L 244 214 M 246 192 L 256 212 M 244 190 L 232 212 M 256 196 L 246 214 M 232 192 L 220 212'
        ),
        strokeWidth: 1.2,
        opacity: 0.45,
      },
      {
        shape: p(
          'M 268 194 L 278 210 M 280 190 L 290 210 M 292 192 L 302 208 M 290 190 L 278 210 M 302 196 L 292 210 M 278 192 L 266 208'
        ),
        strokeWidth: 1.2,
        opacity: 0.45,
      },

      // Twine string across front of acorns (stops cleanly behind gripping paws) + tidy hanging bow tails
      { shape: p('M 225 235 Q 241 236 256 236 M 266 236 Q 279 235 291 233'), strokeWidth: 2.0 },
      {
        shape: p('M 259 240 C 254 252 248 264 244 274 M 263 240 C 272 250 284 260 293 266'),
        strokeWidth: 2.0,
      },

      // Cuff ribbing lines (sleeve stripes themselves are now individually fillable regions)
      {
        shape: p('M 192 230 L 198 230 M 192 238 L 198 238 M 191 245 L 197 245'),
        strokeWidth: 1.25,
        opacity: 0.45,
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
    details: [
      // Soft warm-gray translucent volume shading (storybook depth, non-fillable)
      { shape: p('M 197 195 Q 236 216 274 203 L 271 213 Q 236 226 199 205 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.13 },
      { shape: p('M 122 238 Q 145 245 170 232 L 168 242 Q 146 254 120 247 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.14 },
      { shape: p('M 164 294 C 184 307 224 311 258 295 C 246 312 192 316 164 294 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.12 },
      { shape: e(214, 333, 68, 6.0), fill: '#6B594B', stroke: 'none', opacity: 0.14 },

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

      // Basket horizontal weave, vertical ribs & rim braid ticks
      {
        shape: p(
          'M 90 184 Q 129 198 170 196 M 90 199 Q 127 212 164 210 M 94 214 Q 125 226 156 224 M 102 228 Q 124 236 145 234'
        ),
        strokeWidth: 1.25,
        opacity: 0.45,
      },
      {
        shape: p(
          'M 104 178 L 102 189 M 120 184 L 118 196 M 136 189 L 134 201 M 152 192 L 150 203 M 112 196 L 110 207 M 128 201 L 126 212 M 144 205 L 142 215 M 106 212 L 106 222 M 122 217 L 120 227 M 138 220 L 136 230'
        ),
        strokeWidth: 1.15,
        opacity: 0.34,
      },
      {
        shape: p(
          'M 98 168 L 96 174 M 112 172 L 110 178 M 126 175 L 125 181 M 140 177 L 139 183 M 154 179 L 154 185 M 166 180 L 166 185'
        ),
        strokeWidth: 1.15,
        opacity: 0.42,
      },

      // Strap stitched edge line
      { shape: p('M 168 190 C 186 198 196 208 198 218'), strokeWidth: 1.1, opacity: 0.36 },

      // Dense radiating black contour quill strokes across the entire quill coat (non-fillable)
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
    details: [
      // Soft warm-gray translucent volume shading (storybook depth, non-fillable)
      { shape: p('M 122 178 Q 160 199 202 200 Q 244 199 280 178 L 278 188 Q 242 208 202 209 Q 162 208 124 188 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.12 },
      { shape: p('M 128 218 Q 164 234 200 234 Q 238 234 274 218 L 271 228 Q 236 244 200 244 Q 164 244 130 229 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.13 },
      { shape: p('M 218 308 L 273 285 L 271 294 L 216 317 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.13 },
      { shape: e(200, 356, 66, 6.0), fill: '#6B594B', stroke: 'none', opacity: 0.14 },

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

      // Chunky knitted scarf chevron/rib texture on wrap & hanging tail
      {
        shape: p(
          'M 124 190 Q 162 210 202 212 Q 242 210 278 190 M 126 204 Q 162 222 200 223 Q 238 222 276 204'
        ),
        strokeWidth: 1.3,
        opacity: 0.36,
      },
      {
        shape: p(
          'M 134 185 L 139 195 M 148 191 L 154 201 M 164 196 L 170 206 M 182 199 L 188 209 M 200 200 L 206 210 M 218 199 L 212 209 M 236 196 L 230 206 M 254 190 L 248 200 M 270 183 L 264 193'
        ),
        strokeWidth: 1.3,
        opacity: 0.38,
      },
      {
        shape: p('M 151 189 C 149 208 148 244 147 268 M 162 189 C 161 208 160 244 159 270 M 172 192 C 171 210 170 246 169 270'),
        strokeWidth: 1.25,
        opacity: 0.34,
      },
      {
        shape: p(
          'M 144 198 L 151 203 M 143 209 L 150 215 M 142 221 L 149 227 M 141 234 L 148 240 M 140 248 L 147 254 M 139 261 L 146 266 M 154 201 L 161 195 M 153 213 L 160 207 M 153 224 L 160 218 M 152 238 L 159 232 M 151 252 L 158 246 M 151 264 L 158 259 M 164 198 L 171 204 M 163 210 L 170 216 M 163 222 L 169 228 M 162 236 L 168 242 M 162 250 L 168 256 M 162 263 L 168 268'
        ),
        strokeWidth: 1.25,
        opacity: 0.36,
      },

      // Book page line, decorative cover border (stops behind gripping wing) & spine ridges
      { shape: p('M 190 227 L 243 207'), strokeWidth: 1.0, opacity: 0.45 },
      {
        shape: p(
          'M 248 218 L 245 219 L 204 236 L 222 299 L 261 283 M 246 219 L 253 243'
        ),
        strokeWidth: 1.15,
        opacity: 0.32,
      },
      {
        shape: p('M 199 246 L 204 244 M 203 260 L 208 258 M 208 278 L 213 276'),
        strokeWidth: 1.3,
        opacity: 0.42,
      },

      // Right & left wing feather lines
      {
        shape: p(
          'M 254 253 Q 266 248 278 244 M 250 272 Q 264 265 280 259 M 264 284 Q 278 275 288 265 M 280 228 Q 288 242 284 256'
        ),
        strokeWidth: 1.5,
        opacity: 0.52,
      },
      {
        shape: p(
          'M 122 222 Q 112 246 114 270 M 131 232 Q 121 258 124 286 M 136 250 Q 130 274 132 294'
        ),
        strokeWidth: 1.4,
        opacity: 0.42,
      },

      // Soft V-shaped belly feather flecks & ear-tuft/crown/tail ticks
      {
        shape: p(
          'M 178 252 Q 182 257 186 252 M 196 266 Q 200 271 204 266 M 164 276 Q 168 281 172 276 M 184 290 Q 188 295 192 290 M 200 304 Q 204 309 208 304 M 170 308 Q 174 313 178 308 M 228 310 Q 232 314 236 309'
        ),
        strokeWidth: 1.3,
        opacity: 0.36,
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
    details: [
      // Soft warm-gray translucent volume shading (storybook depth, non-fillable)
      { shape: p('M 140 190 Q 174 212 206 212 Q 238 212 258 190 L 256 199 Q 236 221 206 221 Q 174 221 142 200 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.12 },
      { shape: p('M 144 224 Q 172 238 200 240 Q 228 240 254 226 L 252 235 Q 226 248 200 248 Q 172 246 146 234 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.13 },
      { shape: p('M 188 265 L 207 276 L 231 262 L 228 271 L 207 284 L 190 274 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.13 },
      { shape: e(200, 356, 62, 6.0), fill: '#6B594B', stroke: 'none', opacity: 0.14 },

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

      // Knit garter-stitch rows on scarf wrap & hanging tail
      {
        shape: p(
          'M 142 198 Q 174 218 206 218 Q 238 216 258 196 M 140 212 Q 172 229 204 229 Q 234 228 256 210'
        ),
        strokeWidth: 1.25,
        opacity: 0.4,
      },
      {
        shape: p(
          'M 148 196 L 154 202 M 162 204 L 169 209 M 178 210 L 185 213 M 195 212 L 202 213 M 212 211 L 219 209 M 228 207 L 235 203 M 244 200 L 250 194'
        ),
        strokeWidth: 1.3,
        opacity: 0.4,
      },
      {
        shape: p(
          'M 148 210 L 155 216 M 164 219 L 171 224 M 181 224 L 188 226 M 199 226 L 206 226 M 216 224 L 223 222 M 232 220 L 239 216 M 247 213 L 253 207'
        ),
        strokeWidth: 1.3,
        opacity: 0.4,
      },
      {
        shape: p(
          'M 258 210 L 266 212 M 266 222 L 274 224 M 274 234 L 282 236 M 280 245 L 288 247 M 252 218 L 260 220 M 260 230 L 268 232 M 268 242 L 276 244'
        ),
        strokeWidth: 1.25,
        opacity: 0.38,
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
    details: [
      // Soft warm-gray translucent volume shading (storybook depth, non-fillable)
      { shape: p('M 144 162 Q 200 182 256 162 L 254 172 Q 200 191 146 172 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.13 },
      { shape: p('M 154 246 Q 200 264 246 246 C 240 262 160 262 154 246 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.14 },
      { shape: p('M 128 278 Q 200 295 272 278 L 270 288 Q 200 304 130 288 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.13 },
      { shape: e(200, 355, 68, 6.0), fill: '#6B594B', stroke: 'none', opacity: 0.14 },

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

      // Vest knit ribbing (shoulders only so chin stays clean) & bottom hem
      {
        shape: p('M 148 161 L 146 168 M 156 165 L 154 172 M 244 165 L 246 172 M 252 161 L 254 168'),
        strokeWidth: 1.2,
        opacity: 0.45,
      },
      {
        shape: p(
          'M 136 268 L 136 279 M 152 271 L 152 282 M 168 273 L 168 284 M 184 275 L 184 285 M 216 275 L 216 285 M 232 273 L 232 284 M 248 271 L 248 282 M 264 268 L 264 279'
        ),
        strokeWidth: 1.2,
        opacity: 0.45,
      },

      // Armhole knit trim along shoulder curve where fuzzy arms emerge
      {
        shape: p('M 134 172 C 141 180 144 192 142 204 M 266 172 C 259 180 256 192 258 204'),
        strokeWidth: 1.45,
        opacity: 0.45,
      },
      {
        shape: p(
          'M 148 250 L 154 256 L 160 250 M 168 252 L 174 258 L 180 252 M 220 252 L 226 258 L 232 252 M 240 250 L 246 256 L 252 250 M 148 184 L 154 190 L 160 184 M 240 184 L 246 190 L 252 184'
        ),
        strokeWidth: 1.2,
        opacity: 0.4,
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
      { shape: p('M 162 245 Q 200 253 238 245'), strokeWidth: 1.1, opacity: 0.42 },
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
    details: [
      // Soft warm-gray translucent volume shading (storybook depth, non-fillable)
      { shape: p('M 230 152 Q 252 164 266 156 L 265 166 Q 250 173 230 162 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.13 },
      { shape: p('M 134 222 Q 178 238 228 233 Q 248 230 260 218 L 256 229 Q 242 240 220 241 Q 174 244 136 228 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.12 },
      { shape: p('M 228 186 Q 248 197 268 189 L 267 196 Q 248 204 228 193 Z'), fill: '#6B594B', stroke: 'none', opacity: 0.13 },
      { shape: e(194, 351, 80, 6.5), fill: '#6B594B', stroke: 'none', opacity: 0.14 },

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
