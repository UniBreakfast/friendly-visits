import React from 'react';
import {
  ArrowLeft,
  Download,
  Eraser,
  Eye,
  EyeOff,
  Palette,
  RotateCcw,
  Undo2,
  X,
} from 'lucide-react';
import type { AnimalId } from '../game/data';
import {
  COLORING_DEFAULT_FILL,
  COLORING_OUTLINE_HEX,
  COLORING_PAGES,
  COLORING_PALETTE,
  ColoringDetail,
  ColoringPageDefinition,
  ColoringPrimitive,
  ColoringStateMap,
  countColoredRegions,
  loadColoringState,
  saveColoringState,
} from '../game/coloringPages';
import { useBackHandler } from '../utils/backNavigation';
import { soundEngine } from '../utils/sound';

interface ColoringModalProps {
  onClose: () => void;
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

function ColoringSvg({
  page,
  fills,
  interactive = false,
  svgRef,
  onFillRegion,
  className = 'w-full h-full',
}: {
  page: ColoringPageDefinition;
  fills: Record<string, string>;
  interactive?: boolean;
  svgRef?: React.Ref<SVGSVGElement>;
  onFillRegion?: (regionId: string) => void;
  className?: string;
}) {
  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={page.viewBox}
      className={className}
      role={interactive ? 'img' : undefined}
      aria-label={interactive ? `Розмальовка: ${page.title}` : undefined}
      aria-hidden={interactive ? undefined : true}
    >
      <rect x="0" y="0" width="400" height="400" fill="#FFFFFF" />
      <g strokeLinecap="round" strokeLinejoin="round">
        {page.regions.map((region) => {
          const fill = fills[region.id] ?? COLORING_DEFAULT_FILL;
          const strokeWidth = region.strokeWidth ?? 3.8;
          return (
            <React.Fragment key={region.id}>
              {renderPrimitive(region.shape, {
                fill,
                stroke: COLORING_OUTLINE_HEX,
                strokeWidth,
                role: interactive ? 'button' : undefined,
                'aria-label': interactive ? region.label : undefined,
                'data-region-id': interactive ? region.id : undefined,
                className: interactive
                  ? 'cursor-pointer transition-[fill,opacity] duration-150 hover:opacity-90 focus:outline-none'
                  : undefined,
                onClick: interactive && onFillRegion ? () => onFillRegion(region.id) : undefined,
              })}
            </React.Fragment>
          );
        })}
      </g>
      <g className="pointer-events-none" strokeLinecap="round" strokeLinejoin="round">
        {page.details.map((detail: ColoringDetail, idx: number) => (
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
    </svg>
  );
}

export function ColoringModal({ onClose }: ColoringModalProps) {
  const [savedStates, setSavedStates] = React.useState<ColoringStateMap>(() => loadColoringState());
  const [selectedAnimalId, setSelectedAnimalId] = React.useState<AnimalId | null>(null);
  const [activeColor, setActiveColor] = React.useState<string>(COLORING_PALETTE[0].hex);
  const [isEraser, setIsEraser] = React.useState<boolean>(false);
  const [showReference, setShowReference] = React.useState<boolean>(true);
  const [confirmClear, setConfirmClear] = React.useState<boolean>(false);
  const [undoStacks, setUndoStacks] = React.useState<Partial<Record<AnimalId, Array<Record<string, string>>>>>(
    {}
  );
  const svgRef = React.useRef<SVGSVGElement | null>(null);

  const activePage = React.useMemo(
    () => (selectedAnimalId ? COLORING_PAGES.find((p) => p.animalId === selectedAnimalId) ?? null : null),
    [selectedAnimalId]
  );

  const activeFills = activePage ? (savedStates[activePage.animalId] ?? {}) : {};
  const activeUndoStack = activePage ? (undoStacks[activePage.animalId] ?? []) : [];

  const handleBackOrClose = React.useCallback(() => {
    if (selectedAnimalId) {
      soundEngine.playPop();
      setSelectedAnimalId(null);
      setConfirmClear(false);
    } else {
      soundEngine.playPop();
      onClose();
    }
  }, [selectedAnimalId, onClose]);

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

  const updateAnimalFills = React.useCallback(
    (animalId: AnimalId, nextFills: Record<string, string>, prevFills?: Record<string, string>) => {
      if (prevFills) {
        setUndoStacks((prev) => ({
          ...prev,
          [animalId]: [...(prev[animalId] ?? []).slice(-29), prevFills],
        }));
      }
      setSavedStates((prev) => {
        const next: ColoringStateMap = { ...prev, [animalId]: nextFills };
        saveColoringState(next);
        return next;
      });
    },
    []
  );

  const handleFillRegion = React.useCallback(
    (regionId: string) => {
      if (!activePage) return;
      const targetColor = isEraser ? COLORING_DEFAULT_FILL : activeColor;
      const currentColor = activeFills[regionId] ?? COLORING_DEFAULT_FILL;
      if (currentColor.toUpperCase() === targetColor.toUpperCase()) return;
      setConfirmClear(false);
      soundEngine.playPop();
      const nextFills = { ...activeFills };
      if (targetColor === COLORING_DEFAULT_FILL) {
        delete nextFills[regionId];
      } else {
        nextFills[regionId] = targetColor;
      }
      updateAnimalFills(activePage.animalId, nextFills, activeFills);
    },
    [activePage, activeFills, activeColor, isEraser, updateAnimalFills]
  );

  const handleUndo = () => {
    if (!activePage || activeUndoStack.length === 0) return;
    soundEngine.playPop();
    const prevSnapshot = activeUndoStack[activeUndoStack.length - 1];
    setUndoStacks((prev) => ({
      ...prev,
      [activePage.animalId]: (prev[activePage.animalId] ?? []).slice(0, -1),
    }));
    setSavedStates((prev) => {
      const next: ColoringStateMap = { ...prev, [activePage.animalId]: prevSnapshot };
      saveColoringState(next);
      return next;
    });
    setConfirmClear(false);
  };

  const handleClear = () => {
    if (!activePage) return;
    if (!confirmClear) {
      soundEngine.playPop();
      setConfirmClear(true);
      return;
    }
    soundEngine.playSoftHint();
    updateAnimalFills(activePage.animalId, {}, activeFills);
    setConfirmClear(false);
  };

  const handleDownloadPng = () => {
    if (!activePage || !svgRef.current) return;
    soundEngine.playSuccessChime();
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const link = document.createElement('a');
        link.download = `rozmalovka-${activePage.animalId}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      }
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Векторні розмальовки"
      data-testid="coloring-modal"
      className="fixed inset-0 z-[75] flex items-center justify-center bg-[#3B281E]/55 p-2.5 sm:p-4 overscroll-contain"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleBackOrClose();
      }}
    >
      <div className="w-full max-w-4xl max-h-[94dvh] flex flex-col rounded-3xl bg-[#FFF9EE] border-4 border-[#3B281E] shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 py-3 sm:px-6 sm:py-4 border-b border-[#3B281E]/12 shrink-0">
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
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#3B281E] leading-tight truncate">
                {activePage ? `Розмальовка: ${activePage.title}` : 'Розмальовки друзів'}
              </h2>
              <p className="text-xs font-bold text-[#6E5849] leading-tight truncate">
                {activePage
                  ? 'Обери колір унизу і торкайся частин малюнка.'
                  : 'Обери звірятко — усі кольори зберігаються автоматично.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              onClose();
            }}
            aria-label="Закрити розмальовки"
            className="w-10 h-10 rounded-xl bg-white hover:bg-[#FDF4E3] border-2 border-[#3B281E]/20 flex items-center justify-center text-[#3B281E] shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {!activePage ? (
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6">
            <div
              data-testid="coloring-grid"
              className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4"
            >
              {COLORING_PAGES.map((page) => {
                const fills = savedStates[page.animalId] ?? {};
                const coloredCount = countColoredRegions(page, fills);
                return (
                  <button
                    key={page.animalId}
                    type="button"
                    data-testid={`coloring-card-${page.animalId}`}
                    onClick={() => {
                      soundEngine.playPageFlip();
                      setSelectedAnimalId(page.animalId);
                      setConfirmClear(false);
                    }}
                    className="group rounded-2xl bg-white border-3 border-[#3B281E]/18 hover:border-[#E9961A] p-2.5 sm:p-3 flex flex-col gap-2 text-left transition-all shadow-xs hover:shadow-md cursor-pointer"
                  >
                    <div className="aspect-square w-full rounded-xl overflow-hidden bg-white border-2 border-[#3B281E]/10">
                      <ColoringSvg
                        page={page}
                        fills={fills}
                        className="w-full h-full group-hover:scale-[1.03] transition-transform"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 px-0.5">
                      <span className="font-display text-base sm:text-lg font-bold text-[#3B281E] truncate">
                        {page.title}
                      </span>
                      <span className="text-xs font-extrabold text-[#6E5849] tabular-nums shrink-0">
                        {coloredCount}/{page.regions.length}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 sm:p-5 flex flex-col md:flex-row gap-4 items-center md:items-stretch">
            {/* Drawing canvas */}
            <div className="relative w-full max-w-[430px] aspect-square shrink-0 rounded-3xl bg-white border-3 border-[#3B281E]/22 shadow-sm overflow-hidden">
              <ColoringSvg
                page={activePage}
                fills={activeFills}
                interactive
                svgRef={svgRef}
                onFillRegion={handleFillRegion}
                className="w-full h-full select-none"
              />
              {showReference && (
                <div className="absolute top-2.5 right-2.5 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#FFF9EE] border-2 border-[#3B281E]/25 overflow-hidden shadow-md pointer-events-none">
                  <img
                    src={activePage.referenceImageUrl}
                    alt={`Зразок: ${activePage.title}`}
                    draggable={false}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            {/* Palette & tools */}
            <div className="flex-1 min-w-0 w-full flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-[#3B281E]">Палітра кольорів</span>
                  <span className="text-xs font-bold text-[#6E5849] tabular-nums">
                    Зафарбовано: {countColoredRegions(activePage, activeFills)} / {activePage.regions.length}
                  </span>
                </div>

                <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-4 gap-2">
                  {COLORING_PALETTE.map((swatch) => {
                    const selected = !isEraser && activeColor === swatch.hex;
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
                        className={`h-10 sm:h-11 rounded-xl border-3 transition-transform cursor-pointer ${
                          selected
                            ? 'border-[#2B2118] scale-105 shadow-md ring-2 ring-[#E9961A]'
                            : 'border-[#3B281E]/20 hover:scale-105'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  aria-pressed={isEraser}
                  data-testid="coloring-eraser"
                  onClick={() => {
                    soundEngine.playPop();
                    setIsEraser((prev) => !prev);
                  }}
                  className={`px-3.5 py-2.5 rounded-xl border-2 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer ${
                    isEraser
                      ? 'bg-[#2B2118] border-[#2B2118] text-white'
                      : 'bg-white border-[#3B281E]/20 text-[#3B281E] hover:bg-[#FDF4E3]'
                  }`}
                >
                  <Eraser className="w-4 h-4" />
                  <span>Гумка</span>
                </button>

                <button
                  type="button"
                  disabled={activeUndoStack.length === 0}
                  data-testid="coloring-undo"
                  onClick={handleUndo}
                  className="px-3.5 py-2.5 rounded-xl border-2 bg-white hover:bg-[#FDF4E3] border-[#3B281E]/20 text-[#3B281E] font-extrabold text-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <Undo2 className="w-4 h-4" />
                  <span>Крок назад</span>
                </button>

                <button
                  type="button"
                  aria-pressed={showReference}
                  onClick={() => {
                    soundEngine.playPop();
                    setShowReference((prev) => !prev);
                  }}
                  className="px-3.5 py-2.5 rounded-xl border-2 bg-white hover:bg-[#FDF4E3] border-[#3B281E]/20 text-[#3B281E] font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
                >
                  {showReference ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  <span>Зразок</span>
                </button>

                <button
                  type="button"
                  data-testid="coloring-clear"
                  onClick={handleClear}
                  className={`px-3.5 py-2.5 rounded-xl border-2 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer ${
                    confirmClear
                      ? 'bg-[#D95D39] border-[#9B3418] text-white'
                      : 'bg-white hover:bg-[#FCEEE9] border-[#3B281E]/20 text-[#9B3418]'
                  }`}
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{confirmClear ? 'Точно очистити?' : 'Очистити'}</span>
                </button>

                <button
                  type="button"
                  data-testid="coloring-download"
                  onClick={handleDownloadPng}
                  className="px-3.5 py-2.5 rounded-xl border-2 bg-[#2D6A4F] hover:bg-[#245640] border-[#1B4332] text-white font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Зберегти PNG</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
