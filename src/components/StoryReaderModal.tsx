import React from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Eye,
  EyeOff,
  RefreshCw,
  X,
} from 'lucide-react';
import { AnimalCharacter, getAnimalById } from '../game/data';
import {
  AnimalStory,
  STORY_CATEGORY_LABELS,
  getOrderedStoriesForVisitChooser,
  getStoryParagraphTurns,
} from '../game/stories';
import {
  StorySearchTask,
  StoryTaskKind,
  StoryTextOccurrence,
  buildStorySearchTask,
  tokenizeStoryParagraph,
} from '../game/storyReadingTasks';
import { musicPreviewEngine } from '../utils/musicPreviewSynth';
import { soundEngine } from '../utils/sound';
import { AnimalPortrait } from './StoryIcons';
import { StoryIllustrationFrame } from './StoryIllustrations';

interface StoryNarratorModalProps {
  guest: AnimalCharacter;
  host: AnimalCharacter;
  readStoryIds?: readonly string[];
  onSelectStory: (story: AnimalStory) => void;
  onClose: () => void;
}

export function StoryNarratorModal({
  guest,
  host,
  readStoryIds = [],
  onSelectStory,
  onClose,
}: StoryNarratorModalProps) {
  React.useEffect(() => {
    musicPreviewEngine.playCue('guitar_flute_duet', 'Вибір оповідача історії', {
      volume: 0.52,
      priority: 1,
    });
  }, []);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.querySelector('[data-zoom-modal="true"]')) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  const choices = getOrderedStoriesForVisitChooser(guest.id, host.id, readStoryIds).map((choice) => ({
    ...choice,
    narrator: choice.role === 'guest' ? guest : host,
    listener: choice.role === 'guest' ? host : guest,
  }));

  const modal = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-chooser-title"
      data-app-owned="true"
      className="fixed inset-0 z-[85] flex items-center justify-center bg-[#3B281E]/55 p-4 text-left"
    >
      <div className="w-full max-w-2xl rounded-3xl bg-[#FFF9EE] border-4 border-[#3B281E] shadow-xl flex flex-col overflow-hidden animate-pop-celebrate">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#3B281E]/12 bg-[#F8EEDB]">
          <div className="flex items-center gap-3 min-w-0">
            <BookOpen className="w-7 h-7 text-[#C97B1A] shrink-0" />
            <div className="min-w-0">
              <h2
                id="story-chooser-title"
                className="font-display text-xl sm:text-2xl font-bold text-[#3B281E] text-balance"
              >
                Хто сьогодні розповість історію?
              </h2>
              <p className="text-sm font-bold text-[#6E5849]">
                {guest.shortName} у гостях у {host.genitiveName} · {host.houseName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрити вибір оповідача"
            className="w-11 h-11 shrink-0 rounded-xl bg-white border-2 border-[#3B281E]/20 flex items-center justify-center text-[#3B281E] hover:bg-[#FCEEE9] cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div
          data-testid="story-chooser-grid"
          className={`p-6 grid gap-4 ${
            choices.length > 1 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 max-w-md mx-auto w-full'
          }`}
        >
          {choices.map(({ roleLabel, narrator, listener, story, isRead, isRecommendedNew }) => (
            <button
              key={story.id}
              type="button"
              data-story-role={story.narratorRole}
              data-story-id={story.id}
              data-story-read={isRead ? 'true' : 'false'}
              onClick={() => {
                soundEngine.playPageFlip();
                onSelectStory(story);
              }}
              className={`rounded-3xl p-5 flex flex-col items-center text-center gap-3.5 shadow-sm transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer ${
                isRecommendedNew
                  ? 'bg-white hover:bg-[#EEF6E6]/45 border-3 border-[#2D6A4F] border-b-5'
                  : isRead
                    ? 'bg-[#FAF5EB] hover:bg-[#FDF4E3] border-2 border-[#3B281E]/18 border-b-4'
                    : 'bg-white hover:bg-[#FDF4E3] border-3 border-[#3B281E]/20 border-b-5'
              }`}
            >
              <span className="text-sm font-extrabold text-[#6E5849]">
                {roleLabel} · {narrator.shortName} → {listener.dativeName}
              </span>

              <AnimalPortrait animal={narrator} className="w-24 h-24" />

              <div className="flex flex-col gap-1">
                <span className="font-display text-xl font-bold text-[#3B281E] leading-snug text-balance">
                  {story.title}
                </span>
                <span className="text-sm font-bold text-[#5D473A] leading-snug">
                  {story.topic}
                </span>
              </div>

              {isRead ? (
                <div className="mt-auto flex flex-col items-center gap-2 w-full">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#5D473A]">
                    <Check className="w-4 h-4 text-[#2D6A4F] shrink-0" />
                    <span>Цю історію вже читали</span>
                  </span>
                  <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border-2 border-[#3B281E]/25 text-[#3B281E] font-display font-bold text-base whitespace-nowrap">
                    <BookOpen className="w-4 h-4 text-[#6E5849]" />
                    <span>Перечитати</span>
                  </span>
                </div>
              ) : (
                <div className="mt-auto flex flex-col items-center gap-2 w-full">
                  {isRecommendedNew && (
                    <span className="text-xs font-extrabold text-[#2D6A4F]">
                      Нова історія · Ще не читали
                    </span>
                  )}
                  <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2D6A4F] text-white font-display font-bold text-base whitespace-nowrap">
                    <BookOpen className="w-4 h-4" />
                    <span>Читати</span>
                  </span>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modal, document.body);
  }
  return modal;
}

interface StoryReaderModalProps {
  story: AnimalStory;
  isRead?: boolean;
  onToggleRead?: (storyId: string, nextRead: boolean) => void;
  returnShortLabel?: string;
  returnFullLabel?: string;
  onClose: () => void;
}

const EMPTY_ID_SET: ReadonlySet<string> = new Set();

const RAINBOW_HINT_COLORS = [
  '#E53935', // red
  '#F57C00', // orange
  '#C99700', // warm gold
  '#2E7D32', // green
  '#0288D1', // blue
  '#5E35B1', // indigo
  '#C2185B', // magenta
] as const;

function getRainbowHintStyle(seedKey: string): React.CSSProperties {
  let h = 2166136261;
  for (let i = 0; i < seedKey.length; i++) {
    h ^= seedKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const unsigned = h >>> 0;
  const color = RAINBOW_HINT_COLORS[unsigned % RAINBOW_HINT_COLORS.length];
  const delaySec = -(((unsigned >>> 4) % 32) / 10); // -0.0s .. -3.1s out of sync
  const durationSec = 1.9 + ((unsigned >>> 10) % 14) / 10; // 1.9s .. 3.2s
  return {
    '--hint-rainbow-color': color,
    '--hint-rainbow-delay': `${delaySec.toFixed(1)}s`,
    '--hint-rainbow-duration': `${durationSec.toFixed(1)}s`,
  } as React.CSSProperties;
}

export function StoryReaderModal({
  story,
  isRead = false,
  onToggleRead,
  returnShortLabel = 'До свята',
  returnFullLabel = 'Повернутися до свята',
  onClose,
}: StoryReaderModalProps) {
  const narrator = getAnimalById(story.narratorId);
  const listener = getAnimalById(story.listenerId);
  const host = getAnimalById(story.hostId);
  const paragraphTurns = React.useMemo(() => getStoryParagraphTurns(story), [story]);

  const buildInitialTasks = React.useCallback(
    (): Record<StoryTaskKind, StorySearchTask | null> => ({
      letter: buildStorySearchTask(story, 'letter'),
      combo: buildStorySearchTask(story, 'combo'),
      family: buildStorySearchTask(story, 'family'),
    }),
    [story]
  );

  const [tasksByKind, setTasksByKind] = React.useState<
    Record<StoryTaskKind, StorySearchTask | null>
  >(buildInitialTasks);
  const [activeKind, setActiveKind] = React.useState<StoryTaskKind | null>(null);
  const [drawerOpen, setDrawerOpen] = React.useState<boolean>(false);
  const [foundByKind, setFoundByKind] = React.useState<
    Record<StoryTaskKind, ReadonlySet<string>>
  >(() => ({
    letter: new Set(),
    combo: new Set(),
    family: new Set(),
  }));
  const [revealByKind, setRevealByKind] = React.useState<Record<StoryTaskKind, boolean>>({
    letter: false,
    combo: false,
    family: false,
  });
  const [wrongWordKey, setWrongWordKey] = React.useState<string | null>(null);
  const wrongTimerRef = React.useRef<number | null>(null);
  const readerContainerRef = React.useRef<HTMLDivElement | null>(null);
  const prevStoryIdRef = React.useRef<string>(story.id);
  const usedTaskIdsRef = React.useRef<Record<StoryTaskKind, Set<string>> | null>(null);
  if (usedTaskIdsRef.current === null) {
    usedTaskIdsRef.current = {
      letter: new Set(tasksByKind.letter ? [tasksByKind.letter.id] : []),
      combo: new Set(tasksByKind.combo ? [tasksByKind.combo.id] : []),
      family: new Set(tasksByKind.family ? [tasksByKind.family.id] : []),
    };
  }

  const clearWrongTimer = React.useCallback(() => {
    if (wrongTimerRef.current !== null) {
      window.clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    if (prevStoryIdRef.current === story.id) return;
    prevStoryIdRef.current = story.id;
    const nextLetter = buildStorySearchTask(story, 'letter');
    const nextCombo = buildStorySearchTask(story, 'combo');
    const nextFamily = buildStorySearchTask(story, 'family');
    setTasksByKind({
      letter: nextLetter,
      combo: nextCombo,
      family: nextFamily,
    });
    usedTaskIdsRef.current = {
      letter: new Set(nextLetter ? [nextLetter.id] : []),
      combo: new Set(nextCombo ? [nextCombo.id] : []),
      family: new Set(nextFamily ? [nextFamily.id] : []),
    };
    setActiveKind(null);
    setDrawerOpen(false);
    setFoundByKind({
      letter: new Set(),
      combo: new Set(),
      family: new Set(),
    });
    setRevealByKind({
      letter: false,
      combo: false,
      family: false,
    });
    setWrongWordKey(null);
    clearWrongTimer();
  }, [story, clearWrongTimer]);

  React.useEffect(() => clearWrongTimer, [clearWrongTimer]);

  const activeTask = activeKind ? tasksByKind[activeKind] : null;
  const foundOccurrenceIds = activeKind ? foundByKind[activeKind] : EMPTY_ID_SET;
  const revealRemaining = activeKind ? revealByKind[activeKind] : false;

  const startOrSelectTaskKind = React.useCallback(
    (kind: StoryTaskKind) => {
      if (!tasksByKind[kind]) return;
      soundEngine.playPop();
      setWrongWordKey(null);
      clearWrongTimer();
      if (activeKind === kind) {
        setDrawerOpen((prev) => !prev);
        return;
      }
      setActiveKind(kind);
      setDrawerOpen(true);
    },
    [tasksByKind, activeKind, clearWrongTimer]
  );

  const handleRerollTask = React.useCallback(() => {
    if (!activeKind || !activeTask) return;
    soundEngine.playPop();
    const usedMap = usedTaskIdsRef.current;
    const used = usedMap ? usedMap[activeKind] : new Set<string>([activeTask.id]);
    used.add(activeTask.id);
    const nextTask = buildStorySearchTask(story, activeKind, used);
    if (!nextTask) return;
    if (used.has(nextTask.id)) {
      // Pool exhausted — restart cycle while keeping the previous task excluded for the next pick
      used.clear();
      used.add(activeTask.id);
    }
    used.add(nextTask.id);
    setTasksByKind((prev) => ({ ...prev, [activeKind]: nextTask }));
    setFoundByKind((prev) => ({ ...prev, [activeKind]: new Set() }));
    setRevealByKind((prev) => ({ ...prev, [activeKind]: false }));
    setWrongWordKey(null);
    clearWrongTimer();
  }, [activeKind, activeTask, story, clearWrongTimer]);

  const handleClearTask = React.useCallback(() => {
    soundEngine.playPop();
    setActiveKind(null);
    setDrawerOpen(false);
    setWrongWordKey(null);
    clearWrongTimer();
  }, [clearWrongTimer]);

  const handleWordTap = React.useCallback(
    (wordKey: string) => {
      if (!activeKind || !activeTask) return;
      const matchIds = activeTask.wordKeysWithMatch[wordKey];
      if (!matchIds || matchIds.length === 0) {
        soundEngine.playSoftHint();
        setWrongWordKey(wordKey);
        clearWrongTimer();
        wrongTimerRef.current = window.setTimeout(() => {
          wrongTimerRef.current = null;
          setWrongWordKey((prev) => (prev === wordKey ? null : prev));
        }, 420);
        return;
      }

      const currentFound = foundByKind[activeKind];
      const unfoundInWord = matchIds.filter((id) => !currentFound.has(id));
      if (unfoundInWord.length === 0) {
        soundEngine.playPop();
        return;
      }

      const nextFound = new Set(currentFound);
      for (const id of unfoundInWord) nextFound.add(id);
      setFoundByKind((prev) => ({ ...prev, [activeKind]: nextFound }));

      if (nextFound.size >= activeTask.totalCount) {
        soundEngine.playSuccessChime();
        setDrawerOpen(true);
      } else {
        soundEngine.playPop();
      }
    },
    [activeKind, activeTask, foundByKind, clearWrongTimer]
  );

  const foundCount = activeTask ? foundOccurrenceIds.size : 0;
  const remainingInActiveTask = activeTask ? Math.max(0, activeTask.totalCount - foundCount) : 0;
  const taskComplete = activeTask !== null && foundCount >= activeTask.totalCount;

  React.useEffect(() => {
    if (!activeTask || !revealRemaining || remainingInActiveTask !== 1) return;
    const container = readerContainerRef.current;
    if (!container) return;

    let idleTimerId: number | null = null;
    let ignoreScrollUntil = 0;
    let hasScrolledWhileIdle = false;

    const clearIdleTimer = () => {
      if (idleTimerId !== null) {
        window.clearTimeout(idleTimerId);
        idleTimerId = null;
      }
    };

    const scheduleAutoScroll = () => {
      clearIdleTimer();
      if (hasScrolledWhileIdle) return;
      idleTimerId = window.setTimeout(() => {
        idleTimerId = null;
        const target = container.querySelector<HTMLElement>(
          '[data-testid="story-hint-mark"], [data-story-hint-word="true"]'
        );
        if (!target) return;

        const containerRect = container.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        const alreadyVisible =
          targetRect.top >= containerRect.top + 80 &&
          targetRect.bottom <= containerRect.bottom - 48;

        hasScrolledWhileIdle = true;
        if (alreadyVisible) return;

        const prefersReducedMotion =
          typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        ignoreScrollUntil = Date.now() + 1200;
        target.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'center',
          inline: 'nearest',
        });
      }, 12_000);
    };

    const onManualActivity = () => {
      hasScrolledWhileIdle = false;
      scheduleAutoScroll();
    };

    const onContainerScroll = () => {
      if (Date.now() < ignoreScrollUntil) return;
      hasScrolledWhileIdle = false;
      scheduleAutoScroll();
    };

    scheduleAutoScroll();
    container.addEventListener('pointerdown', onManualActivity, { passive: true });
    container.addEventListener('touchstart', onManualActivity, { passive: true });
    container.addEventListener('wheel', onManualActivity, { passive: true });
    container.addEventListener('keydown', onManualActivity);
    container.addEventListener('scroll', onContainerScroll, { passive: true });

    return () => {
      clearIdleTimer();
      container.removeEventListener('pointerdown', onManualActivity);
      container.removeEventListener('touchstart', onManualActivity);
      container.removeEventListener('wheel', onManualActivity);
      container.removeEventListener('keydown', onManualActivity);
      container.removeEventListener('scroll', onContainerScroll);
    };
  }, [activeTask, revealRemaining, remainingInActiveTask]);

  const handleClose = React.useCallback(() => {
    soundEngine.clearSpeechQueue();
    onClose();
  }, [onClose]);

  React.useEffect(() => {
    const storyOpenPool = [
      'harp_story_open',
      'piano_fireplace',
      'harp_flute_forest',
      'autumn_tea_cozy',
    ];
    let hash = 0;
    for (let i = 0; i < story.id.length; i++) {
      hash = (hash * 31 + story.id.charCodeAt(i)) >>> 0;
    }
    const chosenId = storyOpenPool[hash % storyOpenPool.length];
    musicPreviewEngine.playCue(chosenId, `Читання історії: ${story.title}`, {
      volume: 0.52,
      priority: 2,
    });
    return () => {
      soundEngine.clearSpeechQueue();
    };
  }, [story.id, story.title]);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.querySelector('[data-zoom-modal="true"]')) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (drawerOpen) {
          setDrawerOpen(false);
          return;
        }
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [handleClose, drawerOpen]);

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextChecked = e.target.checked;
    if (nextChecked) {
      soundEngine.playSuccessChime();
      musicPreviewEngine.playCue('harp_story_close', 'Історію прочитано', {
        volume: 0.64,
        priority: 2,
      });
    } else {
      soundEngine.playPop();
    }
    onToggleRead?.(story.id, nextChecked);
  };

  const readerModal = (
    <div
      ref={readerContainerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-reader-title"
      data-testid="story-reader-modal"
      data-app-owned="true"
      className="fixed inset-0 z-[90] overflow-y-auto bg-[#FFF9EE] text-[#3B281E] text-left"
    >
      {/* Top Book Utility Bar */}
      <div className="sticky top-0 z-10 bg-[#FFF9EE] border-b border-[#3B281E]/12">
        <div className="w-full max-w-3xl mx-auto px-5 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="min-w-0 text-sm sm:text-base font-extrabold text-[#5D473A] truncate">
            {narrator.shortName} для {listener.genitiveName}
            <span className="hidden lg:inline"> · {host.houseName}</span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleClose}
              aria-label={returnFullLabel}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F7EFE0] border-2 border-[#3B281E]/25 text-[#3B281E] font-extrabold text-sm sm:text-base whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#2D6A4F]" />
              <span>{returnShortLabel}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Full-Screen E-Book Reading Sheet */}
      <article className="w-full max-w-3xl mx-auto px-5 sm:px-8 py-7 sm:py-11 flex flex-col gap-7">
        <div className="flex flex-col gap-3 pb-6 border-b border-[#3B281E]/15">
          <div className="text-sm sm:text-base font-extrabold text-[#6E5849]">
            {STORY_CATEGORY_LABELS[story.category]} · {story.topic}
          </div>

          <h1
            id="story-reader-title"
            className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-[#3B281E] leading-tight text-balance"
          >
            {story.title}
          </h1>

          <div className="text-base sm:text-lg font-bold text-[#5D473A]">
            Розповідає {narrator.name}
          </div>
        </div>

        <div
          data-testid="story-reader-paragraphs"
          className="flex flex-col gap-5 sm:gap-6 text-[1.25rem] sm:text-[1.4375rem] lg:text-[1.5625rem] leading-[1.76] font-semibold text-[#3B281E] select-text"
        >
          {paragraphTurns.map((turn) => {
            const isNarrator = turn.speakerRole === 'narrator';
            const showNarratorAvatar = isNarrator && turn.isFirstInSequence;
            const showListenerAvatar = !isNarrator && turn.isFirstInSequence;
            const isLastParagraph = turn.index === paragraphTurns.length - 1;

            return (
              <React.Fragment key={turn.index}>
                <div
                  data-testid="story-paragraph-row"
                  data-speaker-role={turn.speakerRole}
                  data-speaker-id={turn.speakerId}
                  data-has-avatar={turn.isFirstInSequence ? 'true' : 'false'}
                  className={
                    !isNarrator
                      ? 'flow-root rounded-2xl bg-[#F5ECD9]/75 border border-[#3B281E]/12 px-4 sm:px-5 py-3.5 sm:py-4'
                      : 'flow-root'
                  }
                >
                {showNarratorAvatar && (
                  <div
                    data-speaker-avatar="narrator"
                    className="float-left mr-3.5 mb-1.5 sm:mr-4 sm:mb-2 [shape-outside:circle(50%)] [shape-margin:0.875rem] sm:[shape-margin:1rem] pt-1"
                  >
                    <AnimalPortrait
                      animal={narrator}
                      className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 border-3 sm:border-4"
                    />
                  </div>
                )}

                {showListenerAvatar && (
                  <div
                    data-speaker-avatar="listener"
                    className="float-right ml-3.5 mb-1.5 sm:ml-4 sm:mb-2 [shape-outside:circle(50%)] [shape-margin:0.875rem] sm:[shape-margin:1rem] pt-0.5"
                  >
                    <AnimalPortrait
                      animal={listener}
                      className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 border-3 sm:border-4"
                    />
                  </div>
                )}

                <p>
                  {activeTask
                    ? tokenizeStoryParagraph(turn.text, turn.index).map((token) => {
                        if (!token.isWord) {
                          return <React.Fragment key={token.key}>{token.text}</React.Fragment>;
                        }
                        const wordMatchIds = activeTask.wordKeysWithMatch[token.key] ?? [];
                        const isWrong = wrongWordKey === token.key;
                        const isFamily = activeTask.kind === 'family';
                        const allInWordFound =
                          wordMatchIds.length > 0 &&
                          wordMatchIds.every((id) => foundOccurrenceIds.has(id));
                        const anyInWordRevealed =
                          revealRemaining &&
                          wordMatchIds.some((id) => !foundOccurrenceIds.has(id));

                        const wordClassName = isWrong
                          ? 'inline cursor-pointer rounded-md bg-[#FCEEE9] text-[#A43E24] shadow-[0_0_0_1px_rgba(217,93,57,0.45)] animate-wiggle-soft transition-colors'
                          : isFamily && allInWordFound
                            ? 'inline cursor-pointer rounded-md bg-[#C8E6C9] text-[#1B4332] shadow-[0_0_0_2px_rgba(45,106,79,0.55)] transition-colors'
                            : isFamily && anyInWordRevealed
                              ? 'inline cursor-pointer animate-story-hint-rainbow'
                              : 'inline cursor-pointer rounded-md hover:bg-[#FDF0D5]/75 active:bg-[#FCEACA] transition-colors';

                        const wordStyle =
                          !isWrong && isFamily && !allInWordFound && anyInWordRevealed
                            ? getRainbowHintStyle(`${activeTask.id}:${token.key}`)
                            : undefined;

                        const renderWordContent = () => {
                          if (isFamily || wordMatchIds.length === 0) {
                            return token.text;
                          }
                          const paraOccs = activeTask.occurrencesByParagraph[turn.index] ?? [];
                          const wordOccs: StoryTextOccurrence[] = paraOccs.filter(
                            (o) => o.wordKey === token.key
                          );
                          if (wordOccs.length === 0) return token.text;

                          const parts: React.ReactNode[] = [];
                          let cursor = token.start;
                          for (const occ of wordOccs) {
                            if (occ.start > cursor) {
                              parts.push(
                                <React.Fragment key={`${occ.id}-pre`}>
                                  {turn.text.slice(cursor, occ.start)}
                                </React.Fragment>
                              );
                            }
                            const isFound = foundOccurrenceIds.has(occ.id);
                            const slice = turn.text.slice(occ.start, occ.end);
                            if (isFound) {
                              parts.push(
                                <mark
                                  key={occ.id}
                                  data-testid="story-found-mark"
                                  className="bg-[#F7C234]/85 text-[#3B281E] rounded-sm shadow-[0_0_0_1px_rgba(217,138,11,0.65)]"
                                >
                                  {slice}
                                </mark>
                              );
                            } else if (revealRemaining) {
                              parts.push(
                                <span
                                  key={occ.id}
                                  data-testid="story-hint-mark"
                                  style={getRainbowHintStyle(`${activeTask.id}:${occ.id}`)}
                                  className="animate-story-hint-rainbow"
                                >
                                  {slice}
                                </span>
                              );
                            } else {
                              parts.push(
                                <React.Fragment key={occ.id}>{slice}</React.Fragment>
                              );
                            }
                            cursor = occ.end;
                          }
                          if (cursor < token.end) {
                            parts.push(
                              <React.Fragment key={`${token.key}-tail`}>
                                {turn.text.slice(cursor, token.end)}
                              </React.Fragment>
                            );
                          }
                          return parts;
                        };

                        return (
                          <span
                            key={token.key}
                            role="button"
                            tabIndex={0}
                            data-testid="story-task-word"
                            data-has-match={wordMatchIds.length > 0 ? 'true' : 'false'}
                            data-word-found={allInWordFound ? 'true' : 'false'}
                            data-story-hint-word={
                              !isWrong && isFamily && !allInWordFound && anyInWordRevealed
                                ? 'true'
                                : undefined
                            }
                            onClick={() => handleWordTap(token.key)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleWordTap(token.key);
                              }
                            }}
                            style={wordStyle}
                            className={wordClassName}
                          >
                            {renderWordContent()}
                          </span>
                        );
                      })
                    : turn.text}
                </p>
                </div>
                {isLastParagraph && <StoryIllustrationFrame storyId={story.id} />}
              </React.Fragment>
            );
          })}
        </div>

        <footer
          data-testid="story-reader-footer"
          className="pt-8 mt-2 border-t border-[#3B281E]/15 flex flex-col gap-4"
        >
          <div className="flex items-center w-full min-w-0">
            <label
              data-testid="story-complete-label"
              className={`flex-1 min-w-0 flex items-center gap-3 px-4 py-3 rounded-2xl border-2 cursor-pointer transition-colors min-h-[3.25rem] ${
                isRead
                  ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#1B4332]'
                  : 'bg-white hover:bg-[#FDF4E3] border-[#3B281E]/25 text-[#3B281E]'
              }`}
            >
              <input
                type="checkbox"
                data-testid="story-complete-checkbox"
                checked={isRead}
                onChange={handleCheckboxChange}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`w-7 h-7 shrink-0 rounded-lg border-2 flex items-center justify-center transition-colors ${
                  isRead
                    ? 'bg-[#2D6A4F] border-[#1B4332] text-white'
                    : 'bg-[#FFF9EE] border-[#3B281E]/40 text-transparent'
                }`}
              >
                <Check className="w-5 h-5 stroke-[3]" />
              </span>
              <span className="flex flex-col min-w-0">
                <span className="text-base font-extrabold leading-snug">
                  Ми дочитали цю історію {narrator.genitiveName} до кінця
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#5D473A]">
                  {isRead
                    ? 'Історія збережена у скарбничці!'
                    : 'Позначте, щоб додати до колекції у скарбничці'}
                </span>
              </span>
            </label>
          </div>

          <button
            type="button"
            data-testid="story-reader-return-btn"
            onClick={handleClose}
            className="w-full sm:w-auto sm:self-end flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-xl border-b-4 border-[#1B4332] shadow-md transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>{returnFullLabel}</span>
          </button>
        </footer>
      </article>

      {/* Left-Edge Optional Reading Task Buttons + Slide-Out Drawer Overlay */}
      <div
        data-testid="story-task-dock"
        className="fixed left-0 top-[4.5rem] sm:top-1/2 sm:-translate-y-1/2 z-[95] flex items-start sm:items-center pointer-events-none"
      >
        {/* Slide-Out Task Drawer Overlay */}
        {drawerOpen && activeTask && activeKind && (
          <aside
            data-testid="story-task-drawer"
            aria-label="Завдання до історії"
            className="pointer-events-auto w-[min(16.5rem,calc(100vw-4.75rem))] sm:w-[17.5rem] rounded-r-2xl bg-[#FFF9EE]/98 backdrop-blur-sm border-y-3 border-r-3 border-[#3B281E]/25 shadow-2xl p-4 flex flex-col gap-3 animate-pop-celebrate"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#6E5849] leading-tight">
                  {activeTask.kind === 'letter'
                    ? 'Знайди всі літери'
                    : activeTask.kind === 'combo'
                      ? 'Знайди всі поєднання'
                      : 'Знайди однокореневі'}
                </div>
                <div className="text-[0.7rem] font-bold text-[#6E5849]/90 leading-snug mt-0.5">
                  {activeTask.kind === 'family'
                    ? 'Натискай на споріднені слова в тексті'
                    : 'Натискай на слова, де воно є'}
                </div>
              </div>

              <button
                type="button"
                data-testid="story-task-close"
                aria-label="Закрити панель і зняти підсвітку"
                onClick={handleClearTask}
                className="w-8 h-8 shrink-0 rounded-xl bg-white hover:bg-[#FCEEE9] border border-[#3B281E]/20 flex items-center justify-center text-[#3B281E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Target display tile */}
            <div
              data-testid="story-task-target"
              className={`rounded-2xl border-2 px-4 py-3 flex flex-col items-center justify-center text-center ${
                activeTask.kind === 'letter'
                  ? 'bg-[#FDF4E3] border-[#E9961A]'
                  : activeTask.kind === 'combo'
                    ? 'bg-[#EEF6E6] border-[#2D6A4F]'
                    : 'bg-[#FCEEE9] border-[#D95D39]'
              }`}
            >
              <span
                className={`font-display font-extrabold tracking-wide leading-none ${
                  activeTask.kind === 'family'
                    ? 'text-2xl sm:text-3xl text-[#9B3B21]'
                    : activeTask.kind === 'combo'
                      ? 'text-3xl sm:text-4xl text-[#1B4332]'
                      : 'text-4xl sm:text-5xl text-[#3B281E]'
                }`}
              >
                {activeTask.targetDisplay}
              </span>
            </div>

            {/* Progress counter & bar */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span className={taskComplete ? 'text-[#2D6A4F]' : 'text-[#5D473A]'}>
                  {taskComplete ? 'Ура! Усе знайдено!' : 'Знайдено'}
                </span>
                <span
                  data-testid="story-task-progress"
                  className="font-display text-base font-bold text-[#3B281E] tabular-nums"
                >
                  {foundCount} / {activeTask.totalCount}
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#EFE5D2] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    taskComplete ? 'bg-[#2D6A4F]' : 'bg-[#E9961A]'
                  }`}
                  style={{
                    width: `${
                      activeTask.totalCount > 0
                        ? Math.round((foundCount / activeTask.totalCount) * 100)
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                data-testid="story-task-reroll"
                onClick={handleRerollTask}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#FDF4E3] border-2 border-[#3B281E]/20 text-[#3B281E] font-extrabold text-xs sm:text-sm cursor-pointer"
              >
                <RefreshCw className="w-4 h-4 text-[#C97B1A]" />
                <span>Інше</span>
              </button>

              {!taskComplete && (
                <button
                  type="button"
                  data-testid="story-task-reveal"
                  aria-pressed={revealRemaining}
                  onClick={() => {
                    soundEngine.playPop();
                    setRevealByKind((prev) => ({
                      ...prev,
                      [activeKind]: !prev[activeKind],
                    }));
                  }}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border-2 font-extrabold text-xs sm:text-sm cursor-pointer transition-colors ${
                    revealRemaining
                      ? 'bg-[#FFF0C2] border-[#E9961A] text-[#8F5306]'
                      : 'bg-white hover:bg-[#FDF4E3] border-[#3B281E]/20 text-[#5D473A]'
                  }`}
                >
                  {revealRemaining ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                  <span>Підказка</span>
                </button>
              )}
            </div>

            <button
              type="button"
              data-testid="story-task-collapse"
              onClick={() => {
                soundEngine.playPop();
                setDrawerOpen(false);
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-lg border-b-3 border-[#1B4332] shadow-sm transition-colors cursor-pointer"
            >
              Я знайду
            </button>
          </aside>
        )}

        {/* Vertical handle tabs protruding rightward from the left edge */}
        <div className="pointer-events-auto flex flex-col items-start gap-1.5 -ml-[2px] relative z-10">
          {(
            [
              {
                kind: 'letter' as const,
                ariaPrefix: 'Завдання: знайти літеру',
                activeClass: 'bg-[#F7C234] border-[#C97B1A] text-[#3B281E]',
                idleClass: 'bg-[#FDF4E3] hover:bg-[#FCEACA] border-[#E9961A]/60 text-[#9A5B0A]',
              },
              {
                kind: 'combo' as const,
                ariaPrefix: 'Завдання: знайти буквосполучення',
                activeClass: 'bg-[#2D6A4F] border-[#1B4332] text-white',
                idleClass: 'bg-[#EEF6E6] hover:bg-[#E1EED4] border-[#2D6A4F]/50 text-[#1B4332]',
              },
              {
                kind: 'family' as const,
                ariaPrefix: 'Завдання: знайти однокореневі слова',
                activeClass: 'bg-[#D95D39] border-[#A43E24] text-white',
                idleClass: 'bg-[#FCEEE9] hover:bg-[#F7DDD3] border-[#D95D39]/55 text-[#9B3B21]',
              },
            ] as const
          ).map((tab) => {
            const task = tasksByKind[tab.kind];
            if (!task) return null;
            const isSelected = activeKind === tab.kind;
            const remainingCount = Math.max(0, task.totalCount - foundByKind[tab.kind].size);
            const showCollapsedCount = !drawerOpen && isSelected;
            return (
              <button
                key={tab.kind}
                type="button"
                data-testid={`story-task-btn-${tab.kind}`}
                aria-pressed={isSelected}
                aria-label={
                  showCollapsedCount
                    ? `${tab.ariaPrefix} ${task.targetDisplay}${
                        remainingCount > 0
                          ? `, залишилося ${remainingCount}`
                          : ', усе знайдено'
                      }`
                    : `${tab.ariaPrefix} ${task.targetDisplay}`
                }
                onClick={() => startOrSelectTaskKind(tab.kind)}
                className={`flex items-center justify-center gap-1.5 rounded-r-xl sm:rounded-r-2xl border-2 border-l-0 shadow-md transition-all cursor-pointer whitespace-nowrap ${
                  drawerOpen
                    ? 'px-2.5 py-2 sm:px-3 sm:py-2.5 min-w-[2.6rem] sm:min-w-[3rem]'
                    : activeKind !== null
                      ? isSelected
                        ? 'px-2 py-1.5 min-w-[2.6rem] sm:w-auto sm:h-auto sm:px-3 sm:py-2 sm:min-w-[3rem]'
                        : 'w-3.5 h-11 sm:w-auto sm:h-auto sm:px-3 sm:py-2.5 sm:min-w-[3rem]'
                      : 'w-3.5 h-11 sm:w-7 sm:h-12'
                } ${isSelected ? tab.activeClass : tab.idleClass}`}
              >
                <span
                  className={`${
                    drawerOpen || showCollapsedCount
                      ? 'inline'
                      : activeKind !== null
                        ? 'hidden sm:inline'
                        : 'hidden'
                  } font-display font-extrabold leading-none ${
                    tab.kind === 'family'
                      ? 'text-xs sm:text-sm'
                      : tab.kind === 'combo'
                        ? 'text-sm sm:text-base'
                        : 'text-base sm:text-lg'
                  }`}
                >
                  {task.targetDisplay}
                </span>
                {showCollapsedCount && (
                  <span
                    data-testid="story-task-remaining-badge"
                    className={`inline-flex items-center justify-center font-display font-extrabold leading-none tabular-nums rounded-md text-xs sm:text-sm px-1.5 py-0.5 min-w-[1.25rem] sm:min-w-[1.35rem] ${
                      tab.kind === 'letter'
                        ? 'bg-[#3B281E]/12 text-[#3B281E]'
                        : 'bg-white/25 text-white'
                    }`}
                  >
                    {remainingCount > 0 ? (
                      remainingCount
                    ) : (
                      <Check className="w-3.5 h-3.5 stroke-[3]" aria-hidden="true" />
                    )}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(readerModal, document.body);
  }
  return readerModal;
}
