import React from 'react';
import { ArrowLeft, Check, Image as ImageIcon, Palette, Play, Puzzle, Sparkles, Star, X } from 'lucide-react';
import {
  MemoryCategory,
  MemoryItem,
  PUZZLE_STAR_COST,
  PurchasedPuzzle,
  PuzzleCutStyle,
  SMALL_PUZZLE_STAR_COST,
  getAllMemoryItems,
  getExactPuzzlePieceCount,
  getMemoryItemById,
  getPuzzleOptionsForMemory,
  getPuzzleStarCost,
  getTriangleLineCountForPieces,
  makePuzzleId,
} from '../game/puzzles';
import { PlayerProgress } from '../game/engine';
import { PuzzleDraftState, loadAnyPuzzleDraft, loadPuzzleDraft } from '../game/sessionStorage';
import { musicPreviewEngine } from '../utils/musicPreviewSynth';
import { useBackHandler } from '../utils/backNavigation';
import { soundEngine } from '../utils/sound';
import {
  ALL_GALLERY_CATEGORIES,
  INITIAL_GALLERY_CATEGORIES,
} from '../utils/appRoutes';
import { useLongPressZoom } from './ImageZoomModal';
import { ColoringModal } from './ColoringModal';

const CATEGORY_ORDER: readonly MemoryCategory[] = ALL_GALLERY_CATEGORIES;

