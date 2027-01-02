import React from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, Sparkles, X } from 'lucide-react';
import { getAnimalById } from '../game/data';
import type { IntroductionEvent } from '../game/introductions';
import { useBackHandler } from '../utils/backNavigation';
import { musicPreviewEngine } from '../utils/musicPreviewSynth';
import { soundEngine } from '../utils/sound';
import { useLongPressZoom } from './ImageZoomModal';
import { AnimalPortrait } from './StoryIcons';

interface IntroductionModalProps {
  event: IntroductionEvent;
  variant?: 'visit_exit' | 'meadow_return';
  onContinue: () => void;
}

function MeetingSceneImage({
  imageUrl,
  title,
  subtitle,
}: {
  imageUrl: string;
  title: string;
  subtitle: string;
}) {
  const zoomProps = useLongPressZoom({
    title,
    subtitle,
    imageUrl,
    alt: title,
    softBgHex: '#FFF9EE',
    isLarge: true,
  });

  return (
    <figure className="w-full pt-2 flex flex-col gap-2">
      <div
        {...zoomProps}
        data-zoomable="true"
        data-testid="introduction-scene-image"
        className="w-full rounded-3xl overflow-hidden bg-[#F5ECDA] border-2 border-[#3B281E]/15 shadow-sm aspect-[4/3] flex items-center justify-center cursor-pointer select-none touch-callout-none"
      >
        <img
          src={imageUrl}
          alt={title}
          draggable={false}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover select-none pointer-events-none"
        />
      </div>
      <figcaption className="text-center text-sm font-bold text-[#6E5849]">
        {subtitle}
      </figcaption>
    </figure>
  );
}

