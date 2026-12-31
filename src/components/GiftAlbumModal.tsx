import React from 'react';
import { ArrowLeft, BookOpen, Gift, Lock, X } from 'lucide-react';
import { ANIMALS, AnimalId, getAnimalById } from '../game/data';
import {
  AggregatedGiftItem,
  GiftShelfFilter,
  PlayerProgress,
  aggregateGiftShelf,
  getUnlockThresholdForPosition,
} from '../game/engine';
import {
  AnimalStory,
  STORY_CATEGORY_LABELS,
  getReadStoriesByAuthor,
} from '../game/stories';
import { useBackHandler } from '../utils/backNavigation';
import { soundEngine } from '../utils/sound';
import { AnimalPortrait, MysteryFriendBadge, TreatSvg } from './StoryIcons';
import { StoryReaderModal } from './StoryReaderModal';

interface GiftAlbumModalProps {
  progress: PlayerProgress;
  initialFilter?: GiftShelfFilter;
  initialAuthorId?: AnimalId | null;
  onFilterChange?: (filter: GiftShelfFilter) => void;
  onSelectedAuthorChange?: (authorId: AnimalId | null) => void;
  onActiveStoryChange?: (story: AnimalStory | null) => void;
  onToggleStoryRead: (storyId: string, isRead: boolean) => void;
  onClose: () => void;
}

function formatAggregatedGiftSubtitle(item: AggregatedGiftItem): string {
  if (item.receivedCount > 0 && item.givenCount > 0) {
    return `Отримано: ${item.receivedCount} · Подаровано: ${item.givenCount}`;
  }
  if (item.receivedCount > 0) {
    const names = item.receivedPartnerIds.map((id) => getAnimalById(id).genitiveName);
    return `Від ${names.join(', ')}`;
  }
  const names = item.givenPartnerIds.map((id) => getAnimalById(id).genitiveName);
  return `Для ${names.join(', ')}`;
}

