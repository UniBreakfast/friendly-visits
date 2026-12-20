import React from 'react';
import { AlphabetPlaygroundModal } from './components/AlphabetPlaygroundModal';
import { GameHud } from './components/GameHud';
import { GiftAlbumModal } from './components/GiftAlbumModal';
import { ImageZoomProvider } from './components/ImageZoomModal';
import { MemoriesGallery } from './components/MemoriesGallery';
import { MemoryTrackerProvider } from './components/MemoryTrackerContext';
import { PauseModal } from './components/PauseModal';
import { PuzzleGameModal } from './components/PuzzleGameModal';
import { OfflineIndicator } from './components/PWAInstallButton';
import { TitleScreen } from './components/TitleScreen';
import { VillageMap } from './components/VillageMap';
import { VisitFlow } from './components/VisitFlow';
import { usePWAUpdates } from './utils/usePWAUpdates';
import { ANIMALS, AnimalId } from './game/data';
import {
  DifficultyLevel,
  PlayerProgress,
  UiScaleOption,
  VisitMission,
  applyVisitCompletion,
  createVisitMission,
  getAnimalTreatTurnCount,
  pickRandomInitialVisitPair,
  pickRandomNextHost,
  selectGuestShiftingPreviousToHost,
  unlockAllAnimalsAndStories,
} from './game/engine';
import {
  PurchasedPuzzle,
  getMemoryItemById,
  incrementPuzzleCompleted,
  tryPurchasePuzzle,
  unlockMemoryIds,
} from './game/puzzles';
import { ANIMAL_STORIES, updateReadStoryIds } from './game/stories';
import { loadProgress, resetProgress, saveProgress } from './game/storage';
import { soundEngine } from './utils/sound';

type ScreenState = 'title' | 'playing' | 'paused';