function PuzzleCutStyleIcon({
  style = 'classic',
  className = 'w-4 h-4',
}: {
  style?: PuzzleCutStyle;
  className?: string;
}) {
  if (style === 'circles') {
    return (
      <svg viewBox="0 0 28 28" className={className} fill="currentColor" aria-hidden="true">
        <circle cx="14" cy="14" r="9.5" />
      </svg>
    );
  }
  if (style === 'triangles') {
    return (
      <svg viewBox="0 0 28 28" className={className} fill="currentColor" aria-hidden="true">
        <path d="M12.27 5.3a2 2 0 0 1 3.46 0l8.36 14.5a2 2 0 0 1-1.73 3H5.64a2 2 0 0 1-1.73-3L12.27 5.3Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 28" className={className} fill="currentColor" aria-hidden="true">
      <path
        transform="translate(-1.8 -0.4)"
        d="M5 9.5a2 2 0 0 1 2-2h3.4c.15-2.1 1.65-3.7 3.6-3.7s3.45 1.6 3.6 3.7H21a2 2 0 0 1 2 2v3.2c2.1.2 3.65 1.65 3.65 3.55s-1.55 3.35-3.65 3.55V23a2 2 0 0 1-2 2h-3.6c-.2-1.8-1.55-3.05-3.4-3.05S10.8 23.2 10.6 25H7a2 2 0 0 1-2-2v-3.55c1.8-.25 3.05-1.55 3.05-3.2S6.8 13.3 5 13.05V9.5Z"
      />
    </svg>
  );
}

const CUT_STYLE_LABELS: Record<PuzzleCutStyle, string> = {
  classic: 'Класична нарізка',
  circles: 'Нарізка колами',
  triangles: 'Нарізка трикутниками',
};

interface MemoriesGalleryProps {
  progress: PlayerProgress;
  puzzleDraftVersion?: number;
  initialShowOnlyPuzzles?: boolean;
  initialSelectedCategories?: readonly MemoryCategory[];
  onFiltersChange?: (showOnlyPuzzles: boolean, categories: MemoryCategory[]) => void;
  onOpenColoring?: () => void;
  onPurchasePuzzle: (
    memoryId: string,
    pieces: number,
    cutStyle?: PuzzleCutStyle
  ) => PurchasedPuzzle | null;
  onOpenPuzzle: (puzzle: PurchasedPuzzle) => void;
  onClose?: () => void;
}

const CATEGORY_LABELS: Record<MemoryCategory, string> = {
  cottage: 'Хатинка',
  visit: 'Візит',
  story: 'Історія',
  meeting: 'Знайомство',
  other: 'Інші',
};

function PreviewZoomImage({ memory }: { memory: MemoryItem }) {
  const zoomProps = useLongPressZoom({
    title: memory.title,
    subtitle: memory.subtitle,
    imageUrl: memory.imageUrl,
    alt: memory.title,
    softBgHex: '#FFF9EE',
    isLarge: true,
  });

  return (
    <div
      {...zoomProps}
      data-zoomable="true"
      data-testid="memory-preview-image-box"
      className="rounded-2xl overflow-hidden bg-[#F5ECDA] border-2 border-[#3B281E]/15 max-h-[45vh] flex items-center justify-center cursor-pointer select-none touch-callout-none"
    >
      <img
        src={memory.imageUrl}
        alt={memory.title}
        draggable={false}
        referrerPolicy="no-referrer"
        className="w-full max-h-[45vh] object-contain select-none pointer-events-none"
      />
    </div>
  );
}

export function MemoriesGallery({
  progress,
  puzzleDraftVersion = 0,
  initialShowOnlyPuzzles = false,
  initialSelectedCategories = INITIAL_GALLERY_CATEGORIES,
  onFiltersChange,
  onOpenColoring,
  onPurchasePuzzle,
  onOpenPuzzle,
  onClose,
}: MemoriesGalleryProps) {
  const [showOnlyPuzzles, setShowOnlyPuzzles] = React.useState<boolean>(initialShowOnlyPuzzles);
  const [selectedCategories, setSelectedCategories] = React.useState<Set<MemoryCategory>>(
    () => new Set<MemoryCategory>(initialSelectedCategories)
  );
  const [previewMemory, setPreviewMemory] = React.useState<MemoryItem | null>(null);
  const [selectedPieces, setSelectedPieces] = React.useState<number | null>(null);
  const [selectedCutStyle, setSelectedCutStyle] = React.useState<PuzzleCutStyle>('classic');
  const [showColoring, setShowColoring] = React.useState<boolean>(false);

  React.useEffect(() => {
    if (!onFiltersChange) return;
    const ordered = CATEGORY_ORDER.filter((cat) => selectedCategories.has(cat));
    onFiltersChange(showOnlyPuzzles, ordered);
  }, [showOnlyPuzzles, selectedCategories, onFiltersChange]);

  const allMemories = React.useMemo(() => getAllMemoryItems(), []);
  const unlockedSet = React.useMemo(
    () => new Set(progress.unlockedMemoryIds),
    [progress.unlockedMemoryIds]
  );
  const unlockedMemories = React.useMemo(
    () => allMemories.filter((item) => unlockedSet.has(item.id)),
    [allMemories, unlockedSet]
  );

  const purchasedByMemory = React.useMemo(() => {
    const map = new Map<string, PurchasedPuzzle[]>();
    for (const p of progress.purchasedPuzzles) {
      const list = map.get(p.memoryId) ?? [];
      list.push(p);
      map.set(p.memoryId, list);
    }
    return map;
  }, [progress.purchasedPuzzles]);

  // Escape closes memory preview dialog cleanly without leaving the gallery
  React.useEffect(() => {
    if (!previewMemory) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.querySelector('[data-zoom-modal="true"]')) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        setPreviewMemory(null);
        setSelectedPieces(null);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [previewMemory]);

  useBackHandler(previewMemory !== null, () => {
    setPreviewMemory(null);
    setSelectedPieces(null);
  });

  const memoryCounts = React.useMemo(() => {
    const counts: Record<MemoryCategory, number> = {
      cottage: 0,
      visit: 0,
      story: 0,
      meeting: 0,
      other: 0,
    };
    for (const item of unlockedMemories) {
      counts[item.category]++;
    }
    return counts;
  }, [unlockedMemories]);

  const puzzleCounts = React.useMemo(() => {
    const counts: Record<MemoryCategory, number> = {
      cottage: 0,
      visit: 0,
      story: 0,
      meeting: 0,
      other: 0,
    };
    for (const puzzle of progress.purchasedPuzzles) {
      const mem = getMemoryItemById(puzzle.memoryId);
      if (mem) counts[mem.category]++;
    }
    return counts;
  }, [progress.purchasedPuzzles]);

  const hasCategoryFilter =
    selectedCategories.size > 0 && selectedCategories.size < CATEGORY_ORDER.length;

  const visibleMemories = React.useMemo(() => {
    if (!hasCategoryFilter) return unlockedMemories;
    return unlockedMemories.filter((item) => selectedCategories.has(item.category));
  }, [hasCategoryFilter, selectedCategories, unlockedMemories]);

  const exactPieceCounts = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const puzzle of progress.purchasedPuzzles) {
      map.set(puzzle.id, getExactPuzzlePieceCount(puzzle));
    }
    return map;
  }, [progress.purchasedPuzzles]);

  const inProgressDrafts = React.useMemo(() => {
    const map = new Map<string, PuzzleDraftState>();
    for (const puzzle of progress.purchasedPuzzles) {
      const expected = exactPieceCounts.get(puzzle.id) ?? puzzle.pieces;
      const draft = loadPuzzleDraft(puzzle.id, expected) ?? loadAnyPuzzleDraft(puzzle.id);
      if (draft) {
        map.set(puzzle.id, draft);
      }
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress.purchasedPuzzles, exactPieceCounts, puzzleDraftVersion]);

  const visiblePuzzles = React.useMemo(() => {
    const filtered = !hasCategoryFilter
      ? progress.purchasedPuzzles
      : progress.purchasedPuzzles.filter((puzzle) => {
          const mem = getMemoryItemById(puzzle.memoryId);
          return mem ? selectedCategories.has(mem.category) : false;
        });

    return [...filtered].sort((a, b) => {
      const da = inProgressDrafts.get(a.id);
      const db = inProgressDrafts.get(b.id);
      if (da && !db) return -1;
      if (!da && db) return 1;
      if (da && db) return db.updatedAt - da.updatedAt;
      return 0;
    });
  }, [hasCategoryFilter, selectedCategories, progress.purchasedPuzzles, inProgressDrafts]);

  const handleTogglePuzzles = () => {
    soundEngine.playPop();
    if (!showOnlyPuzzles) {
      // Activating "Мої пазли" clears all category filters and shows all purchased puzzles
      setSelectedCategories(new Set());
      setShowOnlyPuzzles(true);
    } else {
      setShowOnlyPuzzles(false);
    }
  };

  const handleToggleCategory = (cat: MemoryCategory) => {
    soundEngine.playPop();
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const handleSoloCategory = (cat: MemoryCategory) => {
    soundEngine.playPop();
    setSelectedCategories(new Set([cat]));
  };

  const filterHoldTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const filterHoldStartRef = React.useRef<{ x: number; y: number } | null>(null);
  const filterLongPressedRef = React.useRef<MemoryCategory | null>(null);

  const clearFilterHold = React.useCallback(() => {
    if (filterHoldTimerRef.current !== null) {
      clearTimeout(filterHoldTimerRef.current);
      filterHoldTimerRef.current = null;
    }
    filterHoldStartRef.current = null;
  }, []);

  React.useEffect(() => () => clearFilterHold(), [clearFilterHold]);

  const makeFilterChipHandlers = (cat: MemoryCategory) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      clearFilterHold();
      filterLongPressedRef.current = null;
      filterHoldStartRef.current = { x: e.clientX, y: e.clientY };
      filterHoldTimerRef.current = setTimeout(() => {
        filterHoldTimerRef.current = null;
        filterLongPressedRef.current = cat;
        handleSoloCategory(cat);
      }, 450);
    },
    onPointerMove: (e: React.PointerEvent<HTMLButtonElement>) => {
      const start = filterHoldStartRef.current;
      if (!start) return;
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) {
        clearFilterHold();
      }
    },
    onPointerUp: () => {
      clearFilterHold();
    },
    onPointerCancel: () => {
      clearFilterHold();
    },
    onPointerLeave: () => {
      clearFilterHold();
    },
    onContextMenu: (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
    },
    onClick: () => {
      if (filterLongPressedRef.current === cat) {
        filterLongPressedRef.current = null;
        return;
      }
      filterLongPressedRef.current = null;
      handleToggleCategory(cat);
    },
  });

  const categoryLabelsPlural: Record<MemoryCategory, string> = {
    cottage: 'Хатинки',
    visit: 'Візити',
    story: 'Історії',
    meeting: 'Знайомства',
    other: 'Інші',
  };

  const onlyOtherSelected =
    selectedCategories.size === 1 && selectedCategories.has('other');

  const previewPuzzleOptions = previewMemory
    ? getPuzzleOptionsForMemory(previewMemory)
    : [];
  const effectiveSelectedPieces =
    selectedPieces !== null && previewPuzzleOptions.some((o) => o.pieces === selectedPieces)
      ? selectedPieces
      : null;
  const hasSelection = effectiveSelectedPieces !== null;

  const previewOwnedPuzzles = previewMemory
    ? purchasedByMemory.get(previewMemory.id) ?? []
    : [];
  const selectedPuzzleId =
    previewMemory && effectiveSelectedPieces !== null
      ? makePuzzleId(previewMemory.id, effectiveSelectedPieces, selectedCutStyle)
      : '';
  const ownedSelectedPuzzle = selectedPuzzleId
    ? previewOwnedPuzzles.find((p) => p.id === selectedPuzzleId)
    : undefined;
  const previewStarCost = previewMemory
    ? getPuzzleStarCost(previewMemory)
    : PUZZLE_STAR_COST;
  const canAfford = progress.stars >= previewStarCost;

  const handleClosePreview = () => {
    setPreviewMemory(null);
    setSelectedPieces(null);
    setSelectedCutStyle('classic');
  };

  const handleOpenPreview = (item: MemoryItem) => {
    soundEngine.playPop();
    setPreviewMemory(item);
    setSelectedPieces(null);
    setSelectedCutStyle('classic');
  };

  const handleBuyOrPlaySelected = () => {
    if (!previewMemory || effectiveSelectedPieces === null) return;
    if (ownedSelectedPuzzle) {
      soundEngine.playPageFlip();
      handleClosePreview();
      onOpenPuzzle(ownedSelectedPuzzle);
      return;
    }
    const bought = onPurchasePuzzle(previewMemory.id, effectiveSelectedPieces, selectedCutStyle);
    if (bought) {
      soundEngine.playSuccessChime();
      musicPreviewEngine.playCue('gift_fanfare_warm', 'Придбано новий пазл', {
        volume: 0.66,
        priority: 2,
      });
      handleClosePreview();
      onOpenPuzzle(bought);
    } else {
      soundEngine.playSoftHint();
    }
  };

  return (
    <main
      aria-label="Галерея спогадів"
      data-testid="memories-gallery"
      className="w-full max-w-6xl mx-auto px-4 sm:px-6 pb-10 pt-2 flex flex-col gap-5"
    >
      {/* Dedicated Screen Header */}
      <div className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/18 p-4 sm:p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Повернутися на галявину"
              className="w-10 h-10 rounded-xl bg-white hover:bg-[#FDF4E3] border-2 border-[#3B281E]/20 flex items-center justify-center text-[#3B281E] shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div className="w-11 h-11 rounded-2xl bg-[#FDF4E3] border-2 border-[#E9961A]/60 flex items-center justify-center shrink-0">
            <ImageIcon className="w-5 h-5 text-[#C97B1A]" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E] leading-tight">
              Галерея спогадів
            </h1>
            <p className="text-xs sm:text-sm font-bold text-[#6E5849] tabular-nums">
              Відкрито картинок: <strong className="text-[#3B281E]">{unlockedMemories.length}</strong> /{' '}
              {allMemories.length} · Пазл коштує {SMALL_PUZZLE_STAR_COST}–{PUZZLE_STAR_COST} ★
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            data-testid="open-coloring-btn"
            onClick={() => {
              soundEngine.playPageFlip();
              if (onOpenColoring) {
                onOpenColoring();
              } else {
                setShowColoring(true);
              }
            }}
            className="px-3.5 py-2 rounded-2xl bg-[#FDF4E3] hover:bg-[#FCEACA] border-2 border-[#E9961A]/60 text-[#3B281E] font-extrabold text-sm flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap"
          >
            <Palette className="w-4 h-4 text-[#C97B1A]" />
            <span>Розмальовки</span>
          </button>

          <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white border-2 border-[#3B281E]/15 shadow-xs">
            <Star className="w-5 h-5 text-[#E9961A] fill-[#F7C234]" />
            <span
              data-testid="gallery-stars-count"
              className="font-display font-bold text-xl text-[#3B281E] tabular-nums"
            >
              {progress.stars}
            </span>
          </div>
        </div>
      </div>

      {/* Filter Bar: Мої пазли mode toggle + multi-select category checkboxes */}
      <div className="flex flex-wrap items-center gap-2 px-1">
        <button
          type="button"
          aria-pressed={showOnlyPuzzles}
          data-testid="gallery-tab-puzzles"
          onClick={handleTogglePuzzles}
          className={`px-3.5 py-2 rounded-xl font-extrabold text-sm border-2 transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
            showOnlyPuzzles
              ? 'bg-[#2D6A4F] border-[#1B4332] text-white'
              : 'bg-[#FFF9EE] border-[#3B281E]/18 text-[#5D473A] hover:bg-white'
          }`}
        >
          <Puzzle className="w-4 h-4" />
          <span>Мої пазли</span>
          <span className={`tabular-nums ${showOnlyPuzzles ? 'text-[#F7C234]' : 'text-[#6E5849]'}`}>
            {progress.purchasedPuzzles.length}
          </span>
        </button>

        <div aria-hidden="true" className="hidden sm:block w-px h-6 bg-[#3B281E]/15 mx-0.5" />

        {CATEGORY_ORDER.map((cat) => {
          const checked = selectedCategories.has(cat);
          const count = showOnlyPuzzles ? puzzleCounts[cat] : memoryCounts[cat];
          return (
            <button
              key={cat}
              type="button"
              role="checkbox"
              aria-checked={checked}
              data-testid={`gallery-tab-${cat}`}
              title="Довгий дотик — залишити тільки цю категорію"
              {...makeFilterChipHandlers(cat)}
              className={`px-3.5 py-2 rounded-xl font-extrabold text-sm border-2 transition-colors cursor-pointer whitespace-nowrap flex items-center gap-2 select-none touch-callout-none ${
                checked
                  ? 'bg-[#FDF4E3] border-[#E9961A] text-[#3B281E]'
                  : 'bg-[#FFF9EE] border-[#3B281E]/15 text-[#6E5849] hover:bg-white'
              }`}
            >
              <span
                aria-hidden="true"
                className={`w-4 h-4 rounded-sm border-2 flex items-center justify-center shrink-0 transition-colors ${
                  checked
                    ? 'bg-[#E9961A] border-[#C97B1A] text-white'
                    : 'bg-white border-[#3B281E]/25 text-transparent'
                }`}
              >
                <Check className="w-3 h-3 stroke-[3.2]" />
              </span>
              <span>{categoryLabelsPlural[cat]}</span>
              <span className="tabular-nums text-[#6E5849]">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      {showOnlyPuzzles ? (
        visiblePuzzles.length === 0 ? (
          <div className="rounded-3xl bg-[#FFF9EE] border-2 border-dashed border-[#3B281E]/25 p-8 text-center flex flex-col items-center gap-2">
            <Puzzle className="w-10 h-10 text-[#C97B1A]" />
            <p className="font-display text-xl font-bold text-[#3B281E]">
              {progress.purchasedPuzzles.length === 0
                ? 'У тебе ще немає придбаних пазлів'
                : 'У вибраних категоріях ще немає пазлів'}
            </p>
            <p className="text-sm sm:text-base font-bold text-[#6E5849] max-w-md">
              {progress.purchasedPuzzles.length === 0
                ? `Натисни на будь-яку відкриту картинку в галереї, обери кількість деталей і перетвори її на пазл за ${SMALL_PUZZLE_STAR_COST}–${PUZZLE_STAR_COST} зірочки!`
                : 'Увімкни іншу категорію або вимкни фільтри, щоб побачити всі свої пазли.'}
            </p>
          </div>
        ) : (
          <div
            data-testid="purchased-puzzles-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {visiblePuzzles.map((puzzle) => {
              const mem = getMemoryItemById(puzzle.memoryId);
              if (!mem) return null;
              const cutStyle: PuzzleCutStyle = puzzle.cutStyle ?? 'classic';
              const isInProgress = inProgressDrafts.has(puzzle.id);
              const exactPieces = exactPieceCounts.get(puzzle.id) ?? puzzle.pieces;
              return (
                <button
                  key={puzzle.id}
                  type="button"
                  data-testid={`owned-puzzle-card-${puzzle.id}`}
                  data-in-progress={isInProgress ? 'true' : 'false'}
                  data-cut-style={cutStyle}
                  onClick={() => {
                    soundEngine.playPageFlip();
                    onOpenPuzzle(puzzle);
                  }}
                  className={`group rounded-3xl bg-[#FFF9EE] border-3 p-3.5 shadow-xs hover:shadow-md transition-all text-left flex items-center gap-3.5 cursor-pointer ${
                    isInProgress
                      ? 'border-[#E9961A] hover:border-[#C97B1A]'
                      : 'border-[#2D6A4F]/35 hover:border-[#2D6A4F]'
                  }`}
                >
                  <div className="w-28 h-28 rounded-2xl overflow-hidden bg-[#F5ECDA] border-2 border-[#3B281E]/15 shrink-0">
                    <img
                      src={mem.imageUrl}
                      alt={mem.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div className="min-w-0 flex-1 flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span
                        title={CUT_STYLE_LABELS[cutStyle]}
                        aria-label={CUT_STYLE_LABELS[cutStyle]}
                        className="text-[#2D6A4F] flex items-center justify-center shrink-0"
                      >
                        <PuzzleCutStyleIcon style={cutStyle} className="w-7 h-7" />
                      </span>
                      <span className="text-xs font-extrabold text-[#2D6A4F] tabular-nums">
                        деталі {exactPieces}
                        {cutStyle === 'classic' ? ` (${puzzle.cols}×${puzzle.rows})` : ''}
                      </span>
                    </div>
                    <div className="font-display text-lg font-bold text-[#3B281E] leading-snug line-clamp-2">
                      {mem.title}
                    </div>
                    {isInProgress ? (
                      <div className="text-sm sm:text-base font-extrabold mt-0.5 text-[#9A5B0B]">
                        Продовжити
                      </div>
                    ) : (
                      <div className="text-xs font-bold mt-0.5 flex items-center gap-1 text-[#6E5849]">
                        <Play className="w-3.5 h-3.5 fill-[#2D6A4F] text-[#2D6A4F]" />
                        <span>
                          {puzzle.completedCount > 0
                            ? `Складено ${puzzle.completedCount} раз.`
                            : 'Скласти зараз'}
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )
      ) : visibleMemories.length === 0 ? (
        <div className="rounded-3xl bg-[#FFF9EE] border-2 border-dashed border-[#3B281E]/25 p-8 text-center flex flex-col items-center gap-2">
          <Sparkles className="w-10 h-10 text-[#E9961A]" />
          <p className="font-display text-xl font-bold text-[#3B281E]">
            {unlockedMemories.length === 0
              ? 'Тут з’являться твої улюблені картинки!'
              : onlyOtherSelected
                ? 'У вкладці «Інші» ще немає відкритих картинок'
                : 'У вибраних категоріях ще немає відкритих картинок'}
          </p>
          <p className="text-sm sm:text-base font-bold text-[#6E5849] max-w-md">
            {onlyOtherSelected
              ? 'Збільшуй портрети звірят, подарунки чи малюнки з абетки коротким або довгим дотиком — і вони з’являться тут!'
              : 'Завітай до звірят у гості та читай добрі історії — кожна побачена хатинка, сцена візиту й ілюстрація збережеться тут.'}
          </p>
        </div>
      ) : (
        <div
          data-testid="memories-grid"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4"
        >
          {visibleMemories.map((item) => {
            const ownedCount = purchasedByMemory.get(item.id)?.length ?? 0;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`memory-card-${item.id}`}
                onClick={() => handleOpenPreview(item)}
                className="group rounded-2xl sm:rounded-3xl bg-[#FFF9EE] border-2 border-[#3B281E]/18 hover:border-[#E9961A] p-2 sm:p-2.5 shadow-xs hover:shadow-md transition-all text-center flex flex-col gap-2 cursor-pointer"
              >
                <div className="relative w-full aspect-[4/3] rounded-xl sm:rounded-2xl overflow-hidden bg-[#F5ECDA]">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  {ownedCount > 0 && (
                    <div
                      title="Є пазл"
                      className="absolute top-1.5 right-1.5 px-2 py-1 rounded-lg bg-[#2D6A4F]/92 text-white text-[11px] font-extrabold flex items-center gap-1 shadow-xs"
                    >
                      <Puzzle className="w-3 h-3" />
                      <span className="tabular-nums">{ownedCount}</span>
                    </div>
                  )}
                </div>
                <div className="px-1 pb-0.5 min-w-0 flex-1 flex items-center justify-center">
                  <div
                    data-testid="memory-card-title"
                    className="font-display text-sm sm:text-base font-bold text-[#3B281E] leading-snug line-clamp-2 text-center"
                  >
                    {item.title}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Memory Preview & Puzzle Purchase Modal */}
      {previewMemory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewMemory.title}
          data-testid="memory-preview-modal"
          onClick={handleClosePreview}
          className="fixed inset-0 z-[85] bg-[#2B1D14]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl bg-[#FFF9EE] border-4 border-[#3B281E]/25 p-4 sm:p-6 shadow-2xl flex flex-col gap-4 my-auto"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-[#6E5849]">
                  {CATEGORY_LABELS[previewMemory.category]} · {previewMemory.subtitle}
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#3B281E] leading-snug mt-0.5">
                  {previewMemory.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleClosePreview}
                aria-label="Закрити перегляд"
                className="w-10 h-10 rounded-xl bg-white hover:bg-[#FCEEE9] border-2 border-[#3B281E]/20 flex items-center justify-center text-[#3B281E] shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <PreviewZoomImage memory={previewMemory} />

            {/* Piece Count Selector + Buy / Play Action */}
            <div className="rounded-2xl bg-white border-2 border-[#3B281E]/12 p-4 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-base sm:text-lg font-bold text-[#3B281E] flex items-center gap-2">
                  <Puzzle className="w-5 h-5 text-[#2D6A4F]" />
                  <span>Обери кількість деталей:</span>
                </span>
                <span className="flex items-center gap-1 text-sm font-extrabold text-[#5D473A] tabular-nums">
                  <Star className="w-4 h-4 text-[#E9961A] fill-[#F7C234]" />
                  Твої зірочки: {progress.stars}
                </span>
              </div>

              <div
                className={`grid gap-2 ${
                  previewPuzzleOptions.length === 4 ? 'grid-cols-4' : 'grid-cols-5'
                }`}
              >
                {previewPuzzleOptions.map((opt) => {
                  const isSelected = effectiveSelectedPieces === opt.pieces;
                  const ownedOpt = previewOwnedPuzzles.find(
                    (p) =>
                      p.pieces === opt.pieces &&
                      (p.cutStyle ?? 'classic') === selectedCutStyle
                  );
                  const isOwned = ownedOpt !== undefined;
                  const displayedCount = ownedOpt
                    ? (exactPieceCounts.get(ownedOpt.id) ?? getExactPuzzlePieceCount(ownedOpt))
                    : null;
                  return (
                    <button
                      key={opt.pieces}
                      type="button"
                      data-testid={`puzzle-pieces-opt-${opt.pieces}`}
                      onClick={() => {
                        soundEngine.playPop();
                        setSelectedPieces(opt.pieces);
                      }}
                      className={`py-2 px-1 rounded-xl border-2 flex flex-col items-center justify-center transition-colors cursor-pointer ${
                        isSelected
                          ? isOwned
                            ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#1B4332]'
                            : 'bg-[#FDF4E3] border-[#E9961A] text-[#3B281E]'
                          : isOwned
                            ? 'bg-[#EEF6E6]/60 border-[#2D6A4F]/35 text-[#2D6A4F] hover:bg-[#EEF6E6]'
                            : 'bg-[#FFF9EE] border-[#3B281E]/15 text-[#5D473A] hover:bg-[#FDF4E3]'
                      }`}
                    >
                      <span className="text-[10px] sm:text-[11px] font-bold mb-0.5 leading-tight tabular-nums">
                        {isOwned
                          ? 'Є!'
                          : selectedCutStyle === 'circles'
                            ? 'кола'
                            : selectedCutStyle === 'triangles'
                              ? `лінії ${getTriangleLineCountForPieces(opt.pieces)}`
                              : `${opt.cols}×${opt.rows}`}
                      </span>
                      <span className="font-display text-lg sm:text-xl font-bold leading-none tabular-nums">
                        {displayedCount !== null
                          ? displayedCount
                          : selectedCutStyle === 'classic'
                            ? opt.pieces
                            : `~${opt.pieces}`}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-extrabold text-[#5D473A]">
                  Нарізка:
                </span>
                <div className="grid grid-cols-3 gap-2 w-auto min-w-[11.5rem] sm:min-w-[13.5rem]">
                  {(
                    [
                      { value: 'classic', label: 'Класична нарізка' },
                      { value: 'circles', label: 'Нарізка колами' },
                      { value: 'triangles', label: 'Нарізка трикутниками' },
                    ] as const
                  ).map((styleOpt) => {
                    const active = selectedCutStyle === styleOpt.value;
                    return (
                      <button
                        key={styleOpt.value}
                        type="button"
                        data-testid={`puzzle-cut-style-${styleOpt.value}`}
                        aria-label={styleOpt.label}
                        title={styleOpt.label}
                        aria-pressed={active}
                        onClick={() => {
                          soundEngine.playPop();
                          setSelectedCutStyle(styleOpt.value);
                        }}
                        className={`py-2 px-3 rounded-xl border-2 flex items-center justify-center transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2D6A4F] border-[#1B4332] text-white'
                            : 'bg-[#FFF9EE] border-[#3B281E]/15 text-[#5D473A] hover:bg-[#FDF4E3]'
                        }`}
                      >
                        {styleOpt.value === 'classic' ? (
                          <svg
                            viewBox="0 0 28 28"
                            className="w-6 h-6 sm:w-7 sm:h-7"
                            fill="currentColor"
                            aria-hidden="true"
                          >
                            <path
                              transform="translate(-1.8 -0.4)"
                              d="M5 9.5a2 2 0 0 1 2-2h3.4c.15-2.1 1.65-3.7 3.6-3.7s3.45 1.6 3.6 3.7H21a2 2 0 0 1 2 2v3.2c2.1.2 3.65 1.65 3.65 3.55s-1.55 3.35-3.65 3.55V23a2 2 0 0 1-2 2h-3.6c-.2-1.8-1.55-3.05-3.4-3.05S10.8 23.2 10.6 25H7a2 2 0 0 1-2-2v-3.55c1.8-.25 3.05-1.55 3.05-3.2S6.8 13.3 5 13.05V9.5Z"
                            />
                          </svg>
                        ) : styleOpt.value === 'circles' ? (
                          <svg
                            viewBox="0 0 28 28"
                            className="w-6 h-6 sm:w-7 sm:h-7"
                            fill="currentColor"
                            aria-hidden="true"
                          >
                            <circle cx="14" cy="14" r="9.5" />
                          </svg>
                        ) : (
                          <svg
                            viewBox="0 0 28 28"
                            className="w-6 h-6 sm:w-7 sm:h-7"
                            fill="currentColor"
                            aria-hidden="true"
                          >
                            <path d="M12.27 5.3a2 2 0 0 1 3.46 0l8.36 14.5a2 2 0 0 1-1.73 3H5.64a2 2 0 0 1-1.73-3L12.27 5.3Z" />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                data-testid="puzzle-buy-or-play-btn"
                onClick={handleBuyOrPlaySelected}
                disabled={!hasSelection || (!ownedSelectedPuzzle && !canAfford)}
                className={`w-full py-3.5 px-5 rounded-2xl font-display text-lg sm:text-xl font-bold flex items-center justify-center gap-2 transition-transform active:scale-[0.99] whitespace-nowrap ${
                  !hasSelection
                    ? 'bg-[#E8DFCE] text-[#7A6857] border-b-4 border-[#D0C4AF] cursor-not-allowed'
                    : ownedSelectedPuzzle
                      ? 'bg-[#2D6A4F] hover:bg-[#23563F] text-white border-b-4 border-[#1B4332] cursor-pointer'
                      : canAfford
                        ? 'bg-[#E9961A] hover:bg-[#D58612] text-white border-b-4 border-[#B06C0A] cursor-pointer'
                        : 'bg-[#E8DFCE] text-[#7A6857] border-b-4 border-[#D0C4AF] cursor-not-allowed'
                }`}
              >
                {!hasSelection ? (
                  <span>Обери кількість деталей</span>
                ) : ownedSelectedPuzzle ? (
                  <>
                    <Play className="w-5 h-5 fill-white" />
                    <span>
                      Скласти пазл (
                      {exactPieceCounts.get(ownedSelectedPuzzle.id) ??
                        getExactPuzzlePieceCount(ownedSelectedPuzzle)}{' '}
                      дет.)
                    </span>
                  </>
                ) : canAfford ? (
                  <>
                    <Star className="w-5 h-5 fill-[#FFF9EE] text-[#FFF9EE]" />
                    <span>Купити пазл · {previewStarCost} зірочки</span>
                  </>
                ) : (
                  <span>
                    Потрібно ще {previewStarCost - progress.stars}{' '}
                    {previewStarCost - progress.stars === 1 ? 'зірочку' : 'зірочки'}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {!onOpenColoring && showColoring && <ColoringModal onClose={() => setShowColoring(false)} />}
    </main>
  );
}
