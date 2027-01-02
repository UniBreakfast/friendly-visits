import React from 'react';
import { ArrowRight, BookMarked, Image as ImageIcon, Lock, Music, Puzzle, Sparkles } from 'lucide-react';
import { AnimalId, getAnimalById, getTreatForAnimalVisit } from '../game/data';
import {
  PlayerProgress,
  formatUkrainianPlural,
  getAnimalTreatTurnCount,
  getNextLockedAnimal,
  getUnlockThresholdForPosition,
} from '../game/engine';
import { MUSIC_ROOM_LONG_PRESETS, MUSIC_ROOM_PRESETS } from '../game/musicRoom';
import { getAllMemoryItems } from '../game/puzzles';
import { ANIMAL_STORIES } from '../game/stories';
import { AnimalPortrait, MysteryFriendBadge, TreatSvg } from './StoryIcons';

interface VillageMapProps {
  progress: PlayerProgress;
  selectedGuestId: AnimalId;
  selectedHostId: AnimalId;
  onSelectGuest: (id: AnimalId) => void;
  onSelectHost: (id: AnimalId) => void;
  onStartVisit: (guestId: AnimalId, hostId: AnimalId) => void;
  onOpenGallery: () => void;
  onOpenKnowledge: () => void;
  onOpenMusicRoom: () => void;
  savedMusicCount?: number;
}

