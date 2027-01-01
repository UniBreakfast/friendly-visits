import React from 'react';
import {
  ArrowLeft,
  Eraser,
  Eye,
  EyeOff,
  LayoutGrid,
  Lock,
  Palette,
  Pipette,
  RotateCcw,
  Star,
  Undo2,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  COLORING_CANVAS_ID,
  COLORING_DEFAULT_FILL,
  COLORING_OUTLINE_HEX,
  COLORING_PAGES,
  COLORING_PALETTE,
  COTTAGE_COLORING_PAGES,
  MAX_CUSTOM_COLORS,
  ColoringDetail,
  ColoringPageDefinition,
  ColoringPrimitive,
  ColoringStateMap,
  countColoredRegions,
  getColoringPageDisplayTitle,
  getColoringPageKey,
  getColoringStarCost,
  getRegionShadeSpec,
  loadColoringState,
  loadCustomColors,
  saveColoringState,
  saveCustomColors,
} from '../game/coloringPages';
import { ExtractedPalette, loadExtractedPalette } from '../game/colorExtractor';
import { useBackHandler } from '../utils/backNavigation';
import { musicPreviewEngine } from '../utils/musicPreviewSynth';
import { soundEngine } from '../utils/sound';

interface ColoringModalProps {
  stars?: number;
  purchasedColoringKeys?: readonly string[];
  onPurchasePage?: (pageKey: string) => boolean;
  initialPageKey?: string | null;
  onSelectedPageKeyChange?: (pageKey: string | null) => void;
  onClose: () => void;
}

function rgbToHex(r: number, g: number, b: number, a: number): string {
  const alpha = a / 255;
  const br = Math.round(r * alpha + 255 * (1 - alpha));
  const bg = Math.round(g * alpha + 255 * (1 - alpha));
  const bb = Math.round(b * alpha + 255 * (1 - alpha));
  const toHex = (v: number) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0');
  return `#${toHex(br)}${toHex(bg)}${toHex(bb)}`.toUpperCase();
}

