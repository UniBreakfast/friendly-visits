import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimalId, getAnimalById } from '../game/data';
import { PlayerProgress } from '../game/engine';
import {
  AxisHighlightStatus,
  KnowledgeCell,
  KnowledgeRolePerspective,
  buildKnowledgeMatrix,
  getStoriesForRolePerspective,
} from '../game/knowledge';
import { AnimalStory, STORY_CATEGORY_LABELS } from '../game/stories';
import { useBackHandler } from '../utils/backNavigation';
import { soundEngine } from '../utils/sound';
import { AnimalPortrait } from './StoryIcons';
import { StoryReaderModal } from './StoryReaderModal';

interface KnowledgeCollectionScreenProps {
  progress: PlayerProgress;
  onStartVisit: (guestId: AnimalId, hostId: AnimalId) => void;
  onToggleStoryRead: (storyId: string, isRead: boolean) => void;
  onActiveStoryChange?: (story: AnimalStory | null) => void;
  onClose: () => void;
}

type RoleStoryFilter = 'all' | 'unread' | 'read';

const COLOR_GOLD = '#F0B429';
const COLOR_GREEN = '#2D8A5F';
const COLOR_EMPTY = '#EDE4D3';
const COLOR_SEAM = '#FFF9EE';

interface MatrixSizeSpec {
  gridColsClass: string;
  cellSizeClass: string;
  guestButtonSizeClass: string;
}

const MATRIX_SIZE_BY_COUNT: Record<number, MatrixSizeSpec> = {
  2: {
    gridColsClass: 'grid-cols-[4.75rem_repeat(2,4.25rem)] sm:grid-cols-[6.25rem_repeat(2,5rem)]',
    cellSizeClass: 'w-[4.25rem] h-[4.25rem] sm:w-[5rem] sm:h-[5rem]',
    guestButtonSizeClass: 'w-[4rem] h-[4rem] sm:w-[4.75rem] sm:h-[4.75rem]',
  },
  3: {
    gridColsClass: 'grid-cols-[4.5rem_repeat(3,4rem)] sm:grid-cols-[6.25rem_repeat(3,4.75rem)]',
    cellSizeClass: 'w-[4rem] h-[4rem] sm:w-[4.75rem] sm:h-[4.75rem]',
    guestButtonSizeClass: 'w-[3.75rem] h-[3.75rem] sm:w-[4.5rem] sm:h-[4.5rem]',
  },
  4: {
    gridColsClass: 'grid-cols-[4.25rem_repeat(4,3.5rem)] sm:grid-cols-[6.25rem_repeat(4,4.5rem)]',
    cellSizeClass: 'w-[3.5rem] h-[3.5rem] sm:w-[4.5rem] sm:h-[4.5rem]',
    guestButtonSizeClass: 'w-[3.35rem] h-[3.35rem] sm:w-[4.25rem] sm:h-[4.25rem]',
  },
  5: {
    gridColsClass: 'grid-cols-[4.1rem_repeat(5,3.25rem)] sm:grid-cols-[6.25rem_repeat(5,4.25rem)]',
    cellSizeClass: 'w-[3.25rem] h-[3.25rem] sm:w-[4.25rem] sm:h-[4.25rem]',
    guestButtonSizeClass: 'w-[3.1rem] h-[3.1rem] sm:w-[4rem] sm:h-[4rem]',
  },
  6: {
    gridColsClass: 'grid-cols-[4.1rem_repeat(6,3.2rem)] sm:grid-cols-[6.25rem_repeat(6,4rem)]',
    cellSizeClass: 'w-[3.2rem] h-[3.2rem] sm:w-[4rem] sm:h-[4rem]',
    guestButtonSizeClass: 'w-[3.05rem] h-[3.05rem] sm:w-[3.75rem] sm:h-[3.75rem]',
  },
  7: {
    gridColsClass: 'grid-cols-[4.1rem_repeat(7,3.15rem)] sm:grid-cols-[6.25rem_repeat(7,3.85rem)]',
    cellSizeClass: 'w-[3.15rem] h-[3.15rem] sm:w-[3.85rem] sm:h-[3.85rem]',
    guestButtonSizeClass: 'w-[3rem] h-[3rem] sm:w-[3.6rem] sm:h-[3.6rem]',
  },
  8: {
    gridColsClass: 'grid-cols-[4.1rem_repeat(8,3.15rem)] sm:grid-cols-[6.25rem_repeat(8,3.75rem)]',
    cellSizeClass: 'w-[3.15rem] h-[3.15rem] sm:w-[3.75rem] sm:h-[3.75rem]',
    guestButtonSizeClass: 'w-[3rem] h-[3rem] sm:w-[3.5rem] sm:h-[3.5rem]',
  },
  9: {
    gridColsClass: 'grid-cols-[4.1rem_repeat(9,3.15rem)] sm:grid-cols-[6.25rem_repeat(9,3.65rem)]',
    cellSizeClass: 'w-[3.15rem] h-[3.15rem] sm:w-[3.65rem] sm:h-[3.65rem]',
    guestButtonSizeClass: 'w-[3rem] h-[3rem] sm:w-[3.4rem] sm:h-[3.4rem]',
  },
};