export function IntroductionModal({
  event,
  variant = 'visit_exit',
  onContinue,
}: IntroductionModalProps) {
  const animalA = getAnimalById(event.animalAId);
  const animalB = getAnimalById(event.animalBId);
  const animalC = event.listenerAnimalId ? getAnimalById(event.listenerAnimalId) : null;
  const isRecommendation = event.kind === 'recommendation';

  const handleClose = React.useCallback(() => {
    soundEngine.playPop();
    onContinue();
  }, [onContinue]);

  useBackHandler(true, handleClose);

  React.useEffect(() => {
    musicPreviewEngine.playCue('new_friend_unlock', 'Нове знайомство', {
      volume: 0.56,
      priority: 3,
    });
  }, [event.id]);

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

  const badgeLabel =
    event.kind === 'opening'
      ? 'Початок пригод'
      : event.kind === 'nature_meeting'
        ? 'Перша зустріч на природі'
        : 'Рекомендація від друга';

  const topBarLabel = isRecommendation
    ? `${animalA.shortName} · знайомство: ${animalB.shortName}`
    : `${animalA.shortName} і ${animalB.shortName}`;

  const shortReturnLabel = event.kind === 'opening' ? 'На галявину' : 'Далі';
  const ctaLabel =
    event.kind === 'opening'
      ? 'Вийти на галявину!'
      : 'Чудово! До нових зустрічей!';

  const recommendationText =
    variant === 'meadow_return' && event.recommendationMeadowText
      ? event.recommendationMeadowText
      : (event.lines[0]?.text ?? '');

  const newFriendZoomProps = useLongPressZoom({
    title: animalB.name,
    subtitle: `Хатинка «${animalB.houseName}»`,
    imageUrl: animalB.imageUrl,
    alt: animalB.name,
    softBgHex: '#FFF9EE',
    isLarge: true,
  });

  if (isRecommendation) {
    const recommendationModal = (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="introduction-modal-title"
        data-testid="introduction-modal"
        data-intro-kind="recommendation"
        data-intro-variant={variant}
        data-intro-pair={event.pairKey}
        data-app-owned="true"
        className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6 bg-[#2C1E16]/55 backdrop-blur-[2px] overflow-y-auto"
        onClick={(e) => {
          if (e.target === e.currentTarget) handleClose();
        }}
      >
        <div className="relative w-full max-w-xl rounded-3xl bg-[#FFF9EE] border-4 border-[#3B281E]/18 shadow-2xl p-6 sm:p-8 flex flex-col gap-6 text-[#3B281E] text-left animate-hop-in my-auto">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Закрити знайомство"
            data-testid="introduction-close-btn"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-[#F5ECD9] hover:bg-[#EAE0CA] border border-[#3B281E]/15 text-[#5D473A] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <h2
            id="introduction-modal-title"
            className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E] pr-10 leading-tight"
          >
            {event.title}
          </h2>

          <div
            data-testid="introduction-recommendation-monologue"
            className="flow-root rounded-2xl bg-[#F5ECD9]/70 border border-[#3B281E]/12 px-4 sm:px-5 py-4 sm:py-5 text-[1.1875rem] sm:text-[1.3125rem] leading-[1.65] font-semibold text-[#3B281E]"
          >
            <div
              data-speaker-avatar="a"
              className="float-left mr-3.5 mb-1.5 sm:mr-4 sm:mb-2 [shape-outside:circle(50%)] [shape-margin:0.875rem] pt-0.5"
            >
              <AnimalPortrait
                animal={animalA}
                className="w-18 h-18 sm:w-22 sm:h-22 border-3 sm:border-4 border-white shadow-sm"
              />
            </div>
            <p>— {recommendationText}</p>
          </div>

          <div className="flex flex-col items-center gap-2.5 pt-1">
            <div
              {...newFriendZoomProps}
              data-zoomable="true"
              data-testid="recommendation-new-friend-image"
              className="rounded-full p-1.5 bg-white border-4 border-[#2D6A4F]/30 shadow-lg cursor-pointer select-none touch-callout-none"
            >
              <AnimalPortrait
                animal={animalB}
                className="w-36 h-36 sm:w-44 sm:h-44 border-0"
              />
            </div>
            <div className="text-center">
              <div className="font-display text-2xl font-bold text-[#2D6A4F]">
                {animalB.name}
              </div>
              <div className="text-sm sm:text-base font-bold text-[#6E5849]">
                Хатинка «{animalB.houseName}»
              </div>
            </div>
          </div>

          <div className="flex justify-center pt-1">
            <button
              type="button"
              data-testid="introduction-continue-btn"
              onClick={handleClose}
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-xl border-b-4 border-[#1B4332] shadow-md transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-5 h-5" />
              <span>Познайомилися!</span>
            </button>
          </div>
        </div>
      </div>
    );

    if (typeof document !== 'undefined') {
      return createPortal(recommendationModal, document.body);
    }
    return recommendationModal;
  }

  const reader = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="introduction-modal-title"
      data-testid="introduction-modal"
      data-intro-kind={event.kind}
      data-intro-pair={event.pairKey}
      data-app-owned="true"
      className="fixed inset-0 z-[90] overflow-y-auto bg-[#FFF9EE] text-[#3B281E] text-left"
    >
      {/* Top Book Utility Bar — matching StoryReaderModal */}
      <div className="sticky top-0 z-10 bg-[#FFF9EE] border-b border-[#3B281E]/12">
        <div className="w-full max-w-3xl mx-auto px-5 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="min-w-0 text-sm sm:text-base font-extrabold text-[#5D473A] truncate">
            {topBarLabel}
            <span className="hidden lg:inline"> · {event.locationLabel}</span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleClose}
              aria-label="Закрити знайомство"
              data-testid="introduction-close-btn"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F7EFE0] border-2 border-[#3B281E]/25 text-[#3B281E] font-extrabold text-sm sm:text-base whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#2D6A4F]" />
              <span>{shortReturnLabel}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Full-Screen Storybook Reading Sheet — matching StoryReaderModal */}
      <article className="w-full max-w-3xl mx-auto px-5 sm:px-8 py-7 sm:py-11 flex flex-col gap-7">
        <div className="flex flex-col gap-3 pb-6 border-b border-[#3B281E]/15">
          <div className="text-sm sm:text-base font-extrabold text-[#6E5849]">
            {badgeLabel} · {event.locationLabel}
          </div>

          <h1
            id="introduction-modal-title"
            className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-[#3B281E] leading-tight text-balance"
          >
            {event.title}
          </h1>

          <div className="text-base sm:text-lg font-bold text-[#5D473A]">
            {isRecommendation
              ? `${animalA.name} розповідає про нового сусіда`
              : `${animalA.name} та ${animalB.name}`}
          </div>
        </div>

        {/* Reading paragraphs — large font, upright prose, floated circular portraits with text wrap */}
        {(() => {
          const sceneVisual = event.imageUrl ? (
            <MeetingSceneImage
              imageUrl={event.imageUrl}
              title={event.title}
              subtitle={event.locationLabel}
            />
          ) : (
            <div className="w-full rounded-3xl border-2 border-[#3B281E]/12 bg-gradient-to-br from-[#EEF6E6] via-[#FFF9EE] to-[#FDF4E3] p-6 sm:p-8 flex items-center justify-center gap-6 sm:gap-10">
              <div className="flex flex-col items-center gap-2 min-w-0">
                <AnimalPortrait
                  animal={animalA}
                  className="w-24 h-24 sm:w-32 sm:h-32 shadow-md border-4 border-white"
                />
                <span className="text-sm sm:text-base font-extrabold text-[#5D473A] text-center">
                  {isRecommendation ? `${animalA.shortName} знайомить` : animalA.shortName}
                </span>
              </div>
              <span className="font-display text-3xl sm:text-4xl text-[#E9961A] font-bold shrink-0">
                →
              </span>
              <div className="flex flex-col items-center gap-2 min-w-0">
                <AnimalPortrait
                  animal={animalB}
                  className="w-24 h-24 sm:w-32 sm:h-32 shadow-md border-4 border-[#2D6A4F]"
                />
                <span className="text-sm sm:text-base font-extrabold text-[#2D6A4F] text-center">
                  {animalB.name}
                </span>
              </div>
            </div>
          );

          const hasOpeningNarrator = event.lines[0]?.speaker === 'narrator';

          return (
            <div
              data-testid="introduction-paragraphs"
              className="flex flex-col gap-5 sm:gap-6 text-[1.25rem] sm:text-[1.4375rem] lg:text-[1.5625rem] leading-[1.76] font-semibold text-[#3B281E] select-text"
            >
              {!hasOpeningNarrator && sceneVisual}

              {event.lines.map((line, idx) => {
                const prevSpeaker = idx > 0 ? event.lines[idx - 1].speaker : null;
                const isFirstInSequence = line.speaker !== prevSpeaker;

                if (line.speaker === 'narrator') {
                  return (
                    <React.Fragment key={idx}>
                      <p data-testid="introduction-narrator-line">
                        {line.text}
                      </p>
                      {hasOpeningNarrator && idx === 0 && sceneVisual}
                    </React.Fragment>
                  );
                }

                if (line.speaker === 'a') {
                  return (
                    <div
                      key={idx}
                      data-testid="introduction-dialogue-row"
                      data-speaker-role="a"
                      className="flow-root"
                    >
                      {isFirstInSequence && (
                        <div
                          data-speaker-avatar="a"
                          className="float-left mr-3.5 mb-1.5 sm:mr-4 sm:mb-2 [shape-outside:circle(50%)] [shape-margin:0.875rem] sm:[shape-margin:1rem] pt-1"
                        >
                          <AnimalPortrait
                            animal={animalA}
                            className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 border-3 sm:border-4"
                          />
                        </div>
                      )}
                      <p>— {line.text}</p>
                    </div>
                  );
                }

                if (line.speaker === 'c' && animalC) {
                  return (
                    <div
                      key={idx}
                      data-testid="introduction-dialogue-row"
                      data-speaker-role="c"
                      className="flow-root rounded-2xl bg-[#EEF6E6]/75 border border-[#2D6A4F]/15 px-4 sm:px-5 py-3.5 sm:py-4"
                    >
                      {isFirstInSequence && (
                        <div
                          data-speaker-avatar="c"
                          className="float-left mr-3.5 mb-1.5 sm:mr-4 sm:mb-2 [shape-outside:circle(50%)] [shape-margin:0.875rem] sm:[shape-margin:1rem] pt-0.5"
                        >
                          <AnimalPortrait
                            animal={animalC}
                            className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 border-3 sm:border-4"
                          />
                        </div>
                      )}
                      <p>— {line.text}</p>
                    </div>
                  );
                }

                return (
                  <div
                    key={idx}
                    data-testid="introduction-dialogue-row"
                    data-speaker-role="b"
                    className="flow-root rounded-2xl bg-[#F5ECD9]/75 border border-[#3B281E]/12 px-4 sm:px-5 py-3.5 sm:py-4"
                  >
                    {isFirstInSequence && (
                      <div
                        data-speaker-avatar="b"
                        className="float-right ml-3.5 mb-1.5 sm:ml-4 sm:mb-2 [shape-outside:circle(50%)] [shape-margin:0.875rem] sm:[shape-margin:1rem] pt-0.5"
                      >
                        <AnimalPortrait
                          animal={animalB}
                          className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 border-3 sm:border-4"
                        />
                      </div>
                    )}
                    <p>— {line.text}</p>
                  </div>
                );
              })}
            </div>
          );
        })()}

        {/* Footer CTA — matching StoryReaderModal */}
        <footer className="pt-8 mt-2 border-t border-[#3B281E]/15 flex flex-col sm:flex-row sm:justify-end">
          <button
            type="button"
            data-testid="introduction-continue-btn"
            onClick={handleClose}
            className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-xl border-b-4 border-[#1B4332] shadow-md transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer whitespace-nowrap"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </footer>
      </article>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(reader, document.body);
  }
  return reader;
}
