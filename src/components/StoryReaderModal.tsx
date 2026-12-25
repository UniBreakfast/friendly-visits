import React from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, BookOpen, Check, X } from 'lucide-react';
import { AnimalCharacter, getAnimalById } from '../game/data';
import {
  AnimalStory,
  STORY_CATEGORY_LABELS,
  getOrderedStoriesForVisitChooser,
  getStoryParagraphTurns,
} from '../game/stories';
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
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [handleClose]);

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
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-reader-title"
      data-testid="story-reader-modal"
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

                <p>{turn.text}</p>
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
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(readerModal, document.body);
  }
  return readerModal;
}
