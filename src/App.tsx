import React from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { AlphabetPlaygroundModal } from './components/AlphabetPlaygroundModal';
import { AudioSettingsModal } from './components/AudioSettingsModal';
import { ColoringModal } from './components/ColoringModal';
import { ControlPanelModal } from './components/ControlPanelModal';
import { GameHud } from './components/GameHud';
import { GiftAlbumModal } from './components/GiftAlbumModal';
import { ImageZoomProvider } from './components/ImageZoomModal';
import { IntroductionModal } from './components/IntroductionModal';
import { KnowledgeCollectionScreen } from './components/KnowledgeCollectionScreen';
import { MemoriesGallery } from './components/MemoriesGallery';
import { MemoryTrackerProvider } from './components/MemoryTrackerContext';
import { MusicLabModal } from './components/MusicLabModal';
import { MusicRoomScreen } from './components/MusicRoomScreen';
import { PauseModal } from './components/PauseModal';
import { PuzzleGameModal } from './components/PuzzleGameModal';
import { OfflineIndicator } from './components/PWAInstallButton';
import { StoryReaderModal } from './components/StoryReaderModal';
import { TitleScreen } from './components/TitleScreen';
import { VillageMap } from './components/VillageMap';
import { VisitFlow } from './components/VisitFlow';
import { usePWAUpdates } from './utils/usePWAUpdates';
import { getAllColoringPageKeys, tryPurchaseColoringPage } from './game/coloringPages';
import { ANIMALS, AnimalId } from './game/data';
import {
  DifficultyLevel,
  GiftShelfFilter,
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
  IntroductionEvent,
  createInitialIntroductionEvent,
  createUnlockIntroductionEvent,
} from './game/introductions';
import {
  MemoryCategory,
  PurchasedPuzzle,
  PuzzleCutStyle,
  getMemoryItemById,
  incrementPuzzleCompleted,
  makeMeetingMemoryId,
  setPuzzleActualPieces,
  tryPurchasePuzzle,
  unlockMemoryIds,
} from './game/puzzles';
import {
  clearAllPuzzleDrafts,
  clearVisitDraft,
  loadAppSession,
  saveAppSession,
} from './game/sessionStorage';
import { ANIMAL_STORIES, AnimalStory, updateReadStoryIds } from './game/stories';
import { loadProgress, resetProgress, saveProgress } from './game/storage';
import type { TaskSettings } from './game/taskSettings';
import {
  AlphabetTab,
  AppRoute,
  GalleryRouteFilters,
  createDefaultGalleryFilters,
  formatAppRoute,
  parseAppRoute,
  replaceUrlPreservingState,
  resolveInitialRoute,
} from './utils/appRoutes';
import {
  AudioSettings,
  loadAudioSettings,
  saveAudioSettings,
} from './utils/audioSettings';
import { useBackHandler, useBackNavigationRoot } from './utils/backNavigation';
import {
  ProgressImportData,
  applyProgressImportToStorage,
} from './utils/exportProgress';
import { loadSavedCompositions } from './game/musicRoom';
import { musicPreviewEngine } from './utils/musicPreviewSynth';
import { musicRoomAudio } from './utils/musicRoomAudio';
import { getSharedAudioContext } from './utils/sharedAudioContext';
import { soundEngine } from './utils/sound';

type ScreenState = 'title' | 'playing' | 'paused';

