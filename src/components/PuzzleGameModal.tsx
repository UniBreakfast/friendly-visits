import React from 'react';
import { Eye, EyeOff, RotateCcw, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import {
  CircleSeamDef,
  JigsawEdges,
  MemoryItem,
  PiecePosition,
  PurchasedPuzzle,
  buildJigsawPiecePath,
  buildJigsawSeamPath,
  centerPositionsInTable,
  countUniqueGroups,
  createInitialScatteredPositions,
  createInitialScatteredPositionsForSpecs,
  findTopPieceAtPoint,
  generateCirclePuzzleLayout,
  generateJigsawEdges,
  generateTrianglePuzzleLayout,
  getTriangleLineCountForPieces,
  keepLastSinglePiecesOnTop,
  snapAndMergeGroup,
  snapAndMergeGroupByNeighbors,
  snapGroupToBoardOrigin,
  snapGroupToBoardOriginBySpecs,
} from '../game/puzzles';
import {
  clearPuzzleDraft,
  loadPuzzleDraft,
  savePuzzleDraft,
} from '../game/sessionStorage';
import { CropRect, analyzeImageSmartCrop } from '../game/smartCrop';
import { musicPreviewEngine } from '../utils/musicPreviewSynth';
import { soundEngine } from '../utils/sound';

interface LoadedPuzzleImage {
  img: HTMLImageElement;
  crop: CropRect;
  previewUrl: string;
}

interface PuzzleGameModalProps {
  memory: MemoryItem;
  puzzle: PurchasedPuzzle;
  onComplete: (puzzleId: string) => void;
  onResolvedPieceCount?: (puzzleId: string, actualPieces: number) => void;
  onClose: () => void;
}

interface PieceGeometry {
  id: number;
  row: number;
  col: number;
  origX: number;
  origY: number;
  w: number;
  h: number;
  neighbors: number[];
  edges: JigsawEdges;
  path: string;
  outerBorderPath2d: Path2D | null;
  rightSeamPath: string | null;
  bottomSeamPath: string | null;
  path2d: Path2D | null;
  rightSeamPath2d: Path2D | null;
  bottomSeamPath2d: Path2D | null;
}

interface CircleSeamGeometry extends CircleSeamDef {
  path2d: Path2D | null;
}

interface GroupBounds {
  boxX: number;
  boxY: number;
  boxW: number;
  boxH: number;
}

interface SeamSparkle {
  x: number;
  y: number;
  size: number;
  angleDeg: number;
  delayMs: number;
}

interface GoldenSeam {
  key: string;
  anchorPieceId: number;
  path: string;
  token: number;
  sparkles?: readonly SeamSparkle[];
  isSeat?: boolean;
}

interface CompletionSweepState {
  token: number;
  angleDeg: number;
  startDelayMs: number;
  durationMs: number;
  sparkles: readonly SeamSparkle[];
}

interface ActiveDrag {
  pointerId: number;
  groupId: number;
  groupEl: HTMLDivElement;
  canvasEl: HTMLCanvasElement | null;
  seamEl: SVGGElement | null;
  zIndex: number;
  baseX: number;
  baseY: number;
  startClientX: number;
  startClientY: number;
  minDx: number;
  maxDx: number;
  minDy: number;
  maxDy: number;
  dx: number;
  dy: number;
  rafId: number | null;
}

function makePath2D(d: string): Path2D | null {
  if (typeof Path2D === 'undefined') return null;
  return new Path2D(d);
}

let cachedMeasurePathEl: SVGPathElement | null = null;
function sampleSeamSparkles(
  pathD: string,
  count: number,
  seedOffset: number = 0
): SeamSparkle[] {
  if (typeof document === 'undefined' || count <= 0) return [];
  try {
    if (!cachedMeasurePathEl) {
      cachedMeasurePathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    }
    cachedMeasurePathEl.setAttribute('d', pathD);
    const len = cachedMeasurePathEl.getTotalLength();
    if (!Number.isFinite(len) || len < 14) return [];
    const results: SeamSparkle[] = [];
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : (i + 1) / (count + 1);
      const dist = len * t;
      const p = cachedMeasurePathEl.getPointAtLength(dist);
      const p2 = cachedMeasurePathEl.getPointAtLength(Math.min(len, dist + 2));
      const p1 = cachedMeasurePathEl.getPointAtLength(Math.max(0, dist - 2));
      const angleDeg = (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;
      results.push({
        x: p.x,
        y: p.y,
        size: count === 1 ? 15 : i % 2 === 0 ? 14 : 11,
        angleDeg,
        delayMs: ((i + seedOffset) % 4) * 55,
      });
    }
    return results;
  } catch {
    return [];
  }
}

function computeLockedGroupIds(
  showHint: boolean,
  completed: boolean,
  positions: readonly PiecePosition[],
  groupIds: readonly number[],
  pieceGeoms: readonly PieceGeometry[],
  isCircles: boolean,
  cols: number,
  cellW: number,
  cellH: number,
  solvedOriginX: number,
  solvedOriginY: number
): Set<number> {
  const locked = new Set<number>();
  if (!showHint || completed || positions.length === 0 || pieceGeoms.length === 0) {
    return locked;
  }
  const tol = 3.5;
  const aligned = new Map<number, boolean>();
  for (let id = 0; id < groupIds.length; id++) {
    const gId = groupIds[id];
    if (aligned.get(gId) === false) continue;
    const pos = positions[id];
    if (!pos) continue;
    const g = pieceGeoms[id];
    const expectedX = isCircles
      ? solvedOriginX + (g ? g.origX : 0)
      : solvedOriginX + (id % cols) * cellW;
    const expectedY = isCircles
      ? solvedOriginY + (g ? g.origY : 0)
      : solvedOriginY + Math.floor(id / cols) * cellH;
    const ok = Math.hypot(pos.x - expectedX, pos.y - expectedY) <= tol;
    aligned.set(gId, ok);
  }
  for (const [gId, ok] of aligned.entries()) {
    if (ok) locked.add(gId);
  }
  return locked;
}

function orderGroupsWithLockedBottom(
  groupOrder: readonly number[],
  groupIds: readonly number[],
  lockedGroupIds: ReadonlySet<number>,
  maxSingles: number = 3
): number[] {
  if (lockedGroupIds.size === 0) {
    return keepLastSinglePiecesOnTop(groupOrder, groupIds, maxSingles);
  }
  const locked: number[] = [];
  const unlocked: number[] = [];
  for (let i = 0; i < groupOrder.length; i++) {
    const gId = groupOrder[i];
    if (lockedGroupIds.has(gId)) locked.push(gId);
    else unlocked.push(gId);
  }
  const unlockedIds = groupIds.filter((gId) => !lockedGroupIds.has(gId));
  const orderedUnlocked = keepLastSinglePiecesOnTop(unlocked, unlockedIds, maxSingles);
  return [...locked, ...orderedUnlocked];
}

function getFallbackNativeSize(
  aspect: 'square' | 'landscape',
  sizeTier: MemoryItem['sizeTier']
): { width: number; height: number } {
  if (aspect === 'landscape') {
    return { width: 1200, height: 896 };
  }
  const side = sizeTier === 'small' ? 512 : 1024;
  return { width: side, height: side };
}

function computeBoardSize(
  tableW: number,
  tableH: number,
  aspect: 'square' | 'landscape',
  sizeTier: MemoryItem['sizeTier'],
  cols: number,
  rows: number,
  naturalSize?: { width: number; height: number } | null
) {
  const native =
    naturalSize && naturalSize.width > 0 && naturalSize.height > 0
      ? naturalSize
      : getFallbackNativeSize(aspect, sizeTier);
  const imgAspect = native.width / native.height;

  // Fill nearly the full limiting side of the tabletop while keeping frame breathing room,
  // and never upscale beyond the original image's native pixel dimensions.
  const maxBoardW = Math.min(native.width, Math.max(160, Math.min(tableW * 0.94, tableW - 24)));
  const maxBoardH = Math.min(native.height, Math.max(160, Math.min(tableH * 0.94, tableH - 24)));

  let boardW = maxBoardW;
  let boardH = boardW / imgAspect;
  if (boardH > maxBoardH) {
    boardH = maxBoardH;
    boardW = boardH * imgAspect;
  }

  // Final safety clamp in case rounding pushed either side past native dimensions
  const finalBoardW = Math.min(native.width, Math.round(boardW));
  const finalBoardH = Math.min(native.height, Math.round(boardH));

  return {
    boardW: finalBoardW,
    boardH: finalBoardH,
    cellW: finalBoardW / cols,
    cellH: finalBoardH / rows,
  };
}

function computeGroupBounds(
  memberIds: readonly number[],
  positions: readonly PiecePosition[],
  pieceGeoms: readonly PieceGeometry[],
  cellW: number,
  cellH: number,
  groupPad: number
): GroupBounds {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < memberIds.length; i++) {
    const id = memberIds[i];
    const p = positions[id];
    const g = pieceGeoms[id];
    const pw = g ? g.w : cellW;
    const ph = g ? g.h : cellH;
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x + pw > maxX) maxX = p.x + pw;
    if (p.y + ph > maxY) maxY = p.y + ph;
  }
  const boxX = Math.floor(minX - groupPad);
  const boxY = Math.floor(minY - groupPad);
  const boxW = Math.max(1, Math.ceil(maxX + groupPad) - boxX);
  const boxH = Math.max(1, Math.ceil(maxY + groupPad) - boxY);
  return { boxX, boxY, boxW, boxH };
}