function mixColors(baseHex: string, targetHex: string, targetRatio = 0.15): string {
  const cleanBase = baseHex.trim().replace(/^#/, '');
  const cleanTarget = targetHex.trim().replace(/^#/, '');
  if (!/^[0-9A-Fa-f]{6}$/.test(cleanBase) || !/^[0-9A-Fa-f]{6}$/.test(cleanTarget)) {
    return COLORING_DEFAULT_FILL;
  }
  const mix = (a: number, b: number) => Math.round(a * (1 - targetRatio) + b * targetRatio);
  const toHex = (v: number) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0');
  const r = mix(parseInt(cleanBase.slice(0, 2), 16), parseInt(cleanTarget.slice(0, 2), 16));
  const g = mix(parseInt(cleanBase.slice(2, 4), 16), parseInt(cleanTarget.slice(2, 4), 16));
  const b = mix(parseInt(cleanBase.slice(4, 6), 16), parseInt(cleanTarget.slice(4, 6), 16));
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function renderPrimitive(
  primitive: ColoringPrimitive,
  props: React.SVGProps<SVGElement> & { 'data-region-id'?: string }
): React.ReactElement {
  switch (primitive.kind) {
    case 'path':
      return <path d={primitive.d} {...(props as React.SVGProps<SVGPathElement>)} />;
    case 'circle':
      return (
        <circle
          cx={primitive.cx}
          cy={primitive.cy}
          r={primitive.r}
          {...(props as React.SVGProps<SVGCircleElement>)}
        />
      );
    case 'ellipse':
      return (
        <ellipse
          cx={primitive.cx}
          cy={primitive.cy}
          rx={primitive.rx}
          ry={primitive.ry}
          transform={primitive.transform}
          {...(props as React.SVGProps<SVGEllipseElement>)}
        />
      );
    case 'rect':
      return (
        <rect
          x={primitive.x}
          y={primitive.y}
          width={primitive.width}
          height={primitive.height}
          rx={primitive.rx}
          transform={primitive.transform}
          {...(props as React.SVGProps<SVGRectElement>)}
        />
      );
  }
}

const OWNER_EXCLUDED_REGION_IDS: ReadonlySet<string> = new Set(['bg', 'ground']);
const ALL_COLORING_PAGES: ReadonlyArray<ColoringPageDefinition> = [
  ...COLORING_PAGES,
  ...COTTAGE_COLORING_PAGES,
];

function ColoringLayers({
  page,
  fills,
  interactive = false,
  hoverTargetColor,
  hoveredRegionId,
  setHoveredRegionId,
  onFillRegion,
  excludeRegionIds,
  includeGroundShadows = true,
  includeCanvas = true,
}: {
  page: ColoringPageDefinition;
  fills: Record<string, string>;
  interactive?: boolean;
  hoverTargetColor?: string;
  hoveredRegionId?: string | null;
  setHoveredRegionId?: React.Dispatch<React.SetStateAction<string | null>>;
  onFillRegion?: (regionId: string, event?: React.MouseEvent<SVGElement>) => void;
  excludeRegionIds?: ReadonlySet<string>;
  includeGroundShadows?: boolean;
  includeCanvas?: boolean;
}) {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const canvasBaseFill = fills[COLORING_CANVAS_ID] ?? COLORING_DEFAULT_FILL;
  const canvasFill =
    interactive && hoverTargetColor && hoveredRegionId === COLORING_CANVAS_ID
      ? mixColors(canvasBaseFill, hoverTargetColor, 0.15)
      : canvasBaseFill;

  const { visibleRegions, shadedRegionMap, clippedRegions, detailsByRegion, topDetails } =
    React.useMemo(() => {
      const visible = excludeRegionIds
        ? page.regions.filter((r) => !excludeRegionIds.has(r.id))
        : page.regions;
      const regionIds = new Set(visible.map((r) => r.id));
      const shadeMap = new Map<string, NonNullable<ReturnType<typeof getRegionShadeSpec>>>();
      const byRegion = new Map<string, ColoringDetail[]>();
      const top: ColoringDetail[] = [];
      const clippedIds = new Set<string>();

      for (const region of visible) {
        const shade = getRegionShadeSpec(region);
        if (shade) {
          shadeMap.set(region.id, shade);
          clippedIds.add(region.id);
        }
      }

      for (const detail of page.details) {
        if (detail.afterRegionId && regionIds.has(detail.afterRegionId)) {
          const list = byRegion.get(detail.afterRegionId);
          if (list) {
            list.push(detail);
          } else {
            byRegion.set(detail.afterRegionId, [detail]);
          }
          if (detail.clipToRegion) {
            clippedIds.add(detail.afterRegionId);
          }
        } else {
          top.push(detail);
        }
      }

      return {
        visibleRegions: visible,
        shadedRegionMap: shadeMap,
        clippedRegions: visible.filter((r) => clippedIds.has(r.id)),
        detailsByRegion: byRegion,
        topDetails: top,
      };
    }, [page, excludeRegionIds]);

  return (
    <>
      <defs>
        {clippedRegions.map((region) => {
          const shade = shadedRegionMap.get(region.id);
          return (
            <React.Fragment key={`def-${region.id}`}>
              <clipPath id={`${uid}-cp-${region.id}`}>
                {renderPrimitive(region.shape, {})}
              </clipPath>
              {shade && (
                <mask
                  id={`${uid}-mk-${region.id}`}
                  maskUnits="userSpaceOnUse"
                  x="0"
                  y="0"
                  width="400"
                  height="400"
                >
                  <rect x="0" y="0" width="400" height="400" fill="#FFFFFF" />
                  <g transform={`translate(${shade.dx}, ${-shade.dy})`}>
                    {renderPrimitive(region.shape, { fill: '#000000' })}
                  </g>
                </mask>
              )}
            </React.Fragment>
          );
        })}
      </defs>

      {includeCanvas && (
        <rect
          x="0"
          y="0"
          width="400"
          height="400"
          fill={canvasFill}
          role={interactive ? 'button' : undefined}
          aria-label={interactive ? 'Фон малюнка' : undefined}
          data-region-id={interactive ? COLORING_CANVAS_ID : undefined}
          className={
            interactive
              ? 'cursor-pointer transition-[fill] duration-300 ease-out focus:outline-none'
              : undefined
          }
          onPointerEnter={
            interactive && setHoveredRegionId
              ? (e) => {
                  if (e.pointerType === 'mouse') setHoveredRegionId(COLORING_CANVAS_ID);
                }
              : undefined
          }
          onPointerLeave={
            interactive && setHoveredRegionId
              ? (e) => {
                  if (e.pointerType === 'mouse') {
                    setHoveredRegionId((prev) => (prev === COLORING_CANVAS_ID ? null : prev));
                  }
                }
              : undefined
          }
          onClick={
            interactive && onFillRegion
              ? (e) => {
                  setHoveredRegionId?.(null);
                  onFillRegion(COLORING_CANVAS_ID, e);
                }
              : undefined
          }
        />
      )}
      <g strokeLinecap="round" strokeLinejoin="round">
        {visibleRegions.map((region) => {
          const baseFill = fills[region.id] ?? COLORING_DEFAULT_FILL;
          const fill =
            interactive && hoverTargetColor && hoveredRegionId === region.id
              ? mixColors(baseFill, hoverTargetColor, 0.15)
              : baseFill;
          const strokeWidth = region.strokeWidth ?? 3.8;
          const shade = shadedRegionMap.get(region.id);
          const attachedDetails = detailsByRegion.get(region.id);
          return (
            <React.Fragment key={region.id}>
              {renderPrimitive(region.shape, {
                fill,
                stroke: 'none',
                role: interactive ? 'button' : undefined,
                'aria-label': interactive ? region.label : undefined,
                'data-region-id': interactive ? region.id : undefined,
                className: interactive
                  ? 'cursor-pointer transition-[fill] duration-300 ease-out focus:outline-none'
                  : undefined,
                onPointerEnter:
                  interactive && setHoveredRegionId
                    ? (e) => {
                        if (e.pointerType === 'mouse') setHoveredRegionId(region.id);
                      }
                    : undefined,
                onPointerLeave:
                  interactive && setHoveredRegionId
                    ? (e) => {
                        if (e.pointerType === 'mouse') {
                          setHoveredRegionId((prev) => (prev === region.id ? null : prev));
                        }
                      }
                    : undefined,
                onClick:
                  interactive && onFillRegion
                    ? (e) => {
                        setHoveredRegionId?.(null);
                        onFillRegion(region.id, e);
                      }
                    : undefined,
              })}
              {shade && (
                <rect
                  x="0"
                  y="0"
                  width="400"
                  height="400"
                  fill="#5A4638"
                  fillOpacity={shade.opacity}
                  clipPath={`url(#${uid}-cp-${region.id})`}
                  mask={`url(#${uid}-mk-${region.id})`}
                  className="pointer-events-none"
                />
              )}
              {attachedDetails &&
                attachedDetails.map((detail: ColoringDetail, idx: number) => (
                  <React.Fragment key={`detail-${region.id}-${idx}`}>
                    {renderPrimitive(detail.shape, {
                      fill: detail.fill ?? 'none',
                      stroke: detail.stroke ?? COLORING_OUTLINE_HEX,
                      strokeWidth: detail.stroke === 'none' ? 0 : (detail.strokeWidth ?? 3),
                      strokeDasharray: detail.dasharray,
                      opacity: detail.opacity,
                      clipPath: detail.clipToRegion ? `url(#${uid}-cp-${region.id})` : undefined,
                      className: 'pointer-events-none',
                    })}
                  </React.Fragment>
                ))}
              {renderPrimitive(region.shape, {
                fill: 'none',
                stroke: COLORING_OUTLINE_HEX,
                strokeWidth,
                className: 'pointer-events-none',
              })}
              {includeGroundShadows &&
                region.id === 'ground' &&
                page.groundShadows &&
                page.groundShadows.map((shadow: ColoringDetail, idx: number) => (
                  <React.Fragment key={`ground-shadow-${idx}`}>
                    {renderPrimitive(shadow.shape, {
                      fill: shadow.fill ?? 'none',
                      stroke: shadow.stroke ?? 'none',
                      strokeWidth: shadow.stroke === 'none' ? 0 : (shadow.strokeWidth ?? 0),
                      opacity: shadow.opacity,
                      className: 'pointer-events-none',
                    })}
                  </React.Fragment>
                ))}
            </React.Fragment>
          );
        })}
      </g>
      <g className="pointer-events-none" strokeLinecap="round" strokeLinejoin="round">
        {topDetails.map((detail: ColoringDetail, idx: number) => (
          <React.Fragment key={idx}>
            {renderPrimitive(detail.shape, {
              fill: detail.fill ?? 'none',
              stroke: detail.stroke ?? COLORING_OUTLINE_HEX,
              strokeWidth: detail.stroke === 'none' ? 0 : (detail.strokeWidth ?? 3),
              strokeDasharray: detail.dasharray,
              opacity: detail.opacity,
            })}
          </React.Fragment>
        ))}
      </g>
    </>
  );
}

function ColoringSvg({
  page,
  fills,
  ownerPage,
  ownerFills,
  interactive = false,
  hoverTargetColor,
  svgRef,
  onFillRegion,
  className = 'w-full h-full',
}: {
  page: ColoringPageDefinition;
  fills: Record<string, string>;
  ownerPage?: ColoringPageDefinition;
  ownerFills?: Record<string, string>;
  interactive?: boolean;
  hoverTargetColor?: string;
  svgRef?: React.Ref<SVGSVGElement>;
  onFillRegion?: (regionId: string, event?: React.MouseEvent<SVGElement>) => void;
  className?: string;
}) {
  const [hoveredRegionId, setHoveredRegionId] = React.useState<string | null>(null);
  const overlay = page.ownerOverlay;
  const ownerTransform = overlay
    ? `translate(${overlay.x - overlay.ownerCenterX * overlay.scale} ${overlay.bottomY - overlay.ownerBottomY * overlay.scale}) scale(${overlay.scale})`
    : undefined;

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={page.viewBox}
      className={className}
      role={interactive ? 'img' : undefined}
      aria-label={interactive ? `Розмальовка: ${page.title}` : undefined}
      aria-hidden={interactive ? undefined : true}
      onPointerLeave={interactive ? () => setHoveredRegionId(null) : undefined}
    >
      <ColoringLayers
        page={page}
        fills={fills}
        interactive={interactive}
        hoverTargetColor={hoverTargetColor}
        hoveredRegionId={hoveredRegionId}
        setHoveredRegionId={setHoveredRegionId}
        onFillRegion={onFillRegion}
      />
      {overlay && ownerPage && ownerTransform && (
        <g transform={ownerTransform} className="pointer-events-none">
          <ColoringLayers
            page={ownerPage}
            fills={ownerFills ?? {}}
            excludeRegionIds={OWNER_EXCLUDED_REGION_IDS}
            includeGroundShadows={false}
            includeCanvas={false}
          />
        </g>
      )}
    </svg>
  );
}

interface LoupeSample {
  hex: string;
  /** CSS position relative to canvas wrapper */
  x: number;
  y: number;
  /** Box size of rendered canvas */
  boxW: number;
  boxH: number;
  /** Native pixel coordinate in image canvas */
  px: number;
  py: number;
  isTouch: boolean;
}

function EyedropperOverlay({
  page,
  onPickColor,
  onCancel,
}: {
  page: ColoringPageDefinition;
  onPickColor: (hex: string) => void;
  onCancel: () => void;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const loupeCanvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const isPointerDownRef = React.useRef(false);
  const [status, setStatus] = React.useState<'loading' | 'ready' | 'error'>('loading');
  const [sample, setSample] = React.useState<LoupeSample | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    setSample(null);

    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = img.naturalWidth || 1024;
      canvas.height = img.naturalHeight || 1024;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        setStatus('error');
        return;
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      setStatus('ready');
    };
    img.onerror = () => {
      if (!cancelled) setStatus('error');
    };
    img.src = page.referenceImageUrl;

    return () => {
      cancelled = true;
    };
  }, [page.referenceImageUrl]);

  React.useEffect(() => {
    if (!sample) return;
    const srcCanvas = canvasRef.current;
    const loupeCanvas = loupeCanvasRef.current;
    if (!srcCanvas || !loupeCanvas) return;
    const lCtx = loupeCanvas.getContext('2d');
    if (!lCtx) return;

    const zoomCells = 35;
    const half = Math.floor(zoomCells / 2);
    const size = loupeCanvas.width;
    lCtx.fillStyle = '#FFFFFF';
    lCtx.fillRect(0, 0, size, size);
    lCtx.imageSmoothingEnabled = false;
    lCtx.drawImage(
      srcCanvas,
      sample.px - half,
      sample.py - half,
      zoomCells,
      zoomCells,
      0,
      0,
      size,
      size
    );
  }, [sample]);

  const readSampleAtEvent = React.useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>): LoupeSample | null => {
      const canvas = canvasRef.current;
      if (!canvas || status !== 'ready') return null;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
      const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
      const px = Math.max(
        0,
        Math.min(canvas.width - 1, Math.floor((x / rect.width) * canvas.width))
      );
      const py = Math.max(
        0,
        Math.min(canvas.height - 1, Math.floor((y / rect.height) * canvas.height))
      );

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return null;
      try {
        const data = ctx.getImageData(px, py, 1, 1).data;
        const hex = rgbToHex(data[0], data[1], data[2], data[3]);
        return {
          hex,
          x,
          y,
          boxW: rect.width,
          boxH: rect.height,
          px,
          py,
          isTouch: e.pointerType === 'touch',
        };
      } catch {
        setStatus('error');
        return null;
      }
    },
    [status]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    e.stopPropagation();
    isPointerDownRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unavailable
    }
    const next = readSampleAtEvent(e);
    if (next) setSample(next);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isPointerDownRef.current && e.pointerType !== 'mouse') return;
    const next = readSampleAtEvent(e);
    if (next) setSample(next);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isPointerDownRef.current) return;
    isPointerDownRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const finalSample = readSampleAtEvent(e) ?? sample;
    if (finalSample) {
      onPickColor(finalSample.hex);
    }
  };

  const handlePointerCancel = () => {
    isPointerDownRef.current = false;
    setSample(null);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isPointerDownRef.current && e.pointerType === 'mouse') {
      setSample(null);
    }
  };

  // Compute safe clamped loupe position so it never clips off edges
  let loupeLeft = 0;
  let loupeTop = 0;
  if (sample) {
    const loupeRadius = 61;
    const margin = 10;
    const verticalOffset = sample.isTouch ? 122 : 104;
    loupeLeft = Math.max(
      loupeRadius + margin,
      Math.min(sample.boxW - loupeRadius - margin, sample.x)
    );
    const placeAbove = sample.y - verticalOffset - loupeRadius >= margin;
    loupeTop = placeAbove
      ? sample.y - verticalOffset
      : Math.min(sample.boxH - loupeRadius - margin, sample.y + verticalOffset);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Піпетка: ${page.title}`}
      data-testid="coloring-eyedropper"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      className="fixed inset-0 z-[85] flex flex-col bg-[#FFF9EE] h-[100dvh] w-screen overflow-hidden overscroll-contain"
    >
      {/* Top header */}
      <div className="flex items-center justify-between gap-2 px-3 py-2.5 sm:px-5 sm:py-3 border-b border-[#3B281E]/12 bg-[#FFF9EE] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-[#FDF4E3] border-2 border-[#E9961A]/70 flex items-center justify-center shrink-0">
            <Pipette className="w-5 h-5 text-[#C97B1A]" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-2xl font-bold text-[#3B281E] leading-tight truncate">
              Піпетка: {page.title}
            </h2>
            <p className="text-xs font-bold text-[#6E5849] leading-tight truncate">
              Торкнися або потягни по зображенню, щоб взяти колір
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {sample && (
            <div className="hidden sm:flex items-center p-1.5 rounded-xl bg-white border-2 border-[#3B281E]/15 shadow-xs">
              <span
                className="w-6 h-6 rounded-md border border-[#3B281E]/25 shrink-0"
                style={{ backgroundColor: sample.hex }}
              />
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              onCancel();
            }}
            aria-label="Закрити піпетку"
            data-testid="coloring-eyedropper-close"
            className="w-10 h-10 rounded-xl bg-white hover:bg-[#FDF4E3] border-2 border-[#3B281E]/20 flex items-center justify-center text-[#3B281E] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Large original illustration stage */}
      <div className="flex-1 min-h-0 min-w-0 flex items-center justify-center p-3 sm:p-5 bg-[#EFE6D4] [container-type:size]">
        <div className="relative w-[min(100cqw,100cqh)] h-[min(100cqw,100cqh)] rounded-2xl sm:rounded-3xl bg-white border-3 border-[#3B281E]/22 shadow-xl overflow-hidden select-none">
          <canvas
            ref={canvasRef}
            data-testid="coloring-eyedropper-canvas"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            onPointerLeave={handlePointerLeave}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            className={`w-full h-full block touch-none cursor-crosshair ${
              status === 'ready' ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {status === 'loading' && (
            <div className="absolute inset-0 flex items-center justify-center text-sm font-bold text-[#6E5849]">
              Завантажую оригінал…
            </div>
          )}

          {status === 'error' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center">
              <p className="text-sm font-bold text-[#9B3418]">
                Не вдалося прочитати кольори з цього зображення.
              </p>
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 rounded-xl bg-white border-2 border-[#3B281E]/20 text-sm font-extrabold text-[#3B281E] cursor-pointer"
              >
                Повернутися
              </button>
            </div>
          )}

          {/* Tiny crosshair at exact sampled pixel */}
          {sample && status === 'ready' && (
            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 border-white shadow-[0_0_0_1.5px_rgba(43,33,24,0.85)]"
              style={{ left: sample.x, top: sample.y }}
            />
          )}

          {/* Magnifier loupe */}
          {sample && status === 'ready' && (
            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
              style={{ left: loupeLeft, top: loupeTop }}
            >
              <div
                className="relative w-[118px] h-[118px] rounded-full overflow-hidden border-[6px] shadow-xl ring-2 ring-[#2B2118]/75 bg-white"
                style={{ borderColor: sample.hex }}
              >
                <canvas
                  ref={loupeCanvasRef}
                  width={106}
                  height={106}
                  className="w-full h-full block"
                />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-2 h-2 border-2 border-white shadow-[0_0_0_1px_rgba(43,33,24,0.85)]" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom hint bar */}
      <div className="shrink-0 px-4 py-2.5 border-t border-[#3B281E]/12 bg-[#FFF9EE] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          {sample && (
            <span
              className="w-5 h-5 rounded-md border border-[#3B281E]/25 shrink-0"
              style={{ backgroundColor: sample.hex }}
            />
          )}
          <span className="text-xs sm:text-sm font-bold text-[#6E5849] truncate">
            {sample
              ? 'Відпусти, щоб обрати цей відтінок'
              : 'Відпусти палець або натисни мишею на потрібний відтінок'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            soundEngine.playPop();
            onCancel();
          }}
          className="px-4 py-2 rounded-xl bg-white hover:bg-[#FDF4E3] border-2 border-[#3B281E]/20 text-sm font-extrabold text-[#3B281E] shrink-0 cursor-pointer"
        >
          Скасувати
        </button>
      </div>
    </div>
  );
}