function getAxisFrameClasses(highlight: AxisHighlightStatus): string {
  if (highlight === 'gold') {
    return 'bg-[#FEF3C7] ring-3 ring-[#D9930D] shadow-sm hover:brightness-[0.98]';
  }
  if (highlight === 'green') {
    return 'bg-[#E2F3EA] ring-3 ring-[#2D6A4F] shadow-sm hover:brightness-[0.98]';
  }
  return 'bg-transparent hover:bg-[#F3E9D6]';
}

function getTriangleColor(isStoryRead: boolean, isVisited: boolean): string {
  if (isStoryRead) return COLOR_GOLD;
  if (isVisited) return COLOR_GREEN;
  return COLOR_EMPTY;
}

function CellTrianglesSvg({
  isGuestStoryRead,
  isHostStoryRead,
  isVisited,
  className = 'w-full h-full block',
}: {
  isGuestStoryRead: boolean;
  isHostStoryRead: boolean;
  isVisited: boolean;
  className?: string;
}) {
  const bottomLeftFill = getTriangleColor(isGuestStoryRead, isVisited);
  const topRightFill = getTriangleColor(isHostStoryRead, isVisited);
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <polygon points="0,0 0,100 100,100" fill={bottomLeftFill} />
      <polygon points="0,0 100,0 100,100" fill={topRightFill} />
      <line x1="0" y1="0" x2="100" y2="100" stroke={COLOR_SEAM} strokeWidth="4" />
    </svg>
  );
}