function paintGroupCanvas(params: {
  canvas: HTMLCanvasElement;
  scratchCanvas: HTMLCanvasElement;
  boardCanvas: HTMLCanvasElement;
  boardW: number;
  boardH: number;
  cellW: number;
  cellH: number;
  cols: number;
  rows: number;
  dpr: number;
  memberIds: readonly number[];
  positions: readonly PiecePosition[];
  groupIds: readonly number[];
  groupId: number;
  pieceGeoms: readonly PieceGeometry[];
  isCircles: boolean;
  circleSeams: readonly CircleSeamGeometry[] | null;
  bounds: GroupBounds;
  lifted: boolean;
}) {
  const {
    canvas,
    scratchCanvas,
    boardCanvas,
    boardW,
    boardH,
    cellW,
    cellH,
    cols,
    rows,
    dpr,
    memberIds,
    positions,
    groupIds,
    groupId,
    pieceGeoms,
    isCircles,
    circleSeams,
    bounds,
    lifted,
  } = params;

  const { boxX, boxY, boxW, boxH } = bounds;
  const targetW = Math.max(1, Math.round(boxW * dpr));
  const targetH = Math.max(1, Math.round(boxH * dpr));

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  if (scratchCanvas.width < targetW) scratchCanvas.width = targetW;
  if (scratchCanvas.height < targetH) scratchCanvas.height = targetH;

  const ctx = canvas.getContext('2d');
  const sCtx = scratchCanvas.getContext('2d');
  if (!ctx || !sCtx) return;

  // Step 1: Build a single hairline-free alpha mask + source-in picture on scratch canvas
  sCtx.save();
  sCtx.setTransform(1, 0, 0, 1, 0, 0);
  sCtx.globalCompositeOperation = 'source-over';
  sCtx.clearRect(0, 0, targetW, targetH);
  sCtx.scale(dpr, dpr);
  sCtx.fillStyle = '#000000';
  sCtx.strokeStyle = '#000000';
  sCtx.lineWidth = 1.6;
  sCtx.lineCap = 'round';
  sCtx.lineJoin = 'round';

  for (let i = 0; i < memberIds.length; i++) {
    const id = memberIds[i];
    const g = pieceGeoms[id];
    const pos = positions[id];
    const tx = pos.x - boxX - g.origX;
    const ty = pos.y - boxY - g.origY;

    sCtx.save();
    sCtx.translate(tx, ty);
    if (g.path2d) {
      if (isCircles) sCtx.fill(g.path2d, 'evenodd');
      else sCtx.fill(g.path2d);
    }
    if (!isCircles) {
      // Bridge merged interior seams solidly so no 0.5px anti-alias hairlines ever appear
      if (g.col + 1 < cols && groupIds[id + 1] === groupId && g.rightSeamPath2d) {
        sCtx.stroke(g.rightSeamPath2d);
      }
      if (g.row + 1 < rows && groupIds[id + cols] === groupId && g.bottomSeamPath2d) {
        sCtx.stroke(g.bottomSeamPath2d);
      }
    }
    sCtx.restore();
  }

  if (isCircles && circleSeams) {
    for (let i = 0; i < circleSeams.length; i++) {
      const s = circleSeams[i];
      if (!s.path2d || groupIds[s.a] !== groupId || groupIds[s.b] !== groupId) continue;
      const g = pieceGeoms[s.a];
      const pos = positions[s.a];
      sCtx.save();
      sCtx.translate(pos.x - boxX - g.origX, pos.y - boxY - g.origY);
      sCtx.stroke(s.path2d);
      sCtx.restore();
    }
  }

  // Fill the entire merged silhouette with one aligned blit of the pre-scaled board image
  const anchorId = memberIds[0];
  const anchorGeom = pieceGeoms[anchorId];
  const anchorPos = positions[anchorId];
  const originX = anchorPos.x - anchorGeom.origX - boxX;
  const originY = anchorPos.y - anchorGeom.origY - boxY;

  sCtx.globalCompositeOperation = 'source-in';
  sCtx.drawImage(
    boardCanvas,
    0,
    0,
    boardCanvas.width,
    boardCanvas.height,
    originX,
    originY,
    boardW,
    boardH
  );
  sCtx.restore();

  // Step 2: Paint unified outer shadow + baked image once onto visible group canvas
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, targetW, targetH);

  ctx.save();
  if (lifted) {
    ctx.shadowColor = 'rgba(59, 40, 30, 0.34)';
    ctx.shadowBlur = 9 * dpr;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 6 * dpr;
  } else {
    ctx.shadowColor = 'rgba(59, 40, 30, 0.24)';
    ctx.shadowBlur = 4.5 * dpr;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 2.5 * dpr;
  }
  ctx.drawImage(scratchCanvas, 0, 0, targetW, targetH, 0, 0, targetW, targetH);
  ctx.restore();

  // Step 3: Draw subtle fused interior seams first, then crisp outer edges once each
  ctx.scale(dpr, dpr);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (isCircles && circleSeams) {
    // Interior merged seams
    ctx.strokeStyle = 'rgba(59, 40, 30, 0.2)';
    ctx.lineWidth = 1.05;
    for (let i = 0; i < circleSeams.length; i++) {
      const s = circleSeams[i];
      if (!s.path2d || groupIds[s.a] !== groupId || groupIds[s.b] !== groupId) continue;
      const g = pieceGeoms[s.a];
      const pos = positions[s.a];
      ctx.save();
      ctx.translate(pos.x - boxX - g.origX, pos.y - boxY - g.origY);
      ctx.stroke(s.path2d);
      ctx.restore();
    }

    // Outer perimeter edges (unmerged interior seams + outer board border edges)
    ctx.strokeStyle = lifted ? '#E9961A' : 'rgba(59, 40, 30, 0.44)';
    ctx.lineWidth = lifted ? 2.4 : 1.7;
    for (let i = 0; i < circleSeams.length; i++) {
      const s = circleSeams[i];
      if (!s.path2d) continue;
      const aIn = groupIds[s.a] === groupId;
      const bIn = groupIds[s.b] === groupId;
      if (aIn === bIn) continue;
      const anchor = aIn ? s.a : s.b;
      const g = pieceGeoms[anchor];
      const pos = positions[anchor];
      ctx.save();
      ctx.translate(pos.x - boxX - g.origX, pos.y - boxY - g.origY);
      ctx.stroke(s.path2d);
      ctx.restore();
    }
    for (let i = 0; i < memberIds.length; i++) {
      const id = memberIds[i];
      const g = pieceGeoms[id];
      if (!g.outerBorderPath2d) continue;
      const pos = positions[id];
      ctx.save();
      ctx.translate(pos.x - boxX - g.origX, pos.y - boxY - g.origY);
      ctx.stroke(g.outerBorderPath2d);
      ctx.restore();
    }
  } else {
    // Interior merged seams
    ctx.strokeStyle = 'rgba(59, 40, 30, 0.2)';
    ctx.lineWidth = 1.05;
    for (let i = 0; i < memberIds.length; i++) {
      const id = memberIds[i];
      const g = pieceGeoms[id];
      const pos = positions[id];
      const tx = pos.x - boxX - g.origX;
      const ty = pos.y - boxY - g.origY;
      const mergedRight = g.col + 1 < cols && groupIds[id + 1] === groupId;
      const mergedBottom = g.row + 1 < rows && groupIds[id + cols] === groupId;
      if (!mergedRight && !mergedBottom) continue;

      ctx.save();
      ctx.translate(tx, ty);
      if (mergedRight && g.rightSeamPath2d) ctx.stroke(g.rightSeamPath2d);
      if (mergedBottom && g.bottomSeamPath2d) ctx.stroke(g.bottomSeamPath2d);
      ctx.restore();
    }

    // Outer perimeter edges
    ctx.strokeStyle = lifted ? '#E9961A' : 'rgba(59, 40, 30, 0.44)';
    ctx.lineWidth = lifted ? 2.4 : 1.7;
    for (let i = 0; i < memberIds.length; i++) {
      const id = memberIds[i];
      const g = pieceGeoms[id];
      const pos = positions[id];
      const tx = pos.x - boxX - g.origX;
      const ty = pos.y - boxY - g.origY;

      ctx.save();
      ctx.translate(tx, ty);

      // Right edge (if not merged with right neighbor)
      if (g.col === cols - 1) {
        ctx.beginPath();
        ctx.moveTo(g.origX + cellW, g.origY);
        ctx.lineTo(g.origX + cellW, g.origY + cellH);
        ctx.stroke();
      } else if (groupIds[id + 1] !== groupId && g.rightSeamPath2d) {
        ctx.stroke(g.rightSeamPath2d);
      }

      // Bottom edge (if not merged with bottom neighbor)
      if (g.row === rows - 1) {
        ctx.beginPath();
        ctx.moveTo(g.origX, g.origY + cellH);
        ctx.lineTo(g.origX + cellW, g.origY + cellH);
        ctx.stroke();
      } else if (groupIds[id + cols] !== groupId && g.bottomSeamPath2d) {
        ctx.stroke(g.bottomSeamPath2d);
      }

      // Left edge (only draw if border or left neighbor is in another group)
      if (g.col === 0) {
        ctx.beginPath();
        ctx.moveTo(g.origX, g.origY);
        ctx.lineTo(g.origX, g.origY + cellH);
        ctx.stroke();
      } else if (groupIds[id - 1] !== groupId) {
        const leftSeam = pieceGeoms[id - 1].rightSeamPath2d;
        if (leftSeam) ctx.stroke(leftSeam);
      }

      // Top edge (only draw if border or top neighbor is in another group)
      if (g.row === 0) {
        ctx.beginPath();
        ctx.moveTo(g.origX, g.origY);
        ctx.lineTo(g.origX + cellW, g.origY);
        ctx.stroke();
      } else if (groupIds[id - cols] !== groupId) {
        const topSeam = pieceGeoms[id - cols].bottomSeamPath2d;
        if (topSeam) ctx.stroke(topSeam);
      }

      ctx.restore();
    }
  }

  ctx.restore();
}

interface GoldenSeamPathsProps {
  paths: readonly string[];
  sparkles?: readonly SeamSparkle[];
  subtle?: boolean;
}

const GoldenSeamPaths = React.memo(function GoldenSeamPaths({
  paths,
  sparkles,
  subtle = false,
}: GoldenSeamPathsProps) {
  return (
    <>
      {paths.map((d, idx) => (
        <React.Fragment key={idx}>
          <path
            d={d}
            fill="none"
            stroke="#FF9800"
            strokeOpacity={subtle ? 0.16 : 0.24}
            strokeWidth={subtle ? 16 : 22}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={d}
            fill="none"
            stroke="#FFD54F"
            strokeOpacity={subtle ? 0.48 : 0.64}
            strokeWidth={subtle ? 8 : 11}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={d}
            fill="none"
            stroke="#FFE57F"
            strokeOpacity={subtle ? 0.78 : 0.92}
            strokeWidth={subtle ? 3.8 : 5.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={d}
            pathLength={100}
            fill="none"
            stroke="#FFFDF2"
            strokeWidth={subtle ? 2.2 : 2.9}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={subtle ? '26 150' : '36 140'}
            className="animate-gold-seam-shimmer"
          />
        </React.Fragment>
      ))}
      {sparkles &&
        sparkles.map((sp, idx) => {
          const r = sp.size;
          const inner = r * 0.22;
          const rayLen = r * 1.45;
          const rayStart = r * 0.42;
          return (
            <g key={`sp-${idx}`} transform={`translate(${sp.x.toFixed(1)}, ${sp.y.toFixed(1)}) rotate(${sp.angleDeg.toFixed(1)})`}>
              <g
                className="animate-gold-ray-burst"
                style={{ animationDelay: `${sp.delayMs}ms` }}
              >
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, rIdx) => {
                  const rad = (deg * Math.PI) / 180;
                  const mult = rIdx % 2 === 0 ? 1 : 0.72;
                  const x1 = Math.cos(rad) * rayStart;
                  const y1 = Math.sin(rad) * rayStart;
                  const x2 = Math.cos(rad) * (rayLen * mult);
                  const y2 = Math.sin(rad) * (rayLen * mult);
                  return (
                    <line
                      key={deg}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={rIdx % 2 === 0 ? '#FFF6C2' : '#FFD54F'}
                      strokeOpacity={rIdx % 2 === 0 ? 0.92 : 0.75}
                      strokeWidth={rIdx % 2 === 0 ? 2.2 : 1.6}
                      strokeLinecap="round"
                    />
                  );
                })}
              </g>
              <g
                className="animate-gold-sparkle"
                style={{ animationDelay: `${sp.delayMs}ms` }}
              >
                <path
                  d={`M 0 ${-r} L ${inner} ${-inner} L ${r} 0 L ${inner} ${inner} L 0 ${r} L ${-inner} ${inner} L ${-r} 0 L ${-inner} ${-inner} Z`}
                  fill="#FFFDF0"
                  stroke="#FFD54F"
                  strokeWidth={0.9}
                  strokeLinejoin="round"
                />
              </g>
            </g>
          );
        })}
    </>
  );
});

interface CompletionSeamSweepProps {
  paths: readonly string[];
  boardW: number;
  boardH: number;
  sweep: CompletionSweepState;
}