export function VillageMap({
  progress,
  selectedGuestId,
  selectedHostId,
  onSelectGuest,
  onSelectHost,
  onStartVisit,
  onOpenGallery,
  onOpenKnowledge,
  onOpenMusicRoom,
  savedMusicCount = 0,
}: VillageMapProps) {
  const totalMemories = React.useMemo(() => getAllMemoryItems().length, []);
  const guest = getAnimalById(selectedGuestId);
  const host = getAnimalById(selectedHostId);
  const hostTreat = getTreatForAnimalVisit(
    host,
    getAnimalTreatTurnCount(progress.giftShelf, host.id)
  );
  const orderedAnimals = progress.animalOrder.map(getAnimalById);
  const firstLockedIdx = orderedAnimals.findIndex(
    (animal) => !progress.unlockedAnimals.includes(animal.id)
  );
  const nextLocked = getNextLockedAnimal(progress.visitsCompleted, progress.animalOrder);

  return (
    <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 pb-10 pt-2 flex flex-col gap-6">
      {/* Primary Visit Launcher Banner (Single Clear Focal Anchor) */}
      <section
        aria-label="Скласти маршрут у гості"
        data-testid="visit-launcher-banner"
        className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/25 p-4 sm:p-6 shadow-sm flex flex-col lg:flex-row items-center justify-between gap-4 sm:gap-6"
      >
        <div className="flex flex-col gap-3 w-full lg:w-auto min-w-0">
          <div
            data-testid="visit-pair-row"
            className="flex flex-nowrap items-center justify-between sm:justify-center lg:justify-start gap-2 sm:gap-3.5 md:gap-5 min-w-0"
          >
            <div
              data-testid="selected-guest-slot"
              className="flex-1 sm:flex-initial flex flex-col sm:flex-row items-center text-center sm:text-left gap-1.5 sm:gap-3 min-w-0"
            >
              <AnimalPortrait
                animal={guest}
                className="w-16 h-16 sm:w-24 sm:h-24 md:w-28 md:h-28 xl:w-32 xl:h-32 shrink-0"
              />
              <div className="min-w-0">
                <span className="block text-[11px] sm:text-xs font-extrabold text-[#6E5849] whitespace-nowrap">
                  Хто йде в гості
                </span>
                <div
                  data-testid="selected-guest-name"
                  className="font-display text-lg sm:text-2xl font-bold text-[#3B281E] leading-tight whitespace-nowrap"
                >
                  {guest.shortName}
                </div>
              </div>
            </div>

            <ArrowRight
              data-testid="visit-pair-arrow"
              className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-[#E9961A] shrink-0"
            />

            <div
              data-testid="selected-host-slot"
              className="flex-1 sm:flex-initial flex flex-col sm:flex-row items-center text-center sm:text-left gap-1.5 sm:gap-3 min-w-0"
            >
              <AnimalPortrait
                animal={host}
                className="w-16 h-16 sm:w-24 sm:h-24 md:w-28 md:h-28 xl:w-32 xl:h-32 shrink-0"
              />
              <div className="min-w-0">
                <span className="block text-[11px] sm:text-xs font-extrabold text-[#6E5849] whitespace-nowrap">
                  До хатинки №{host.houseNumber}
                </span>
                <div
                  data-testid="selected-host-name"
                  className="font-display text-lg sm:text-2xl font-bold text-[#3B281E] leading-tight whitespace-nowrap"
                >
                  {host.shortName}
                </div>
              </div>
            </div>
          </div>

          <div
            data-testid="visit-treat-row"
            className="flex items-center justify-center lg:justify-start gap-2.5 sm:gap-3.5 text-sm sm:text-base font-bold text-[#5D473A] pt-2 sm:pt-2.5 border-t border-[#3B281E]/10"
          >
            <TreatSvg
              visual={hostTreat.id}
              className="w-9 h-9 sm:w-14 sm:h-14 md:w-16 md:h-16 xl:w-[72px] xl:h-[72px] shrink-0"
            />
            <span>
              Гостинець: <strong className="text-[#3B281E]">{hostTreat.giftTitle}</strong>
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onStartVisit(guest.id, host.id)}
          className="w-full lg:w-auto shrink-0 flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-xl border-b-4 border-[#1B4332] shadow-md transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer whitespace-nowrap"
        >
          <Sparkles className="w-6 h-6" />
          <span>Ідемо в гості!</span>
        </button>
      </section>

      {/* Progress teaser for next unlockable mystery animal */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">
          Лісова галявина друзів
        </h1>
        {nextLocked ? (
          <p className="text-sm sm:text-base font-extrabold text-[#5D473A]">
            До нового таємного друга: ще{' '}
            <span className="text-[#D95D39] tabular-nums">
              {formatUkrainianPlural(nextLocked.remainingVisits, ['гостювання', 'гостювання', 'гостювань'])}
            </span>
          </p>
        ) : (
          <p className="text-sm sm:text-base font-extrabold text-[#2D6A4F]">
            Усі лісові друзі вже знайомі!
          </p>
        )}
      </div>

      {/* Animal Cottages Grid (in randomized player sequence) */}
      <section
        aria-label="Хатинки лісових звірят"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
      >
        {orderedAnimals.map((animal, positionIdx) => {
          const isUnlocked = progress.unlockedAnimals.includes(animal.id);
          const isGuest = animal.id === selectedGuestId;
          const isHost = animal.id === selectedHostId;
          const treat = getTreatForAnimalVisit(
            animal,
            getAnimalTreatTurnCount(progress.giftShelf, animal.id)
          );

          if (!isUnlocked) {
            if (positionIdx !== firstLockedIdx) return null;
            const unlockAt = getUnlockThresholdForPosition(positionIdx);
            const remainingVisits = Math.max(1, unlockAt - progress.visitsCompleted);
            return (
              <div
                key={`mystery-${positionIdx}`}
                data-locked-slot="true"
                className="rounded-3xl bg-[#F4EBD7]/80 border-2 border-dashed border-[#3B281E]/25 p-5 flex items-center gap-4 opacity-90"
              >
                <MysteryFriendBadge className="w-20 h-20 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#6E5849]">
                    <Lock className="w-4 h-4" />
                    <span>Таємна хатинка</span>
                  </div>
                  <div className="font-display text-xl font-bold text-[#5D473A] mt-0.5">
                    Таємний друг
                  </div>
                  <p className="text-sm font-bold text-[#6E5849] mt-1">
                    Відкриється за{' '}
                    {formatUkrainianPlural(remainingVisits, ['гостювання', 'гостювання', 'гостювань'])}
                  </p>
                </div>
              </div>
            );
          }

          return (
            <div
              key={animal.id}
              className={`rounded-3xl bg-[#FFF9EE] p-5 border-3 transition-all flex flex-col justify-between gap-4 ${
                isHost
                  ? 'border-[#2D6A4F] shadow-md'
                  : isGuest
                    ? 'border-[#E9961A] shadow-sm'
                    : 'border-[#3B281E]/18'
              }`}
            >
              <div className="flex items-center gap-4">
                <AnimalPortrait animal={animal} className="w-20 h-20 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-extrabold text-[#6E5849]">
                    Хатинка №{animal.houseNumber} · {animal.houseName}
                  </div>
                  <h2 className="font-display text-xl font-bold text-[#3B281E] leading-snug mt-0.5">
                    {animal.name}
                  </h2>
                  <div className="flex items-center gap-1.5 mt-1.5 text-sm font-bold text-[#5D473A]">
                    <TreatSvg visual={treat.id} className="w-8 h-8 shrink-0" />
                    <span>{treat.giftTitle}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onSelectGuest(animal.id)}
                  disabled={isGuest}
                  className={`py-2.5 px-3 rounded-xl font-extrabold text-sm border-2 transition-colors cursor-pointer whitespace-nowrap ${
                    isGuest
                      ? 'bg-[#FDF4E3] border-[#E9961A] text-[#9A5B0B]'
                      : 'bg-white border-[#3B281E]/20 text-[#3B281E] hover:bg-[#FDF4E3]'
                  }`}
                >
                  {isGuest ? 'Це гість' : 'Піде в гості'}
                </button>

                <button
                  type="button"
                  disabled={isGuest}
                  onClick={() => {
                    onSelectHost(animal.id);
                    onStartVisit(selectedGuestId, animal.id);
                  }}
                  className="py-2.5 px-3 rounded-xl font-extrabold text-sm bg-[#2D6A4F] hover:bg-[#23563F] text-white border-b-2 border-[#1B4332] transition-colors cursor-pointer disabled:bg-[#D8D0C2] disabled:text-[#7A6B5D] disabled:border-[#BEB4A4] disabled:hover:bg-[#D8D0C2] disabled:cursor-not-allowed whitespace-nowrap"
                >
                  Завітати!
                </button>
              </div>
            </div>
          );
        })}
      </section>

      <section
        aria-label="Галерея спогадів, Колекція знань та Музична кімната"
        className="pt-2 grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4 max-w-6xl mx-auto w-full"
      >
        <button
          type="button"
          data-testid="open-memories-gallery-btn"
          onClick={onOpenGallery}
          className="w-full rounded-3xl bg-[#FFF9EE] hover:bg-white border-3 border-[#E9961A]/65 hover:border-[#E9961A] px-5 sm:px-6 py-4 shadow-sm hover:shadow-md transition-all active:scale-[0.99] flex items-center justify-between gap-4 cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-[#FDF4E3] border-2 border-[#E9961A]/60 flex items-center justify-center shrink-0">
              <ImageIcon className="w-6 h-6 text-[#C97B1A]" />
            </div>
            <div className="text-left min-w-0">
              <div className="font-display text-xl sm:text-2xl font-bold text-[#3B281E] leading-tight">
                Галерея спогадів
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#6E5849] tabular-nums flex flex-wrap items-center gap-x-2">
                <span>
                  Картинок: <strong className="text-[#3B281E]">{progress.unlockedMemoryIds.length}</strong> / {totalMemories}
                </span>
                {progress.purchasedPuzzles.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-[#2D6A4F]">
                    · <Puzzle className="w-3.5 h-3.5" /> {progress.purchasedPuzzles.length}
                  </span>
                )}
              </div>
            </div>
          </div>
          <ArrowRight className="w-6 h-6 text-[#E9961A] shrink-0" />
        </button>

        <button
          type="button"
          data-testid="open-knowledge-collection-btn"
          onClick={onOpenKnowledge}
          className="w-full rounded-3xl bg-[#FFF9EE] hover:bg-white border-3 border-[#2D6A4F]/50 hover:border-[#2D6A4F] px-5 sm:px-6 py-4 shadow-sm hover:shadow-md transition-all active:scale-[0.99] flex items-center justify-between gap-4 cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-[#E2F3EA] border-2 border-[#2D6A4F]/45 flex items-center justify-center shrink-0">
              <BookMarked className="w-6 h-6 text-[#2D6A4F]" />
            </div>
            <div className="text-left min-w-0">
              <div className="font-display text-xl sm:text-2xl font-bold text-[#3B281E] leading-tight">
                Колекція знань
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#6E5849] tabular-nums">
                Історії: <strong className="text-[#3B281E]">{progress.readStoryIds.length}</strong> / {ANIMAL_STORIES.length}
              </div>
            </div>
          </div>
          <ArrowRight className="w-6 h-6 text-[#2D6A4F] shrink-0" />
        </button>

        <button
          type="button"
          data-testid="open-music-room-btn"
          onClick={onOpenMusicRoom}
          className="w-full rounded-3xl bg-[#FFF9EE] hover:bg-white border-3 border-[#CC6E5E]/65 hover:border-[#9C4234] px-5 sm:px-6 py-4 shadow-sm hover:shadow-md transition-all active:scale-[0.99] flex items-center justify-between gap-4 cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-[#FBEAE6] border-2 border-[#CC6E5E]/55 flex items-center justify-center shrink-0">
              <Music className="w-6 h-6 text-[#9C4234]" />
            </div>
            <div className="text-left min-w-0">
              <div className="font-display text-xl sm:text-2xl font-bold text-[#3B281E] leading-tight">
                Музична кімната
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#6E5849] tabular-nums">
                Із гри: <strong className="text-[#3B281E]">{MUSIC_ROOM_PRESETS.length - 1 + MUSIC_ROOM_LONG_PRESETS.length}</strong>
                {savedMusicCount > 0 ? ` · Мої: ${savedMusicCount}` : ' · Довгі й короткі'}
              </div>
            </div>
          </div>
          <ArrowRight className="w-6 h-6 text-[#9C4234] shrink-0" />
        </button>
      </section>
    </main>
  );
}