export function GiftAlbumModal({
  progress,
  initialFilter = 'all',
  initialAuthorId = null,
  onFilterChange,
  onSelectedAuthorChange,
  onActiveStoryChange,
  onToggleStoryRead,
  onClose,
}: GiftAlbumModalProps) {
  const [filter, setFilter] = React.useState<GiftShelfFilter>(initialFilter);
  const [selectedAuthorId, setSelectedAuthorId] = React.useState<AnimalId | null>(initialAuthorId);
  const [activeStory, setActiveStory] = React.useState<AnimalStory | null>(null);

  const updateFilter = React.useCallback(
    (next: GiftShelfFilter) => {
      setFilter(next);
      onFilterChange?.(next);
    },
    [onFilterChange]
  );

  const updateSelectedAuthor = React.useCallback(
    (next: AnimalId | null) => {
      setSelectedAuthorId(next);
      onSelectedAuthorChange?.(next);
    },
    [onSelectedAuthorChange]
  );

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

  useBackHandler(activeStory !== null, () => updateActiveStory(null));

  const orderedAnimals = progress.animalOrder.map(getAnimalById);
  const visibleGifts = React.useMemo(
    () => aggregateGiftShelf(progress.giftShelf, filter),
    [progress.giftShelf, filter]
  );

  const selectedAuthor = selectedAuthorId ? getAnimalById(selectedAuthorId) : null;
  const selectedAuthorStories = React.useMemo(
    () =>
      selectedAuthorId
        ? getReadStoriesByAuthor(progress.readStoryIds, selectedAuthorId)
        : [],
    [progress.readStoryIds, selectedAuthorId]
  );

  const totalReadCount = progress.readStoryIds.length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gift-album-title"
      className="fixed inset-0 z-50 h-[100dvh] w-full flex flex-col bg-[#FFF9EE] overflow-hidden"
    >
      {/* Header */}
      <div className="shrink-0 border-b-2 border-[#3B281E]/15 bg-[#F8EEDB] px-4 py-3 sm:px-6 sm:py-4">
        <div className="max-w-6xl w-full mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {selectedAuthor ? (
              <button
                type="button"
                data-testid="album-back-button"
                onClick={() => {
                  soundEngine.playPop();
                  updateSelectedAuthor(null);
                }}
                aria-label="Повернутися до скриньки друзів і подарунків"
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#FDF4E3] border-2 border-[#3B281E]/20 text-sm font-extrabold text-[#3B281E] cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-4 h-4 text-[#2D6A4F]" />
                <span>Назад</span>
              </button>
            ) : (
              <Gift className="w-7 h-7 text-[#D95D39] shrink-0" />
            )}
            <h2
              id="gift-album-title"
              className="font-display text-xl sm:text-3xl font-bold text-[#3B281E] truncate"
            >
              {selectedAuthor
                ? `Історії ${selectedAuthor.genitiveName}`
                : 'Скарбничка друзів, подарунків та історій'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрити скриньку подарунків"
            className="w-11 h-11 shrink-0 rounded-xl bg-white border-2 border-[#3B281E]/20 flex items-center justify-center text-[#3B281E] hover:bg-[#FCEEE9] cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6">
        <div className="max-w-6xl w-full mx-auto flex flex-col gap-7">
          {selectedAuthor ? (
            <section data-testid="author-stories-collection" className="flex flex-col gap-5">
              <div className="rounded-2xl bg-white border-2 border-[#3B281E]/15 p-4 sm:p-6 flex items-center gap-4 sm:gap-6">
                <AnimalPortrait animal={selectedAuthor} className="w-20 h-20 sm:w-28 sm:h-28 lg:w-32 lg:h-32 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-[#6E5849]">
                    Хатинка №{selectedAuthor.houseNumber} · {selectedAuthor.houseName}
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#3B281E]">
                    {selectedAuthor.name} — прочитано {selectedAuthorStories.length}
                  </h3>
                  <p className="text-sm font-bold text-[#5D473A] mt-0.5">
                    Натисни на історію, щоб перечитати її у великій книжці.
                  </p>
                </div>
              </div>

              {selectedAuthorStories.length === 0 ? (
                <div className="rounded-2xl bg-[#F8EEDB] border-2 border-dashed border-[#3B281E]/20 p-8 text-center">
                  <p className="text-lg font-extrabold text-[#3B281E]">
                    У {selectedAuthor.genitiveName} поки немає збережених історій
                  </p>
                  <p className="mt-1 text-base font-bold text-[#6E5849]">
                    Після вдалого гостювання прочитай історію {selectedAuthor.genitiveName} і постав галочку наприкінці.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {selectedAuthorStories.map((story) => {
                    const listener = getAnimalById(story.listenerId);
                    return (
                      <button
                        key={story.id}
                        type="button"
                        data-testid={`collected-story-${story.id}`}
                        onClick={() => {
                          soundEngine.playPageFlip();
                          updateActiveStory(story);
                        }}
                        className="rounded-2xl bg-white hover:bg-[#FDF4E3] border-2 border-[#3B281E]/18 border-b-4 p-4 flex items-center justify-between gap-3 text-left transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-extrabold text-[#6E5849]">
                            {STORY_CATEGORY_LABELS[story.category]} · Для {listener.genitiveName}
                          </div>
                          <div className="font-display text-lg font-bold text-[#3B281E] leading-snug mt-0.5">
                            {story.title}
                          </div>
                          <div className="text-sm font-bold text-[#5D473A] mt-0.5 truncate">
                            {story.topic}
                          </div>
                        </div>

                        <span className="shrink-0 w-11 h-11 rounded-xl bg-[#2D6A4F] text-white flex items-center justify-center">
                          <BookOpen className="w-5 h-5" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          ) : (
            <>
              {/* Friends & Author Stories Showcase */}
              <section>
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                  <h3 className="font-display text-xl font-bold text-[#3B281E]">
                    Наші лісові друзі ({progress.unlockedAnimals.length} з {ANIMALS.length})
                  </h3>
                  <span className="text-sm font-extrabold text-[#5D473A]">
                    Збережено історій: <span className="text-[#2D6A4F] tabular-nums">{totalReadCount}</span>
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                  {orderedAnimals.map((animal, positionIdx) => {
                    const isUnlocked = progress.unlockedAnimals.includes(animal.id);
                    if (!isUnlocked) {
                      const remaining = Math.max(
                        1,
                        getUnlockThresholdForPosition(positionIdx) - progress.visitsCompleted
                      );
                      return (
                        <div
                          key={`mystery-${positionIdx}`}
                          data-locked-friend="true"
                          className="rounded-2xl p-3 sm:p-4 border-2 bg-[#EFE6D2]/60 border-dashed border-[#3B281E]/20 flex flex-col items-center text-center gap-2 sm:gap-2.5"
                        >
                          <MysteryFriendBadge className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28" />
                          <div className="text-sm font-extrabold text-[#5D473A] leading-tight">
                            Таємний друг
                          </div>
                          <div className="flex items-center gap-1 text-xs font-bold text-[#6E5849]">
                            <Lock className="w-3.5 h-3.5" />
                            <span>Ще {remaining} гост.</span>
                          </div>
                        </div>
                      );
                    }

                    const authorReadCount = getReadStoriesByAuthor(
                      progress.readStoryIds,
                      animal.id
                    ).length;

                    return (
                      <div
                        key={animal.id}
                        data-testid={`album-author-${animal.id}`}
                        className="rounded-2xl p-3 sm:p-4 border-2 bg-white border-[#3B281E]/15 flex flex-col items-center text-center gap-2 sm:gap-2.5"
                      >
                        <AnimalPortrait animal={animal} className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28" />
                        <div className="text-sm font-extrabold text-[#3B281E] leading-tight">
                          {animal.shortName}
                        </div>
                        <div className="text-xs font-bold text-[#2D6A4F]">
                          Будинок №{animal.houseNumber}
                        </div>
                        <button
                          type="button"
                          data-testid={`open-author-stories-${animal.id}`}
                          onClick={() => {
                            soundEngine.playPageFlip();
                            updateSelectedAuthor(animal.id);
                          }}
                          className={`mt-auto w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                            authorReadCount > 0
                              ? 'bg-[#FDF4E3] hover:bg-[#FCEACA] border-[#E9961A]/60 text-[#3B281E]'
                              : 'bg-[#FAF5EB] hover:bg-[#FDF4E3] border-[#3B281E]/15 text-[#6E5849]'
                          }`}
                        >
                          <BookOpen className="w-3.5 h-3.5 text-[#C97B1A] shrink-0" />
                          <span>Історії: {authorReadCount}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Gift Shelf */}
              <section>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <h3 className="font-display text-xl font-bold text-[#3B281E]">
                    Полиця подарунків ({visibleGifts.length})
                  </h3>

                  <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFE6D2]">
                    <button
                      type="button"
                      onClick={() => updateFilter('all')}
                      className={`px-3 py-1.5 rounded-lg text-sm font-extrabold cursor-pointer ${
                        filter === 'all' ? 'bg-white text-[#3B281E] shadow-sm' : 'text-[#6E5849]'
                      }`}
                    >
                      Усі
                    </button>
                    <button
                      type="button"
                      onClick={() => updateFilter('received')}
                      className={`px-3 py-1.5 rounded-lg text-sm font-extrabold cursor-pointer ${
                        filter === 'received' ? 'bg-white text-[#3B281E] shadow-sm' : 'text-[#6E5849]'
                      }`}
                    >
                      Отримані
                    </button>
                    <button
                      type="button"
                      onClick={() => updateFilter('given')}
                      className={`px-3 py-1.5 rounded-lg text-sm font-extrabold cursor-pointer ${
                        filter === 'given' ? 'bg-white text-[#3B281E] shadow-sm' : 'text-[#6E5849]'
                      }`}
                    >
                      Подаровані
                    </button>
                  </div>
                </div>

                {visibleGifts.length === 0 ? (
                  <div className="rounded-2xl bg-[#F8EEDB] border-2 border-dashed border-[#3B281E]/20 p-8 text-center">
                    <p className="text-lg font-extrabold text-[#3B281E]">
                      Полиця поки чекає на перші подарунки!
                    </p>
                    <p className="mt-1 text-base font-bold text-[#6E5849]">
                      Сходи в гості до друга, щоб обмінятися смаколиками та сюрпризами.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
                    {visibleGifts.map((gift) => (
                      <div
                        key={gift.giftVisual}
                        data-gift-card={gift.giftVisual}
                        className="rounded-2xl bg-white border-2 border-[#3B281E]/15 p-3.5 sm:p-4 flex items-center gap-3.5 sm:gap-4"
                      >
                        <TreatSvg visual={gift.giftVisual} className="w-18 h-18 sm:w-24 sm:h-24 lg:w-26 lg:h-26 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="font-extrabold text-base text-[#3B281E] leading-snug">
                            {gift.title}
                          </div>
                          <div className="text-sm font-bold text-[#6E5849] leading-snug mt-0.5">
                            {formatAggregatedGiftSubtitle(gift)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>

      {activeStory && (
        <StoryReaderModal
          story={activeStory}
          isRead={progress.readStoryIds.includes(activeStory.id)}
          onToggleRead={onToggleStoryRead}
          returnShortLabel="До скарбнички"
          returnFullLabel="Повернутися до скарбнички"
          onClose={() => updateActiveStory(null)}
        />
      )}
    </div>
  );
}