export function KnowledgeCollectionScreen({
  progress,
  onStartVisit,
  onToggleStoryRead,
  onActiveStoryChange,
  onClose,
}: KnowledgeCollectionScreenProps) {
  const [selectedRoleView, setSelectedRoleView] = React.useState<{
    animalId: AnimalId;
    role: KnowledgeRolePerspective;
  } | null>(null);
  const [roleFilter, setRoleFilter] = React.useState<RoleStoryFilter>('all');
  const [selectedPair, setSelectedPair] = React.useState<{
    guestId: AnimalId;
    hostId: AnimalId;
  } | null>(null);
  const [activeStory, setActiveStory] = React.useState<AnimalStory | null>(null);

  const matrix = React.useMemo(() => buildKnowledgeMatrix(progress), [progress]);

  const updateActiveStory = React.useCallback(
    (next: AnimalStory | null) => {
      setActiveStory(next);
      onActiveStoryChange?.(next);
    },
    [onActiveStoryChange]
  );

  React.useEffect(() => {
    return () => {
      onActiveStoryChange?.(null);
    };
  }, [onActiveStoryChange]);

  const handleBack = React.useCallback(() => {
    if (activeStory) {
      soundEngine.playPop();
      updateActiveStory(null);
    } else if (selectedPair) {
      soundEngine.playPop();
      setSelectedPair(null);
    } else if (selectedRoleView) {
      soundEngine.playPop();
      setSelectedRoleView(null);
      setRoleFilter('all');
    } else {
      soundEngine.playPop();
      onClose();
    }
  }, [activeStory, selectedPair, selectedRoleView, updateActiveStory, onClose]);

  useBackHandler(activeStory !== null, () => updateActiveStory(null));
  useBackHandler(selectedPair !== null && !activeStory, () => setSelectedPair(null));
  useBackHandler(
    selectedRoleView !== null && !selectedPair && !activeStory,
    () => {
      setSelectedRoleView(null);
      setRoleFilter('all');
    }
  );

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        handleBack();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [handleBack]);

  const selectedCell: KnowledgeCell | null = React.useMemo(() => {
    if (!selectedPair) return null;
    for (const row of matrix.rows) {
      for (const cell of row) {
        if (cell.guestId === selectedPair.guestId && cell.hostId === selectedPair.hostId) {
          return cell;
        }
      }
    }
    return null;
  }, [matrix.rows, selectedPair]);

  const roleStories = React.useMemo(() => {
    if (!selectedRoleView) return [];
    return getStoriesForRolePerspective(
      progress,
      selectedRoleView.animalId,
      selectedRoleView.role
    );
  }, [progress, selectedRoleView]);

  const filteredRoleStories = React.useMemo(() => {
    if (roleFilter === 'read') return roleStories.filter((e) => e.isRead);
    if (roleFilter === 'unread') return roleStories.filter((e) => !e.isRead);
    return roleStories;
  }, [roleStories, roleFilter]);

  const matrixSize =
    MATRIX_SIZE_BY_COUNT[matrix.animals.length] ?? MATRIX_SIZE_BY_COUNT[9];

  const activeRoleAnimal = selectedRoleView
    ? getAnimalById(selectedRoleView.animalId)
    : null;
  const activeRoleSummary = selectedRoleView
    ? selectedRoleView.role === 'guest'
      ? matrix.guestSummaries[selectedRoleView.animalId]
      : matrix.hostSummaries[selectedRoleView.animalId]
    : null;
  const roleReadCount = roleStories.filter((e) => e.isRead).length;
  const roleUnreadCount = roleStories.length - roleReadCount;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="knowledge-collection-title"
      data-testid="knowledge-collection-screen"
      className="fixed inset-0 z-50 h-[100dvh] w-full flex flex-col bg-[#FFF9EE] overflow-hidden"
    >
      {/* Header */}
      <div className="shrink-0 border-b-2 border-[#3B281E]/15 bg-[#F8EEDB] px-4 py-3 sm:px-6 sm:py-4">
        <div className="max-w-6xl w-full mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              data-testid="knowledge-back-btn"
              onClick={handleBack}
              aria-label={
                selectedRoleView ? 'Повернутися до сітки' : 'Повернутися на галявину'
              }
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#FDF4E3] border-2 border-[#3B281E]/20 text-sm font-extrabold text-[#3B281E] cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4 text-[#2D6A4F]" />
              <span className="hidden sm:inline">
                {selectedRoleView ? 'До сітки' : 'На галявину'}
              </span>
            </button>
            <div className="min-w-0">
              <h1
                id="knowledge-collection-title"
                className="font-display text-xl sm:text-3xl font-bold text-[#3B281E] truncate"
              >
                {selectedRoleView && activeRoleAnimal
                  ? selectedRoleView.role === 'guest'
                    ? `${activeRoleAnimal.shortName} у гостях`
                    : `${activeRoleAnimal.shortName} приймає гостей`
                  : 'Колекція знань'}
              </h1>
              <p className="text-xs sm:text-sm font-bold text-[#6E5849] tabular-nums truncate">
                {selectedRoleView && activeRoleSummary ? (
                  <>
                    {selectedRoleView.role === 'guest' ? 'Візитів' : 'Прийомів'}:{' '}
                    {activeRoleSummary.visitedCount} / {activeRoleSummary.totalPartners} · Історії:{' '}
                    {roleReadCount} / {roleStories.length}
                  </>
                ) : (
                  <>
                    Візити: {matrix.completedVisitsCount} / {matrix.totalPossibleVisits} · Історії:{' '}
                    {matrix.readStoriesCount} / {matrix.totalStoriesCount}
                  </>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрити колекцію знань"
            className="w-11 h-11 shrink-0 rounded-xl bg-white border-2 border-[#3B281E]/20 flex items-center justify-center text-[#3B281E] hover:bg-[#FCEEE9] cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Body */}
      {selectedRoleView && activeRoleAnimal && activeRoleSummary ? (
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6">
          <div className="max-w-6xl w-full mx-auto flex flex-col gap-6">
            {/* Role-perspective story collection sub-view */}
            <section
              data-testid="knowledge-role-stories"
              data-role={selectedRoleView.role}
              data-animal-id={selectedRoleView.animalId}
              className="flex flex-col gap-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className={`p-1.5 rounded-2xl shrink-0 ${getAxisFrameClasses(
                      activeRoleSummary.highlight
                    )}`}
                  >
                    <AnimalPortrait
                      animal={activeRoleAnimal}
                      className="w-20 h-20 sm:w-24 sm:h-24"
                    />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[#3B281E]">
                      {activeRoleAnimal.name}
                    </h2>
                    <p className="text-sm font-bold text-[#5D473A] mt-0.5">
                      {selectedRoleView.role === 'guest'
                        ? 'Історії, розказані чи почуті з позиції гостя'
                        : 'Історії, розказані чи почуті з позиції господаря'}
                    </p>
                    {activeRoleSummary.highlight === 'gold' && (
                      <p className="text-xs sm:text-sm font-extrabold text-[#9A5B0B] mt-1">
                        Усі історії в цій позиції вже відкрито!
                      </p>
                    )}
                    {activeRoleSummary.highlight === 'green' && (
                      <p className="text-xs sm:text-sm font-extrabold text-[#2D6A4F] mt-1">
                        {selectedRoleView.role === 'guest'
                          ? 'Побував у гостях у всіх друзів!'
                          : 'Приймав у гостях усіх друзів!'}
                      </p>
                    )}
                  </div>
                </div>

                {/* Filter tabs */}
                <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFE6D2] shrink-0">
                  {(
                    [
                      { id: 'all', label: `Усі (${roleStories.length})` },
                      { id: 'unread', label: `Ще відкрити (${roleUnreadCount})` },
                      { id: 'read', label: `Відкриті (${roleReadCount})` },
                    ] as const
                  ).map((item) => {
                    const active = roleFilter === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playPop();
                          setRoleFilter(item.id);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                          active
                            ? 'bg-[#2D6A4F] text-white shadow-xs'
                            : 'text-[#3B281E] hover:bg-white/60'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {filteredRoleStories.length === 0 ? (
                <div className="rounded-2xl bg-[#F8EEDB] p-8 text-center">
                  <p className="text-lg font-extrabold text-[#3B281E]">
                    {roleFilter === 'read'
                      ? 'Ще немає відкритих історій у цій ролі'
                      : roleFilter === 'unread'
                        ? 'Усі історії в цій ролі вже відкрито!'
                        : 'Поки немає історій'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {filteredRoleStories.map((entry) => {
                    const partner = getAnimalById(entry.partnerId);
                    const roleVerb = entry.isNarrator ? 'Розповідає' : 'Слухає';
                    const visitGuest = getAnimalById(entry.story.guestId);
                    const visitHost = getAnimalById(entry.story.hostId);
                    return entry.isRead ? (
                      <button
                        key={entry.story.id}
                        type="button"
                        data-testid={`knowledge-story-card-${entry.story.id}`}
                        onClick={() => {
                          soundEngine.playPageFlip();
                          updateActiveStory(entry.story);
                        }}
                        className="rounded-2xl bg-white hover:bg-[#FEF8E7] ring-2 ring-[#D9930D]/55 p-4 flex items-center gap-3.5 text-left transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
                      >
                        <AnimalPortrait
                          animal={partner}
                          className="w-14 h-14 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-extrabold text-[#9A5B0B]">
                            {roleVerb} · {STORY_CATEGORY_LABELS[entry.story.category]}
                          </div>
                          <div className="font-display text-lg font-bold text-[#3B281E] leading-snug truncate">
                            {entry.story.title}
                          </div>
                          <div className="text-xs font-bold text-[#6E5849] mt-0.5 truncate">
                            {visitGuest.shortName} → {visitHost.shortName}
                          </div>
                        </div>
                        <BookOpen className="w-5 h-5 text-[#D9930D] shrink-0" />
                      </button>
                    ) : (
                      <div
                        key={entry.story.id}
                        data-testid={`knowledge-story-locked-${entry.story.id}`}
                        className="rounded-2xl bg-[#F4ECDD] p-4 flex items-center gap-3.5"
                      >
                        <AnimalPortrait
                          animal={partner}
                          className="w-14 h-14 shrink-0 opacity-85"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-extrabold text-[#6E5849] flex items-center gap-1">
                            <Lock className="w-3.5 h-3.5 shrink-0" />
                            <span>{roleVerb} · ще не відкрита</span>
                          </div>
                          <div className="text-sm font-extrabold text-[#3B281E] mt-0.5 truncate">
                            {visitGuest.shortName} → {visitHost.shortName}
                          </div>
                          <div className="text-xs font-bold text-[#6E5849] truncate">
                            {entry.isVisited
                              ? 'Візит був — оберіть цю історію наступного разу'
                              : 'Сходіть у гості, щоб відкрити'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playPop();
                            onStartVisit(entry.story.guestId, entry.story.hostId);
                          }}
                          className="shrink-0 px-3.5 py-2 rounded-xl bg-[#2D6A4F] hover:bg-[#23563F] text-white text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap"
                        >
                          В гості
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      ) : (
        /* Main Borderless Diagonal-Triangle Matrix with 2D sticky axes */
        <div className="flex-1 min-h-0 flex flex-col">
          {/* Clean unboxed legend stays centered above horizontal scroll */}
          <div className="shrink-0 px-3 pt-3 pb-2 sm:px-6 sm:pt-4 sm:pb-3">
            <div className="max-w-6xl w-full mx-auto flex flex-wrap items-center justify-center gap-x-3.5 sm:gap-x-5 gap-y-1.5 sm:gap-y-2 text-[11px] sm:text-sm font-bold text-[#5D473A]">
              <span className="inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap">
                <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5 rounded-sm overflow-hidden shrink-0" aria-hidden="true">
                  <polygon points="0,0 0,24 24,24" fill={COLOR_EMPTY} />
                  <polygon points="0,0 24,0 24,24" fill={COLOR_EMPTY} />
                  <line x1="0" y1="0" x2="24" y2="24" stroke={COLOR_SEAM} strokeWidth="2" />
                </svg>
                <span>Ще не ходили</span>
              </span>
              <span className="inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap">
                <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5 rounded-sm overflow-hidden shrink-0" aria-hidden="true">
                  <polygon points="0,0 0,24 24,24" fill={COLOR_GREEN} />
                  <polygon points="0,0 24,0 24,24" fill={COLOR_GREEN} />
                  <line x1="0" y1="0" x2="24" y2="24" stroke={COLOR_SEAM} strokeWidth="2" />
                </svg>
                <span>Візит завершено</span>
              </span>
              <span className="inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap">
                <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5 rounded-sm overflow-hidden shrink-0" aria-hidden="true">
                  <polygon points="0,0 0,24 24,24" fill={COLOR_GOLD} />
                  <polygon points="0,0 24,0 24,24" fill={COLOR_EMPTY} />
                  <line x1="0" y1="0" x2="24" y2="24" stroke={COLOR_SEAM} strokeWidth="2" />
                </svg>
                <span>Історія гостя</span>
              </span>
              <span className="inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap">
                <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5 rounded-sm overflow-hidden shrink-0" aria-hidden="true">
                  <polygon points="0,0 0,24 24,24" fill={COLOR_EMPTY} />
                  <polygon points="0,0 24,0 24,24" fill={COLOR_GOLD} />
                  <line x1="0" y1="0" x2="24" y2="24" stroke={COLOR_SEAM} strokeWidth="2" />
                </svg>
                <span>Історія господаря</span>
              </span>
            </div>
          </div>

          {/* Single 2D scroll container enables simultaneous sticky host row (top) & guest column (left) */}
          {/* IMPORTANT: keep horizontal/top padding at 0 on the scroll container itself so scrolled cells never peek past sticky axes */}
          <div
            data-testid="knowledge-matrix-scroll"
            className="flex-1 min-h-0 overflow-auto overscroll-contain px-0 pt-0 pb-6"
          >
            <div className="w-fit mx-auto pr-2 sm:pr-4">
              <div
                data-testid="knowledge-matrix"
                className={`grid ${matrixSize.gridColsClass} gap-0 items-center`}
              >
                {/* Top-left axis legend corner: pinned on both X and Y scroll */}
                <div className="sticky top-0 left-0 z-30 bg-[#FFF9EE] self-stretch flex flex-col justify-between pl-1.5 sm:pl-2 pr-1.5 pt-2 pb-1.5 text-[11px] sm:text-xs font-extrabold text-[#6E5849] leading-tight select-none">
                  <span className="text-right whitespace-nowrap sm:hidden">Госп. →</span>
                  <span className="text-right whitespace-nowrap hidden sm:inline">Господар →</span>
                  <span className="text-left whitespace-nowrap">Гість ↓</span>
                </div>

                {/* Top horizontal row: Hosts (sticky vertically on top) */}
                {matrix.animals.map((hostId) => {
                  const host = getAnimalById(hostId);
                  const summary = matrix.hostSummaries[hostId];
                  const statusLabel =
                    summary.highlight === 'gold'
                      ? 'усі історії господаря відкрито'
                      : summary.highlight === 'green'
                        ? 'приймав у гостях усіх друзів'
                        : `прийомів ${summary.visitedCount} з ${summary.totalPartners}, історій ${summary.readStoriesCount} з ${summary.totalStoriesCount}`;
                  return (
                    <div
                      key={`host-${hostId}`}
                      className="sticky top-0 z-20 bg-[#FFF9EE] pt-2 pb-1.5 px-[3px] sm:px-1 flex items-center justify-center"
                    >
                      <button
                        type="button"
                        data-testid={`knowledge-host-${hostId}`}
                        data-highlight={summary.highlight}
                        onClick={() => {
                          soundEngine.playPop();
                          setRoleFilter('all');
                          setSelectedRoleView({ animalId: hostId, role: 'host' });
                        }}
                        title={`${host.shortName} (господар): ${statusLabel}`}
                        aria-label={`${host.shortName} як господар: ${statusLabel}`}
                        className={`w-full aspect-square p-1 rounded-xl sm:rounded-2xl flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer ${getAxisFrameClasses(
                          summary.highlight
                        )}`}
                      >
                        <AnimalPortrait
                          animal={host}
                          className="w-full h-full"
                        />
                      </button>
                    </div>
                  );
                })}

                {/* Rows: Guest portrait (sticky horizontally on left) + diagonal-triangle cells */}
                {matrix.rows.map((row, rowIdx) => {
                  const guestId = matrix.animals[rowIdx];
                  const guest = getAnimalById(guestId);
                  const summary = matrix.guestSummaries[guestId];
                  const statusLabel =
                    summary.highlight === 'gold'
                      ? 'усі історії гостя відкрито'
                      : summary.highlight === 'green'
                        ? 'побував у гостях у всіх друзів'
                        : `візитів ${summary.visitedCount} з ${summary.totalPartners}, історій ${summary.readStoriesCount} з ${summary.totalStoriesCount}`;

                  return (
                    <React.Fragment key={`row-${guestId}`}>
                      <div className="sticky left-0 z-20 bg-[#FFF9EE] self-stretch pl-1.5 sm:pl-2 pr-1 py-[3px] sm:py-1 flex items-center justify-end">
                        <button
                          type="button"
                          data-testid={`knowledge-guest-${guestId}`}
                          data-highlight={summary.highlight}
                          onClick={() => {
                            soundEngine.playPop();
                            setRoleFilter('all');
                            setSelectedRoleView({ animalId: guestId, role: 'guest' });
                          }}
                          title={`${guest.shortName} (гість): ${statusLabel}`}
                          aria-label={`${guest.shortName} як гість: ${statusLabel}`}
                          className={`${matrixSize.guestButtonSizeClass} shrink-0 p-1 rounded-xl sm:rounded-2xl flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer ${
                            summary.highlight === 'none'
                              ? 'bg-[#FFF9EE] hover:bg-[#F3E9D6]'
                              : getAxisFrameClasses(summary.highlight)
                          }`}
                        >
                          <AnimalPortrait
                            animal={guest}
                            className="w-full h-full"
                          />
                        </button>
                      </div>

                      {row.map((cell) => {
                        if (cell.isSelf) {
                          return (
                            <div
                              key={`${cell.guestId}-${cell.hostId}`}
                              className={`${matrixSize.cellSizeClass} p-[3px] sm:p-1 flex items-center justify-center`}
                            >
                              <div
                                aria-hidden="true"
                                className="w-full h-full rounded-md sm:rounded-lg bg-[#F5EEE0]/65 flex items-center justify-center"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-[#3B281E]/15" />
                              </div>
                            </div>
                          );
                        }

                        const host = getAnimalById(cell.hostId);
                        const labelParts = [
                          `${guest.shortName} → ${host.shortName}`,
                          cell.isVisited ? 'візит завершено' : 'ще не ходили',
                          `історія гостя: ${cell.isGuestStoryRead ? 'відкрита' : 'не відкрита'}`,
                          `історія господаря: ${cell.isHostStoryRead ? 'відкрита' : 'не відкрита'}`,
                        ];
                        const isSelected =
                          selectedPair?.guestId === cell.guestId &&
                          selectedPair?.hostId === cell.hostId;

                        return (
                          <div
                            key={`${cell.guestId}-${cell.hostId}`}
                            className={`${matrixSize.cellSizeClass} p-[3px] sm:p-1 flex items-center justify-center`}
                          >
                            <button
                              type="button"
                              data-testid={`knowledge-cell-${cell.guestId}-${cell.hostId}`}
                              data-visited={cell.isVisited ? 'true' : 'false'}
                              data-guest-read={cell.isGuestStoryRead ? 'true' : 'false'}
                              data-host-read={cell.isHostStoryRead ? 'true' : 'false'}
                              onClick={() => {
                                soundEngine.playPop();
                                setSelectedPair({
                                  guestId: cell.guestId,
                                  hostId: cell.hostId,
                                });
                              }}
                              title={labelParts.join(' · ')}
                              aria-label={labelParts.join(', ')}
                              className={`w-full h-full rounded-md sm:rounded-lg overflow-hidden transition-transform hover:scale-[1.06] active:scale-95 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#3B281E]/55 cursor-pointer ${
                                isSelected ? 'ring-3 ring-[#3B281E]/60 scale-[1.05]' : ''
                              }`}
                            >
                              <CellTrianglesSvg
                                isGuestStoryRead={cell.isGuestStoryRead}
                                isHostStoryRead={cell.isHostStoryRead}
                                isVisited={cell.isVisited}
                              />
                            </button>
                          </div>
                        );
                      })}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            <p className="mt-4 text-center text-xs sm:text-sm font-bold text-[#6E5849] max-w-xl mx-auto px-2">
              Торкнися портрету зліва або зверху, щоб переглянути всі історії друга в ролі гостя чи господаря. Зелена підсвітка — усі візити завершено, золота — усі історії відкрито.
            </p>
          </div>
        </div>
      )}

      {/* Cell detail dialog */}
      {selectedCell && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Деталі візиту"
          data-testid="knowledge-cell-modal"
          onClick={() => setSelectedPair(null)}
          className="fixed inset-0 z-[60] bg-[#2B1D14]/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/22 p-5 sm:p-6 shadow-2xl flex flex-col gap-5"
          >
            {(() => {
              const guest = getAnimalById(selectedCell.guestId);
              const host = getAnimalById(selectedCell.hostId);
              return (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <AnimalPortrait animal={guest} className="w-14 h-14 shrink-0" />
                      <ArrowRight className="w-5 h-5 text-[#E9961A] shrink-0" />
                      <AnimalPortrait animal={host} className="w-14 h-14 shrink-0" />
                      <div className="min-w-0 pl-1">
                        <div className="font-display text-lg sm:text-xl font-bold text-[#3B281E] leading-tight truncate">
                          {guest.shortName} → {host.shortName}
                        </div>
                        <div
                          className={`text-xs sm:text-sm font-extrabold mt-0.5 flex items-center gap-1 ${
                            selectedCell.isVisited ? 'text-[#2D6A4F]' : 'text-[#6E5849]'
                          }`}
                        >
                          {selectedCell.isVisited && <Check className="w-4 h-4 shrink-0" />}
                          <span>
                            {selectedCell.isVisited ? 'Візит завершено' : 'Ще не ходили в гості'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedPair(null)}
                      aria-label="Закрити вікно пари"
                      className="w-9 h-9 rounded-xl bg-white hover:bg-[#FCEEE9] border-2 border-[#3B281E]/18 flex items-center justify-center text-[#3B281E] shrink-0 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Guest story slot (bottom-left triangle) */}
                    <div className="rounded-2xl bg-white p-3.5 flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-extrabold text-[#6E5849]">
                          <svg viewBox="0 0 20 20" className="w-4 h-4 rounded-[3px] overflow-hidden shrink-0" aria-hidden="true">
                            <polygon
                              points="0,0 0,20 20,20"
                              fill={getTriangleColor(
                                selectedCell.isGuestStoryRead,
                                selectedCell.isVisited
                              )}
                            />
                            <polygon points="0,0 20,0 20,20" fill={COLOR_EMPTY} />
                          </svg>
                          <span>Історія гостя ({guest.shortName})</span>
                        </div>
                        <div className="mt-1.5 font-display text-base font-bold text-[#3B281E] leading-snug">
                          {selectedCell.isGuestStoryRead && selectedCell.guestStory
                            ? selectedCell.guestStory.title
                            : 'Ще не відкрита'}
                        </div>
                      </div>
                      {selectedCell.isGuestStoryRead && selectedCell.guestStory && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playPageFlip();
                            updateActiveStory(selectedCell.guestStory);
                          }}
                          className="w-full py-2 px-3 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#8A4F0B] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <BookOpen className="w-4 h-4" />
                          <span>Читати</span>
                        </button>
                      )}
                    </div>

                    {/* Host story slot (top-right triangle) */}
                    <div className="rounded-2xl bg-white p-3.5 flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-extrabold text-[#6E5849]">
                          <svg viewBox="0 0 20 20" className="w-4 h-4 rounded-[3px] overflow-hidden shrink-0" aria-hidden="true">
                            <polygon points="0,0 0,20 20,20" fill={COLOR_EMPTY} />
                            <polygon
                              points="0,0 20,0 20,20"
                              fill={getTriangleColor(
                                selectedCell.isHostStoryRead,
                                selectedCell.isVisited
                              )}
                            />
                          </svg>
                          <span>Історія господаря ({host.shortName})</span>
                        </div>
                        <div className="mt-1.5 font-display text-base font-bold text-[#3B281E] leading-snug">
                          {selectedCell.isHostStoryRead && selectedCell.hostStory
                            ? selectedCell.hostStory.title
                            : 'Ще не відкрита'}
                        </div>
                      </div>
                      {selectedCell.isHostStoryRead && selectedCell.hostStory && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playPageFlip();
                            updateActiveStory(selectedCell.hostStory);
                          }}
                          className="w-full py-2 px-3 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#8A4F0B] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <BookOpen className="w-4 h-4" />
                          <span>Читати</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    data-testid="knowledge-start-visit-btn"
                    onClick={() => {
                      soundEngine.playPop();
                      setSelectedPair(null);
                      onStartVisit(selectedCell.guestId, selectedCell.hostId);
                    }}
                    className="w-full py-3.5 px-5 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-lg border-b-4 border-[#1B4332] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-5 h-5" />
                    <span>Ідемо в гості!</span>
                  </button>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Story reader modal */}
      {activeStory && (
        <StoryReaderModal
          story={activeStory}
          isRead={progress.readStoryIds.includes(activeStory.id)}
          onToggleRead={onToggleStoryRead}
          returnShortLabel="До колекції"
          returnFullLabel="Повернутися до колекції знань"
          onClose={() => updateActiveStory(null)}
        />
      )}
    </div>
  );
}