const CompletionSeamSweep = React.memo(function CompletionSeamSweep({
  paths,
  boardW,
  boardH,
  sweep,
}: CompletionSeamSweepProps) {
  const cx = boardW / 2;
  const cy = boardH / 2;
  const diag = Math.hypot(boardW, boardH);
  const bandW = Math.max(150, diag * 0.36);
  const bandH = diag + 160;
  const xStart = -(diag / 2 + bandW * 0.65);
  const xEnd = diag / 2 + bandW * 0.65;
  const maskId = `puzzle-sweep-mask-${sweep.token}`;
  const gradId = `puzzle-sweep-grad-${sweep.token}`;
  const beginRef = React.useRef<SVGGElement | null>(null);

  React.useEffect(() => {
    const el = beginRef.current;
    if (!el) return;
    let rafId = 0;
    const startAt = performance.now() + sweep.startDelayMs;
    const easeInOut = (t: number) =>
      t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    const tick = (now: number) => {
      const raw = (now - startAt) / sweep.durationMs;
      if (raw <= 0) {
        el.setAttribute('transform', `translate(${xStart.toFixed(1)}, 0)`);
        rafId = requestAnimationFrame(tick);
        return;
      }
      const eased = easeInOut(Math.min(1, raw));
      const tx = xStart + (xEnd - xStart) * eased;
      el.setAttribute('transform', `translate(${tx.toFixed(1)}, 0)`);
      if (raw < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    el.setAttribute('transform', `translate(${xStart.toFixed(1)}, 0)`);
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [sweep.startDelayMs, sweep.durationMs, xStart, xEnd]);

  return (
    <svg
      width={boardW}
      height={boardH}
      viewBox={`0 0 ${boardW} ${boardH}`}
      data-testid="completion-seam-sweep"
      className="absolute inset-0 w-full h-full overflow-hidden rounded-[14px] pointer-events-none"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#000000" />
          <stop offset="22%" stopColor="#555555" />
          <stop offset="44%" stopColor="#FFFFFF" />
          <stop offset="56%" stopColor="#FFFFFF" />
          <stop offset="78%" stopColor="#555555" />
          <stop offset="100%" stopColor="#000000" />
        </linearGradient>
        <mask
          id={maskId}
          maskUnits="userSpaceOnUse"
          x={0}
          y={0}
          width={boardW}
          height={boardH}
        >
          <g transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${sweep.angleDeg.toFixed(2)})`}>
            <g ref={beginRef} transform={`translate(${xStart.toFixed(1)}, 0)`}>
              <rect
                x={(-bandW / 2).toFixed(1)}
                y={(-bandH / 2).toFixed(1)}
                width={bandW.toFixed(1)}
                height={bandH.toFixed(1)}
                fill={`url(#${gradId})`}
              />
            </g>
          </g>
        </mask>
      </defs>

      <g mask={`url(#${maskId})`}>
        {paths.map((d, idx) => (
          <path
            key={`aura-${idx}`}
            d={d}
            fill="none"
            stroke="#FF9800"
            strokeOpacity={0.34}
            strokeWidth={18}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
        {paths.map((d, idx) => (
          <path
            key={`mid-${idx}`}
            d={d}
            fill="none"
            stroke="#FFD54F"
            strokeOpacity={0.82}
            strokeWidth={8.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
        {paths.map((d, idx) => (
          <path
            key={`core-${idx}`}
            d={d}
            fill="none"
            stroke="#FFFDF2"
            strokeOpacity={0.98}
            strokeWidth={3.1}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </g>

      {sweep.sparkles.map((sp, idx) => {
        const r = sp.size;
        const inner = r * 0.22;
        const rayLen = r * 1.38;
        const rayStart = r * 0.42;
        return (
          <g
            key={`sw-sp-${idx}`}
            transform={`translate(${sp.x.toFixed(1)}, ${sp.y.toFixed(1)}) rotate(${sp.angleDeg.toFixed(1)})`}
          >
            <g
              className="animate-gold-ray-burst"
              style={{ animationDelay: `${sp.delayMs}ms` }}
            >
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, rIdx) => {
                const rad = (deg * Math.PI) / 180;
                const mult = rIdx % 2 === 0 ? 1 : 0.72;
                return (
                  <line
                    key={deg}
                    x1={Math.cos(rad) * rayStart}
                    y1={Math.sin(rad) * rayStart}
                    x2={Math.cos(rad) * (rayLen * mult)}
                    y2={Math.sin(rad) * (rayLen * mult)}
                    stroke={rIdx % 2 === 0 ? '#FFF6C2' : '#FFD54F'}
                    strokeOpacity={rIdx % 2 === 0 ? 0.9 : 0.72}
                    strokeWidth={rIdx % 2 === 0 ? 2 : 1.4}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
            <g
              className="animate-gold-sparkle"
              style={{ animationDelay: `${sp.delayMs}ms` }}
            >
              <path
                d={`M 0 ${-r} L ${inner} ${-inner} L ${r} 0 L ${inner} ${inner} L 0 ${r} L ${-inner} ${inner} L ${-r} 0 L ${-inner} ${-inner} Z`}
                fill="#FFFDF0"
                stroke="#FFD54F"
                strokeWidth={0.85}
                strokeLinejoin="round"
              />
            </g>
          </g>
        );
      })}
    </svg>
  );
});

interface PuzzleGroupLayerProps {
  groupId: number;
  memberIds: readonly number[];
  positions: readonly PiecePosition[];
  groupIds: readonly number[];
  pieceGeoms: readonly PieceGeometry[];
  isCircles: boolean;
  circleSeams: readonly CircleSeamGeometry[] | null;
  boardCanvas: HTMLCanvasElement | null;
  scratchCanvas: HTMLCanvasElement | null;
  boardW: number;
  boardH: number;
  cellW: number;
  cellH: number;
  cols: number;
  rows: number;
  dpr: number;
  groupPad: number;
  zIndex: number;
  locked?: boolean;
  registerGroupEl: (groupId: number, el: HTMLDivElement | null) => void;
  registerCanvasEl: (groupId: number, el: HTMLCanvasElement | null) => void;
}

const PuzzleGroupLayer = React.memo(function PuzzleGroupLayer({
  groupId,
  memberIds,
  positions,
  groupIds,
  pieceGeoms,
  isCircles,
  circleSeams,
  boardCanvas,
  scratchCanvas,
  boardW,
  boardH,
  cellW,
  cellH,
  cols,
  rows,
  dpr,
  groupPad,
  zIndex,
  locked = false,
  registerGroupEl,
  registerCanvasEl,
}: PuzzleGroupLayerProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const bounds = computeGroupBounds(memberIds, positions, pieceGeoms, cellW, cellH, groupPad);
  const memberSig = memberIds.join(',');

  React.useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !boardCanvas || !scratchCanvas) return;
    paintGroupCanvas({
      canvas,
      scratchCanvas,
      boardCanvas,
      boardW,
      boardH,
      cellW,
      cellH,
      cols,
      rows,
      dpr,
      memberIds,
      positions,
      groupIds,
      groupId,
      pieceGeoms,
      isCircles,
      circleSeams,
      bounds,
      lifted: false,
    });
    // Repaint only when the image, grid size, or group membership changes — never on mere translation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    boardCanvas,
    scratchCanvas,
    boardW,
    boardH,
    cellW,
    cellH,
    cols,
    rows,
    dpr,
    groupId,
    groupPad,
    memberSig,
    pieceGeoms,
  ]);

  return (
    <div
      ref={(el) => registerGroupEl(groupId, el)}
      data-group-id={groupId}
      data-locked={locked ? 'true' : undefined}
      className="pointer-events-none"
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: bounds.boxW,
        height: bounds.boxH,
        zIndex,
        transform: `translate3d(${bounds.boxX}px, ${bounds.boxY}px, 0)`,
      }}
    >
      <canvas
        ref={(el) => {
          canvasRef.current = el;
          registerCanvasEl(groupId, el);
        }}
        className="block pointer-events-none"
        style={{
          width: bounds.boxW,
          height: bounds.boxH,
        }}
      />
      {memberIds.map((id) => {
        const pos = positions[id];
        const g = pieceGeoms[id];
        return (
          <div
            key={id}
            data-testid={`puzzle-piece-${id}`}
            data-group-id={groupId}
            className="pointer-events-none select-none"
            style={{
              position: 'absolute',
              left: pos.x - bounds.boxX,
              top: pos.y - bounds.boxY,
              width: g ? g.w : cellW,
              height: g ? g.h : cellH,
            }}
          />
        );
      })}
    </div>
  );
});

export function PuzzleGameModal({
  memory,
  puzzle,
  onComplete,
  onResolvedPieceCount,
  onClose,
}: PuzzleGameModalProps) {
  const { cols, rows } = puzzle;
  const isCircles = puzzle.cutStyle === 'circles' || puzzle.cutStyle === 'triangles';
  const tableRef = React.useRef<HTMLDivElement | null>(null);
  const hasReportedCompleteRef = React.useRef<boolean>(false);
  const hasInitializedScatterRef = React.useRef<boolean>(false);
  const hasRestoredDraftRef = React.useRef<boolean>(false);
  const scratchCanvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const hitCtxRef = React.useRef<CanvasRenderingContext2D | null>(null);
  const groupElMapRef = React.useRef<Map<number, HTMLDivElement>>(new Map());
  const canvasElMapRef = React.useRef<Map<number, HTMLCanvasElement>>(new Map());
  const seamGroupElMapRef = React.useRef<Map<number, SVGGElement>>(new Map());
  const activeDragsRef = React.useRef<Map<number, ActiveDrag>>(new Map());
  const dragZCounterRef = React.useRef<number>(0);
  const seamTokenRef = React.useRef<number>(0);

  if (scratchCanvasRef.current === null && typeof document !== 'undefined') {
    scratchCanvasRef.current = document.createElement('canvas');
  }
  if (hitCtxRef.current === null && typeof document !== 'undefined') {
    const hitCanvas = document.createElement('canvas');
    hitCanvas.width = 1;
    hitCanvas.height = 1;
    const ctx = hitCanvas.getContext('2d');
    if (ctx) {
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      hitCtxRef.current = ctx;
    }
  }

  const [tableSize, setTableSize] = React.useState<{ width: number; height: number }>(() => {
    if (typeof window !== 'undefined') {
      return {
        width: Math.max(320, window.innerWidth - 28),
        height: Math.max(360, window.innerHeight - 104),
      };
    }
    return { width: 960, height: 580 };
  });

  // Measure actual tabletop container via ResizeObserver
  React.useLayoutEffect(() => {
    const el = tableRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 40 && rect.height > 40) {
        setTableSize({ width: rect.width, height: rect.height });
      }
    };
    update();

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const [naturalSize, setNaturalSize] = React.useState<{ width: number; height: number } | null>(null);

  const { boardW, boardH, cellW, cellH } = React.useMemo(
    () =>
      computeBoardSize(
        tableSize.width,
        tableSize.height,
        memory.aspect,
        memory.sizeTier,
        cols,
        rows,
        naturalSize
      ),
    [tableSize.width, tableSize.height, memory.aspect, memory.sizeTier, cols, rows, naturalSize]
  );

  // Cap backing DPR on dense puzzles to stay silky smooth and low-memory on Android tablets
  const dpr = React.useMemo(() => {
    if (typeof window === 'undefined') return 1;
    const raw = window.devicePixelRatio || 1;
    return puzzle.pieces >= 25 ? Math.min(raw, 1.5) : Math.min(raw, 2);
  }, [puzzle.pieces]);

  const snapRadius = React.useMemo(
    () => Math.max(16, Math.min(cellW, cellH) * 0.34),
    [cellW, cellH]
  );

  const tabPadding = React.useMemo(
    () => (isCircles ? 12 : Math.max(14, Math.min(cellW, cellH) * 0.21 + 8)),
    [isCircles, cellW, cellH]
  );

  // Tighter per-group canvas padding covering max tab protrusion (0.187 * minCell) + lifted shadow
  const groupPad = React.useMemo(
    () => (isCircles ? 14 : Math.ceil(Math.min(cellW, cellH) * 0.21 + 16)),
    [isCircles, cellW, cellH]
  );

  const edgeList = React.useMemo(
    () => (isCircles ? [] : generateJigsawEdges(cols, rows, puzzle.cutSeed ?? puzzle.id)),
    [isCircles, cols, rows, puzzle.cutSeed, puzzle.id]
  );

  const circleLayout = React.useMemo(
    () =>
      puzzle.cutStyle === 'circles'
        ? generateCirclePuzzleLayout(boardW, boardH, puzzle.pieces, puzzle.cutSeed ?? puzzle.id)
        : puzzle.cutStyle === 'triangles'
          ? generateTrianglePuzzleLayout(
              boardW,
              boardH,
              getTriangleLineCountForPieces(puzzle.pieces),
              puzzle.cutSeed ?? puzzle.id
            )
          : null,
    [puzzle.cutStyle, boardW, boardH, puzzle.pieces, puzzle.cutSeed, puzzle.id]
  );

  const circleSeams = React.useMemo<CircleSeamGeometry[] | null>(
    () =>
      circleLayout
        ? circleLayout.seamPaths.map((s) => ({ ...s, path2d: makePath2D(s.path) }))
        : null,
    [circleLayout]
  );

  const pieceGeoms = React.useMemo<PieceGeometry[]>(() => {
    if (isCircles && circleLayout) {
      return circleLayout.pieces.map((p) => ({
        id: p.id,
        row: 0,
        col: p.id,
        origX: p.origX,
        origY: p.origY,
        w: p.w,
        h: p.h,
        neighbors: p.neighbors,
        edges: { top: 0, right: 0, bottom: 0, left: 0 },
        path: p.path,
        outerBorderPath2d: p.outerBorderPath ? makePath2D(p.outerBorderPath) : null,
        rightSeamPath: null,
        bottomSeamPath: null,
        path2d: makePath2D(p.path),
        rightSeamPath2d: null,
        bottomSeamPath2d: null,
      }));
    }
    const list: PieceGeometry[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const id = r * cols + c;
        const origX = c * cellW;
        const origY = r * cellH;
        const edges = edgeList[id];
        const path = buildJigsawPiecePath(origX, origY, cellW, cellH, edges);
        const rightSeamPath =
          c + 1 < cols
            ? buildJigsawSeamPath(origX, origY, cellW, cellH, 'right', edges.right, edges.profiles?.right)
            : null;
        const bottomSeamPath =
          r + 1 < rows
            ? buildJigsawSeamPath(origX, origY, cellW, cellH, 'bottom', edges.bottom, edges.profiles?.bottom)
            : null;
        const neighbors: number[] = [];
        if (c > 0) neighbors.push(id - 1);
        if (c + 1 < cols) neighbors.push(id + 1);
        if (r > 0) neighbors.push(id - cols);
        if (r + 1 < rows) neighbors.push(id + cols);
        list.push({
          id,
          row: r,
          col: c,
          origX,
          origY,
          w: cellW,
          h: cellH,
          neighbors,
          edges,
          path,
          outerBorderPath2d: null,
          rightSeamPath,
          bottomSeamPath,
          path2d: makePath2D(path),
          rightSeamPath2d: rightSeamPath ? makePath2D(rightSeamPath) : null,
          bottomSeamPath2d: bottomSeamPath ? makePath2D(bottomSeamPath) : null,
        });
      }
    }
    return list;
  }, [isCircles, circleLayout, cols, rows, cellW, cellH, edgeList]);

  const pieces = isCircles ? pieceGeoms.length : puzzle.pieces;
  const [initialDraft] = React.useState(() => loadPuzzleDraft(puzzle.id, pieces));
  if (!hasInitializedScatterRef.current && initialDraft !== null) {
    hasInitializedScatterRef.current = true;
    hasRestoredDraftRef.current = true;
  }

  // Load source image once per puzzle and smart-crop blank borders/frames for story illustrations
  const [loadedImage, setLoadedImage] = React.useState<LoadedPuzzleImage | null>(null);
  React.useEffect(() => {
    let cancelled = false;

    const processLoadedImage = (img: HTMLImageElement) => {
      if (cancelled || img.naturalWidth === 0 || img.naturalHeight === 0) return;

      const crop: CropRect =
        memory.category === 'story'
          ? analyzeImageSmartCrop(img)
          : {
              x: 0,
              y: 0,
              width: img.naturalWidth,
              height: img.naturalHeight,
              wasCropped: false,
            };

      let previewUrl = memory.imageUrl;
      if (crop.wasCropped && typeof document !== 'undefined') {
        const cropCanvas = document.createElement('canvas');
        cropCanvas.width = crop.width;
        cropCanvas.height = crop.height;
        const cropCtx = cropCanvas.getContext('2d');
        if (cropCtx) {
          cropCtx.imageSmoothingEnabled = true;
          cropCtx.imageSmoothingQuality = 'high';
          cropCtx.drawImage(
            img,
            crop.x,
            crop.y,
            crop.width,
            crop.height,
            0,
            0,
            crop.width,
            crop.height
          );
          try {
            previewUrl = cropCanvas.toDataURL('image/jpeg', 0.92);
          } catch {
            previewUrl = memory.imageUrl;
          }
        }
      }

      if (cancelled) return;
      setNaturalSize((prev) =>
        prev && prev.width === crop.width && prev.height === crop.height
          ? prev
          : { width: crop.width, height: crop.height }
      );
      setLoadedImage({ img, crop, previewUrl });
    };

    setLoadedImage(null);
    const img = new Image();
    img.decoding = 'async';
    img.src = memory.imageUrl;

    if (img.complete && img.naturalWidth > 0) {
      processLoadedImage(img);
    } else {
      img.onload = () => processLoadedImage(img);
    }

    return () => {
      cancelled = true;
      img.onload = null;
    };
  }, [memory.imageUrl, memory.category]);

  const lastReportedActualPiecesRef = React.useRef<number | null>(puzzle.actualPieces ?? null);
  React.useEffect(() => {
    if (!onResolvedPieceCount || !isCircles || !loadedImage || pieceGeoms.length <= 0) return;
    const count = pieceGeoms.length;
    if (lastReportedActualPiecesRef.current === count) return;
    lastReportedActualPiecesRef.current = count;
    onResolvedPieceCount(puzzle.id, count);
  }, [onResolvedPieceCount, isCircles, loadedImage, pieceGeoms.length, puzzle.id]);

  const displayImageUrl = loadedImage?.previewUrl ?? memory.imageUrl;

  // Pre-render the (smart-cropped) source image once onto an exact board-sized offscreen canvas
  const [boardCanvas, setBoardCanvas] = React.useState<HTMLCanvasElement | null>(null);
  React.useEffect(() => {
    if (!loadedImage) {
      setBoardCanvas(null);
      return;
    }

    const { img, crop } = loadedImage;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(boardW * dpr));
    canvas.height = Math.max(1, Math.round(boardH * dpr));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Exact `object-cover` / `xMidYMid slice` fit over the cropped artwork rect
    const scale = Math.max(boardW / crop.width, boardH / crop.height);
    const drawW = crop.width * scale;
    const drawH = crop.height * scale;
    const drawX = (boardW - drawW) / 2;
    const drawY = (boardH - drawH) / 2;

    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      img,
      crop.x,
      crop.y,
      crop.width,
      crop.height,
      drawX,
      drawY,
      drawW,
      drawH
    );
    setBoardCanvas(canvas);
  }, [loadedImage, boardW, boardH, dpr]);

  const [positions, setPositions] = React.useState<PiecePosition[]>(() =>
    initialDraft
      ? initialDraft.positions
      : isCircles
        ? createInitialScatteredPositionsForSpecs(
            pieceGeoms,
            tableSize.width,
            tableSize.height,
            tabPadding
          )
        : createInitialScatteredPositions(
            cols,
            rows,
            tableSize.width,
            tableSize.height,
            cellW,
            cellH,
            tabPadding
          )
  );
  const [groupIds, setGroupIds] = React.useState<number[]>(() =>
    initialDraft ? initialDraft.groupIds : Array.from({ length: pieces }, (_, i) => i)
  );
  const [groupOrder, setGroupOrder] = React.useState<number[]>(() =>
    initialDraft ? initialDraft.groupOrder : Array.from({ length: pieces }, (_, i) => i)
  );
  const [goldenSeams, setGoldenSeams] = React.useState<GoldenSeam[]>([]);
  const [showHint, setShowHint] = React.useState<boolean>(() => initialDraft?.showHint ?? false);
  const [bgMusicOn, setBgMusicOn] = React.useState<boolean>(
    () => soundEngine.getSettings().musicEnabled
  );
  const bgMusicOnRef = React.useRef<boolean>(bgMusicOn);
  bgMusicOnRef.current = bgMusicOn;
  const [completed, setCompleted] = React.useState<boolean>(false);
  const [completedOrigin, setCompletedOrigin] = React.useState<PiecePosition | null>(null);
  const [centerArrived, setCenterArrived] = React.useState<boolean>(false);
  const [showCompleteBanner, setShowCompleteBanner] = React.useState<boolean>(false);
  const [completionSweep, setCompletionSweep] = React.useState<CompletionSweepState | null>(null);

  const prevSizeRef = React.useRef<{ w: number; h: number; cellW: number; cellH: number }>({
    w: initialDraft ? initialDraft.tableW : tableSize.width,
    h: initialDraft ? initialDraft.tableH : tableSize.height,
    cellW: initialDraft ? initialDraft.cellW : cellW,
    cellH: initialDraft ? initialDraft.cellH : cellH,
  });

  // Re-scatter cleanly once real dimensions (or smart-cropped aspect) are measured on mount, and preserve relative layout on resize
  React.useEffect(() => {
    const prev = prevSizeRef.current;
    const tableChanged =
      Math.abs(prev.w - tableSize.width) >= 2 ||
      Math.abs(prev.h - tableSize.height) >= 2;
    const cellChanged =
      Math.abs(prev.cellW - cellW) >= 1 ||
      Math.abs(prev.cellH - cellH) >= 1;
    if (!tableChanged && !cellChanged) {
      return;
    }

    const sizeMismatch = positions.length !== pieces;
    const noPiecesMergedYet = !completed && (sizeMismatch || countUniqueGroups(groupIds) === pieces);
    if (
      sizeMismatch ||
      !hasInitializedScatterRef.current ||
      (!hasRestoredDraftRef.current &&
        cellChanged &&
        !tableChanged &&
        noPiecesMergedYet &&
        activeDragsRef.current.size === 0)
    ) {
      hasInitializedScatterRef.current = true;
      prevSizeRef.current = { w: tableSize.width, h: tableSize.height, cellW, cellH };
      if (sizeMismatch) {
        setGroupIds(Array.from({ length: pieces }, (_, i) => i));
        setGroupOrder(Array.from({ length: pieces }, (_, i) => i));
      }
      setPositions(
        isCircles
          ? createInitialScatteredPositionsForSpecs(
              pieceGeoms,
              tableSize.width,
              tableSize.height,
              tabPadding
            )
          : createInitialScatteredPositions(
              cols,
              rows,
              tableSize.width,
              tableSize.height,
              cellW,
              cellH,
              tabPadding
            )
      );
      return;
    }

    const scaleX = tableSize.width / Math.max(1, prev.w);
    const scaleY = tableSize.height / Math.max(1, prev.h);
    prevSizeRef.current = { w: tableSize.width, h: tableSize.height, cellW, cellH };

    setPositions((cur) => {
      if (completed) {
        return centerPositionsInTable(
          pieceGeoms.map((g) => ({ x: g.origX, y: g.origY })),
          tableSize.width,
          tableSize.height,
          isCircles ? boardW : cellW,
          isCircles ? boardH : cellH
        );
      }
      const anchorByGroup = new Map<number, { pieceId: number; x: number; y: number }>();
      cur.forEach((p, idx) => {
        const gId = groupIds[idx];
        const g = pieceGeoms[idx];
        const pw = g ? g.w : cellW;
        const ph = g ? g.h : cellH;
        if (!anchorByGroup.has(gId)) {
          anchorByGroup.set(gId, {
            pieceId: idx,
            x: Math.min(Math.max(tabPadding, p.x * scaleX), Math.max(tabPadding, tableSize.width - tabPadding - pw)),
            y: Math.min(Math.max(tabPadding, p.y * scaleY), Math.max(tabPadding, tableSize.height - tabPadding - ph)),
          });
        }
      });
      return cur.map((_, idx) => {
        const anchor = anchorByGroup.get(groupIds[idx])!;
        if (isCircles) {
          const aGeom = pieceGeoms[anchor.pieceId];
          const g = pieceGeoms[idx];
          return {
            x: anchor.x + (g.origX - aGeom.origX),
            y: anchor.y + (g.origY - aGeom.origY),
          };
        }
        const aRow = Math.floor(anchor.pieceId / cols);
        const aCol = anchor.pieceId % cols;
        const r = Math.floor(idx / cols);
        const c = idx % cols;
        return {
          x: anchor.x + (c - aCol) * cellW,
          y: anchor.y + (r - aRow) * cellH,
        };
      });
    });
  }, [tableSize.width, tableSize.height, cellW, cellH, boardW, boardH, cols, rows, pieces, isCircles, tabPadding, completed, groupIds, positions.length, pieceGeoms]);

  // Escape closes the puzzle cleanly; block context menu & text selection while playing
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        onClose();
      }
    };
    const preventContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };
    const preventSelectStart = (e: Event) => {
      e.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('contextmenu', preventContextMenu, true);
    window.addEventListener('selectstart', preventSelectStart, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('contextmenu', preventContextMenu, true);
      window.removeEventListener('selectstart', preventSelectStart, true);
    };
  }, [onClose]);

  // Quiet looping ambient music chosen randomly when opening a puzzle
  React.useEffect(() => {
    if (bgMusicOnRef.current) {
      musicPreviewEngine.playRandomPuzzleAmbient(`Фон пазлу (${puzzle.pieces} дет.)`, {
        volume: 0.46,
        priority: 1,
      });
    }
    return () => {
      musicPreviewEngine.stopLoop(0.45);
    };
  }, [puzzle.id, puzzle.pieces]);

  const handleToggleBgMusic = () => {
    soundEngine.playPop();
    setBgMusicOn((prev) => {
      const next = !prev;
      if (next) {
        musicPreviewEngine.playRandomPuzzleAmbient(`Фон пазлу (${puzzle.pieces} дет.)`, {
          volume: 0.46,
          priority: 2,
          ignoreMusicSetting: true,
        });
      } else {
        musicPreviewEngine.stopLoop(0.35);
      }
      return next;
    });
  };

  // Keep latest draft snapshot in a ref so we can flush immediately on hide/unmount
  const latestDraftRef = React.useRef({
    puzzleId: puzzle.id,
    tableW: tableSize.width,
    tableH: tableSize.height,
    cellW,
    cellH,
    positions,
    groupIds,
    groupOrder,
    showHint,
    completed,
  });
  latestDraftRef.current = {
    puzzleId: puzzle.id,
    tableW: tableSize.width,
    tableH: tableSize.height,
    cellW,
    cellH,
    positions,
    groupIds,
    groupOrder,
    showHint,
    completed,
  };

  // Auto-save in-progress puzzle board (debounced) so returning to the app resumes piece placement
  React.useEffect(() => {
    if (completed) {
      clearPuzzleDraft(puzzle.id);
      return;
    }
    const timer = window.setTimeout(() => {
      savePuzzleDraft({
        puzzleId: puzzle.id,
        tableW: tableSize.width,
        tableH: tableSize.height,
        cellW,
        cellH,
        positions,
        groupIds,
        groupOrder,
        showHint,
        updatedAt: Date.now(),
      });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [puzzle.id, tableSize.width, tableSize.height, cellW, cellH, positions, groupIds, groupOrder, showHint, completed]);

  React.useEffect(() => {
    const flush = () => {
      const snap = latestDraftRef.current;
      if (snap.completed) {
        clearPuzzleDraft(snap.puzzleId);
        return;
      }
      savePuzzleDraft({
        puzzleId: snap.puzzleId,
        tableW: snap.tableW,
        tableH: snap.tableH,
        cellW: snap.cellW,
        cellH: snap.cellH,
        positions: snap.positions,
        groupIds: snap.groupIds,
        groupOrder: snap.groupOrder,
        showHint: snap.showHint,
        updatedAt: Date.now(),
      });
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', onVisibility);
      flush();
    };
  }, []);

  // Report completion safely inside useEffect
  React.useEffect(() => {
    if (completed && !hasReportedCompleteRef.current) {
      hasReportedCompleteRef.current = true;
      clearPuzzleDraft(puzzle.id);
      const t = setTimeout(() => {
        soundEngine.playSuccessChime();
        musicPreviewEngine.playCue('puzzle_complete_harp', `Пазл складено (${puzzle.pieces} дет.)`, {
          volume: 0.78,
          priority: 4,
        });
      }, 160);
      onComplete(puzzle.id);
      return () => clearTimeout(t);
    }
  }, [completed, onComplete, puzzle.id, puzzle.pieces]);

  const allSeamPaths = React.useMemo(() => {
    if (isCircles && circleSeams) {
      return circleSeams.map((s) => s.path);
    }
    const paths: string[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const id = r * cols + c;
        const g = pieceGeoms[id];
        if (!g) continue;
        if (c + 1 < cols) {
          paths.push(
            buildJigsawSeamPath(
              g.origX,
              g.origY,
              cellW,
              cellH,
              'right',
              g.edges.right,
              g.edges.profiles?.right
            )
          );
        }
        if (r + 1 < rows) {
          paths.push(
            buildJigsawSeamPath(
              g.origX,
              g.origY,
              cellW,
              cellH,
              'bottom',
              g.edges.bottom,
              g.edges.profiles?.bottom
            )
          );
        }
      }
    }
    return paths;
  }, [isCircles, circleSeams, rows, cols, pieceGeoms, cellW, cellH]);

  // Trigger smooth glide to center and wait 5 seconds before revealing the completion banner
  React.useEffect(() => {
    if (!completed) return;
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setCenterArrived(true);
      });
    });
    const bannerTimer = setTimeout(() => setShowCompleteBanner(true), 5000);
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      clearTimeout(bannerTimer);
    };
  }, [completed]);

  // Run full-puzzle golden seam glint sweep (1.5x slower) and repeat in a new random direction every 5s
  React.useEffect(() => {
    if (!completed || allSeamPaths.length === 0) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    if (prefersReduced) return;

    let sweepClearTimer: ReturnType<typeof setTimeout> | null = null;
    let lastAngleDeg: number | null = null;
    const durationMs = 3150;

    const launchSweep = (startDelayMs: number) => {
      let angleDeg = Math.random() * 360;
      if (lastAngleDeg !== null) {
        const diff = Math.abs(((angleDeg - lastAngleDeg + 540) % 360) - 180);
        if (diff < 45) {
          angleDeg = (lastAngleDeg + 75 + Math.random() * 210) % 360;
        }
      }
      lastAngleDeg = angleDeg;

      const rad = (angleDeg * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const cx = boardW / 2;
      const cy = boardH / 2;
      const diag = Math.hypot(boardW, boardH);
      const bandW = Math.max(150, diag * 0.36);
      const xStart = -(diag / 2 + bandW * 0.65);
      const xEnd = diag / 2 + bandW * 0.65;

      // Sample up to 10 twinkling seam sparkles timed to the passing golden wave crest
      const maxSparkles = Math.min(10, Math.max(4, Math.round(allSeamPaths.length * 0.35)));
      const stride = Math.max(1, Math.floor(allSeamPaths.length / maxSparkles));
      const sparkles: SeamSparkle[] = [];
      for (let i = 0; i < allSeamPaths.length && sparkles.length < maxSparkles; i += stride) {
        const sampled = sampleSeamSparkles(allSeamPaths[i], 1, sparkles.length);
        if (sampled.length === 0) continue;
        const sp = sampled[0];
        const proj = (sp.x - cx) * cos + (sp.y - cy) * sin;
        const tNorm = Math.min(1, Math.max(0, (proj - xStart) / Math.max(1, xEnd - xStart)));
        const uEase = tNorm < 0.5 ? Math.sqrt(tNorm / 2) : 1 - Math.sqrt((1 - tNorm) / 2);
        sparkles.push({
          ...sp,
          size: sparkles.length % 2 === 0 ? 13 : 10,
          delayMs: Math.max(0, Math.round(startDelayMs + uEase * durationMs - 140)),
        });
      }

      seamTokenRef.current += 1;
      const sweepToken = seamTokenRef.current;
      setCompletionSweep({
        token: sweepToken,
        angleDeg,
        startDelayMs,
        durationMs,
        sparkles,
      });
      if (sweepClearTimer) clearTimeout(sweepClearTimer);
      sweepClearTimer = setTimeout(() => {
        setCompletionSweep((prev) => (prev && prev.token === sweepToken ? null : prev));
      }, startDelayMs + durationMs + 1350);
    };

    launchSweep(480);
    const repeatInterval = setInterval(() => {
      launchSweep(0);
    }, 5000);

    return () => {
      clearInterval(repeatInterval);
      if (sweepClearTimer) clearTimeout(sweepClearTimer);
    };
  }, [completed, allSeamPaths, boardW, boardH]);

  // Clear expired golden seam glow pulses
  React.useEffect(() => {
    if (goldenSeams.length === 0) return;
    const latestToken = goldenSeams[goldenSeams.length - 1].token;
    const t = setTimeout(() => {
      setGoldenSeams((prev) => prev.filter((s) => s.token > latestToken));
    }, 1480);
    return () => clearTimeout(t);
  }, [goldenSeams]);

  const uniqueGroupCount = React.useMemo(() => countUniqueGroups(groupIds), [groupIds]);

  const groupedPieces = React.useMemo(() => {
    const map = new Map<number, number[]>();
    for (let i = 0; i < groupIds.length; i++) {
      const gId = groupIds[i];
      const list = map.get(gId);
      if (list) list.push(i);
      else map.set(gId, [i]);
    }
    return map;
  }, [groupIds]);

  const solvedOriginX = (tableSize.width - boardW) / 2;
  const solvedOriginY = (tableSize.height - boardH) / 2;

  const lockedGroupIds = React.useMemo(
    () =>
      computeLockedGroupIds(
        showHint,
        completed,
        positions,
        groupIds,
        pieceGeoms,
        isCircles,
        cols,
        cellW,
        cellH,
        solvedOriginX,
        solvedOriginY
      ),
    [
      showHint,
      completed,
      positions,
      groupIds,
      pieceGeoms,
      isCircles,
      cols,
      cellW,
      cellH,
      solvedOriginX,
      solvedOriginY,
    ]
  );

  // Move any groups already aligned with the hint guide to the back layer when hint turns ON
  React.useEffect(() => {
    if (!showHint || completed || lockedGroupIds.size === 0) return;
    setGroupOrder((prev) => {
      const next = orderGroupsWithLockedBottom(prev, groupIds, lockedGroupIds, 3);
      const unchanged =
        next.length === prev.length && next.every((id, idx) => id === prev[idx]);
      return unchanged ? prev : next;
    });
  }, [showHint, completed, lockedGroupIds, groupIds]);

  // Keep latest values in a ref so drag handlers never re-attach or trigger React re-renders
  const latestRef = React.useRef({
    positions,
    groupIds,
    groupOrder,
    groupedPieces,
    lockedGroupIds,
    cols,
    rows,
    boardW,
    boardH,
    cellW,
    cellH,
    snapRadius,
    pieces,
    pieceGeoms,
    isCircles,
    circleSeams,
    tableSize,
    groupPad,
    dpr,
    boardCanvas,
    completed,
    showHint,
  });
  latestRef.current = {
    positions,
    groupIds,
    groupOrder,
    groupedPieces,
    lockedGroupIds,
    cols,
    rows,
    boardW,
    boardH,
    cellW,
    cellH,
    snapRadius,
    pieces,
    pieceGeoms,
    isCircles,
    circleSeams,
    tableSize,
    groupPad,
    dpr,
    boardCanvas,
    completed,
    showHint,
  };

  const registerGroupEl = React.useCallback((gId: number, el: HTMLDivElement | null) => {
    if (el) groupElMapRef.current.set(gId, el);
    else groupElMapRef.current.delete(gId);
  }, []);

  const registerCanvasEl = React.useCallback((gId: number, el: HTMLCanvasElement | null) => {
    if (el) canvasElMapRef.current.set(gId, el);
    else canvasElMapRef.current.delete(gId);
  }, []);

  const redrawSingleGroup = React.useCallback((gId: number, lifted: boolean) => {
    const st = latestRef.current;
    const canvas = canvasElMapRef.current.get(gId);
    const scratchCanvas = scratchCanvasRef.current;
    const memberIds = st.groupedPieces.get(gId);
    if (!canvas || !scratchCanvas || !st.boardCanvas || !memberIds || memberIds.length === 0) {
      return;
    }
    const bounds = computeGroupBounds(
      memberIds,
      st.positions,
      st.pieceGeoms,
      st.cellW,
      st.cellH,
      st.groupPad
    );
    paintGroupCanvas({
      canvas,
      scratchCanvas,
      boardCanvas: st.boardCanvas,
      boardW: st.boardW,
      boardH: st.boardH,
      cellW: st.cellW,
      cellH: st.cellH,
      cols: st.cols,
      rows: st.rows,
      dpr: st.dpr,
      memberIds,
      positions: st.positions,
      groupIds: st.groupIds,
      groupId: gId,
      pieceGeoms: st.pieceGeoms,
      isCircles: st.isCircles,
      circleSeams: st.circleSeams,
      bounds,
      lifted,
    });
  }, []);

  // Preserve active multi-touch transforms and z-indexes if another finger drops and triggers a re-render
  React.useLayoutEffect(() => {
    if (activeDragsRef.current.size === 0) return;
    for (const d of activeDragsRef.current.values()) {
      d.groupEl.style.zIndex = String(d.zIndex);
      d.groupEl.style.willChange = 'transform';
      d.groupEl.style.transform = `translate3d(${(d.baseX + d.dx).toFixed(2)}px, ${(d.baseY + d.dy).toFixed(2)}px, 0)`;
      if (d.seamEl) {
        d.seamEl.style.transform = `translate(${d.dx.toFixed(2)}px, ${d.dy.toFixed(2)}px)`;
      }
    }
  }, [positions, groupOrder, groupIds]);

  // Stable window pointer listeners attached only while at least one drag is active
  const hitTestPieceAtClientPoint = React.useCallback(
    (clientX: number, clientY: number, excludedGroupIds?: ReadonlySet<number>): number | null => {
      const tableEl = tableRef.current;
      const hitCtx = hitCtxRef.current;
      const st = latestRef.current;
      if (!tableEl || !hitCtx || st.completed) return null;

      const rect = tableEl.getBoundingClientRect();
      const px = clientX - rect.left - tableEl.clientLeft;
      const py = clientY - rect.top - tableEl.clientTop;
      if (px < 0 || py < 0 || px > tableEl.clientWidth || py > tableEl.clientHeight) {
        return null;
      }

      const candidateOrder =
        (excludedGroupIds && excludedGroupIds.size > 0) || st.lockedGroupIds.size > 0
          ? st.groupOrder.filter(
              (id) => !excludedGroupIds?.has(id) && !st.lockedGroupIds.has(id)
            )
          : st.groupOrder;

      hitCtx.lineWidth = 2;
      if (st.isCircles) {
        for (let i = candidateOrder.length - 1; i >= 0; i--) {
          const gId = candidateOrder[i];
          const members = st.groupedPieces.get(gId);
          if (!members) continue;
          for (let j = members.length - 1; j >= 0; j--) {
            const id = members[j];
            const g = st.pieceGeoms[id];
            const pos = st.positions[id];
            if (!g?.path2d || !pos) continue;
            if (px < pos.x - 4 || px > pos.x + g.w + 4 || py < pos.y - 4 || py > pos.y + g.h + 4) {
              continue;
            }
            const localX = px - (pos.x - g.origX);
            const localY = py - (pos.y - g.origY);
            if (
              hitCtx.isPointInPath(g.path2d, localX, localY, 'evenodd') ||
              hitCtx.isPointInStroke(g.path2d, localX, localY)
            ) {
              return gId;
            }
          }
        }
        return null;
      }
      return findTopPieceAtPoint(
        px,
        py,
        candidateOrder,
        st.groupedPieces,
        st.positions,
        st.pieceGeoms,
        st.cellW,
        st.cellH,
        (pieceId, localX, localY) => {
          const path2d = st.pieceGeoms[pieceId]?.path2d;
          if (!path2d) return false;
          return (
            hitCtx.isPointInPath(path2d, localX, localY) ||
            hitCtx.isPointInStroke(path2d, localX, localY)
          );
        }
      );
    },
    []
  );

  const handleWindowMoveRef = React.useRef<(e: PointerEvent) => void>(() => {});
  const handleWindowUpRef = React.useRef<(e: PointerEvent) => void>(() => {});

  const cleanupDragListeners = React.useCallback(() => {
    window.removeEventListener('pointermove', handleWindowMoveRef.current);
    window.removeEventListener('pointerup', handleWindowUpRef.current);
    window.removeEventListener('pointercancel', handleWindowUpRef.current);
  }, []);

  const cancelAllActiveDrags = React.useCallback(() => {
    cleanupDragListeners();
    for (const d of activeDragsRef.current.values()) {
      if (d.rafId !== null) {
        cancelAnimationFrame(d.rafId);
        d.rafId = null;
      }
      d.groupEl.style.willChange = 'auto';
      if (d.seamEl) {
        d.seamEl.style.transform = '';
      }
    }
    activeDragsRef.current.clear();
    dragZCounterRef.current = 0;
  }, [cleanupDragListeners]);

  handleWindowMoveRef.current = (e: PointerEvent) => {
    const d = activeDragsRef.current.get(e.pointerId);
    if (!d) return;

    const rawDx = e.clientX - d.startClientX;
    const rawDy = e.clientY - d.startClientY;
    d.dx = Math.min(Math.max(rawDx, d.minDx), d.maxDx);
    d.dy = Math.min(Math.max(rawDy, d.minDy), d.maxDy);

    if (d.rafId === null) {
      const pointerId = d.pointerId;
      d.rafId = requestAnimationFrame(() => {
        const cur = activeDragsRef.current.get(pointerId);
        if (!cur) return;
        cur.rafId = null;
        cur.groupEl.style.transform = `translate3d(${(cur.baseX + cur.dx).toFixed(2)}px, ${(cur.baseY + cur.dy).toFixed(2)}px, 0)`;
        if (cur.seamEl) {
          cur.seamEl.style.transform = `translate(${cur.dx.toFixed(2)}px, ${cur.dy.toFixed(2)}px)`;
        }
      });
    }
  };

  handleWindowUpRef.current = (e: PointerEvent) => {
    const d = activeDragsRef.current.get(e.pointerId);
    if (!d) return;

    if (d.rafId !== null) {
      cancelAnimationFrame(d.rafId);
      d.rafId = null;
    }
    activeDragsRef.current.delete(e.pointerId);
    if (activeDragsRef.current.size === 0) {
      cleanupDragListeners();
      dragZCounterRef.current = 0;
    }
    try {
      tableRef.current?.releasePointerCapture?.(d.pointerId);
    } catch {
      // ignore if capture was already released
    }

    d.groupEl.style.willChange = 'auto';
    if (d.seamEl) {
      d.seamEl.style.transform = '';
    }
    if (tableRef.current && activeDragsRef.current.size === 0) {
      tableRef.current.style.cursor =
        e.type !== 'pointercancel' &&
        e.pointerType === 'mouse' &&
        hitTestPieceAtClientPoint(e.clientX, e.clientY) !== null
          ? 'grab'
          : '';
    }

    // Do not snap into groups still held by another finger
    const otherDraggedGroupIds = new Set<number>();
    for (const other of activeDragsRef.current.values()) {
      otherDraggedGroupIds.add(other.groupId);
    }

    const st = latestRef.current;
    const { groupId, dx, dy } = d;
    const prevGroupIds = st.groupIds;

    const movedPositions =
      dx === 0 && dy === 0
        ? st.positions
        : st.positions.map((p, idx) =>
            prevGroupIds[idx] === groupId ? { x: p.x + dx, y: p.y + dy } : p
          );

    let result = st.isCircles
      ? snapAndMergeGroupByNeighbors(
          movedPositions,
          prevGroupIds,
          groupId,
          st.pieceGeoms,
          st.snapRadius,
          otherDraggedGroupIds
        )
      : snapAndMergeGroup(
          movedPositions,
          prevGroupIds,
          groupId,
          st.cols,
          st.rows,
          st.cellW,
          st.cellH,
          st.snapRadius,
          otherDraggedGroupIds
        );
    if (!result.snapped && st.showHint) {
      const originX = (st.tableSize.width - st.boardW) / 2;
      const originY = (st.tableSize.height - st.boardH) / 2;
      result = st.isCircles
        ? snapGroupToBoardOriginBySpecs(
            movedPositions,
            prevGroupIds,
            groupId,
            st.pieceGeoms,
            originX,
            originY,
            st.snapRadius,
            otherDraggedGroupIds
          )
        : snapGroupToBoardOrigin(
            movedPositions,
            prevGroupIds,
            groupId,
            st.cols,
            st.rows,
            st.cellW,
            st.cellH,
            originX,
            originY,
            st.snapRadius,
            otherDraggedGroupIds
          );
    }

    const rebuildGroupedPieces = (ids: readonly number[]) => {
      const map = new Map<number, number[]>();
      for (let i = 0; i < ids.length; i++) {
        const gId = ids[i];
        const list = map.get(gId);
        if (list) list.push(i);
        else map.set(gId, [i]);
      }
      return map;
    };

    if (result.snapped) {
      const remaining = countUniqueGroups(result.groupIds);
      const originX = (st.tableSize.width - st.boardW) / 2;
      const originY = (st.tableSize.height - st.boardH) / 2;
      const nextLocked = computeLockedGroupIds(
        st.showHint,
        remaining === 1,
        result.positions,
        result.groupIds,
        st.pieceGeoms,
        st.isCircles,
        st.cols,
        st.cellW,
        st.cellH,
        originX,
        originY
      );
      st.lockedGroupIds = nextLocked;

      if (result.mergedGroupCount > 0) {
        st.groupIds = result.groupIds;
        st.groupedPieces = rebuildGroupedPieces(result.groupIds);
        setGroupIds(result.groupIds);

        // Identify exact newly joined interior seams for golden glow
        seamTokenRef.current += 1;
        const currentToken = seamTokenRef.current;
        const newSeams: GoldenSeam[] = [];
        if (st.isCircles && st.circleSeams) {
          for (let i = 0; i < st.circleSeams.length; i++) {
            const s = st.circleSeams[i];
            if (
              prevGroupIds[s.a] !== prevGroupIds[s.b] &&
              result.groupIds[s.a] === result.groupIds[s.b]
            ) {
              newSeams.push({
                key: `c-${s.a}-${s.b}-${i}-${currentToken}`,
                anchorPieceId: s.a,
                path: s.path,
                token: currentToken,
              });
            }
          }
        } else {
          for (let r = 0; r < st.rows; r++) {
            for (let c = 0; c < st.cols; c++) {
              const id = r * st.cols + c;
              if (c + 1 < st.cols) {
                const rightId = r * st.cols + (c + 1);
                if (
                  prevGroupIds[id] !== prevGroupIds[rightId] &&
                  result.groupIds[id] === result.groupIds[rightId]
                ) {
                  const g = st.pieceGeoms[id];
                  newSeams.push({
                    key: `${id}-r-${currentToken}`,
                    anchorPieceId: id,
                    path: buildJigsawSeamPath(
                      g.origX,
                      g.origY,
                      st.cellW,
                      st.cellH,
                      'right',
                      g.edges.right,
                      g.edges.profiles?.right
                    ),
                    token: currentToken,
                  });
                }
              }
              if (r + 1 < st.rows) {
                const bottomId = (r + 1) * st.cols + c;
                if (
                  prevGroupIds[id] !== prevGroupIds[bottomId] &&
                  result.groupIds[id] === result.groupIds[bottomId]
                ) {
                  const g = st.pieceGeoms[id];
                  newSeams.push({
                    key: `${id}-b-${currentToken}`,
                    anchorPieceId: id,
                    path: buildJigsawSeamPath(
                      g.origX,
                      g.origY,
                      st.cellW,
                      st.cellH,
                      'bottom',
                      g.edges.bottom,
                      g.edges.profiles?.bottom
                    ),
                    token: currentToken,
                  });
                }
              }
            }
          }
        }
        // Attach radiating golden star sparkles along welded seams (capped so large merges stay tasteful)
        const maxSparkleTotal = 8;
        let usedSparkles = 0;
        const step = Math.max(1, Math.floor(newSeams.length / maxSparkleTotal));
        const enrichedSeams = newSeams.map((seam, idx) => {
          if (usedSparkles >= maxSparkleTotal || idx % step !== 0) return seam;
          const perSeam = newSeams.length <= 2 ? 2 : 1;
          const sparkles = sampleSeamSparkles(
            seam.path,
            Math.min(perSeam, maxSparkleTotal - usedSparkles),
            idx
          );
          usedSparkles += sparkles.length;
          return { ...seam, sparkles };
        });
        soundEngine.playPuzzleSnapGlow(st.pieces - remaining + 1, enrichedSeams.length);
        setGoldenSeams(enrichedSeams);
      } else {
        // Snapped solo onto its expected spot on the hint projection
        redrawSingleGroup(groupId, false);
        soundEngine.playPuzzleSnapGlow(st.pieces - remaining + 1, 1);
        const members = st.groupedPieces.get(groupId);
        if (members && members.length > 0) {
          seamTokenRef.current += 1;
          const currentToken = seamTokenRef.current;
          const maxSeatOutlines = Math.min(members.length, 4);
          const seatSeams: GoldenSeam[] = [];
          for (let i = 0; i < maxSeatOutlines; i++) {
            const id = members[i];
            const g = st.pieceGeoms[id];
            if (!g) continue;
            seatSeams.push({
              key: `seat-${id}-${currentToken}`,
              anchorPieceId: id,
              path: g.path,
              token: currentToken,
              sparkles: i === 0 ? sampleSeamSparkles(g.path, 1, 0) : undefined,
              isSeat: true,
            });
          }
          if (seatSeams.length > 0) {
            setGoldenSeams(seatSeams);
          }
        }
      }

      st.positions = result.positions;
      if (remaining === 1) {
        st.completed = true;
        const firstGeom = st.pieceGeoms[0];
        const dropOrigin = {
          x: result.positions[0].x - (firstGeom ? firstGeom.origX : 0),
          y: result.positions[0].y - (firstGeom ? firstGeom.origY : 0),
        };
        setPositions(result.positions);
        setCompletedOrigin(dropOrigin);
        setCenterArrived(false);
        setShowCompleteBanner(false);
        setCompleted(true);
      } else {
        setPositions(result.positions);
        const activeSet = new Set(result.groupIds);
        const nextOrder = orderGroupsWithLockedBottom(
          [...st.groupOrder.filter((id) => activeSet.has(id) && id !== groupId), groupId],
          result.groupIds,
          nextLocked,
          3
        );
        st.groupOrder = nextOrder;
        setGroupOrder(nextOrder);
      }
    } else {
      // Drop without merging: restore non-lifted border/shadow and commit final position once
      redrawSingleGroup(groupId, false);
      if (dx !== 0 || dy !== 0) {
        st.positions = movedPositions;
        setPositions(movedPositions);
      }
      const nextOrder = orderGroupsWithLockedBottom(
        [...st.groupOrder.filter((id) => id !== groupId), groupId],
        prevGroupIds,
        st.lockedGroupIds,
        3
      );
      const unchanged =
        nextOrder.length === st.groupOrder.length &&
        nextOrder.every((id, idx) => id === st.groupOrder[idx]);
      if (unchanged) {
        d.groupEl.style.zIndex = String(nextOrder.indexOf(groupId) + 1);
      } else {
        st.groupOrder = nextOrder;
        setGroupOrder(nextOrder);
      }
    }
  };

  // Cleanup any stray listeners / animation frames if modal closes mid-drag
  React.useEffect(() => {
    return () => {
      cancelAllActiveDrags();
    };
  }, [cancelAllActiveDrags]);

  const handleTablePointerDown = React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const st = latestRef.current;
      if (st.completed) return;
      if (e.target instanceof Element && e.target.closest('button')) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (activeDragsRef.current.has(e.pointerId)) return;

      const currentlyDraggedGroupIds = new Set<number>();
      for (const d of activeDragsRef.current.values()) {
        currentlyDraggedGroupIds.add(d.groupId);
      }

      const pieceId = hitTestPieceAtClientPoint(e.clientX, e.clientY, currentlyDraggedGroupIds);
      if (pieceId === null) return;

      const gId = st.groupIds[pieceId];
      if (currentlyDraggedGroupIds.has(gId) || st.lockedGroupIds.has(gId)) return;

      const groupEl = groupElMapRef.current.get(gId);
      const memberIds = st.groupedPieces.get(gId);
      if (!groupEl || !memberIds || memberIds.length === 0) return;

      e.preventDefault();
      e.stopPropagation();

      // Precompute group bounds & clamping limits once on pointerdown
      const bounds = computeGroupBounds(
        memberIds,
        st.positions,
        st.pieceGeoms,
        st.cellW,
        st.cellH,
        st.groupPad
      );
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (let i = 0; i < memberIds.length; i++) {
        const id = memberIds[i];
        const p = st.positions[id];
        const g = st.pieceGeoms[id];
        const pw = g ? g.w : st.cellW;
        const ph = g ? g.h : st.cellH;
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x + pw > maxX) maxX = p.x + pw;
        if (p.y + ph > maxY) maxY = p.y + ph;
      }
      const pad = 8;

      const zIndex = 500 + (dragZCounterRef.current % 90);
      dragZCounterRef.current += 1;

      groupEl.style.zIndex = String(zIndex);
      groupEl.style.willChange = 'transform';
      if (tableRef.current && e.pointerType === 'mouse') {
        tableRef.current.style.cursor = 'grabbing';
      }
      redrawSingleGroup(gId, true);

      const wasEmpty = activeDragsRef.current.size === 0;
      activeDragsRef.current.set(e.pointerId, {
        pointerId: e.pointerId,
        groupId: gId,
        groupEl,
        canvasEl: canvasElMapRef.current.get(gId) ?? null,
        seamEl: seamGroupElMapRef.current.get(gId) ?? null,
        zIndex,
        baseX: bounds.boxX,
        baseY: bounds.boxY,
        startClientX: e.clientX,
        startClientY: e.clientY,
        minDx: pad - minX,
        maxDx: st.tableSize.width - pad - maxX,
        minDy: pad - minY,
        maxDy: st.tableSize.height - pad - maxY,
        dx: 0,
        dy: 0,
        rafId: null,
      });

      try {
        e.currentTarget.setPointerCapture?.(e.pointerId);
      } catch {
        // ignore unsupported pointer capture environments
      }

      if (wasEmpty) {
        window.addEventListener('pointermove', handleWindowMoveRef.current, { passive: true });
        window.addEventListener('pointerup', handleWindowUpRef.current);
        window.addEventListener('pointercancel', handleWindowUpRef.current);
      }
    },
    [hitTestPieceAtClientPoint, redrawSingleGroup]
  );

  const handleTablePointerMove = React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const tableEl = tableRef.current;
      if (!tableEl || activeDragsRef.current.size > 0 || e.pointerType !== 'mouse') return;
      if (latestRef.current.completed) {
        tableEl.style.cursor = '';
        return;
      }
      if (e.target instanceof Element && e.target.closest('button')) {
        tableEl.style.cursor = '';
        return;
      }
      tableEl.style.cursor = hitTestPieceAtClientPoint(e.clientX, e.clientY) !== null ? 'grab' : '';
    },
    [hitTestPieceAtClientPoint]
  );

  const handleTablePointerLeave = React.useCallback(() => {
    if (activeDragsRef.current.size === 0 && tableRef.current) {
      tableRef.current.style.cursor = '';
    }
  }, []);

  const handleRestart = () => {
    soundEngine.playPageFlip();
    cancelAllActiveDrags();
    setGoldenSeams([]);
    setCompletionSweep(null);
    setCompleted(false);
    setCompletedOrigin(null);
    setCenterArrived(false);
    setShowCompleteBanner(false);
    hasReportedCompleteRef.current = false;
    hasRestoredDraftRef.current = false;
    clearPuzzleDraft(puzzle.id);
    setGroupIds(Array.from({ length: pieces }, (_, i) => i));
    setGroupOrder(Array.from({ length: pieces }, (_, i) => i));
    setPositions(
      isCircles
        ? createInitialScatteredPositionsForSpecs(
            pieceGeoms,
            tableSize.width,
            tableSize.height,
            tabPadding
          )
        : createInitialScatteredPositions(
            cols,
            rows,
            tableSize.width,
            tableSize.height,
            cellW,
            cellH,
            tabPadding
          )
    );
  };

  // Group golden seams by owning groupId so they follow dragged groups smoothly in rAF
  const goldenSeamsByGroup = React.useMemo(() => {
    if (goldenSeams.length === 0) return [];
    const map = new Map<
      number,
      {
        token: number;
        items: { d: string; translate: string; sparkles?: readonly SeamSparkle[]; subtle?: boolean }[];
      }
    >();
    for (const seam of goldenSeams) {
      const g = pieceGeoms[seam.anchorPieceId];
      const pos = positions[seam.anchorPieceId];
      const gId = groupIds[seam.anchorPieceId];
      if (!g || !pos) continue;
      const tx = pos.x - g.origX;
      const ty = pos.y - g.origY;
      const entryItem = {
        d: seam.path,
        translate: `${tx.toFixed(2)},${ty.toFixed(2)}`,
        sparkles: seam.sparkles,
        subtle: seam.isSeat,
      };
      const entry = map.get(gId);
      if (entry) entry.items.push(entryItem);
      else map.set(gId, { token: seam.token, items: [entryItem] });
    }
    return Array.from(map.entries()).map(([gId, val]) => ({
      gId,
      token: val.token,
      items: val.items,
    }));
  }, [goldenSeams, pieceGeoms, positions, groupIds]);

  const solvedSeamPaths = React.useMemo(
    () => goldenSeams.map((s) => s.path),
    [goldenSeams]
  );

  const solvedSeamSparkles = React.useMemo(
    () => goldenSeams.flatMap((s) => (s.sparkles ? [...s.sparkles] : [])),
    [goldenSeams]
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Пазл: ${memory.title}`}
      data-testid="puzzle-game-modal"
      onContextMenu={(e) => e.preventDefault()}
      className="fixed inset-0 z-[95] bg-[#E8F0DD] text-[#3B281E] flex flex-col overflow-hidden select-none touch-none"
      style={{
        background:
          'radial-gradient(circle at 20% 10%, #FFF9EE 0%, #EEF6E6 55%, #DFECD2 100%)',
        WebkitTouchCallout: 'none',
        WebkitUserSelect: 'none',
        touchAction: 'none',
      }}
    >
      {/* Compact Top Bar */}
      <header className="shrink-0 z-20 bg-[#FFF9EE]/95 backdrop-blur-xs border-b-2 border-[#3B281E]/15">
        <div className="w-full px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2 sm:gap-4">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-base sm:text-xl font-bold text-[#3B281E] truncate leading-tight">
              {memory.title}
            </h2>
            <p className="text-xs sm:text-sm font-bold text-[#6E5849] tabular-nums">
              {completed ? (
                <span className="text-[#2D6A4F]">Пазл складено!</span>
              ) : (
                <>
                  Фрагментів: <span className="text-[#2D6A4F]">{uniqueGroupCount}</span> / {pieces} ·{' '}
                  {puzzle.cutStyle === 'circles'
                    ? 'кола'
                    : puzzle.cutStyle === 'triangles'
                      ? 'трик.'
                      : `${cols}×${rows}`}
                </>
              )}
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleBgMusic}
              aria-pressed={bgMusicOn}
              aria-label={bgMusicOn ? 'Вимкнути фонову мелодію' : 'Увімкнути фонову мелодію'}
              data-testid="puzzle-music-toggle"
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border-2 font-extrabold text-xs sm:text-sm cursor-pointer transition-colors whitespace-nowrap ${
                bgMusicOn
                  ? 'bg-[#EEF6E6] border-[#2D6A4F]/60 text-[#1B4332] hover:bg-[#E1EED4]'
                  : 'bg-white border-[#3B281E]/20 text-[#6E5849] hover:bg-[#FDF4E3]'
              }`}
            >
              {bgMusicOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span className="hidden sm:inline">Мелодія</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                setShowHint((prev) => !prev);
              }}
              data-testid="puzzle-hint-toggle"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 font-extrabold text-xs sm:text-sm cursor-pointer transition-colors whitespace-nowrap ${
                showHint
                  ? 'bg-[#FDF4E3] border-[#E9961A] text-[#9A5B0B]'
                  : 'bg-white border-[#3B281E]/20 text-[#3B281E] hover:bg-[#FDF4E3]'
              }`}
            >
              {showHint ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              <span className="hidden sm:inline">Підказка</span>
            </button>

            <button
              type="button"
              onClick={handleRestart}
              aria-label="Перемішати пазл"
              data-testid="puzzle-restart-button"
              className="w-10 h-10 rounded-xl bg-white hover:bg-[#FDF4E3] border-2 border-[#3B281E]/20 flex items-center justify-center text-[#3B281E] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Закрити пазл"
              data-testid="puzzle-close-button"
              className="w-10 h-10 rounded-xl bg-white hover:bg-[#FCEEE9] border-2 border-[#3B281E]/20 flex items-center justify-center text-[#3B281E] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Single Unified Free-Form Jigsaw Tabletop */}
      <div
        ref={tableRef}
        data-testid="puzzle-tabletop"
        onPointerDown={handleTablePointerDown}
        onPointerMove={handleTablePointerMove}
        onPointerLeave={handleTablePointerLeave}
        onContextMenu={(e) => e.preventDefault()}
        className="relative flex-1 m-2 sm:m-3 rounded-3xl overflow-hidden border-3 sm:border-4 border-[#8B6A49]/40 shadow-inner select-none touch-none"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, #FBF5E8 0%, #F1E6CE 72%, #E7D8BA 100%)',
          WebkitTouchCallout: 'none',
          WebkitUserSelect: 'none',
          touchAction: 'none',
        }}
      >
        {/* Optional faint ghost guide centered on table */}
        {showHint && !completed && (loadedImage || memory.category !== 'story') && (
          <img
            src={displayImageUrl}
            alt=""
            draggable={false}
            referrerPolicy="no-referrer"
            className="pointer-events-none select-none object-cover opacity-20"
            style={{
              position: 'absolute',
              left: solvedOriginX,
              top: solvedOriginY,
              width: boardW,
              height: boardH,
            }}
          />
        )}

        {completed ? (
          <div
            data-testid="puzzle-solved-image"
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: boardW,
              height: boardH,
              transform: `translate3d(${(centerArrived ? solvedOriginX : (completedOrigin?.x ?? solvedOriginX)).toFixed(2)}px, ${(centerArrived ? solvedOriginY : (completedOrigin?.y ?? solvedOriginY)).toFixed(2)}px, 0)`,
              transition: centerArrived
                ? 'transform 720ms cubic-bezier(0.22, 1, 0.36, 1)'
                : 'none',
              willChange: 'transform',
            }}
          >
            <div
              className="relative w-full h-full overflow-hidden rounded-[14px] bg-white"
              style={{
                boxShadow: centerArrived
                  ? '0 0 0 4px #2D6A4F, 0 12px 30px rgba(59, 40, 30, 0.18)'
                  : '0 0 0 4px #F7C234, 0 8px 20px rgba(59, 40, 30, 0.16)',
                transition: 'box-shadow 700ms ease',
              }}
            >
              <img
                src={displayImageUrl}
                alt={memory.title}
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover block"
              />
              {allSeamPaths.length > 0 && (
                <svg
                  data-testid="puzzle-solved-seams"
                  width={boardW}
                  height={boardH}
                  viewBox={`0 0 ${boardW} ${boardH}`}
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                >
                  {allSeamPaths.map((d, idx) => (
                    <path
                      key={idx}
                      d={d}
                      fill="none"
                      stroke="rgba(59, 40, 30, 0.2)"
                      strokeWidth={1.05}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ))}
                </svg>
              )}
            </div>

            {completionSweep && allSeamPaths.length > 0 && (
              <CompletionSeamSweep
                key={`sweep-${completionSweep.token}`}
                paths={allSeamPaths}
                boardW={boardW}
                boardH={boardH}
                sweep={completionSweep}
              />
            )}

            {solvedSeamPaths.length > 0 && (
              <svg
                width={boardW}
                height={boardH}
                viewBox={`0 0 ${boardW} ${boardH}`}
                className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
              >
                <g
                  key={`gold-solved-${goldenSeams[0].token}`}
                  data-testid="golden-seam-glow"
                  className="pointer-events-none animate-gold-seam-glow"
                >
                  <GoldenSeamPaths paths={solvedSeamPaths} sparkles={solvedSeamSparkles} />
                </g>
              </svg>
            )}
          </div>
        ) : (
          <>
            {groupOrder.map((gId, orderIdx) => {
              const memberIds = groupedPieces.get(gId);
              if (!memberIds || memberIds.length === 0) return null;
              return (
                <PuzzleGroupLayer
                  key={`grp-${gId}`}
                  groupId={gId}
                  memberIds={memberIds}
                  positions={positions}
                  groupIds={groupIds}
                  pieceGeoms={pieceGeoms}
                  isCircles={isCircles}
                  circleSeams={circleSeams}
                  boardCanvas={boardCanvas}
                  scratchCanvas={scratchCanvasRef.current}
                  boardW={boardW}
                  boardH={boardH}
                  cellW={cellW}
                  cellH={cellH}
                  cols={cols}
                  rows={rows}
                  dpr={dpr}
                  groupPad={groupPad}
                  zIndex={orderIdx + 1}
                  locked={lockedGroupIds.has(gId)}
                  registerGroupEl={registerGroupEl}
                  registerCanvasEl={registerCanvasEl}
                />
              );
            })}

            {/* Lightweight overlay SVG rendered only during brief golden seam glow pulses */}
            {goldenSeamsByGroup.length > 0 && (
              <svg
                width={tableSize.width}
                height={tableSize.height}
                viewBox={`0 0 ${tableSize.width} ${tableSize.height}`}
                className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
                style={{ zIndex: 600 }}
              >
                {goldenSeamsByGroup.map((grp) => (
                  <g
                    key={`gold-live-${grp.gId}-${grp.token}`}
                    ref={(el) => {
                      if (el) seamGroupElMapRef.current.set(grp.gId, el);
                      else seamGroupElMapRef.current.delete(grp.gId);
                    }}
                    data-testid="golden-seam-glow"
                    className="pointer-events-none animate-gold-seam-glow"
                  >
                    {grp.items.map((item, idx) => (
                      <g key={idx} transform={`translate(${item.translate})`}>
                        <GoldenSeamPaths
                          paths={[item.d]}
                          sparkles={item.sparkles}
                          subtle={item.subtle}
                        />
                      </g>
                    ))}
                  </g>
                ))}
              </svg>
            )}
          </>
        )}

        {/* Small cozy corner reference thumbnail when Hint is active */}
        {showHint && !completed && (loadedImage || memory.category !== 'story') && (
          <button
            type="button"
            onClick={() => setShowHint(false)}
            aria-label="Сховати підказку"
            className="absolute top-3 right-3 w-28 sm:w-36 rounded-2xl overflow-hidden bg-white p-1 border-2 border-[#E9961A]/75 shadow-lg cursor-pointer"
            style={{ zIndex: 700 }}
          >
            <img
              src={displayImageUrl}
              alt="Зразок"
              draggable={false}
              referrerPolicy="no-referrer"
              className="w-full h-auto rounded-xl object-contain block"
            />
          </button>
        )}

        {/* Celebration Overlay Banner */}
        {completed && showCompleteBanner && (
          <div
            className="absolute inset-x-0 bottom-4 sm:bottom-6 flex justify-center px-3 pointer-events-none"
            style={{ zIndex: 750 }}
          >
            <section
              data-testid="puzzle-complete-banner"
              className="relative pointer-events-auto w-full max-w-lg rounded-3xl bg-[#FFF9EE]/96 backdrop-blur-xs border-4 border-[#2D6A4F] px-5 py-4 sm:px-6 sm:py-5 shadow-2xl animate-pop-celebrate flex flex-col items-center text-center gap-3"
            >
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  setShowCompleteBanner(false);
                }}
                aria-label="Сховати привітання"
                data-testid="puzzle-complete-banner-close"
                className="absolute top-3 right-3 w-8 h-8 rounded-xl bg-white/90 hover:bg-[#FCEEE9] border-2 border-[#3B281E]/18 flex items-center justify-center text-[#5D473A] hover:text-[#3B281E] cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2.5 text-[#2D6A4F] px-7">
                <Sparkles className="w-7 h-7 text-[#E9961A] shrink-0" />
                <h3 className="font-display text-2xl sm:text-3xl font-bold">
                  Ура! Пазл складено!
                </h3>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 w-full">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="flex-1 min-w-36 px-5 py-2.5 rounded-2xl bg-[#FDF4E3] hover:bg-[#F9E7C4] border-2 border-[#E9961A] text-[#3B281E] font-display font-bold text-base sm:text-lg cursor-pointer whitespace-nowrap"
                >
                  Скласти ще раз
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 min-w-36 px-5 py-2.5 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-base sm:text-lg border-b-4 border-[#1B4332] cursor-pointer whitespace-nowrap"
                >
                  До галереї
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