function computeFitGrid(
  count: number,
  width: number,
  height: number,
  gap: number
): { cols: number; rows: number } {
  if (count <= 0 || width <= 0 || height <= 0) {
    return { cols: Math.max(1, Math.min(8, count)), rows: 1 };
  }
  let bestCols = 1;
  let bestRows = count;
  let bestScore = -Infinity;

  for (let cols = 1; cols <= count; cols++) {
    const rows = Math.ceil(count / cols);
    const cellW = (width - gap * (cols - 1)) / cols;
    const cellH = (height - gap * (rows - 1)) / rows;
    if (cellW <= 0 || cellH <= 0) continue;
    // Favor the largest usable tile size while slightly preferring balanced rows/columns
    const minSide = Math.min(cellW, cellH);
    const ratio = Math.max(cellW / cellH, cellH / cellW);
    const emptySlots = cols * rows - count;
    const score = minSide - Math.max(0, ratio - 1.35) * 8 - emptySlots * 0.6;
    if (score > bestScore) {
      bestScore = score;
      bestCols = cols;
      bestRows = rows;
    }
  }

  return { cols: bestCols, rows: bestRows };
}

function ExtractedPaletteOverlay({
  page,
  activeColor,
  onPickColor,
  onCancel,
}: {
  page: ColoringPageDefinition;
  activeColor: string;
  onPickColor: (hex: string) => void;
  onCancel: () => void;
}) {
  const [status, setStatus] = React.useState<'loading' | 'ready' | 'error'>('loading');
  const [palette, setPalette] = React.useState<ExtractedPalette | null>(null);
  const gridContainerRef = React.useRef<HTMLDivElement | null>(null);
  const [containerSize, setContainerSize] = React.useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  React.useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    setPalette(null);
    loadExtractedPalette(page.referenceImageUrl)
      .then((result) => {
        if (cancelled) return;
        setPalette(result);
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [page.referenceImageUrl]);

  React.useLayoutEffect(() => {
    const el = gridContainerRef.current;
    if (!el) return;
    const updateSize = () => {
      setContainerSize({ width: el.clientWidth, height: el.clientHeight });
    };
    updateSize();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateSize);
      return () => window.removeEventListener('resize', updateSize);
    }
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [status]);

  const activeUpper = activeColor.toUpperCase();
  const colors = palette?.colors ?? [];
  const displayTitle = getColoringPageDisplayTitle(page);
  const isDense = colors.length > 64;
  const gapPx =
    containerSize.width < 520 || containerSize.height < 420
      ? isDense
        ? 4
        : 6
      : isDense
        ? 6
        : 8;
  const { cols, rows } = React.useMemo(
    () => computeFitGrid(colors.length, containerSize.width, containerSize.height, gapPx),
    [colors.length, containerSize.width, containerSize.height, gapPx]
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Палітра з малюнка: ${displayTitle}`}
      data-testid="coloring-extracted-palette"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      className="fixed inset-0 z-[85] flex flex-col bg-[#FFF9EE] h-[100dvh] w-screen overflow-hidden overscroll-contain"
    >
      {/* Compact top header */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 sm:px-4 sm:py-2.5 border-b border-[#3B281E]/12 bg-[#FFF9EE] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white border-2 border-[#E9961A]/65 overflow-hidden shrink-0 shadow-xs">
            <img
              src={page.referenceImageUrl}
              alt={displayTitle}
              draggable={false}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-xl font-bold text-[#3B281E] leading-tight truncate">
              Палітра: {displayTitle}
            </h2>
            <p className="text-[11px] sm:text-xs font-bold text-[#6E5849] leading-tight truncate">
              Обери відтінок із малюнка
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playPop();
            onCancel();
          }}
          aria-label="Закрити палітру"
          data-testid="coloring-palette-close"
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white hover:bg-[#FDF4E3] border-2 border-[#3B281E]/20 flex items-center justify-center text-[#3B281E] shrink-0 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Viewport-fitting unified swatch grid */}
      <div className="flex-1 min-h-0 min-w-0 overflow-hidden p-2.5 sm:p-3.5 bg-[#F4ECDC]">
        {status === 'loading' && (
          <div className="h-full flex items-center justify-center text-sm sm:text-base font-bold text-[#6E5849]">
            Підбираю кольори з малюнка…
          </div>
        )}

        {status === 'error' && (
          <div className="h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
            <p className="text-sm sm:text-base font-bold text-[#9B3418]">
              Не вдалося прочитати кольори з цього зображення.
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                onCancel();
              }}
              className="px-4 py-2 rounded-xl bg-white border-2 border-[#3B281E]/20 text-sm font-extrabold text-[#3B281E] cursor-pointer"
            >
              Повернутися
            </button>
          </div>
        )}

        {status === 'ready' && colors.length > 0 && (
          <div
            ref={gridContainerRef}
            className="w-full h-full grid"
            style={{
              gap: `${gapPx}px`,
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
            }}
          >
            {colors.map((hex) => {
              const selected = activeUpper === hex.toUpperCase();
              return (
                <button
                  key={hex}
                  type="button"
                  aria-label="Обрати відтінок"
                  aria-pressed={selected}
                  data-testid="coloring-extracted-swatch"
                  onClick={() => onPickColor(hex)}
                  style={{ backgroundColor: hex }}
                  className={`w-full h-full min-h-0 min-w-0 rounded-xl sm:rounded-2xl border-2 sm:border-3 transition-transform cursor-pointer shadow-xs ${
                    selected
                      ? 'border-[#2B2118] scale-[1.03] shadow-lg ring-2 ring-[#E9961A] z-10'
                      : 'border-[#3B281E]/22 hover:scale-[1.03] hover:shadow-md'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Compact bottom bar */}
      <div className="shrink-0 px-3 py-2 sm:px-4 border-t border-[#3B281E]/12 bg-[#FFF9EE] flex items-center justify-between gap-3">
        <span className="text-xs font-bold text-[#6E5849] truncate">
          Торкнися потрібного прямокутника, щоб малювати ним
        </span>
        <button
          type="button"
          onClick={() => {
            soundEngine.playPop();
            onCancel();
          }}
          className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-[#FDF4E3] border-2 border-[#3B281E]/20 text-xs sm:text-sm font-extrabold text-[#3B281E] shrink-0 cursor-pointer"
        >
          Скасувати
        </button>
      </div>
    </div>
  );
}

export function ColoringModal({
  stars,
  purchasedColoringKeys,
  onPurchasePage,
  initialPageKey = null,
  onSelectedPageKeyChange,
  onClose,
}: ColoringModalProps) {
  const gatingEnabled = purchasedColoringKeys !== undefined && onPurchasePage !== undefined;
  const purchasedSet = React.useMemo(
    () => new Set<string>(purchasedColoringKeys ?? []),
    [purchasedColoringKeys]
  );
  const isPageOwned = React.useCallback(
    (pageKey: string) => !gatingEnabled || purchasedSet.has(pageKey),
    [gatingEnabled, purchasedSet]
  );

  const [savedStates, setSavedStates] = React.useState<ColoringStateMap>(() => loadColoringState());
  const [customColors, setCustomColors] = React.useState<string[]>(() => loadCustomColors());
  const [purchasePreviewPage, setPurchasePreviewPage] =
    React.useState<ColoringPageDefinition | null>(null);
  const [selectedPageKey, setSelectedPageKey] = React.useState<string | null>(() => {
    if (!initialPageKey) return null;
    if (purchasedColoringKeys !== undefined && onPurchasePage !== undefined && !purchasedColoringKeys.includes(initialPageKey)) {
      return null;
    }
    return ALL_COLORING_PAGES.some((p) => getColoringPageKey(p) === initialPageKey)
      ? initialPageKey
      : null;
  });

  const updateSelectedPageKey = React.useCallback(
    (nextKey: string | null) => {
      setSelectedPageKey(nextKey);
      onSelectedPageKeyChange?.(nextKey);
    },
    [onSelectedPageKeyChange]
  );
  const [activeColor, setActiveColor] = React.useState<string>(COLORING_PALETTE[0].hex);
  const [isEraser, setIsEraser] = React.useState<boolean>(false);
  const [referenceMode, setReferenceMode] = React.useState<'hidden' | 'small' | 'large'>('small');
  const [isEyedropperOpen, setIsEyedropperOpen] = React.useState<boolean>(false);
  const [isPaletteOpen, setIsPaletteOpen] = React.useState<boolean>(false);
  const [twoTapZoom, setTwoTapZoom] = React.useState<boolean>(false);
  const [zoomView, setZoomView] = React.useState<{ tx: number; ty: number; scale: number } | null>(
    null
  );
  const [confirmClear, setConfirmClear] = React.useState<boolean>(false);
  const [bgMusicOn, setBgMusicOn] = React.useState<boolean>(
    () => soundEngine.getSettings().musicEnabled
  );
  const bgMusicOnRef = React.useRef<boolean>(bgMusicOn);
  bgMusicOnRef.current = bgMusicOn;
  const [undoStacks, setUndoStacks] = React.useState<
    Partial<Record<string, Array<Record<string, string>>>>
  >({});
  const svgRef = React.useRef<SVGSVGElement | null>(null);
  const canvasBoxRef = React.useRef<HTMLDivElement | null>(null);
  const zoomTimerRef = React.useRef<number | null>(null);
  const canvasHoldTimerRef = React.useRef<number | null>(null);
  const canvasHoldStartRef = React.useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const canvasLongZoomTriggeredRef = React.useRef<boolean>(false);
  const blockCanvasClicksUntilRef = React.useRef<number>(0);

  const clearCanvasHold = React.useCallback(() => {
    if (canvasHoldTimerRef.current !== null) {
      window.clearTimeout(canvasHoldTimerRef.current);
      canvasHoldTimerRef.current = null;
    }
    canvasHoldStartRef.current = null;
  }, []);

  const scheduleZoomAutoClear = React.useCallback(() => {
    if (zoomTimerRef.current !== null) {
      window.clearTimeout(zoomTimerRef.current);
    }
    zoomTimerRef.current = window.setTimeout(() => {
      zoomTimerRef.current = null;
      setZoomView(null);
    }, 3000);
  }, []);

  const clearZoom = React.useCallback(() => {
    clearCanvasHold();
    canvasLongZoomTriggeredRef.current = false;
    if (zoomTimerRef.current !== null) {
      window.clearTimeout(zoomTimerRef.current);
      zoomTimerRef.current = null;
    }
    setZoomView(null);
  }, [clearCanvasHold]);

  React.useEffect(() => clearZoom, [clearZoom]);

  const startZoomAtPoint = React.useCallback(
    (clientX: number, clientY: number, scale = 2.4) => {
      const box = canvasBoxRef.current;
      if (!box) return;
      const rect = box.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      const minOffset = 100 - 100 * scale;
      const tx = Math.max(minOffset, Math.min(0, 50 - nx * 100 * scale));
      const ty = Math.max(minOffset, Math.min(0, 50 - ny * 100 * scale));
      setZoomView({ tx, ty, scale });
      scheduleZoomAutoClear();
    },
    [scheduleZoomAutoClear]
  );

  const handleCanvasPointerDown = React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!twoTapZoom || zoomView) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (performance.now() < blockCanvasClicksUntilRef.current) return;
      clearCanvasHold();
      canvasLongZoomTriggeredRef.current = false;
      const startX = e.clientX;
      const startY = e.clientY;
      canvasHoldStartRef.current = { x: startX, y: startY, pointerId: e.pointerId };
      canvasHoldTimerRef.current = window.setTimeout(() => {
        canvasHoldTimerRef.current = null;
        canvasHoldStartRef.current = null;
        canvasLongZoomTriggeredRef.current = true;
        blockCanvasClicksUntilRef.current = performance.now() + 800;
        soundEngine.playPop();
        startZoomAtPoint(startX, startY, 4);
      }, 400);
    },
    [twoTapZoom, zoomView, clearCanvasHold, startZoomAtPoint]
  );

  const handleCanvasPointerMove = React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const start = canvasHoldStartRef.current;
      if (!start || start.pointerId !== e.pointerId) return;
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 12) {
        clearCanvasHold();
      }
    },
    [clearCanvasHold]
  );

  const handleCanvasPointerEnd = React.useCallback(() => {
    clearCanvasHold();
    if (canvasLongZoomTriggeredRef.current) {
      canvasLongZoomTriggeredRef.current = false;
      blockCanvasClicksUntilRef.current = performance.now() + 350;
      scheduleZoomAutoClear();
    }
  }, [clearCanvasHold, scheduleZoomAutoClear]);

  const closeEyedropper = React.useCallback(() => {
    blockCanvasClicksUntilRef.current = performance.now() + 500;
    setIsEyedropperOpen(false);
  }, []);

  const closePalette = React.useCallback(() => {
    blockCanvasClicksUntilRef.current = performance.now() + 500;
    setIsPaletteOpen(false);
  }, []);

  const activePage = React.useMemo(
    () =>
      selectedPageKey
        ? ALL_COLORING_PAGES.find((p) => getColoringPageKey(p) === selectedPageKey) ?? null
        : null,
    [selectedPageKey]
  );

  const activePageKey = activePage ? getColoringPageKey(activePage) : null;
  const activeFills = activePageKey ? (savedStates[activePageKey] ?? {}) : {};
  const activeUndoStack = activePageKey ? (undoStacks[activePageKey] ?? []) : [];

  const activeOwnerPage = React.useMemo(() => {
    const ownerId = activePage?.ownerOverlay?.animalId;
    if (!ownerId || !isPageOwned(ownerId)) return undefined;
    return COLORING_PAGES.find((p) => p.animalId === ownerId);
  }, [activePage, isPageOwned]);
  const activeOwnerFills = activeOwnerPage ? (savedStates[activeOwnerPage.animalId] ?? {}) : undefined;

  const activeDisplayTitle = activePage ? getColoringPageDisplayTitle(activePage) : '';

  // Quiet looping ambient music chosen randomly while coloring modal is open
  React.useEffect(() => {
    if (bgMusicOnRef.current) {
      musicPreviewEngine.playRandomPuzzleAmbient('Фон розмальовки', {
        volume: 0.46,
        priority: 1,
      });
    }
    return () => {
      musicPreviewEngine.stopLoop(0.45);
    };
  }, []);

  const handleToggleBgMusic = () => {
    soundEngine.playPop();
    const label = activeDisplayTitle ? `Фон розмальовки (${activeDisplayTitle})` : 'Фон розмальовки';
    setBgMusicOn((prev) => {
      const next = !prev;
      if (next) {
        musicPreviewEngine.playRandomPuzzleAmbient(label, {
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

  const activeColorLabel = React.useMemo(() => {
    const upper = activeColor.toUpperCase();
    const match = COLORING_PALETTE.find((s) => s.hex.toUpperCase() === upper);
    return match ? match.label : upper;
  }, [activeColor]);

  const handleBackOrClose = React.useCallback(() => {
    if (purchasePreviewPage) {
      soundEngine.playPop();
      setPurchasePreviewPage(null);
    } else if (isEyedropperOpen) {
      soundEngine.playPop();
      closeEyedropper();
    } else if (isPaletteOpen) {
      soundEngine.playPop();
      closePalette();
    } else if (selectedPageKey) {
      soundEngine.playPop();
      clearZoom();
      updateSelectedPageKey(null);
      setConfirmClear(false);
    } else {
      soundEngine.playPop();
      clearZoom();
      onClose();
    }
  }, [
    purchasePreviewPage,
    isEyedropperOpen,
    closeEyedropper,
    isPaletteOpen,
    closePalette,
    selectedPageKey,
    clearZoom,
    updateSelectedPageKey,
    onClose,
  ]);

  useBackHandler(true, handleBackOrClose);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        handleBackOrClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [handleBackOrClose]);

  const updatePageFills = React.useCallback(
    (pageKey: string, nextFills: Record<string, string>, prevFills?: Record<string, string>) => {
      if (prevFills) {
        setUndoStacks((prev) => ({
          ...prev,
          [pageKey]: [...(prev[pageKey] ?? []).slice(-29), prevFills],
        }));
      }
      setSavedStates((prev) => {
        const next: ColoringStateMap = { ...prev, [pageKey]: nextFills };
        saveColoringState(next);
        return next;
      });
    },
    []
  );

  const handleFillRegion = React.useCallback(
    (regionId: string, event?: React.MouseEvent<SVGElement>) => {
      if (!activePage) return;
      if (performance.now() < blockCanvasClicksUntilRef.current) return;

      if (twoTapZoom && !zoomView && event && event.detail > 0) {
        soundEngine.playPop();
        startZoomAtPoint(event.clientX, event.clientY);
        return;
      }

      if (zoomView) {
        clearZoom();
      }

      const targetColor = isEraser ? COLORING_DEFAULT_FILL : activeColor;
      const currentColor = activeFills[regionId] ?? COLORING_DEFAULT_FILL;
      if (currentColor.toUpperCase() === targetColor.toUpperCase()) return;
      setConfirmClear(false);
      soundEngine.playPop();
      const nextFills = { ...activeFills };
      if (targetColor.toUpperCase() === COLORING_DEFAULT_FILL) {
        delete nextFills[regionId];
      } else {
        nextFills[regionId] = targetColor;
      }
      updatePageFills(getColoringPageKey(activePage), nextFills, activeFills);
    },
    [
      activePage,
      activeFills,
      activeColor,
      isEraser,
      twoTapZoom,
      zoomView,
      startZoomAtPoint,
      clearZoom,
      updatePageFills,
    ]
  );

  const handlePickEyedropperColor = React.useCallback(
    (hex: string) => {
      const upper = hex.toUpperCase();
      blockCanvasClicksUntilRef.current = performance.now() + 500;
      soundEngine.playPop();
      setIsEraser(false);
      setActiveColor(upper);
      setIsEyedropperOpen(false);
      setIsPaletteOpen(false);
      const inPalette = COLORING_PALETTE.some((s) => s.hex.toUpperCase() === upper);
      if (!inPalette && upper !== COLORING_DEFAULT_FILL) {
        setCustomColors((prev) => {
          const next = [upper, ...prev.filter((c) => c !== upper)].slice(0, MAX_CUSTOM_COLORS);
          saveCustomColors(next);
          return next;
        });
      }
    },
    []
  );

  const handleUndo = () => {
    if (!activePage || !activePageKey || activeUndoStack.length === 0) return;
    clearZoom();
    soundEngine.playPop();
    const prevSnapshot = activeUndoStack[activeUndoStack.length - 1];
    setUndoStacks((prev) => ({
      ...prev,
      [activePageKey]: (prev[activePageKey] ?? []).slice(0, -1),
    }));
    setSavedStates((prev) => {
      const next: ColoringStateMap = { ...prev, [activePageKey]: prevSnapshot };
      saveColoringState(next);
      return next;
    });
    setConfirmClear(false);
  };

  const handleClear = () => {
    if (!activePage || !activePageKey) return;
    clearZoom();
    if (!confirmClear) {
      soundEngine.playPop();
      setConfirmClear(true);
      return;
    }
    soundEngine.playSoftHint();
    updatePageFills(activePageKey, {}, activeFills);
    setConfirmClear(false);
  };

  const handleCardSelect = (page: ColoringPageDefinition) => {
    const key = getColoringPageKey(page);
    if (isPageOwned(key)) {
      soundEngine.playPageFlip();
      updateSelectedPageKey(key);
      setConfirmClear(false);
    } else {
      soundEngine.playPop();
      setPurchasePreviewPage(page);
    }
  };

  const handleConfirmPurchase = () => {
    if (!purchasePreviewPage || !onPurchasePage) return;
    const key = getColoringPageKey(purchasePreviewPage);
    if (onPurchasePage(key)) {
      soundEngine.playSuccessChime();
      musicPreviewEngine.playCue('gift_fanfare_warm', 'Придбано нову розмальовку', {
        volume: 0.66,
        priority: 2,
      });
      setPurchasePreviewPage(null);
      updateSelectedPageKey(key);
      setConfirmClear(false);
    } else {
      soundEngine.playSoftHint();
    }
  };

  const purchasePreviewCost = purchasePreviewPage ? getColoringStarCost(purchasePreviewPage) : 0;
  const purchasePreviewTitle = purchasePreviewPage
    ? getColoringPageDisplayTitle(purchasePreviewPage)
    : '';
  const currentStars = stars ?? 0;
  const canAffordPreview = currentStars >= purchasePreviewCost;
  const previewOwnerPage = React.useMemo(() => {
    const ownerId = purchasePreviewPage?.ownerOverlay?.animalId;
    if (!ownerId || !isPageOwned(ownerId)) return undefined;
    return COLORING_PAGES.find((p) => p.animalId === ownerId);
  }, [purchasePreviewPage, isPageOwned]);
  const previewOwnerFills = previewOwnerPage
    ? (savedStates[previewOwnerPage.animalId] ?? {})
    : undefined;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Векторні розмальовки"
      data-testid="coloring-modal"
      className="fixed inset-0 z-[75] flex flex-col bg-[#FFF9EE] h-[100dvh] w-screen overflow-hidden overscroll-contain"
    >
      {/* Fullscreen Header */}
      <div className="flex items-center justify-between gap-2 px-3 py-2.5 sm:px-5 sm:py-3 border-b border-[#3B281E]/12 bg-[#FFF9EE] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          {activePage && (
            <button
              type="button"
              onClick={handleBackOrClose}
              aria-label="До списку розмальовок"
              className="w-10 h-10 rounded-xl bg-white hover:bg-[#FDF4E3] border-2 border-[#3B281E]/20 flex items-center justify-center text-[#3B281E] shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div className="w-10 h-10 rounded-2xl bg-[#FDF4E3] border-2 border-[#E9961A]/60 flex items-center justify-center shrink-0">
            <Palette className="w-5 h-5 text-[#C97B1A]" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-2xl font-bold text-[#3B281E] leading-tight truncate">
              {activePage ? `Розмальовка: ${activeDisplayTitle}` : 'Розмальовки друзів'}
            </h2>
            <p className="text-xs font-bold text-[#6E5849] leading-tight truncate">
              {activePage
                ? `Зафарбовано: ${countColoredRegions(activePage, activeFills)} / ${activePage.regions.length} · торкнися за контуром, щоб залити фон`
                : 'Обери розмальовку — усі кольори зберігаються автоматично.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!activePage && stars !== undefined && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border-2 border-[#3B281E]/15 shadow-xs">
              <Star className="w-4 h-4 text-[#E9961A] fill-[#F7C234]" />
              <span
                data-testid="coloring-stars-count"
                className="font-display font-bold text-lg text-[#3B281E] tabular-nums"
              >
                {stars}
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={handleToggleBgMusic}
            aria-pressed={bgMusicOn}
            aria-label={bgMusicOn ? 'Вимкнути фонову мелодію' : 'Увімкнути фонову мелодію'}
            data-testid="coloring-music-toggle"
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
            onClick={handleBackOrClose}
            aria-label={activePage ? 'Закрити картинку' : 'Закрити розмальовки'}
            className="w-10 h-10 rounded-xl bg-white hover:bg-[#FDF4E3] border-2 border-[#3B281E]/20 flex items-center justify-center text-[#3B281E] shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Body */}
      {!activePage ? (
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6">
          <div data-testid="coloring-grid" className="max-w-6xl mx-auto w-full flex flex-col gap-6">
            <section className="flex flex-col gap-3">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#3B281E]">
                Звірята
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                {COLORING_PAGES.map((page) => {
                  const key = getColoringPageKey(page);
                  const fills = savedStates[key] ?? {};
                  const owned = isPageOwned(key);
                  const cost = getColoringStarCost(page);
                  const displayTitle = getColoringPageDisplayTitle(page);
                  return (
                    <button
                      key={key}
                      type="button"
                      data-testid={`coloring-card-${key}`}
                      data-owned={owned ? 'true' : 'false'}
                      onClick={() => handleCardSelect(page)}
                      className={`group rounded-2xl border-3 p-2.5 sm:p-3 flex flex-col gap-2 text-left transition-all shadow-xs hover:shadow-md cursor-pointer ${
                        owned
                          ? 'bg-white border-[#3B281E]/18 hover:border-[#E9961A]'
                          : 'bg-[#F8F1E3] border-[#3B281E]/15 hover:border-[#E9961A]/75'
                      }`}
                    >
                      <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-white border-2 border-[#3B281E]/10">
                        <ColoringSvg
                          page={page}
                          fills={owned ? fills : {}}
                          className={`w-full h-full group-hover:scale-[1.03] transition-transform ${
                            owned ? '' : 'opacity-80'
                          }`}
                        />
                        {!owned && (
                          <span
                            data-testid={`coloring-price-${key}`}
                            className="absolute top-1.5 right-1.5 px-2 py-1 rounded-lg bg-[#FFF9EE]/95 border border-[#E9961A]/75 text-[#8A4F0B] text-xs font-extrabold flex items-center gap-1 shadow-xs tabular-nums"
                          >
                            <Lock className="w-3 h-3 shrink-0" />
                            <span>{cost}</span>
                            <Star className="w-3 h-3 text-[#E9961A] fill-[#F7C234] shrink-0" />
                          </span>
                        )}
                      </div>
                      <div className="px-0.5">
                        <span className="font-display text-base sm:text-lg font-bold text-[#3B281E] block truncate text-center">
                          {displayTitle}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {COTTAGE_COLORING_PAGES.length > 0 && (
              <section className="flex flex-col gap-3">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#3B281E]">
                  Хатинки друзів
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                  {COTTAGE_COLORING_PAGES.map((page) => {
                    const key = getColoringPageKey(page);
                    const fills = savedStates[key] ?? {};
                    const owned = isPageOwned(key);
                    const cost = getColoringStarCost(page);
                    const displayTitle = getColoringPageDisplayTitle(page);
                    const ownerId = page.ownerOverlay?.animalId;
                    const ownerPage =
                      ownerId && isPageOwned(ownerId)
                        ? COLORING_PAGES.find((p) => p.animalId === ownerId)
                        : undefined;
                    const ownerFills = ownerPage ? (savedStates[ownerPage.animalId] ?? {}) : undefined;
                    return (
                      <button
                        key={key}
                        type="button"
                        data-testid={`coloring-card-${key}`}
                        data-owned={owned ? 'true' : 'false'}
                        onClick={() => handleCardSelect(page)}
                        className={`group rounded-2xl border-3 p-2.5 sm:p-3 flex flex-col gap-2 text-left transition-all shadow-xs hover:shadow-md cursor-pointer ${
                          owned
                            ? 'bg-white border-[#3B281E]/18 hover:border-[#E9961A]'
                            : 'bg-[#F8F1E3] border-[#3B281E]/15 hover:border-[#E9961A]/75'
                        }`}
                      >
                        <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-white border-2 border-[#3B281E]/10">
                          <ColoringSvg
                            page={page}
                            fills={owned ? fills : {}}
                            ownerPage={ownerPage}
                            ownerFills={ownerFills}
                            className={`w-full h-full group-hover:scale-[1.03] transition-transform ${
                              owned ? '' : 'opacity-80'
                            }`}
                          />
                          {!owned && (
                            <span
                              data-testid={`coloring-price-${key}`}
                              className="absolute top-1.5 right-1.5 px-2 py-1 rounded-lg bg-[#FFF9EE]/95 border border-[#E9961A]/75 text-[#8A4F0B] text-xs font-extrabold flex items-center gap-1 shadow-xs tabular-nums"
                            >
                              <Lock className="w-3 h-3 shrink-0" />
                              <span>{cost}</span>
                              <Star className="w-3 h-3 text-[#E9961A] fill-[#F7C234] shrink-0" />
                            </span>
                          )}
                        </div>
                        <div className="px-0.5">
                          <span className="font-display text-base sm:text-lg font-bold text-[#3B281E] block truncate text-center">
                            {displayTitle}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
          {/* Full-bleed Canvas Stage */}
          <div className="flex-1 min-h-0 min-w-0 flex items-center justify-center p-2 sm:p-4 lg:p-6 bg-[#F4ECDC] [container-type:size]">
            <div
              className={`relative w-full h-full flex items-center ${
                referenceMode === 'large'
                  ? 'justify-start max-w-[calc(100cqh+14.5rem)]'
                  : 'justify-center'
              }`}
            >
              <div
                ref={canvasBoxRef}
                data-zoom-scale={zoomView ? zoomView.scale : 1}
                onPointerDown={handleCanvasPointerDown}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={handleCanvasPointerEnd}
                onPointerCancel={handleCanvasPointerEnd}
                onPointerLeave={handleCanvasPointerEnd}
                onContextMenu={(e) => {
                  if (
                    twoTapZoom ||
                    canvasLongZoomTriggeredRef.current ||
                    performance.now() < blockCanvasClicksUntilRef.current
                  ) {
                    e.preventDefault();
                  }
                }}
                className={`relative w-[min(100cqw,100cqh)] h-[min(100cqw,100cqh)] shrink-0 rounded-2xl sm:rounded-3xl bg-white border-2 sm:border-3 shadow-md overflow-hidden transition-shadow duration-300 select-none touch-callout-none ${
                  zoomView ? 'border-[#E9961A] ring-4 ring-[#E9961A]/35' : 'border-[#3B281E]/20'
                }`}
              >
                <div
                  className="w-full h-full transition-transform duration-300 ease-out origin-top-left"
                  style={{
                    transform: zoomView
                      ? `translate(${zoomView.tx}%, ${zoomView.ty}%) scale(${zoomView.scale})`
                      : 'translate(0%, 0%) scale(1)',
                  }}
                >
                  <ColoringSvg
                    page={activePage}
                    fills={activeFills}
                    ownerPage={activeOwnerPage}
                    ownerFills={activeOwnerFills}
                    interactive
                    hoverTargetColor={isEraser ? COLORING_DEFAULT_FILL : activeColor}
                    svgRef={svgRef}
                    onFillRegion={handleFillRegion}
                    className="w-full h-full select-none block"
                  />
                </div>

                {referenceMode === 'small' && (
                  <button
                    type="button"
                    data-reference-mode={referenceMode}
                    onClick={() => {
                      clearZoom();
                      soundEngine.playPop();
                      setIsEyedropperOpen(true);
                    }}
                    aria-label="Відкрити зразок, щоб обрати колір піпеткою"
                    title="Торкнися, щоб обрати колір піпеткою"
                    className={`group absolute top-2.5 right-2.5 w-[19%] min-w-[4rem] max-w-[5.25rem] aspect-square rounded-2xl bg-[#FFF9EE] border-2 border-[#3B281E]/25 hover:border-[#E9961A] overflow-hidden shadow-md cursor-pointer transition-all hover:scale-[1.03] ${
                      zoomView ? 'opacity-0 pointer-events-none' : 'opacity-100'
                    }`}
                  >
                    <img
                      src={activePage.referenceImageUrl}
                      alt={`Зразок: ${activeDisplayTitle}`}
                      draggable={false}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1 right-1 w-6 h-6 rounded-lg bg-[#FFF9EE]/92 border border-[#3B281E]/20 flex items-center justify-center text-[#C97B1A] shadow-xs group-hover:bg-[#FDF4E3]">
                      <Pipette className="w-3.5 h-3.5" />
                    </span>
                  </button>
                )}
              </div>

              {referenceMode === 'large' && (
                <button
                  type="button"
                  data-reference-mode={referenceMode}
                  onClick={() => {
                    clearZoom();
                    soundEngine.playPop();
                    setIsEyedropperOpen(true);
                  }}
                  aria-label="Відкрити зразок, щоб обрати колір піпеткою"
                  title="Торкнися, щоб обрати колір піпеткою"
                  className={`group absolute top-2.5 right-2.5 w-[min(40cqw,40cqh)] min-w-[7.5rem] max-w-[12.5rem] aspect-square rounded-2xl bg-[#FFF9EE] border-2 border-[#3B281E]/25 hover:border-[#E9961A] overflow-hidden shadow-xl cursor-pointer transition-all hover:scale-[1.03] ${
                    zoomView ? 'opacity-0 pointer-events-none' : 'opacity-100'
                  }`}
                >
                  <img
                    src={activePage.referenceImageUrl}
                    alt={`Зразок: ${activeDisplayTitle}`}
                    draggable={false}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-1.5 right-1.5 w-7 h-7 rounded-lg bg-[#FFF9EE]/92 border border-[#3B281E]/20 flex items-center justify-center text-[#C97B1A] shadow-xs group-hover:bg-[#FDF4E3]">
                    <Pipette className="w-4 h-4" />
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Side / Bottom Palette & Tools Dock */}
          <div className="shrink-0 bg-[#FFF9EE] border-t lg:border-t-0 lg:border-l border-[#3B281E]/12 px-3 py-2.5 sm:p-4 lg:w-80 xl:w-[22rem] flex flex-col gap-2.5 lg:gap-4 lg:justify-between overflow-y-auto max-h-[40dvh] lg:max-h-none">
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-5 h-5 rounded-md border-2 border-[#3B281E]/25 shrink-0"
                    style={{
                      backgroundColor: isEraser ? COLORING_DEFAULT_FILL : activeColor,
                    }}
                  />
                  <span className="text-sm font-extrabold text-[#3B281E] truncate">
                    {isEraser ? 'Гумка' : activeColorLabel}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    data-testid="coloring-extracted-palette-btn"
                    onClick={() => {
                      clearZoom();
                      soundEngine.playPop();
                      setIsPaletteOpen(true);
                    }}
                    title="Відкрити повну палітру кольорів із малюнка"
                    className="px-2.5 py-1 rounded-lg border-2 bg-[#FDF4E3] hover:bg-[#F9E7C4] border-[#E9961A]/70 text-[#8A4F0B] font-extrabold text-[11px] sm:text-xs flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                    <span>З малюнка</span>
                  </button>
                  <span className="text-xs font-bold text-[#6E5849] tabular-nums shrink-0 lg:hidden">
                    {countColoredRegions(activePage, activeFills)}/{activePage.regions.length}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-8 lg:grid-cols-4 gap-1.5 sm:gap-2">
                {COLORING_PALETTE.map((swatch) => {
                  const selected =
                    !isEraser && activeColor.toUpperCase() === swatch.hex.toUpperCase();
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      aria-label={swatch.label}
                      title={swatch.label}
                      aria-pressed={selected}
                      data-testid={`coloring-swatch-${swatch.id}`}
                      onClick={() => {
                        soundEngine.playPop();
                        setIsEraser(false);
                        setActiveColor(swatch.hex);
                      }}
                      style={{ backgroundColor: swatch.hex }}
                      className={`h-8 sm:h-10 lg:h-11 rounded-lg sm:rounded-xl border-2 sm:border-3 transition-transform cursor-pointer ${
                        selected
                          ? 'border-[#2B2118] scale-105 shadow-md ring-2 ring-[#E9961A]'
                          : 'border-[#3B281E]/20 hover:scale-105'
                      }`}
                    />
                  );
                })}
              </div>

              {customColors.length > 0 && (
                <div className="flex flex-col gap-1.5 pt-0.5">
                  <span className="text-[11px] font-extrabold text-[#6E5849] uppercase tracking-wide">
                    З малюнка
                  </span>
                  <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    {customColors.map((hex) => {
                      const selected = !isEraser && activeColor.toUpperCase() === hex;
                      return (
                        <button
                          key={hex}
                          type="button"
                          aria-label={`Колір ${hex}`}
                          title={hex}
                          aria-pressed={selected}
                          onClick={() => {
                            soundEngine.playPop();
                            setIsEraser(false);
                            setActiveColor(hex);
                          }}
                          style={{ backgroundColor: hex }}
                          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl border-2 sm:border-3 transition-transform cursor-pointer ${
                            selected
                              ? 'border-[#2B2118] scale-105 shadow-md ring-2 ring-[#E9961A]'
                              : 'border-[#3B281E]/20 hover:scale-105'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap lg:grid lg:grid-cols-2 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                data-testid="coloring-eyedropper-btn"
                onClick={() => {
                  clearZoom();
                  soundEngine.playPop();
                  setIsEyedropperOpen(true);
                }}
                className="px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border-2 bg-[#FDF4E3] hover:bg-[#F9E7C4] border-[#E9961A]/70 text-[#8A4F0B] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Pipette className="w-4 h-4 shrink-0" />
                <span>Піпетка</span>
              </button>

              <button
                type="button"
                aria-pressed={twoTapZoom}
                data-testid="coloring-two-tap-toggle"
                onClick={() => {
                  soundEngine.playPop();
                  setTwoTapZoom((prev) => {
                    if (prev) clearZoom();
                    return !prev;
                  });
                }}
                title="Перший дотик збільшує область на 3 с, другий зафарбовує"
                className={`px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border-2 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer ${
                  twoTapZoom
                    ? 'bg-[#FDF4E3] border-[#E9961A] text-[#8A4F0B] ring-2 ring-[#E9961A]/35'
                    : 'bg-white border-[#3B281E]/20 text-[#3B281E] hover:bg-[#FDF4E3]'
                }`}
              >
                <ZoomIn className="w-4 h-4 shrink-0" />
                <span>2 дотики</span>
              </button>

              <button
                type="button"
                aria-pressed={isEraser}
                data-testid="coloring-eraser"
                onClick={() => {
                  soundEngine.playPop();
                  setIsEraser((prev) => !prev);
                }}
                className={`px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border-2 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer ${
                  isEraser
                    ? 'bg-[#2B2118] border-[#2B2118] text-white'
                    : 'bg-white border-[#3B281E]/20 text-[#3B281E] hover:bg-[#FDF4E3]'
                }`}
              >
                <Eraser className="w-4 h-4 shrink-0" />
                <span>Гумка</span>
              </button>

              <button
                type="button"
                disabled={activeUndoStack.length === 0}
                data-testid="coloring-undo"
                onClick={handleUndo}
                className="px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border-2 bg-white hover:bg-[#FDF4E3] border-[#3B281E]/20 text-[#3B281E] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Undo2 className="w-4 h-4 shrink-0" />
                <span>Назад</span>
              </button>

              <button
                type="button"
                aria-pressed={referenceMode !== 'hidden'}
                data-testid="coloring-reference-toggle"
                data-reference-mode={referenceMode}
                aria-label={
                  referenceMode === 'hidden'
                    ? 'Зразок: приховано (натисни, щоб показати)'
                    : referenceMode === 'small'
                      ? 'Зразок: малий (натисни, щоб збільшити)'
                      : 'Зразок: великий (натисни, щоб сховати)'
                }
                onClick={() => {
                  soundEngine.playPop();
                  setReferenceMode((prev) =>
                    prev === 'hidden' ? 'small' : prev === 'small' ? 'large' : 'hidden'
                  );
                }}
                className={`px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border-2 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer ${
                  referenceMode === 'large'
                    ? 'bg-[#FDF4E3] border-[#E9961A]/75 text-[#8A4F0B]'
                    : referenceMode === 'small'
                      ? 'bg-[#FAF5EB] border-[#3B281E]/28 text-[#3B281E]'
                      : 'bg-white border-[#3B281E]/20 text-[#6E5849] hover:bg-[#FDF4E3]'
                }`}
              >
                {referenceMode === 'hidden' ? (
                  <EyeOff className="w-4 h-4 shrink-0" />
                ) : referenceMode === 'large' ? (
                  <ZoomIn className="w-4 h-4 shrink-0" />
                ) : (
                  <Eye className="w-4 h-4 shrink-0" />
                )}
                <span>{referenceMode === 'large' ? 'Зразок+' : 'Зразок'}</span>
              </button>

              <button
                type="button"
                data-testid="coloring-clear"
                onClick={handleClear}
                className={`px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border-2 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer lg:col-span-2 ${
                  confirmClear
                    ? 'bg-[#D95D39] border-[#9B3418] text-white'
                    : 'bg-white hover:bg-[#FCEEE9] border-[#3B281E]/20 text-[#9B3418]'
                }`}
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>{confirmClear ? 'Точно очистити?' : 'Очистити'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Purchase Confirmation Modal */}
      {purchasePreviewPage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Купити розмальовку: ${purchasePreviewTitle}`}
          data-testid="coloring-purchase-modal"
          onClick={() => setPurchasePreviewPage(null)}
          className="fixed inset-0 z-[85] bg-[#2B1D14]/65 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#FFF9EE] border-4 border-[#3B281E]/25 p-5 sm:p-6 shadow-2xl flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#6E5849]">
                  {purchasePreviewPage.kind === 'cottage' ? 'Розмальовка хатинки' : 'Розмальовка друга'}
                </div>
                <h3 className="font-display text-2xl font-bold text-[#3B281E] leading-snug mt-0.5">
                  {purchasePreviewTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPurchasePreviewPage(null)}
                aria-label="Закрити"
                className="w-10 h-10 rounded-xl bg-white hover:bg-[#FCEEE9] border-2 border-[#3B281E]/20 flex items-center justify-center text-[#3B281E] shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="aspect-square w-full max-h-[42dvh] mx-auto rounded-2xl overflow-hidden bg-white border-2 border-[#3B281E]/15">
              <ColoringSvg
                page={purchasePreviewPage}
                fills={{}}
                ownerPage={previewOwnerPage}
                ownerFills={previewOwnerFills}
                className="w-full h-full"
              />
            </div>

            <div className="flex items-center justify-between text-sm font-extrabold text-[#5D473A]">
              <span>Вартість: {purchasePreviewCost} ★</span>
              <span className="flex items-center gap-1 tabular-nums">
                <Star className="w-4 h-4 text-[#E9961A] fill-[#F7C234]" />
                Твої зірочки: {currentStars}
              </span>
            </div>

            <button
              type="button"
              data-testid="coloring-confirm-buy-btn"
              onClick={handleConfirmPurchase}
              disabled={!canAffordPreview}
              className={`w-full py-3.5 px-5 rounded-2xl font-display text-lg sm:text-xl font-bold flex items-center justify-center gap-2 transition-transform active:scale-[0.99] whitespace-nowrap ${
                canAffordPreview
                  ? 'bg-[#E9961A] hover:bg-[#D58612] text-white border-b-4 border-[#B06C0A] cursor-pointer'
                  : 'bg-[#E8DFCE] text-[#7A6857] border-b-4 border-[#D0C4AF] cursor-not-allowed'
              }`}
            >
              {canAffordPreview ? (
                <>
                  <Star className="w-5 h-5 fill-[#FFF9EE] text-[#FFF9EE]" />
                  <span>Купити · {purchasePreviewCost} зірочки</span>
                </>
              ) : (
                <span>
                  Потрібно ще {purchasePreviewCost - currentStars}{' '}
                  {purchasePreviewCost - currentStars === 1 ? 'зірочку' : 'зірочки'}
                </span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Large Original Image Eyedropper Picker */}
      {isEyedropperOpen && activePage && (
        <EyedropperOverlay
          page={activePage}
          onPickColor={handlePickEyedropperColor}
          onCancel={closeEyedropper}
        />
      )}

      {/* Fullscreen Extracted Color Palette */}
      {isPaletteOpen && activePage && (
        <ExtractedPaletteOverlay
          page={activePage}
          activeColor={activeColor}
          onPickColor={handlePickEyedropperColor}
          onCancel={closePalette}
        />
      )}
    </div>
  );
}
