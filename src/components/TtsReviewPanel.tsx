import React from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Flag,
  Play,
  RotateCcw,
  Search,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { soundEngine } from '../utils/sound';
import { TtsCatalog, TtsCatalogItem } from '../utils/ttsManifest';
import {
  TtsMarkKind,
  WordSelectionInfo,
  applyWordMarkToComment,
  extractWordSelection,
} from '../utils/ttsMarkup';

const STORAGE_KEY = 'friendly_visits_tts_review_v1';
const SPEED_OPTIONS = [0.8, 0.9, 1.0, 1.2] as const;
const PAGE_SIZE = 60;
const AUTO_ADVANCE_DELAY_MS = 450;

const CATEGORY_LABELS: Record<string, string> = {
  all: 'Усі',
  ui_fixed: 'Інтерфейс',
  celebrate: 'Привітання',
  celebrate_gift: 'Подарунки (сюрприз)',
  host_prep: 'Господар (фрази)',
  host_prep_pair: 'Візити (пари)',
  basket: 'Кошик',
  compare: 'Порівняй (B1)',
  missing_number: 'Сусіди числа (B2)',
  fair_share: 'Поділи порівну (B3)',
  treat: 'Частування',
  animal: 'Звірята',
  number: 'Цифри',
  letter: 'Абетка',
  letter_solo: 'Окремі літери',
  literacy: 'Читання й склади (A3/A6/A7)',
  literacy_v2: 'Літери (A1/A2/A9)',
  word: 'Слова',
  word_hint: 'Підказки (початок)',
  word_hint_contains: 'Підказки (містить)',
  syllables: 'Склади',
  syllables_gift: 'Склади (подарунки)',
};

const CATEGORY_ORDER = [
  'ui_fixed',
  'celebrate',
  'celebrate_gift',
  'treat',
  'animal',
  'number',
  'letter',
  'letter_solo',
  'word',
  'word_hint',
  'word_hint_contains',
  'basket',
  'compare',
  'missing_number',
  'fair_share',
  'literacy',
  'literacy_v2',
  'host_prep',
  'host_prep_pair',
  'syllables',
  'syllables_gift',
];

type StatusFilter = 'all' | 'flagged' | 'unreviewed';

interface ReviewStorageState {
  reviewedKeys: Record<string, true>;
  flagged: Record<string, string>;
  lastKey: string | null;
}

function loadReviewState(): ReviewStorageState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { reviewedKeys: {}, flagged: {}, lastKey: null };
    const parsed = JSON.parse(raw) as Partial<ReviewStorageState>;
    return {
      reviewedKeys:
        parsed.reviewedKeys && typeof parsed.reviewedKeys === 'object'
          ? parsed.reviewedKeys
          : {},
      flagged: parsed.flagged && typeof parsed.flagged === 'object' ? parsed.flagged : {},
      lastKey: typeof parsed.lastKey === 'string' ? parsed.lastKey : null,
    };
  } catch {
    return { reviewedKeys: {}, flagged: {}, lastKey: null };
  }
}