export default function App() {
  usePWAUpdates();

  const [progress, setProgress] = React.useState<PlayerProgress>(() => loadProgress());
  const [screen, setScreen] = React.useState<ScreenState>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'playing';
    }
    return 'title';
  });

  const [muted, setMuted] = React.useState(false);
  const [{ guestId: selectedGuestId, hostId: selectedHostId }, setSelectedVisitPair] =
    React.useState<{ guestId: AnimalId; hostId: AnimalId }>(() =>
      pickRandomInitialVisitPair(progress.unlockedAnimals)
    );
  const [activeMission, setActiveMission] = React.useState<VisitMission | null>(null);
  const [newlyUnlockedAnimalId, setNewlyUnlockedAnimalId] = React.useState<AnimalId | null>(null);
  const [showGiftAlbum, setShowGiftAlbum] = React.useState(false);
  const [showAlphabet, setShowAlphabet] = React.useState(false);
  const [showGallery, setShowGallery] = React.useState(false);
  const [activePuzzle, setActivePuzzle] = React.useState<PurchasedPuzzle | null>(null);

  // Sync game state to document.body.dataset.state
  React.useEffect(() => {
    document.body.dataset.state = screen;
  }, [screen]);

  // Persist progress changes
  React.useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Apply explicit UI scale or release back to responsive CSS auto-scaling
  React.useEffect(() => {
    const root = document.documentElement;
    if (progress.uiScale === 'auto') {
      delete root.dataset.uiScale;
      root.style.removeProperty('font-size');
    } else {
      root.dataset.uiScale = String(progress.uiScale);
      root.style.fontSize = `${16 * progress.uiScale}px`;
    }
  }, [progress.uiScale]);

  const handleToggleMute = React.useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  const handleStartGame = React.useCallback(() => {
    soundEngine.playPageFlip();
    setScreen('playing');
  }, []);

  // Keyboard shortcuts: Enter/Space on title starts game, Escape/P pauses/resumes
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (screen === 'title' && !showAlphabet && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleStartGame();
        return;
      }
      if (e.key === 'Escape' || (e.key.toLowerCase() === 'p' && screen !== 'title')) {
        if (activePuzzle) {
          setActivePuzzle(null);
          return;
        }
        if (showGiftAlbum) {
          setShowGiftAlbum(false);
          return;
        }
        if (showAlphabet) {
          setShowAlphabet(false);
          return;
        }
        if (showGallery && !activeMission) {
          setShowGallery(false);
          return;
        }
        if (screen === 'playing') {
          setScreen('paused');
        } else if (screen === 'paused') {
          setScreen('playing');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, activePuzzle, showAlphabet, showGiftAlbum, showGallery, activeMission, handleStartGame]);

  const handleSelectDifficulty = (difficulty: DifficultyLevel) => {
    soundEngine.playPop();
    setProgress((prev) => ({ ...prev, difficulty }));
  };

  const handleSelectUiScale = (uiScale: UiScaleOption) => {
    soundEngine.playPop();
    setProgress((prev) => ({ ...prev, uiScale }));
  };

  const handleUnlockAllForTesting = React.useCallback(() => {
    setProgress((prev) =>
      unlockAllAnimalsAndStories(
        prev,
        ANIMAL_STORIES.map((story) => story.id)
      )
    );
  }, []);

  const handleSelectGuest = (guestId: AnimalId) => {
    soundEngine.playPop();
    setSelectedVisitPair((prev) =>
      selectGuestShiftingPreviousToHost(prev, guestId, progress.unlockedAnimals)
    );
  };

  const handleSelectHost = (hostId: AnimalId) => {
    soundEngine.playPop();
    setSelectedVisitPair((prev) => ({
      hostId,
      guestId:
        hostId === prev.guestId
          ? (progress.unlockedAnimals.find((id) => id !== hostId) ??
            progress.unlockedAnimals[0] ??
            'bunny')
          : prev.guestId,
    }));
  };

  const handleStartVisit = (guestId: AnimalId, hostId: AnimalId) => {
    const hostTurn = getAnimalTreatTurnCount(progress.giftShelf, hostId);
    const guestTurn = getAnimalTreatTurnCount(progress.giftShelf, guestId);
    const receivedGiftVisuals = progress.giftShelf
      .filter((entry) => entry.direction === 'received')
      .map((entry) => entry.giftVisual);
    const mission = createVisitMission(
      guestId,
      hostId,
      progress.difficulty,
      progress.visitsCompleted,
      Math.random,
      hostTurn,
      guestTurn,
      receivedGiftVisuals
    );
    setNewlyUnlockedAnimalId(null);
    setActiveMission(mission);
  };

  const handleCompleteMission = (mission: VisitMission) => {
    setProgress((prev) => {
      const { nextProgress, newlyUnlockedAnimalId: unlocked } = applyVisitCompletion(prev, mission);
      setNewlyUnlockedAnimalId(unlocked);
      return nextProgress;
    });
  };

  const handleNextVisit = () => {
    const nextGuest = selectedHostId;
    const nextHost = pickRandomNextHost(progress.unlockedAnimals, nextGuest);
    setSelectedVisitPair({ guestId: nextGuest, hostId: nextHost });
    handleStartVisit(nextGuest, nextHost);
  };

  const handleToggleStoryRead = React.useCallback((storyId: string, isRead: boolean) => {
    setProgress((prev) => ({
      ...prev,
      readStoryIds: updateReadStoryIds(prev.readStoryIds, storyId, isRead),
    }));
  }, []);

  const handleUnlockMemory = React.useCallback((memoryId: string) => {
    setProgress((prev) => {
      const next = unlockMemoryIds(prev.unlockedMemoryIds, [memoryId]);
      return next === prev.unlockedMemoryIds ? prev : { ...prev, unlockedMemoryIds: next };
    });
  }, []);

  const handlePurchasePuzzle = React.useCallback(
    (memoryId: string, pieces: number): PurchasedPuzzle | null => {
      const res = tryPurchasePuzzle(progress.stars, progress.purchasedPuzzles, memoryId, pieces);
      if (!res.ok || !res.puzzle) return null;
      setProgress((prev) => {
        const safe = tryPurchasePuzzle(prev.stars, prev.purchasedPuzzles, memoryId, pieces);
        if (!safe.ok) return prev;
        return {
          ...prev,
          stars: safe.nextStars,
          purchasedPuzzles: safe.nextPurchasedPuzzles,
        };
      });
      return res.puzzle;
    },
    [progress.stars, progress.purchasedPuzzles]
  );

  const handleCompletePuzzle = React.useCallback((puzzleId: string) => {
    setProgress((prev) => ({
      ...prev,
      purchasedPuzzles: incrementPuzzleCompleted(prev.purchasedPuzzles, puzzleId),
    }));
  }, []);

  const handleRestartProgress = () => {
    const fresh = resetProgress(progress.difficulty);
    setProgress(fresh);
    setActiveMission(null);
    setActivePuzzle(null);
    setShowGallery(false);
    setNewlyUnlockedAnimalId(null);
    setSelectedVisitPair(pickRandomInitialVisitPair(fresh.unlockedAnimals));
    setScreen('playing');
  };

  const activePuzzleMemory = activePuzzle ? getMemoryItemById(activePuzzle.memoryId) : null;

  return (
    <MemoryTrackerProvider onUnlockMemory={handleUnlockMemory}>
    <ImageZoomProvider>
      <div className="min-h-screen w-full bg-[#EEF6E6] text-[#3B281E]">
      {screen === 'title' ? (
        <TitleScreen
          difficulty={progress.difficulty}
          visitsCompleted={progress.visitsCompleted}
          muted={muted}
          onToggleMute={handleToggleMute}
          onSelectDifficulty={handleSelectDifficulty}
          onStartGame={handleStartGame}
          onOpenAlphabet={() => setShowAlphabet(true)}
        />
      ) : (
        <div
          className="min-h-screen w-full flex flex-col"
          style={{
            background:
              'radial-gradient(circle at 18% 12%, #FFF9EE 0%, #EEF6E6 52%, #E2EED6 100%)',
          }}
        >
          <GameHud
            stars={progress.stars}
            giftsCount={progress.giftShelf.length}
            unlockedCount={progress.unlockedAnimals.length}
            totalAnimals={ANIMALS.length}
            muted={muted}
            canGoHome={activeMission !== null || showGallery}
            onGoHome={() => {
              soundEngine.playPop();
              setActiveMission(null);
              setShowGallery(false);
            }}
            onOpenGifts={() => {
              soundEngine.playPageFlip();
              setShowGiftAlbum(true);
            }}
            onOpenAlphabet={() => {
              soundEngine.playPageFlip();
              setShowAlphabet(true);
            }}
            onToggleMute={handleToggleMute}
            onPause={() => setScreen('paused')}
          />

          {activeMission ? (
            <VisitFlow
              mission={activeMission}
              newlyUnlockedAnimalId={newlyUnlockedAnimalId}
              readStoryIds={progress.readStoryIds}
              onToggleStoryRead={handleToggleStoryRead}
              onCompleteMission={handleCompleteMission}
              onReturnToVillage={() => {
                soundEngine.playPop();
                setActiveMission(null);
              }}
              onNextVisit={handleNextVisit}
            />
          ) : showGallery ? (
            <MemoriesGallery
              progress={progress}
              onPurchasePuzzle={handlePurchasePuzzle}
              onOpenPuzzle={setActivePuzzle}
              onClose={() => {
                soundEngine.playPop();
                setShowGallery(false);
              }}
            />
          ) : (
            <VillageMap
              progress={progress}
              selectedGuestId={selectedGuestId}
              selectedHostId={selectedHostId}
              onSelectGuest={handleSelectGuest}
              onSelectHost={handleSelectHost}
              onStartVisit={handleStartVisit}
              onOpenGallery={() => {
                soundEngine.playPageFlip();
                setShowGallery(true);
              }}
            />
          )}
        </div>
      )}

      {screen === 'paused' && (
        <PauseModal
          stars={progress.stars}
          visitsCompleted={progress.visitsCompleted}
          difficulty={progress.difficulty}
          uiScale={progress.uiScale}
          onChangeDifficulty={handleSelectDifficulty}
          onChangeUiScale={handleSelectUiScale}
          onUnlockAllForTesting={handleUnlockAllForTesting}
          onResume={() => setScreen('playing')}
          onRestartProgress={handleRestartProgress}
          onBackToTitle={() => {
            setActiveMission(null);
            setScreen('title');
          }}
        />
      )}

      {showGiftAlbum && (
        <GiftAlbumModal
          progress={progress}
          onToggleStoryRead={handleToggleStoryRead}
          onClose={() => setShowGiftAlbum(false)}
        />
      )}

      {showAlphabet && (
        <AlphabetPlaygroundModal onClose={() => setShowAlphabet(false)} />
      )}

      {activePuzzle && activePuzzleMemory && (
        <PuzzleGameModal
          memory={activePuzzleMemory}
          puzzle={activePuzzle}
          onComplete={handleCompletePuzzle}
          onClose={() => setActivePuzzle(null)}
        />
      )}

      <OfflineIndicator />
      </div>
    </ImageZoomProvider>
    </MemoryTrackerProvider>
  );
}