export default function App() {
  const { updateNoticeVisible, dismissUpdateNotice } = usePWAUpdates();

  const showExitToast = useBackNavigationRoot();

  const [initialBoot] = React.useState(() => {
    const initialProgress = loadProgress();
    const savedSession = loadAppSession(initialProgress);
    const hasAutoStart =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('autostart') === '1';
    const parsedRoute =
      typeof window !== 'undefined'
        ? parseAppRoute(window.location.pathname, window.location.search)
        : ({ type: 'title' } as AppRoute);
    const initialPair = savedSession
      ? { guestId: savedSession.selectedGuestId, hostId: savedSession.selectedHostId }
      : pickRandomInitialVisitPair(initialProgress.unlockedAnimals);

    // Explicit deep-link URL (anything other than plain "/") takes priority over saved session.
    if (parsedRoute?.type !== 'title') {
      const resolved = resolveInitialRoute(
        parsedRoute,
        initialProgress,
        savedSession?.activeMission ?? null
      );
      return {
        progress: initialProgress,
        screen: resolved.screen as ScreenState,
        pair: initialPair,
        activeMission: resolved.activeMission,
        newlyUnlockedAnimalId: null as AnimalId | null,
        showGallery: resolved.showGallery,
        galleryFilters: resolved.galleryFilters,
        showKnowledge: resolved.showKnowledge,
        showColoring: resolved.showColoring,
        coloringPageKey: resolved.coloringPageKey,
        showGiftAlbum: resolved.showGiftAlbum,
        albumFilter: resolved.albumFilter,
        albumAuthorId: resolved.albumAuthorId,
        showAlphabet: resolved.showAlphabet,
        alphabetTab: resolved.alphabetTab,
        showMusicLab: resolved.showMusicLab,
        showMusicRoom: resolved.showMusicRoom,
        activePuzzle: resolved.activePuzzle,
        standaloneStory: resolved.standaloneStory,
      };
    }

    const initialPuzzle =
      savedSession?.activePuzzleId
        ? (initialProgress.purchasedPuzzles.find((p) => p.id === savedSession.activePuzzleId) ??
          null)
        : null;
    return {
      progress: initialProgress,
      screen: (hasAutoStart ? 'playing' : (savedSession?.screen ?? 'title')) as ScreenState,
      pair: initialPair,
      activeMission: hasAutoStart ? null : (savedSession?.activeMission ?? null),
      newlyUnlockedAnimalId: hasAutoStart ? null : (savedSession?.newlyUnlockedAnimalId ?? null),
      showGallery: hasAutoStart ? false : (savedSession?.showGallery ?? false),
      galleryFilters: createDefaultGalleryFilters(),
      showKnowledge: false,
      showColoring: false,
      coloringPageKey: null as string | null,
      showGiftAlbum: false,
      albumFilter: 'all' as GiftShelfFilter,
      albumAuthorId: null as AnimalId | null,
      showAlphabet: false,
      alphabetTab: 'letters' as AlphabetTab,
      showMusicLab: false,
      showMusicRoom: false,
      activePuzzle: hasAutoStart ? null : initialPuzzle,
      standaloneStory: null as AnimalStory | null,
    };
  });

  const [progress, setProgress] = React.useState<PlayerProgress>(initialBoot.progress);
  const [screen, setScreen] = React.useState<ScreenState>(initialBoot.screen);

  const [audioSettings, setAudioSettings] = React.useState<AudioSettings>(() =>
    loadAudioSettings()
  );
  const [showAudioSettings, setShowAudioSettings] = React.useState(false);
  const [showControlPanel, setShowControlPanel] = React.useState(false);
  const [{ guestId: selectedGuestId, hostId: selectedHostId }, setSelectedVisitPair] =
    React.useState<{ guestId: AnimalId; hostId: AnimalId }>(initialBoot.pair);
  const [activeMission, setActiveMission] = React.useState<VisitMission | null>(
    initialBoot.activeMission
  );
  const [newlyUnlockedAnimalId, setNewlyUnlockedAnimalId] = React.useState<AnimalId | null>(
    initialBoot.newlyUnlockedAnimalId
  );
  const [showGiftAlbum, setShowGiftAlbum] = React.useState(initialBoot.showGiftAlbum);
  const [albumFilter, setAlbumFilter] = React.useState<GiftShelfFilter>(initialBoot.albumFilter);
  const [albumAuthorId, setAlbumAuthorId] = React.useState<AnimalId | null>(
    initialBoot.albumAuthorId
  );
  const [albumActiveStoryId, setAlbumActiveStoryId] = React.useState<string | null>(null);
  const [showAlphabet, setShowAlphabet] = React.useState(initialBoot.showAlphabet);
  const [alphabetTab, setAlphabetTab] = React.useState<AlphabetTab>(initialBoot.alphabetTab);
  const [showMusicLab, setShowMusicLab] = React.useState(initialBoot.showMusicLab);
  const [showMusicRoom, setShowMusicRoom] = React.useState(initialBoot.showMusicRoom);
  const [savedMusicCount, setSavedMusicCount] = React.useState<number>(
    () => loadSavedCompositions().length
  );
  const [showGallery, setShowGallery] = React.useState(initialBoot.showGallery);
  const [galleryFilters, setGalleryFilters] = React.useState<GalleryRouteFilters>(
    initialBoot.galleryFilters
  );
  const [showKnowledge, setShowKnowledge] = React.useState(initialBoot.showKnowledge);
  const [knowledgeActiveStoryId, setKnowledgeActiveStoryId] = React.useState<string | null>(null);
  const [showColoring, setShowColoring] = React.useState(initialBoot.showColoring);
  const [coloringPageKey, setColoringPageKey] = React.useState<string | null>(
    initialBoot.coloringPageKey
  );
  const [activePuzzle, setActivePuzzle] = React.useState<PurchasedPuzzle | null>(
    initialBoot.activePuzzle
  );
  const [puzzleDraftVersion, setPuzzleDraftVersion] = React.useState(0);
  const [restoreNoticeVisible, setRestoreNoticeVisible] = React.useState(false);

  React.useEffect(() => {
    if (!restoreNoticeVisible) return;
    const timer = window.setTimeout(() => setRestoreNoticeVisible(false), 3000);
    return () => window.clearTimeout(timer);
  }, [restoreNoticeVisible]);
  const [standaloneStory, setStandaloneStory] = React.useState<AnimalStory | null>(
    initialBoot.standaloneStory
  );
  const [activeIntroduction, setActiveIntroduction] = React.useState<IntroductionEvent | null>(
    null
  );
  const [activeIntroVariant, setActiveIntroVariant] = React.useState<'visit_exit' | 'meadow_return'>(
    'visit_exit'
  );
  const afterIntroActionRef = React.useRef<(() => void) | null>(null);
  const pendingIntroduction = progress.pendingIntroduction ?? null;

  const allAudioMuted =
    !audioSettings.musicEnabled && !audioSettings.sfxEnabled && !audioSettings.speechEnabled;

  const soundButtonLabel = allAudioMuted
    ? 'Тиша'
    : !audioSettings.musicEnabled && !audioSettings.sfxEnabled && audioSettings.speechEnabled
      ? 'Лише голос'
      : audioSettings.musicEnabled && !audioSettings.sfxEnabled
        ? 'Музика'
        : !audioSettings.musicEnabled && audioSettings.sfxEnabled
          ? 'Звуки дій'
          : 'Звук';

  // Sync game state to document.body.dataset.state
  React.useEffect(() => {
    document.body.dataset.state = screen;
  }, [screen]);

  // Persist progress changes
  React.useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Persist active session state so returning after OS kill/close resumes where the child left off
  React.useEffect(() => {
    saveAppSession({
      screen: screen === 'paused' ? 'playing' : screen,
      selectedGuestId,
      selectedHostId,
      activeMission,
      newlyUnlockedAnimalId,
      showGallery,
      activePuzzleId: activePuzzle?.id ?? null,
    });
  }, [
    screen,
    selectedGuestId,
    selectedHostId,
    activeMission,
    newlyUnlockedAnimalId,
    showGallery,
    activePuzzle,
  ]);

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

  // Sync & persist audio settings
  React.useEffect(() => {
    soundEngine.applySettings(audioSettings);
    saveAudioSettings(audioSettings);
  }, [audioSettings]);

  const hasPlayedInitialTitleRef = React.useRef(false);
  const titleMusicBlockedByOverlay =
    showAlphabet ||
    showMusicLab ||
    showMusicRoom ||
    showAudioSettings ||
    showControlPanel ||
    showColoring ||
    showKnowledge ||
    standaloneStory !== null;

  // Keep the visible URL synced to the active screen/overlay while preserving backNavigation's history.state.
  const currentRoute = React.useMemo<AppRoute>(() => {
    if (standaloneStory) {
      return { type: 'story', storyId: standaloneStory.id };
    }
    if (showKnowledge && knowledgeActiveStoryId) {
      return { type: 'story', storyId: knowledgeActiveStoryId };
    }
    if (showGiftAlbum && albumActiveStoryId) {
      return { type: 'story', storyId: albumActiveStoryId };
    }
    if (activePuzzle) {
      return { type: 'puzzle', puzzleId: activePuzzle.id };
    }
    if (showMusicLab) {
      return { type: 'music' };
    }
    if (showMusicRoom) {
      return { type: 'music_room' };
    }
    if (showAlphabet) {
      return { type: 'alphabet', tab: alphabetTab };
    }
    if (showGiftAlbum) {
      return { type: 'album', filter: albumFilter, authorId: albumAuthorId };
    }
    if (showColoring) {
      return { type: 'coloring', pageKey: coloringPageKey };
    }
    if (showKnowledge) {
      return { type: 'knowledge' };
    }
    if (screen === 'title') {
      return { type: 'title' };
    }
    if (activeMission) {
      return { type: 'visit' };
    }
    if (showGallery) {
      return {
        type: 'gallery',
        puzzles: galleryFilters.showOnlyPuzzles,
        cats: galleryFilters.selectedCategories,
      };
    }
    return { type: 'village' };
  }, [
    standaloneStory,
    showKnowledge,
    knowledgeActiveStoryId,
    showGiftAlbum,
    albumActiveStoryId,
    activePuzzle,
    showMusicLab,
    showMusicRoom,
    showAlphabet,
    alphabetTab,
    albumFilter,
    albumAuthorId,
    showColoring,
    coloringPageKey,
    screen,
    activeMission,
    showGallery,
    galleryFilters,
  ]);

  React.useEffect(() => {
    replaceUrlPreservingState(formatAppRoute(currentRoute));
  }, [currentRoute]);

  const handleGalleryFiltersChange = React.useCallback(
    (showOnlyPuzzles: boolean, selectedCategories: MemoryCategory[]) => {
      setGalleryFilters((prev) => {
        if (
          prev.showOnlyPuzzles === showOnlyPuzzles &&
          prev.selectedCategories.length === selectedCategories.length &&
          prev.selectedCategories.every((cat, idx) => cat === selectedCategories[idx])
        ) {
          return prev;
        }
        return { showOnlyPuzzles, selectedCategories };
      });
    },
    []
  );

  const handleAlbumActiveStoryChange = React.useCallback((story: AnimalStory | null) => {
    setAlbumActiveStoryId(story?.id ?? null);
  }, []);

  const handleKnowledgeActiveStoryChange = React.useCallback((story: AnimalStory | null) => {
    setKnowledgeActiveStoryId(story?.id ?? null);
  }, []);

  const handleOpenKnowledge = React.useCallback(() => {
    soundEngine.playPageFlip();
    setKnowledgeActiveStoryId(null);
    setShowKnowledge(true);
  }, []);

  const handleCloseKnowledge = React.useCallback(() => {
    soundEngine.playPop();
    setKnowledgeActiveStoryId(null);
    setShowKnowledge(false);
  }, []);

  const handleOpenGiftAlbum = React.useCallback(() => {
    soundEngine.playPageFlip();
    musicPreviewEngine.playCue('music_box_lullaby', 'Скарбничка подарунків', {
      volume: 0.5,
      priority: 1,
    });
    setAlbumFilter('all');
    setAlbumAuthorId(null);
    setAlbumActiveStoryId(null);
    setShowGiftAlbum(true);
  }, []);

  const handleOpenAlphabet = React.useCallback(() => {
    soundEngine.playPageFlip();
    musicPreviewEngine.playRandomCue(
      'alphabet_open',
      ['alphabet_meadow_song', 'marimba_celesta_hop'],
      'Весела Абетка',
      {
        volume: 0.56,
        priority: 1,
      }
    );
    setAlphabetTab('letters');
    setShowAlphabet(true);
  }, []);

  const handleOpenColoring = React.useCallback(() => {
    setColoringPageKey(null);
    setShowColoring(true);
  }, []);

  const handleCloseColoring = React.useCallback(() => {
    setShowColoring(false);
    setColoringPageKey(null);
  }, []);

  // Play the title waltz when opening the app on the title screen.
  // If browser autoplay policy suspends AudioContext, start it on the first backdrop tap/key.
  React.useEffect(() => {
    if (screen !== 'title' || titleMusicBlockedByOverlay || hasPlayedInitialTitleRef.current) {
      return;
    }
    if (!audioSettings.musicEnabled) {
      return;
    }

    const playTitleWaltz = () => {
      if (hasPlayedInitialTitleRef.current) return;
      hasPlayedInitialTitleRef.current = true;
      musicPreviewEngine.playCue('title_waltz', 'Титульний екран', {
        volume: 0.58,
        priority: 1,
      });
    };

    const ctx = getSharedAudioContext();
    if (!ctx) return;

    if (ctx.state === 'running') {
      playTitleWaltz();
      return;
    }

    const onFirstGesture = (e: Event) => {
      // Skip button taps so buttons like "Грати", "Абетка", "Музика" play their own cues without overlap
      if (e.target instanceof Element && e.target.closest('button')) {
        return;
      }
      if (e instanceof KeyboardEvent && (e.key === 'Enter' || e.key === ' ')) {
        return;
      }
      cleanup();
      playTitleWaltz();
    };

    const cleanup = () => {
      window.removeEventListener('pointerdown', onFirstGesture, true);
      window.removeEventListener('keydown', onFirstGesture, true);
    };

    window.addEventListener('pointerdown', onFirstGesture, true);
    window.addEventListener('keydown', onFirstGesture, true);
    return cleanup;
  }, [screen, titleMusicBlockedByOverlay, audioSettings.musicEnabled]);

  const handleOpenAudioSettings = React.useCallback(() => {
    soundEngine.playPop();
    setShowAudioSettings(true);
  }, []);

  const markIntroductionSeen = React.useCallback((event: IntroductionEvent) => {
    setProgress((prev) => {
      const prevSeen = prev.seenIntroductionKeys ?? [];
      const nextSeen = prevSeen.includes(event.pairKey)
        ? prevSeen
        : [...prevSeen, event.pairKey];
      const nextMemories = event.imageUrl
        ? unlockMemoryIds(prev.unlockedMemoryIds, [makeMeetingMemoryId(event.pairKey)])
        : prev.unlockedMemoryIds;
      const nextHasSeenOpening =
        event.kind === 'opening' ? true : (prev.hasSeenOpeningIntro ?? false);
      const nextPending =
        prev.pendingIntroduction && prev.pendingIntroduction.id === event.id
          ? null
          : (prev.pendingIntroduction ?? null);
      if (
        nextSeen === prevSeen &&
        nextMemories === prev.unlockedMemoryIds &&
        nextHasSeenOpening === (prev.hasSeenOpeningIntro ?? false) &&
        nextPending === (prev.pendingIntroduction ?? null)
      ) {
        return prev;
      }
      return {
        ...prev,
        seenIntroductionKeys: nextSeen,
        hasSeenOpeningIntro: nextHasSeenOpening,
        unlockedMemoryIds: nextMemories,
        pendingIntroduction: nextPending,
      };
    });
  }, []);

  const openIntroduction = React.useCallback(
    (
      event: IntroductionEvent,
      variant: 'visit_exit' | 'meadow_return' = 'visit_exit',
      onAfterContinue?: () => void
    ) => {
      afterIntroActionRef.current = onAfterContinue ?? null;
      setActiveIntroVariant(variant);
      markIntroductionSeen(event);
      setActiveIntroduction(event);
    },
    [markIntroductionSeen]
  );

  const handleContinueIntroduction = React.useCallback(() => {
    const after = afterIntroActionRef.current;
    afterIntroActionRef.current = null;
    setActiveIntroduction(null);
    if (after) after();
  }, []);

  const handleOpenPendingIntroduction = React.useCallback(() => {
    if (!pendingIntroduction) return;
    openIntroduction(pendingIntroduction, 'visit_exit');
  }, [pendingIntroduction, openIntroduction]);

  // Fallback: if the user left the celebrate screen unexpectedly (closed/reloaded app or went to title),
  // show the pending friend introduction immediately upon returning to the meadow.
  React.useEffect(() => {
    if (
      screen === 'playing' &&
      !activeMission &&
      !showGallery &&
      !showKnowledge &&
      !showColoring &&
      !activePuzzle &&
      !standaloneStory &&
      !activeIntroduction &&
      !showGiftAlbum &&
      !showAlphabet &&
      !showMusicLab &&
      !showMusicRoom &&
      !showAudioSettings &&
      !showControlPanel &&
      pendingIntroduction
    ) {
      openIntroduction(pendingIntroduction, 'meadow_return');
    }
  }, [
    screen,
    activeMission,
    showGallery,
    showKnowledge,
    showColoring,
    activePuzzle,
    standaloneStory,
    activeIntroduction,
    showGiftAlbum,
    showAlphabet,
    showMusicLab,
    showMusicRoom,
    showAudioSettings,
    showControlPanel,
    pendingIntroduction,
    openIntroduction,
  ]);

  const handleStartGame = React.useCallback(() => {
    soundEngine.playPageFlip();
    musicPreviewEngine.playCue('guitar_morning', 'Вихід на галявину', {
      volume: 0.62,
      priority: 1,
    });
    setScreen('playing');
    if (progress.visitsCompleted === 0 && !progress.hasSeenOpeningIntro) {
      openIntroduction(createInitialIntroductionEvent(progress.animalOrder));
    }
  }, [progress.visitsCompleted, progress.hasSeenOpeningIntro, progress.animalOrder, openIntroduction]);

  const handleReturnToTitle = React.useCallback(() => {
    soundEngine.clearSpeechQueue();
    musicPreviewEngine.stop(0.18);
    musicPreviewEngine.playCue('title_waltz', 'Титульний екран', {
      volume: 0.58,
      priority: 1,
    });
    clearVisitDraft();
    afterIntroActionRef.current = null;
    setActiveIntroduction(null);
    setActiveMission(null);
    setShowGallery(false);
    setShowKnowledge(false);
    setKnowledgeActiveStoryId(null);
    setShowColoring(false);
    setColoringPageKey(null);
    setShowGiftAlbum(false);
    setAlbumActiveStoryId(null);
    setAlbumAuthorId(null);
    setShowAlphabet(false);
    musicRoomAudio.stopLoop();
    setShowMusicLab(false);
    setShowMusicRoom(false);
    setActivePuzzle(null);
    setStandaloneStory(null);
    setScreen('title');
  }, []);

  const finishReturnFromVisit = React.useCallback(() => {
    soundEngine.clearSpeechQueue();
    musicPreviewEngine.stop(0.18);
    soundEngine.playPop();
    musicPreviewEngine.playRandomCue(
      'return_home',
      ['ukulele_walk', 'guitar_morning', 'kalimba_meadow'],
      'Повернення на галявину',
      {
        volume: 0.52,
        priority: 1,
      }
    );
    clearVisitDraft();
    setActiveMission(null);
  }, []);

  const handleReturnFromVisit = React.useCallback(() => {
    if (pendingIntroduction) {
      openIntroduction(pendingIntroduction, 'visit_exit', finishReturnFromVisit);
      return;
    }
    finishReturnFromVisit();
  }, [pendingIntroduction, openIntroduction, finishReturnFromVisit]);

  const handleCloseGallery = React.useCallback(() => {
    soundEngine.playPop();
    musicPreviewEngine.playRandomCue(
      'return_home',
      ['ukulele_walk', 'guitar_morning', 'kalimba_meadow'],
      'Повернення на галявину',
      {
        volume: 0.5,
        priority: 1,
      }
    );
    setShowGallery(false);
  }, []);

  // Register Android back-gesture / browser Back handlers in hierarchical LIFO order
  useBackHandler(screen === 'playing' || screen === 'paused', handleReturnToTitle);
  useBackHandler(showGallery && !activeMission, handleCloseGallery);
  useBackHandler(activeMission !== null, handleReturnFromVisit);
  useBackHandler(showGiftAlbum, () => {
    setAlbumActiveStoryId(null);
    setShowGiftAlbum(false);
  });
  useBackHandler(showKnowledge, handleCloseKnowledge);
  useBackHandler(showAlphabet, () => setShowAlphabet(false));
  useBackHandler(showMusicLab, () => setShowMusicLab(false));
  useBackHandler(showMusicRoom, () => {
    musicRoomAudio.stopLoop();
    setShowMusicRoom(false);
  });
  useBackHandler(activePuzzle !== null, () => {
    setActivePuzzle(null);
    setPuzzleDraftVersion((v) => v + 1);
  });
  useBackHandler(standaloneStory !== null, () => setStandaloneStory(null));
  useBackHandler(showAudioSettings, () => setShowAudioSettings(false));
  useBackHandler(screen === 'paused', () => setScreen('playing'));

  // Keyboard shortcuts: Enter/Space on title starts game, Escape/P pauses/resumes
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeIntroduction) {
        return;
      }
      if (
        screen === 'title' &&
        !showAlphabet &&
        !showMusicLab &&
        !showMusicRoom &&
        !showAudioSettings &&
        !showColoring &&
        !standaloneStory &&
        (e.key === 'Enter' || e.key === ' ')
      ) {
        e.preventDefault();
        handleStartGame();
        return;
      }
      if (e.key === 'Escape' || (e.key.toLowerCase() === 'p' && screen !== 'title')) {
        if (showControlPanel) {
          setShowControlPanel(false);
          return;
        }
        if (showAudioSettings) {
          setShowAudioSettings(false);
          return;
        }
        if (standaloneStory) {
          return;
        }
        if (activePuzzle) {
          setActivePuzzle(null);
          setPuzzleDraftVersion((v) => v + 1);
          return;
        }
        if (showMusicLab) {
          setShowMusicLab(false);
          return;
        }
        if (showGiftAlbum) {
          setAlbumActiveStoryId(null);
          setShowGiftAlbum(false);
          return;
        }
        if (showAlphabet) {
          setShowAlphabet(false);
          return;
        }
        if (showColoring || showKnowledge || showMusicRoom) {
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
  }, [
    screen,
    activeIntroduction,
    activePuzzle,
    standaloneStory,
    showColoring,
    showKnowledge,
    showAlphabet,
    showMusicLab,
    showMusicRoom,
    showAudioSettings,
    showControlPanel,
    showGiftAlbum,
    showGallery,
    activeMission,
    handleStartGame,
  ]);

  const handleSelectDifficulty = (difficulty: DifficultyLevel) => {
    soundEngine.playPop();
    setProgress((prev) => ({ ...prev, difficulty }));
  };

  const handleUpdateTaskSettings = (taskSettings: TaskSettings) => {
    setProgress((prev) => ({ ...prev, taskSettings }));
  };

  const handleSelectUiScale = (uiScale: UiScaleOption) => {
    soundEngine.playPop();
    setProgress((prev) => ({ ...prev, uiScale }));
  };

  const handleUnlockAllForTesting = React.useCallback(() => {
    setProgress((prev) =>
      unlockAllAnimalsAndStories(
        prev,
        ANIMAL_STORIES.map((story) => story.id),
        Date.now(),
        getAllColoringPageKeys()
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
      receivedGiftVisuals,
      progress.taskSettings
    );
    setSelectedVisitPair({ guestId, hostId });
    setKnowledgeActiveStoryId(null);
    setShowKnowledge(false);
    setNewlyUnlockedAnimalId(null);
    if (!(audioSettings.musicEnabled && audioSettings.speechEnabled)) {
      musicPreviewEngine.playCue('guitar_strum_sunny', 'Початок візиту', {
        volume: 0.56,
        priority: 2,
      });
    }
    setActiveMission(mission);
  };

  const handleCompleteMission = (mission: VisitMission) => {
    const { nextProgress, newlyUnlockedAnimalId: unlocked } = applyVisitCompletion(progress, mission);
    const unlockIntro = unlocked
      ? createUnlockIntroductionEvent(progress, mission, unlocked)
      : null;
    setProgress(
      unlockIntro
        ? { ...nextProgress, pendingIntroduction: unlockIntro }
        : nextProgress
    );
    setNewlyUnlockedAnimalId(unlocked);
  };

  const handleNextVisit = () => {
    const startNext = () => {
      soundEngine.clearSpeechQueue();
      musicPreviewEngine.stop(0.18);
      clearVisitDraft();
      const nextGuest = selectedHostId;
      const nextHost = pickRandomNextHost(progress.unlockedAnimals, nextGuest);
      setSelectedVisitPair({ guestId: nextGuest, hostId: nextHost });
      handleStartVisit(nextGuest, nextHost);
    };
    if (pendingIntroduction) {
      openIntroduction(pendingIntroduction, 'visit_exit', startNext);
      return;
    }
    startNext();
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
    (memoryId: string, pieces: number, cutStyle: PuzzleCutStyle = 'classic'): PurchasedPuzzle | null => {
      const res = tryPurchasePuzzle(
        progress.stars,
        progress.purchasedPuzzles,
        memoryId,
        pieces,
        undefined,
        undefined,
        cutStyle
      );
      if (!res.ok || !res.puzzle) return null;
      const purchasedAt = res.puzzle.purchasedAt;
      const cutSeed = res.puzzle.cutSeed;
      setProgress((prev) => {
        const safe = tryPurchasePuzzle(
          prev.stars,
          prev.purchasedPuzzles,
          memoryId,
          pieces,
          purchasedAt,
          cutSeed,
          cutStyle
        );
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
    setPuzzleDraftVersion((v) => v + 1);
  }, []);

  const handleResolvedPuzzlePieceCount = React.useCallback(
    (puzzleId: string, actualPieces: number) => {
      setProgress((prev) => {
        const nextPuzzles = setPuzzleActualPieces(prev.purchasedPuzzles, puzzleId, actualPieces);
        if (nextPuzzles === prev.purchasedPuzzles) return prev;
        return {
          ...prev,
          purchasedPuzzles: nextPuzzles,
        };
      });
    },
    []
  );

  const handlePurchaseColoringPage = React.useCallback(
    (pageKey: string): boolean => {
      const check = tryPurchaseColoringPage(
        progress.stars,
        progress.purchasedColoringKeys ?? [],
        pageKey
      );
      if (!check.ok) return false;
      setProgress((prev) => {
        const safe = tryPurchaseColoringPage(
          prev.stars,
          prev.purchasedColoringKeys ?? [],
          pageKey
        );
        if (!safe.ok) return prev;
        return {
          ...prev,
          stars: safe.nextStars,
          purchasedColoringKeys: safe.nextPurchasedColoringKeys,
        };
      });
      return true;
    },
    [progress.stars, progress.purchasedColoringKeys]
  );

  const handleRestoreProgress = React.useCallback((data: ProgressImportData) => {
    if (typeof window !== 'undefined' && window.localStorage) {
      applyProgressImportToStorage(data, window.localStorage);
    }
    const restored = loadProgress();
    const restoredAudio = loadAudioSettings();
    afterIntroActionRef.current = null;
    setProgress(restored);
    setAudioSettings(restoredAudio);
    setActiveMission(null);
    setActivePuzzle(null);
    setStandaloneStory(null);
    setShowGallery(false);
    setShowKnowledge(false);
    setKnowledgeActiveStoryId(null);
    setShowColoring(false);
    setColoringPageKey(null);
    setShowGiftAlbum(false);
    setAlbumActiveStoryId(null);
    setAlbumAuthorId(null);
    setShowAlphabet(false);
    setShowMusicLab(false);
    setNewlyUnlockedAnimalId(null);
    setPuzzleDraftVersion((v) => v + 1);
    setSelectedVisitPair(pickRandomInitialVisitPair(restored.unlockedAnimals));
    setScreen('playing');
    soundEngine.playSuccessChime();
    setRestoreNoticeVisible(true);
  }, []);

  const handleRestartProgress = () => {
    const fresh = resetProgress(progress.difficulty);
    clearVisitDraft();
    clearAllPuzzleDrafts();
    afterIntroActionRef.current = null;
    setProgress(fresh);
    setActiveMission(null);
    setActivePuzzle(null);
    setStandaloneStory(null);
    setShowGallery(false);
    setShowColoring(false);
    setColoringPageKey(null);
    setShowGiftAlbum(false);
    setAlbumActiveStoryId(null);
    setAlbumAuthorId(null);
    setShowAlphabet(false);
    setShowMusicLab(false);
    setNewlyUnlockedAnimalId(null);
    setSelectedVisitPair(pickRandomInitialVisitPair(fresh.unlockedAnimals));
    setScreen('playing');
    openIntroduction(createInitialIntroductionEvent(fresh.animalOrder), 'meadow_return');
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
          muted={allAudioMuted}
          soundLabel={soundButtonLabel}
          onOpenAudioSettings={handleOpenAudioSettings}
          onOpenControlPanel={() => {
            soundEngine.playPop();
            setShowControlPanel(true);
          }}
          onSelectDifficulty={handleSelectDifficulty}
          onStartGame={handleStartGame}
          onOpenAlphabet={handleOpenAlphabet}
          onOpenMusicLab={() => setShowMusicLab(true)}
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
            muted={allAudioMuted}
            canGoHome={activeMission !== null || showGallery}
            onGoHome={() => {
              const finishGoHome = () => {
                soundEngine.clearSpeechQueue();
                musicPreviewEngine.stop(0.18);
                soundEngine.playPop();
                musicPreviewEngine.playRandomCue(
                  'return_home',
                  ['ukulele_walk', 'guitar_morning', 'kalimba_meadow'],
                  'Повернення на галявину',
                  {
                    volume: 0.52,
                    priority: 1,
                  }
                );
                clearVisitDraft();
                setActiveMission(null);
                setShowGallery(false);
              };
              if (activeMission && pendingIntroduction) {
                openIntroduction(pendingIntroduction, 'visit_exit', finishGoHome);
                return;
              }
              finishGoHome();
            }}
            onOpenGifts={handleOpenGiftAlbum}
            onOpenAlphabet={handleOpenAlphabet}
            onOpenAudioSettings={handleOpenAudioSettings}
            onPause={() => setScreen('paused')}
          />

          {activeMission ? (
            <VisitFlow
              key={activeMission.id}
              mission={activeMission}
              newlyUnlockedAnimalId={newlyUnlockedAnimalId}
              readStoryIds={progress.readStoryIds}
              pendingIntroKind={
                pendingIntroduction?.kind === 'nature_meeting' ||
                pendingIntroduction?.kind === 'recommendation'
                  ? pendingIntroduction.kind
                  : null
              }
              onOpenIntroduction={handleOpenPendingIntroduction}
              onToggleStoryRead={handleToggleStoryRead}
              onCompleteMission={handleCompleteMission}
              onReturnToVillage={handleReturnFromVisit}
              onNextVisit={handleNextVisit}
            />
          ) : showGallery ? (
            <MemoriesGallery
              progress={progress}
              puzzleDraftVersion={puzzleDraftVersion}
              initialShowOnlyPuzzles={galleryFilters.showOnlyPuzzles}
              initialSelectedCategories={galleryFilters.selectedCategories}
              onFiltersChange={handleGalleryFiltersChange}
              onOpenColoring={handleOpenColoring}
              onPurchasePuzzle={handlePurchasePuzzle}
              onOpenPuzzle={setActivePuzzle}
              onClose={handleCloseGallery}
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
                musicPreviewEngine.playRandomCue(
                  'gallery_open',
                  ['gallery_dream', 'forest_puzzle_think'],
                  'Галерея спогадів',
                  {
                    volume: 0.54,
                    priority: 1,
                  }
                );
                setGalleryFilters(createDefaultGalleryFilters());
                setShowGallery(true);
              }}
              onOpenKnowledge={handleOpenKnowledge}
              onOpenMusicRoom={() => {
                soundEngine.clearSpeechQueue();
                musicPreviewEngine.stop(0.18);
                soundEngine.playPageFlip();
                setSavedMusicCount(loadSavedCompositions().length);
                setShowMusicRoom(true);
              }}
              savedMusicCount={savedMusicCount}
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
          onRestoreProgress={handleRestoreProgress}
          onRestartProgress={handleRestartProgress}
          onBackToTitle={handleReturnToTitle}
        />
      )}

      {showKnowledge && (
        <KnowledgeCollectionScreen
          progress={progress}
          onStartVisit={handleStartVisit}
          onToggleStoryRead={handleToggleStoryRead}
          onActiveStoryChange={handleKnowledgeActiveStoryChange}
          onClose={handleCloseKnowledge}
        />
      )}

      {showColoring && (
        <ColoringModal
          stars={progress.stars}
          purchasedColoringKeys={progress.purchasedColoringKeys ?? []}
          onPurchasePage={handlePurchaseColoringPage}
          initialPageKey={coloringPageKey}
          onSelectedPageKeyChange={setColoringPageKey}
          onClose={handleCloseColoring}
        />
      )}

      {showGiftAlbum && (
        <GiftAlbumModal
          progress={progress}
          initialFilter={albumFilter}
          initialAuthorId={albumAuthorId}
          onFilterChange={setAlbumFilter}
          onSelectedAuthorChange={setAlbumAuthorId}
          onActiveStoryChange={handleAlbumActiveStoryChange}
          onToggleStoryRead={handleToggleStoryRead}
          onClose={() => {
            setAlbumActiveStoryId(null);
            setShowGiftAlbum(false);
          }}
        />
      )}

      {showAlphabet && (
        <AlphabetPlaygroundModal
          initialTab={alphabetTab}
          onTabChange={setAlphabetTab}
          onClose={() => setShowAlphabet(false)}
        />
      )}

      {showAudioSettings && (
        <AudioSettingsModal
          settings={audioSettings}
          onChange={setAudioSettings}
          onClose={() => setShowAudioSettings(false)}
        />
      )}

      {showControlPanel && (
        <ControlPanelModal
          difficulty={progress.difficulty}
          settings={progress.taskSettings}
          onChange={handleUpdateTaskSettings}
          onClose={() => setShowControlPanel(false)}
        />
      )}

      {showMusicLab && (
        <MusicLabModal onClose={() => setShowMusicLab(false)} />
      )}

      {showMusicRoom && (
        <MusicRoomScreen
          onClose={() => {
            musicRoomAudio.stopLoop();
            setShowMusicRoom(false);
          }}
          onSavedCountChange={setSavedMusicCount}
        />
      )}

      {activePuzzle && activePuzzleMemory && (
        <PuzzleGameModal
          memory={activePuzzleMemory}
          puzzle={activePuzzle}
          onComplete={handleCompletePuzzle}
          onResolvedPieceCount={handleResolvedPuzzlePieceCount}
          onClose={() => {
            setActivePuzzle(null);
            setPuzzleDraftVersion((v) => v + 1);
          }}
        />
      )}

      {standaloneStory && (
        <StoryReaderModal
          story={standaloneStory}
          isRead={progress.readStoryIds.includes(standaloneStory.id)}
          onToggleRead={handleToggleStoryRead}
          returnShortLabel="На галявину"
          returnFullLabel="Повернутися на галявину"
          onClose={() => setStandaloneStory(null)}
        />
      )}

      {activeIntroduction && (
        <IntroductionModal
          event={activeIntroduction}
          variant={activeIntroVariant}
          onContinue={handleContinueIntroduction}
        />
      )}

      <OfflineIndicator />

      {updateNoticeVisible && (
        <div
          role="status"
          aria-live="polite"
          data-testid="pwa-updated-toast"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[210] w-[min(92vw,26rem)] flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#FFF9EE] border-3 border-[#2D6A4F] shadow-xl animate-hop-in"
        >
          <span className="w-9 h-9 rounded-xl bg-[#EEF6E6] border border-[#2D6A4F]/30 flex items-center justify-center text-[#2D6A4F] shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </span>
          <div className="flex-1 min-w-0 text-left">
            <div className="font-display text-base font-bold text-[#3B281E] leading-tight">
              Додаток успішно оновлено!
            </div>
            <div className="text-xs font-semibold text-[#5D473A]">
              У вас найсвіжіша версія гри.
            </div>
          </div>
          <button
            type="button"
            onClick={dismissUpdateNotice}
            aria-label="Закрити повідомлення про оновлення"
            data-testid="pwa-updated-toast-close"
            className="w-8 h-8 rounded-xl bg-[#F5EBD6] hover:bg-[#EAE0CA] text-[#3B281E] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {restoreNoticeVisible && (
        <div
          role="status"
          aria-live="polite"
          data-testid="progress-restored-toast"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[210] w-[min(92vw,24rem)] flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#FFF9EE] border-3 border-[#2D6A4F] shadow-xl animate-hop-in"
        >
          <span className="w-9 h-9 rounded-xl bg-[#EEF6E6] border border-[#2D6A4F]/30 flex items-center justify-center text-[#2D6A4F] shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </span>
          <div className="flex-1 min-w-0 text-left font-display text-base font-bold text-[#3B281E]">
            Прогрес відновлено!
          </div>
        </div>
      )}

      {showExitToast && (
        <div
          role="status"
          aria-live="polite"
          data-testid="exit-confirm-toast"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] max-w-[90vw] px-5 py-3 rounded-2xl bg-[#3B281E]/95 text-[#FFF9EE] border-2 border-[#E9961A]/60 shadow-xl text-center font-bold text-sm sm:text-base pointer-events-none"
        >
          Свайпніть або натисніть «Назад» ще раз, щоб вийти
        </div>
      )}
      </div>
    </ImageZoomProvider>
    </MemoryTrackerProvider>
  );
}