function saveReviewState(state: ReviewStorageState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

interface TtsReviewPanelProps {
  onBeforePlay?: () => void;
  stopSignal?: number;
}

export function TtsReviewPanel({ onBeforePlay, stopSignal = 0 }: TtsReviewPanelProps) {
  const [catalog, setCatalog] = React.useState<TtsCatalog | null>(null);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [review, setReview] = React.useState<ReviewStorageState>(() =>
    typeof window !== 'undefined'
      ? loadReviewState()
      : { reviewedKeys: {}, flagged: {}, lastKey: null }
  );

  const [categoryFilter, setCategoryFilter] = React.useState<string>('all');
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [activeKey, setActiveKey] = React.useState<string | null>(null);
  const [playingKey, setPlayingKey] = React.useState<string | null>(null);
  const [rate, setRate] = React.useState<number>(1.0);
  const [autoAdvance, setAutoAdvance] = React.useState<boolean>(true);
  const [copyFeedback, setCopyFeedback] = React.useState<'idle' | 'copied' | 'fallback'>('idle');
  const [confirmReset, setConfirmReset] = React.useState<boolean>(false);
  const [page, setPage] = React.useState<number>(0);
  const [selectedMark, setSelectedMark] = React.useState<WordSelectionInfo | null>(null);
  const [unreviewedSnapshot, setUnreviewedSnapshot] = React.useState<Set<string> | null>(null);

  const phraseTextRef = React.useRef<HTMLParagraphElement | null>(null);
  const listTopRef = React.useRef<HTMLElement | null>(null);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const stopPartsRef = React.useRef<(() => void) | null>(null);
  const advanceTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoAdvanceRef = React.useRef(autoAdvance);
  const rateRef = React.useRef(rate);
  const filteredRef = React.useRef<TtsCatalogItem[]>([]);
  const playItemRef = React.useRef<(item: TtsCatalogItem) => void>(() => {});
  const initialRestoredRef = React.useRef(false);

  autoAdvanceRef.current = autoAdvance;
  rateRef.current = rate;

  const stopAudioOnly = React.useCallback(() => {
    if (advanceTimerRef.current !== null) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (stopPartsRef.current) {
      const cancel = stopPartsRef.current;
      stopPartsRef.current = null;
      cancel();
    }
    if (audioRef.current) {
      const a = audioRef.current;
      audioRef.current = null;
      a.onended = null;
      a.onerror = null;
      a.pause();
      a.currentTime = 0;
    }
    setPlayingKey(null);
  }, []);

  React.useEffect(() => {
    if (stopSignal > 0) stopAudioOnly();
  }, [stopSignal, stopAudioOnly]);

  React.useEffect(() => {
    return () => {
      stopAudioOnly();
    };
  }, [stopAudioOnly]);

  React.useEffect(() => {
    saveReviewState(review);
  }, [review]);

  React.useEffect(() => {
    let cancelled = false;
    const loadCatalog = async (): Promise<TtsCatalog> => {
      try {
        const res = await fetch(`/assets/audio/tts/catalog.json?t=${Date.now()}`, {
          cache: 'no-store',
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return (await res.json()) as TtsCatalog;
      } catch {
        const fallbackRes = await fetch('/assets/audio/tts/catalog.json');
        if (!fallbackRes.ok) throw new Error(`HTTP ${fallbackRes.status}`);
        return (await fallbackRes.json()) as TtsCatalog;
      }
    };
    loadCatalog()
      .then((data) => {
        if (cancelled) return;
        setCatalog(data);
        if (!initialRestoredRef.current && data.items.length > 0) {
          initialRestoredRef.current = true;
          const savedLast = loadReviewState().lastKey;
          const exists = savedLast && data.items.some((it) => it.key === savedLast);
          setActiveKey(exists ? savedLast : data.items[0].key);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('Не вдалося завантажити каталог озвучки Остапа.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const availableCategories = React.useMemo(() => {
    if (!catalog) return [];
    const present = new Set(catalog.items.map((it) => it.category));
    const ordered = CATEGORY_ORDER.filter((c) => present.has(c));
    for (const c of present) {
      if (!ordered.includes(c)) ordered.push(c);
    }
    return ordered;
  }, [catalog]);

  const categoryCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    if (!catalog) return counts;
    for (const it of catalog.items) {
      counts[it.category] = (counts[it.category] ?? 0) + 1;
    }
    return counts;
  }, [catalog]);

  const captureUnreviewedSnapshot = React.useCallback(
    (sourceCatalog: TtsCatalog | null, reviewedMap: Record<string, true>) => {
      if (!sourceCatalog) {
        setUnreviewedSnapshot(null);
        return;
      }
      const next = new Set<string>();
      for (const item of sourceCatalog.items) {
        if (!reviewedMap[item.key]) next.add(item.key);
      }
      setUnreviewedSnapshot(next);
    },
    []
  );

  React.useEffect(() => {
    if (statusFilter === 'unreviewed' && catalog && unreviewedSnapshot === null) {
      captureUnreviewedSnapshot(catalog, review.reviewedKeys);
    }
  }, [statusFilter, catalog, unreviewedSnapshot, captureUnreviewedSnapshot, review.reviewedKeys]);

  const unreviewedDoneInSession = React.useMemo(() => {
    if (statusFilter !== 'unreviewed' || !unreviewedSnapshot) return 0;
    let count = 0;
    for (const key of unreviewedSnapshot) {
      if (review.reviewedKeys[key]) count += 1;
    }
    return count;
  }, [statusFilter, unreviewedSnapshot, review.reviewedKeys]);

  const filteredItems = React.useMemo(() => {
    if (!catalog) return [];
    const q = searchQuery.trim().toLowerCase();
    return catalog.items.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (statusFilter === 'flagged' && !Object.prototype.hasOwnProperty.call(review.flagged, item.key)) {
        return false;
      }
      if (statusFilter === 'unreviewed') {
        if (unreviewedSnapshot) {
          if (!unreviewedSnapshot.has(item.key)) return false;
        } else if (review.reviewedKeys[item.key]) {
          return false;
        }
      }
      if (
        q &&
        !item.displayText.toLowerCase().includes(q) &&
        !item.spokenText.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [
    catalog,
    categoryFilter,
    statusFilter,
    searchQuery,
    review.flagged,
    review.reviewedKeys,
    unreviewedSnapshot,
  ]);

  filteredRef.current = filteredItems;

  const activeIndex = React.useMemo(() => {
    if (filteredItems.length === 0) return -1;
    if (!activeKey) return 0;
    const idx = filteredItems.findIndex((it) => it.key === activeKey);
    return idx >= 0 ? idx : 0;
  }, [filteredItems, activeKey]);

  const activeItem = activeIndex >= 0 ? filteredItems[activeIndex] : null;
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));

  React.useEffect(() => {
    if (activeIndex >= 0) {
      const targetPage = Math.floor(activeIndex / PAGE_SIZE);
      setPage(targetPage);
    } else {
      setPage(0);
    }
  }, [activeIndex, categoryFilter, statusFilter, searchQuery]);

  const markReviewed = React.useCallback((key: string) => {
    setReview((prev) => {
      if (prev.reviewedKeys[key] && prev.lastKey === key) return prev;
      return {
        ...prev,
        lastKey: key,
        reviewedKeys: prev.reviewedKeys[key]
          ? prev.reviewedKeys
          : { ...prev.reviewedKeys, [key]: true },
      };
    });
  }, []);

  const playItem = React.useCallback(
    (item: TtsCatalogItem) => {
      onBeforePlay?.();
      stopAudioOnly();
      setActiveKey(item.key);
      markReviewed(item.key);

      const finishPlayback = () => {
        stopPartsRef.current = null;
        audioRef.current = null;
        setPlayingKey(null);
        if (autoAdvanceRef.current) {
          const list = filteredRef.current;
          const idx = list.findIndex((x) => x.key === item.key);
          if (idx >= 0 && idx + 1 < list.length) {
            const next = list[idx + 1];
            advanceTimerRef.current = setTimeout(() => {
              advanceTimerRef.current = null;
              playItemRef.current(next);
            }, AUTO_ADVANCE_DELAY_MS);
          }
        }
      };

      if (item.parts && item.parts.length > 0) {
        setPlayingKey(item.key);
        const cancel = soundEngine.playTtsParts(
          item.parts.map((p) => ({
            url: `/assets/audio/tts/${p.file}`,
            gapMs: p.gapMs ?? 0,
          })),
          rateRef.current,
          () => {
            if (stopPartsRef.current === cancel) {
              finishPlayback();
            }
          },
          () => {
            if (stopPartsRef.current === cancel) {
              stopPartsRef.current = null;
              setPlayingKey(null);
            }
          }
        );
        stopPartsRef.current = cancel;
        return;
      }

      const audio = new Audio(`/assets/audio/tts/${item.file}`);
      audio.playbackRate = rateRef.current;
      audioRef.current = audio;
      setPlayingKey(item.key);

      audio.onended = () => {
        if (audioRef.current !== audio) return;
        finishPlayback();
      };

      audio.onerror = () => {
        if (audioRef.current !== audio) return;
        audioRef.current = null;
        setPlayingKey(null);
      };

      audio.play().catch(() => {
        if (audioRef.current !== audio) return;
        audioRef.current = null;
        setPlayingKey(null);
      });
    },
    [onBeforePlay, stopAudioOnly, markReviewed]
  );

  playItemRef.current = playItem;

  const goPrev = React.useCallback(() => {
    if (filteredItems.length === 0) return;
    const targetIdx = Math.max(0, activeIndex - 1);
    playItem(filteredItems[targetIdx]);
  }, [filteredItems, activeIndex, playItem]);

  const goNext = React.useCallback(() => {
    if (filteredItems.length === 0) return;
    const targetIdx = Math.min(filteredItems.length - 1, activeIndex + 1);
    playItem(filteredItems[targetIdx]);
  }, [filteredItems, activeIndex, playItem]);

  const toggleFlag = React.useCallback((key: string) => {
    setReview((prev) => {
      const nextFlagged = { ...prev.flagged };
      if (Object.prototype.hasOwnProperty.call(nextFlagged, key)) {
        delete nextFlagged[key];
      } else {
        nextFlagged[key] = '';
      }
      return { ...prev, flagged: nextFlagged };
    });
    setCopyFeedback('idle');
  }, []);

  const updateFlagNote = React.useCallback((key: string, note: string) => {
    setReview((prev) => ({
      ...prev,
      flagged: { ...prev.flagged, [key]: note },
    }));
    setCopyFeedback('idle');
  }, []);

  React.useEffect(() => {
    setSelectedMark(null);
  }, [activeKey]);

  const readCurrentPhraseSelection = React.useCallback((): WordSelectionInfo | null => {
    const el = phraseTextRef.current;
    if (!el || typeof window === 'undefined') return null;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;
    const range = sel.getRangeAt(0);
    if (!el.contains(range.startContainer) || !el.contains(range.endContainer)) return null;

    const getOffset = (container: Node, offset: number): number => {
      const pre = document.createRange();
      pre.selectNodeContents(el);
      pre.setEnd(container, offset);
      return pre.toString().length;
    };

    const start = getOffset(range.startContainer, range.startOffset);
    const end = getOffset(range.endContainer, range.endOffset);
    return extractWordSelection(el.textContent ?? '', start, end);
  }, []);

  React.useEffect(() => {
    const onSelectionChange = () => {
      const el = phraseTextRef.current;
      if (!el) return;
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;
      const range = sel.getRangeAt(0);
      if (!el.contains(range.startContainer) || !el.contains(range.endContainer)) return;
      const info = readCurrentPhraseSelection();
      if (info) setSelectedMark(info);
    };
    document.addEventListener('selectionchange', onSelectionChange);
    return () => document.removeEventListener('selectionchange', onSelectionChange);
  }, [readCurrentPhraseSelection]);

  const handleApplyMark = React.useCallback(
    (kind: TtsMarkKind) => {
      if (!activeItem) return;
      const info = readCurrentPhraseSelection() ?? selectedMark;
      if (!info) return;
      setReview((prev) => {
        const currentNote = Object.prototype.hasOwnProperty.call(prev.flagged, activeItem.key)
          ? (prev.flagged[activeItem.key] ?? '')
          : '';
        const nextNote = applyWordMarkToComment(currentNote, info, kind);
        return {
          ...prev,
          flagged: { ...prev.flagged, [activeItem.key]: nextNote },
        };
      });
      setCopyFeedback('idle');
    },
    [activeItem, readCurrentPhraseSelection, selectedMark]
  );

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (filteredItems.length === 0) return;

      if (e.code === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.code === 'Space') {
        e.preventDefault();
        if (playingKey) {
          stopAudioOnly();
        } else if (activeItem) {
          playItem(activeItem);
        }
      } else if (e.key.toLowerCase() === 'f' && activeItem) {
        e.preventDefault();
        toggleFlag(activeItem.key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [filteredItems.length, goPrev, goNext, playingKey, stopAudioOnly, activeItem, playItem, toggleFlag]);

  const flaggedList = React.useMemo(() => {
    if (!catalog) return [];
    return catalog.items
      .filter((it) => Object.prototype.hasOwnProperty.call(review.flagged, it.key))
      .map((it) => ({
        item: it,
        note: review.flagged[it.key] ?? '',
      }));
  }, [catalog, review.flagged]);

  const reportText = React.useMemo(() => {
    return flaggedList
      .map(({ item, note }, i) => {
        const suffix = note.trim() ? ` — ${note.trim()}` : '';
        return `${i + 1}. [${CATEGORY_LABELS[item.category] ?? item.category}] ${item.displayText}${suffix}`;
      })
      .join('\n');
  }, [flaggedList]);

  const handleCopyReport = async () => {
    if (!reportText) return;
    try {
      await navigator.clipboard.writeText(reportText);
      setCopyFeedback('copied');
      setTimeout(() => setCopyFeedback('idle'), 2500);
    } catch {
      setCopyFeedback('fallback');
    }
  };

  const reviewedCount = catalog
    ? catalog.items.reduce((sum, it) => sum + (review.reviewedKeys[it.key] ? 1 : 0), 0)
    : 0;
  const totalCount = catalog?.items.length ?? 0;
  const uniqueAudioFileCount = React.useMemo(() => {
    if (!catalog) return 0;
    const files = new Set<string>();
    for (const item of catalog.items) {
      if (item.parts && item.parts.length > 0) {
        for (const part of item.parts) {
          const clean = part.file.split('?')[0];
          if (clean) files.add(clean);
        }
      } else if (item.file) {
        const clean = item.file.split('?')[0];
        if (clean) files.add(clean);
      }
    }
    return files.size;
  }, [catalog]);
  const flaggedCount = flaggedList.length;

  const pageStart = page * PAGE_SIZE;
  const pageItems = filteredItems.slice(pageStart, pageStart + PAGE_SIZE);
  const isActiveFlagged =
    activeItem !== null && Object.prototype.hasOwnProperty.call(review.flagged, activeItem.key);

  if (loadError) {
    return (
      <div className="max-w-5xl mx-auto rounded-2xl bg-[#FCEEE9] border-2 border-[#D95D39]/40 p-4 text-sm font-bold text-[#9B3418]">
        {loadError}
      </div>
    );
  }

  if (!catalog) {
    return (
      <div className="max-w-5xl mx-auto rounded-2xl bg-[#FFF9EE] border-2 border-[#3B281E]/15 p-6 text-center text-sm font-bold text-[#6B5445]">
        Завантажуємо всі фрази озвучки Остапа…
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-4 pb-8" data-testid="tts-review-panel">
      {/* Progress & Active Phrase Player */}
      <section className="rounded-2xl bg-[#FFFDF8] border-2 border-[#2D6A4F]/30 p-4 sm:p-5 flex flex-col gap-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#6B5445]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-[#EEF7EE] text-[#2D6A4F] tabular-nums">
              Прослухано: {reviewedCount} / {totalCount}
              {uniqueAudioFileCount > 0 && uniqueAudioFileCount < totalCount
                ? ` · ${uniqueAudioFileCount} аудіофайлів`
                : ''}
            </span>
            <span
              className={`px-2.5 py-1 rounded-lg tabular-nums ${
                flaggedCount > 0
                  ? 'bg-[#FCEEE9] text-[#9B3418]'
                  : 'bg-[#F5EBD6] text-[#6B5445]'
              }`}
            >
              Позначено на переробку: {flaggedCount}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="mr-0.5">Швидкість:</span>
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setRate(opt);
                  if (audioRef.current) audioRef.current.playbackRate = opt;
                }}
                className={`px-2.5 py-1 rounded-lg border text-xs font-extrabold tabular-nums cursor-pointer ${
                  rate === opt
                    ? 'bg-[#2D6A4F] border-[#2D6A4F] text-white'
                    : 'bg-white border-[#3B281E]/18 text-[#3B281E] hover:bg-[#FDF4E3]'
                }`}
              >
                {opt.toFixed(1).replace('.', ',')}×
              </button>
            ))}
          </div>
        </div>

        {/* Thin progress bar */}
        <div className="h-2 rounded-full bg-[#EFE3CC] overflow-hidden">
          <div
            className="h-full bg-[#2D6A4F] transition-all duration-300"
            style={{ width: `${totalCount > 0 ? Math.min(100, (reviewedCount / totalCount) * 100) : 0}%` }}
          />
        </div>

        {activeItem ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black text-[#9A5B0B] tabular-nums">
                #{activeIndex + 1} з {filteredItems.length} ·{' '}
                {CATEGORY_LABELS[activeItem.category] ?? activeItem.category}
              </span>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#3B281E] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoAdvance}
                  onChange={(e) => setAutoAdvance(e.target.checked)}
                  className="w-4 h-4 accent-[#2D6A4F] cursor-pointer"
                />
                Автоперехід до наступної
              </label>
            </div>

            <div className="rounded-xl bg-[#FFF9EE] border-2 border-[#3B281E]/14 p-4 sm:p-5 text-center flex flex-col items-center gap-3">
              <p
                ref={phraseTextRef}
                data-testid="tts-review-phrase-text"
                onMouseUp={() => setSelectedMark(readCurrentPhraseSelection())}
                onTouchEnd={() => setSelectedMark(readCurrentPhraseSelection())}
                className="font-display font-bold text-xl sm:text-2xl text-[#3B281E] leading-snug break-words select-text cursor-text selection:bg-[#FCEACA] selection:text-[#3B281E]"
              >
                {activeItem.displayText}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
                <button
                  type="button"
                  data-testid="tts-mark-stress-btn"
                  disabled={!selectedMark}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleApplyMark('stress')}
                  className="px-3 py-1.5 rounded-lg border-2 text-xs font-extrabold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed bg-[#EEF7EE] hover:bg-[#DDF0DD] border-[#2D6A4F]/45 text-[#2D6A4F]"
                >
                  {selectedMark ? `Посилити «${selectedMark.fragment}»` : 'Посилити [ ]'}
                </button>
                <button
                  type="button"
                  data-testid="tts-mark-weaken-btn"
                  disabled={!selectedMark}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleApplyMark('weaken')}
                  className="px-3 py-1.5 rounded-lg border-2 text-xs font-extrabold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed bg-[#F5EBD6] hover:bg-[#ECE0C6] border-[#9A5B0B]/35 text-[#7A4A0B]"
                >
                  {selectedMark ? `Послабити «${selectedMark.fragment}»` : 'Послабити { }'}
                </button>
                {!selectedMark && (
                  <span className="text-[11px] font-semibold text-[#7A6454]">
                    Виділіть склад у фразі вище
                  </span>
                )}
              </div>

              {activeItem.spokenText !== activeItem.displayText && (
                <p className="text-xs font-bold text-[#2D6A4F]">
                  З уточненим наголосом: «{activeItem.spokenText}»
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={goPrev}
                disabled={activeIndex <= 0}
                className="flex items-center gap-1 px-4 py-2.5 rounded-xl border-2 border-[#3B281E]/18 bg-white hover:bg-[#FDF4E3] disabled:opacity-40 font-bold text-sm text-[#3B281E] cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                Попередня
              </button>

              <button
                type="button"
                onClick={() => {
                  if (playingKey === activeItem.key) {
                    stopAudioOnly();
                  } else {
                    playItem(activeItem);
                  }
                }}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl border-2 font-extrabold text-sm cursor-pointer transition-colors ${
                  playingKey === activeItem.key
                    ? 'bg-[#D95D39] border-[#D95D39] text-white'
                    : 'bg-[#2D6A4F] border-[#2D6A4F] text-white hover:bg-[#23533D]'
                }`}
              >
                {playingKey === activeItem.key ? (
                  <>
                    <Square className="w-4 h-4 fill-current" />
                    Стоп
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    Слухати
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={goNext}
                disabled={activeIndex >= filteredItems.length - 1}
                className="flex items-center gap-1 px-4 py-2.5 rounded-xl border-2 border-[#3B281E]/18 bg-white hover:bg-[#FDF4E3] disabled:opacity-40 font-bold text-sm text-[#3B281E] cursor-pointer disabled:cursor-not-allowed"
              >
                Наступна
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => toggleFlag(activeItem.key)}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 font-bold text-sm cursor-pointer transition-colors ${
                  isActiveFlagged
                    ? 'bg-[#D95D39] border-[#D95D39] text-white'
                    : 'bg-[#FCEEE9] border-[#D95D39]/45 text-[#9B3418] hover:bg-[#F8DDD3]'
                }`}
              >
                <Flag className={`w-4 h-4 ${isActiveFlagged ? 'fill-current' : ''}`} />
                {isActiveFlagged ? 'Позначено' : 'Не той наголос'}
              </button>
            </div>

            {isActiveFlagged && (
              <input
                type="text"
                value={review.flagged[activeItem.key] ?? ''}
                onChange={(e) => updateFlagNote(activeItem.key, e.target.value)}
                placeholder="Коментар (необов’язково), напр.: наголос на О, а не на А"
                className="w-full px-3.5 py-2 rounded-xl bg-white border-2 border-[#D95D39]/40 focus:border-[#D95D39] focus:outline-none text-sm font-semibold text-[#3B281E] placeholder:text-[#9A8577]"
              />
            )}
          </div>
        ) : (
          <div className="rounded-xl bg-[#FFF9EE] border border-[#3B281E]/15 p-5 text-center text-sm font-bold text-[#6B5445]">
            За обраними фільтрами фраз не знайдено.
          </div>
        )}
      </section>

      {/* Flagged Report Actions */}
      {flaggedCount > 0 && (
        <section className="rounded-2xl bg-[#FCEEE9] border-2 border-[#D95D39]/35 p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-extrabold text-[#9B3418]">
              Готовий список для переробки ({flaggedCount}):
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyReport}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#9B3418] hover:bg-[#7D2912] text-white text-xs font-extrabold cursor-pointer"
              >
                {copyFeedback === 'copied' ? (
                  <>
                    <Check className="w-4 h-4" />
                    Скопійовано!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Копіювати список
                  </>
                )}
              </button>
              {confirmReset ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setReview({ reviewedKeys: {}, flagged: {}, lastKey: activeKey });
                      setUnreviewedSnapshot(null);
                      setConfirmReset(false);
                      setCopyFeedback('idle');
                    }}
                    className="px-3 py-2 rounded-xl bg-[#D95D39] text-white text-xs font-extrabold cursor-pointer"
                  >
                    Так, очистити
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-2.5 py-2 rounded-xl bg-white border border-[#3B281E]/20 text-xs font-bold text-[#3B281E] cursor-pointer"
                  >
                    Ні
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-[#D95D39]/35 text-[#9B3418] hover:bg-[#FFF9EE] text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Скинути
                </button>
              )}
            </div>
          </div>

          {copyFeedback === 'fallback' && (
            <textarea
              readOnly
              value={reportText}
              onFocus={(e) => e.currentTarget.select()}
              rows={Math.min(8, Math.max(3, flaggedCount))}
              className="w-full p-2.5 rounded-xl bg-white border border-[#D95D39]/40 text-xs font-mono text-[#3B281E]"
            />
          )}
        </section>
      )}

      {/* Search & Filters */}
      <section className="rounded-2xl bg-[#FFFDF6] border-2 border-[#3B281E]/14 p-3.5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="w-4 h-4 text-[#7A6454] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Пошук слова або фрази…"
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-white border-2 border-[#3B281E]/16 focus:border-[#2D6A4F] focus:outline-none text-sm font-semibold text-[#3B281E]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Очистити пошук"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A6454] hover:text-[#3B281E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="inline-flex rounded-xl bg-[#F5EBD6] border border-[#3B281E]/15 p-1 gap-1">
            {(
              [
                ['all', 'Усі'],
                ['unreviewed', 'Не прослухані'],
                ['flagged', `Позначені (${flaggedCount})`],
              ] as [StatusFilter, string][]
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setStatusFilter(val);
                  if (val === 'unreviewed') {
                    captureUnreviewedSnapshot(catalog, review.reviewedKeys);
                  } else {
                    setUnreviewedSnapshot(null);
                  }
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  statusFilter === val
                    ? 'bg-[#2D6A4F] text-white'
                    : 'text-[#5B4536] hover:bg-white/70'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {statusFilter === 'unreviewed' && unreviewedDoneInSession > 0 && (
            <button
              type="button"
              onClick={() => captureUnreviewedSnapshot(catalog, review.reviewedKeys)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#FDF4E3] border border-[#2D6A4F]/35 text-xs font-bold text-[#2D6A4F] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Сховати прослухані ({unreviewedDoneInSession})
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`px-2.5 py-1 rounded-lg border text-xs font-bold cursor-pointer ${
              categoryFilter === 'all'
                ? 'bg-[#E9961A] border-[#E9961A] text-white'
                : 'bg-white border-[#3B281E]/16 text-[#5B4536] hover:bg-[#FDF4E3]'
            }`}
          >
            Усі ({totalCount})
          </button>
          {availableCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-2.5 py-1 rounded-lg border text-xs font-bold cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[#E9961A] border-[#E9961A] text-white'
                  : 'bg-white border-[#3B281E]/16 text-[#5B4536] hover:bg-[#FDF4E3]'
              }`}
            >
              {CATEGORY_LABELS[cat] ?? cat} ({categoryCounts[cat] ?? 0})
            </button>
          ))}
        </div>
      </section>

      {/* Paginated List */}
      <section ref={listTopRef} className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs font-bold text-[#6B5445] px-1">
          <span>
            Показано {filteredItems.length === 0 ? 0 : pageStart + 1}–
            {Math.min(filteredItems.length, pageStart + PAGE_SIZE)} із {filteredItems.length}
          </span>
          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="px-2.5 py-1 rounded-lg border border-[#3B281E]/18 bg-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                ←
              </button>
              <span className="tabular-nums">
                {page + 1} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                className="px-2.5 py-1 rounded-lg border border-[#3B281E]/18 bg-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                →
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {pageItems.map((item, idx) => {
            const globalIdx = pageStart + idx;
            const isCurrent = activeItem?.key === item.key;
            const isPlaying = playingKey === item.key;
            const isFlagged = Object.prototype.hasOwnProperty.call(review.flagged, item.key);
            const isReviewed = Boolean(review.reviewedKeys[item.key]);

            return (
              <div
                key={item.key}
                className={`rounded-xl border-2 px-3 py-2.5 flex items-center gap-2 transition-colors ${
                  isCurrent
                    ? 'bg-[#EEF7EE] border-[#2D6A4F]'
                    : isFlagged
                      ? 'bg-[#FCEEE9] border-[#D95D39]/45'
                      : 'bg-[#FFFDF8] border-[#3B281E]/14 hover:border-[#E9961A]/60'
                }`}
              >
                <button
                  type="button"
                  onClick={() => (isPlaying ? stopAudioOnly() : playItem(item))}
                  className="flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <span
                    className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center ${
                      isPlaying
                        ? 'bg-[#D95D39] text-white'
                        : isCurrent
                          ? 'bg-[#2D6A4F] text-white'
                          : 'bg-[#F5EBD6] text-[#6B5445]'
                    }`}
                  >
                    {isPlaying ? (
                      <Volume2 className="w-4 h-4" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-current" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-[#9A5B0B] tabular-nums">
                      <span>#{globalIdx + 1}</span>
                      <span>·</span>
                      <span className="truncate">
                        {CATEGORY_LABELS[item.category] ?? item.category}
                      </span>
                      {isReviewed && (
                        <Check className="w-3 h-3 text-[#2D6A4F] shrink-0" />
                      )}
                    </div>
                    <p className="text-sm font-bold text-[#3B281E] truncate">
                      {item.displayText}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => toggleFlag(item.key)}
                  aria-label={isFlagged ? 'Зняти позначку' : 'Позначити наголос'}
                  className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center border cursor-pointer ${
                    isFlagged
                      ? 'bg-[#D95D39] border-[#D95D39] text-white'
                      : 'bg-white border-[#3B281E]/15 text-[#9B3418] hover:bg-[#FCEEE9]'
                  }`}
                >
                  <Flag className={`w-3.5 h-3.5 ${isFlagged ? 'fill-current' : ''}`} />
                </button>
              </div>
            );
          })}
        </div>

        {filteredItems.length > 0 && (
          <div className="flex items-center justify-between text-xs font-bold text-[#6B5445] px-1 pt-1">
            <span>
              Показано {pageStart + 1}–
              {Math.min(filteredItems.length, pageStart + PAGE_SIZE)} із {filteredItems.length}
            </span>
            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 0}
                  onClick={() => {
                    setPage((p) => Math.max(0, p - 1));
                    listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="px-2.5 py-1 rounded-lg border border-[#3B281E]/18 bg-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  ←
                </button>
                <span className="tabular-nums">
                  {page + 1} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages - 1}
                  onClick={() => {
                    setPage((p) => Math.min(totalPages - 1, p + 1));
                    listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="px-2.5 py-1 rounded-lg border border-[#3B281E]/18 bg-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  →
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
