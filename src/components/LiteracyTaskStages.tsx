import React from 'react';
import { ArrowRight, Check, Hand, Minus, Volume2 } from 'lucide-react';
import { getAnimalById } from '../game/data';
import {
  HearLetterChallenge,
  LetterCaseChallenge,
  MissingLetterChallenge,
  ReadMatchChallenge,
  SoundKind,
  SyllableCountChallenge,
  VowelConsonantChallenge,
  WordAnagramChallenge,
  getSpecimenFontClass,
} from '../game/literacyTasks';
import { soundEngine, spokenLetterLabel } from '../utils/sound';
import { BalancedChoiceGrid, TaskChoiceDivider } from './ChoiceLayout';
import { useLongPressZoom } from './ImageZoomModal';
import { AnimalPortrait, TreatSvg } from './StoryIcons';

function ZoomableWordPicture({
  imageUrl,
  alt,
  title,
  className = 'w-32 h-32 sm:w-36 sm:h-36 object-contain rounded-2xl mix-blend-multiply select-none',
}: {
  imageUrl: string;
  alt: string;
  title: string;
  className?: string;
}) {
  const zoomProps = useLongPressZoom({
    title,
    imageUrl,
    alt,
    softBgHex: '#FFFFFF',
  });
  return (
    <div
      data-zoomable="true"
      aria-label={`Збільшити: ${alt}`}
      {...zoomProps}
      className="cursor-zoom-in flex items-center justify-center touch-manipulation"
    >
      <img
        src={imageUrl}
        alt={alt}
        draggable={false}
        referrerPolicy="no-referrer"
        className={className}
      />
    </div>
  );
}

function ReadMatchOptionCard({
  opt,
  done,
  isWiggling,
  onChoose,
}: {
  opt: ReadMatchChallenge['options'][number];
  done: boolean;
  isWiggling: boolean;
  onChoose: () => void;
}) {
  const isCorrect = done && opt.isTarget;
  const zoomProps = useLongPressZoom(
    {
      title: done ? opt.word : 'Розглянь картинку',
      imageUrl: opt.imageUrl,
      alt: done ? opt.word : 'Варіант картинки',
      softBgHex: '#FFFFFF',
    },
    { disableShortTap: true }
  );
  return (
    <button
      type="button"
      data-testid={`read-match-option-${opt.id}`}
      data-target={opt.isTarget ? 'true' : 'false'}
      data-zoomable="true"
      disabled={done}
      {...zoomProps}
      onClick={onChoose}
      className={`rounded-3xl border-3 border-b-5 p-3.5 min-h-[9.5rem] flex flex-col items-center justify-center gap-2 transition-transform shadow-sm ${
        isCorrect
          ? 'bg-[#EEF6E6] border-[#2D6A4F] scale-[1.03]'
          : isWiggling
            ? 'bg-[#FCEEE9] border-[#D95D39] animate-wiggle-soft cursor-pointer'
            : done
              ? 'bg-white border-[#3B281E]/18 opacity-65 cursor-default'
              : 'bg-white hover:bg-[#FDF4E3] border-[#3B281E]/22 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer'
      }`}
    >
      <img
        src={opt.imageUrl}
        alt={done ? opt.word : 'Варіант картинки'}
        draggable={false}
        referrerPolicy="no-referrer"
        className="w-24 h-24 sm:w-28 sm:h-28 object-contain rounded-2xl mix-blend-multiply select-none pointer-events-none"
      />
      {done && opt.isTarget && (
        <span className="font-display text-base sm:text-lg font-bold text-[#2D6A4F]">
          {opt.word}
        </span>
      )}
    </button>
  );
}

function HearLetterWordOptionCard({
  opt,
  done,
  isWiggling,
  onChoose,
}: {
  opt: HearLetterChallenge['options'][number];
  done: boolean;
  isWiggling: boolean;
  onChoose: () => void;
}) {
  const isCorrect = done && opt.isTarget;
  const zoomProps = useLongPressZoom(
    {
      title: done ? opt.label : 'Розглянь картинку',
      imageUrl: opt.imageUrl,
      alt: done ? opt.label : 'Варіант картинки',
      softBgHex: '#FFFFFF',
    },
    { disableShortTap: true }
  );
  return (
    <button
      type="button"
      data-testid={`hear-letter-option-${opt.id}`}
      data-target={opt.isTarget ? 'true' : 'false'}
      data-zoomable={opt.imageUrl ? 'true' : undefined}
      disabled={done}
      {...(opt.imageUrl ? zoomProps : {})}
      onClick={onChoose}
      className={`rounded-3xl border-3 border-b-5 p-3.5 min-h-[9.5rem] flex flex-col items-center justify-center gap-2 transition-transform shadow-sm ${
        isCorrect
          ? 'bg-[#EEF6E6] border-[#2D6A4F] scale-[1.03]'
          : isWiggling
            ? 'bg-[#FCEEE9] border-[#D95D39] animate-wiggle-soft cursor-pointer'
            : done
              ? 'bg-white border-[#3B281E]/18 opacity-65 cursor-default'
              : 'bg-white hover:bg-[#FDF4E3] border-[#3B281E]/22 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer'
      }`}
    >
      {opt.imageUrl && (
        <img
          src={opt.imageUrl}
          alt={done ? opt.label : 'Варіант картинки'}
          draggable={false}
          referrerPolicy="no-referrer"
          className="w-24 h-24 sm:w-28 sm:h-28 object-contain rounded-2xl mix-blend-multiply select-none pointer-events-none"
        />
      )}
      {done && opt.isTarget && (
        <span className="font-display text-base sm:text-lg font-bold text-[#2D6A4F]">
          {opt.label}
        </span>
      )}
    </button>
  );
}

interface CommonStageProps {
  done: boolean;
  feedback: string;
  feedbackTone: 'good' | 'hint';
  wiggleKey: string | null;
  onNext: () => void;
}

/* ============================================================================
 * A3. «Порахуй склади» (вибір числа / плесни в долоні)
 * ============================================================================ */

interface SyllableCountStageProps extends CommonStageProps {
  challenge: SyllableCountChallenge;
  clapCount: number;
  onChooseNumber: (count: number) => void;
  onClap: () => void;
  onUndoClap: () => void;
  onCheckClaps: () => void;
}

export function SyllableCountStage({
  challenge,
  clapCount,
  done,
  feedback,
  feedbackTone,
  wiggleKey,
  onChooseNumber,
  onClap,
  onUndoClap,
  onCheckClaps,
  onNext,
}: SyllableCountStageProps) {
  const animal = challenge.theme === 'animal' && challenge.animalId
    ? getAnimalById(challenge.animalId)
    : null;

  const title =
    challenge.mode === 'clap' ? 'Плесни за кількістю складів!' : 'Скільки складів у слові?';
  const subtitle =
    challenge.mode === 'clap'
      ? 'Промов слово повільно й плесни на кожен склад.'
      : 'Промов слово повільно та обери потрібне число.';

  return (
    <section
      data-testid="syllable-count-stage"
      className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/25 p-5 sm:p-7 shadow-md animate-hop-in flex flex-col items-center text-center gap-5"
    >
      <div className="flex flex-col items-center gap-1.5">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">{title}</h2>
        <p className="text-sm sm:text-base font-bold text-[#5D473A] max-w-xl">{subtitle}</p>
      </div>

      {/* Word visual & listen button */}
      <div className="rounded-3xl bg-white border-3 border-[#3B281E]/18 px-6 py-4 flex flex-col items-center gap-3 shadow-xs">
        <div className="w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center">
          {challenge.theme === 'alphabet' && challenge.imageUrl ? (
            <ZoomableWordPicture
              imageUrl={challenge.imageUrl}
              alt={challenge.word}
              title={challenge.word}
              className="w-full h-full object-contain rounded-2xl mix-blend-multiply select-none"
            />
          ) : animal ? (
            <AnimalPortrait animal={animal} className="w-28 h-28 sm:w-32 sm:h-32" />
          ) : challenge.treatId ? (
            <TreatSvg visual={challenge.treatId} className="w-24 h-24 sm:w-28 sm:h-28" />
          ) : null}
        </div>

        <div className="flex items-center gap-2.5">
          {done ? (
            <div className="flex flex-wrap items-center justify-center gap-1.5" data-testid="syllable-breakdown">
              {challenge.syllables.map((syl, idx) => (
                <React.Fragment key={`${syl}-${idx}`}>
                  <span className="px-3 py-1 rounded-xl bg-[#EEF6E6] border-2 border-[#2D6A4F] font-display text-xl sm:text-2xl font-bold text-[#2D6A4F]">
                    {syl}
                  </span>
                  {idx < challenge.syllables.length - 1 && (
                    <span className="font-display text-xl font-bold text-[#9A5B0B]">·</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          ) : (
            <span className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">
              {challenge.word}
            </span>
          )}

          {!done && (
            <button
              type="button"
              data-testid="syllable-count-listen"
              onClick={() => soundEngine.speakUk([challenge.word])}
              aria-label={`Послухати слово: ${challenge.word}`}
              className="w-10 h-10 rounded-full bg-[#FDF4E3] hover:bg-[#FCEACA] border-2 border-[#E9961A]/50 flex items-center justify-center text-[#2D6A4F] cursor-pointer shrink-0"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      <TaskChoiceDivider />

      {/* Mode 1: choose number */}
      {challenge.mode === 'choose_number' ? (
        <BalancedChoiceGrid
          items={challenge.choices}
          getKey={(num) => num}
          gapClass="gap-3 sm:gap-3.5"
          renderItem={(num) => {
            const isCorrect = done && num === challenge.syllableCount;
            const isWiggling = wiggleKey === `sylcount-${num}`;
            return (
              <button
                type="button"
                data-testid={`syllable-count-choice-${num}`}
                disabled={done}
                onClick={() => onChooseNumber(num)}
                className={`w-18 h-18 sm:w-20 sm:h-20 rounded-2xl border-3 border-b-5 font-display text-3xl sm:text-4xl font-bold transition-transform tabular-nums ${
                  isCorrect
                    ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#2D6A4F] scale-105'
                    : isWiggling
                      ? 'bg-[#FCEEE9] border-[#D95D39] text-[#9B3418] animate-wiggle-soft cursor-pointer'
                      : done
                        ? 'bg-white border-[#3B281E]/18 text-[#8A7567] opacity-60'
                        : 'bg-white hover:bg-[#FDF4E3] border-[#3B281E]/22 text-[#3B281E] hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer'
                }`}
              >
                {num}
              </button>
            );
          }}
        />
      ) : (
        /* Mode 2: clap button */
        <div className="flex flex-col items-center gap-4 w-full max-w-md">
          <div className="flex items-center justify-center gap-2 min-h-[2.75rem] flex-wrap">
            {clapCount === 0 ? (
              <span className="text-sm font-bold text-[#7A6454]">Натисни «Плесни!»</span>
            ) : (
              Array.from({ length: clapCount }, (_, idx) => (
                <span
                  key={idx}
                  data-testid="syllable-clap-dot"
                  className={`w-10 h-10 rounded-full border-2 flex items-center justify-center ${
                    done
                      ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#2D6A4F]'
                      : 'bg-[#FDF4E3] border-[#E9961A] text-[#C97B1A]'
                  }`}
                >
                  <Hand className="w-5 h-5" />
                </span>
              ))
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              data-testid="syllable-clap-btn"
              disabled={done || clapCount >= challenge.maxSyllables + 2}
              onClick={onClap}
              className={`px-7 py-3.5 rounded-2xl border-3 border-b-5 font-display text-xl font-bold flex items-center gap-2.5 transition-transform ${
                done
                  ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#2D6A4F]'
                  : wiggleKey === 'sylcount-clap'
                    ? 'bg-[#FCEEE9] border-[#D95D39] text-[#9B3418] animate-wiggle-soft cursor-pointer'
                    : 'bg-[#E9961A] hover:bg-[#D88712] border-[#B46E0B] text-white hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer'
              }`}
            >
              <Hand className="w-6 h-6" />
              Плесни! ({clapCount})
            </button>

            <button
              type="button"
              data-testid="syllable-clap-undo"
              disabled={done || clapCount === 0}
              onClick={onUndoClap}
              aria-label="Прибрати один плеск"
              className="w-12 h-12 rounded-2xl bg-white hover:bg-[#FDF4E3] border-2 border-[#3B281E]/22 flex items-center justify-center text-[#3B281E] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Minus className="w-5 h-5" />
            </button>
          </div>

          {!done && (
            <button
              type="button"
              data-testid="syllable-clap-check"
              disabled={clapCount === 0}
              onClick={onCheckClaps}
              className="px-7 py-3 rounded-2xl bg-[#2D6A4F] hover:bg-[#23533D] disabled:bg-[#2D6A4F]/40 text-white font-display text-lg font-bold flex items-center gap-2 border-b-4 border-[#1B4332] cursor-pointer disabled:cursor-not-allowed"
            >
              <Check className="w-5 h-5" />
              Перевірити!
            </button>
          )}
        </div>
      )}

      {feedback && (
        <p
          role="status"
          className={`text-base sm:text-lg font-bold ${
            feedbackTone === 'good' ? 'text-[#2D6A4F]' : 'text-[#9B3418]'
          }`}
        >
          {feedback}
        </p>
      )}

      {done && (
        <button
          type="button"
          onClick={onNext}
          className="px-7 py-3.5 rounded-2xl bg-[#2D6A4F] hover:bg-[#23533D] text-white font-display text-lg font-bold flex items-center gap-2 border-b-4 border-[#1B4332] cursor-pointer"
        >
          Далі
          <ArrowRight className="w-5 h-5" />
        </button>
      )}
    </section>
  );
}

/* ============================================================================
 * A6. «Склади слово з літер» (анаграма)
 * ============================================================================ */

interface WordAnagramStageProps extends CommonStageProps {
  challenge: WordAnagramChallenge;
  placedTileIds: readonly string[];
  onTapTile: (tileId: string) => void;
}

export function WordAnagramStage({
  challenge,
  placedTileIds,
  done,
  feedback,
  feedbackTone,
  wiggleKey,
  onTapTile,
  onNext,
}: WordAnagramStageProps) {
  const placedSet = new Set(placedTileIds);

  return (
    <section
      data-testid="word-anagram-stage"
      className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/25 p-5 sm:p-7 shadow-md animate-hop-in flex flex-col items-center text-center gap-5"
    >
      <div className="flex flex-col items-center gap-1.5">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">
          Склади слово з літер!
        </h2>
        <p className="text-sm sm:text-base font-bold text-[#5D473A] max-w-xl">
          Натискай на літери по порядку, щоб зібрати назву картинки.
        </p>
      </div>

      {/* Picture + audio hint */}
      <div className="relative rounded-3xl bg-white border-3 border-[#3B281E]/18 p-4 shadow-xs flex items-center justify-center">
        <ZoomableWordPicture
          imageUrl={challenge.imageUrl}
          alt={done ? challenge.word : 'Зображення слова'}
          title={done ? challenge.word : 'Що це за слово?'}
        />
        {!done && (
          <button
            type="button"
            data-testid="word-anagram-listen"
            onClick={() => soundEngine.speakUk([challenge.word])}
            aria-label="Послухати слово"
            className="absolute top-2.5 right-2.5 w-10 h-10 rounded-full bg-[#FDF4E3] hover:bg-[#FCEACA] border-2 border-[#E9961A]/50 flex items-center justify-center text-[#2D6A4F] cursor-pointer"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Target letter slots */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
        {challenge.letters.map((expectedLetter, idx) => {
          const isFilled = idx < placedTileIds.length;
          return (
            <div
              key={`${expectedLetter}-${idx}`}
              data-testid={`anagram-slot-${idx}`}
              className={`w-13 h-14 sm:w-15 sm:h-16 rounded-2xl border-3 flex items-center justify-center font-display text-2xl sm:text-3xl font-bold transition-colors ${
                isFilled
                  ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#2D6A4F]'
                  : 'bg-white border-dashed border-[#3B281E]/30 text-[#3B281E]/22'
              }`}
            >
              {isFilled ? expectedLetter : challenge.showHintOutline ? expectedLetter : ''}
            </div>
          );
        })}
      </div>

      <TaskChoiceDivider />

      {/* Shuffled letter tiles */}
      <BalancedChoiceGrid
        items={challenge.tiles}
        getKey={(tile) => tile.id}
        gapClass="gap-2.5 sm:gap-3"
        renderItem={(tile) => {
          const isPlaced = placedSet.has(tile.id);
          const isWiggling = wiggleKey === tile.id;
          return (
            <button
              type="button"
              data-testid={`anagram-tile-${tile.id}`}
              disabled={done || isPlaced}
              onClick={() => onTapTile(tile.id)}
              className={`w-14 h-15 sm:w-16 sm:h-16 rounded-2xl border-3 border-b-5 font-display text-2xl sm:text-3xl font-bold transition-transform ${
                isPlaced
                  ? 'bg-[#F5EBD6] border-[#3B281E]/12 text-[#3B281E]/20 scale-95 cursor-default'
                  : isWiggling
                    ? 'bg-[#FCEEE9] border-[#D95D39] text-[#9B3418] animate-wiggle-soft cursor-pointer'
                    : done
                      ? 'bg-white border-[#3B281E]/15 text-[#8A7567] opacity-55 cursor-default'
                      : 'bg-white hover:bg-[#FDF4E3] border-[#3B281E]/24 text-[#3B281E] hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer'
              }`}
            >
              {tile.letter}
            </button>
          );
        }}
      />

      {feedback && (
        <p
          role="status"
          className={`text-base sm:text-lg font-bold ${
            feedbackTone === 'good' ? 'text-[#2D6A4F]' : 'text-[#9B3418]'
          }`}
        >
          {feedback}
        </p>
      )}

      {done && (
        <button
          type="button"
          onClick={onNext}
          className="px-7 py-3.5 rounded-2xl bg-[#2D6A4F] hover:bg-[#23533D] text-white font-display text-lg font-bold flex items-center gap-2 border-b-4 border-[#1B4332] cursor-pointer"
        >
          Далі
          <ArrowRight className="w-5 h-5" />
        </button>
      )}
    </section>
  );
}

/* ============================================================================
 * A7. «Прочитай і знайди картинку»
 * ============================================================================ */

interface ReadMatchStageProps extends CommonStageProps {
  challenge: ReadMatchChallenge;
  onChooseOption: (optionId: string) => void;
}

export function ReadMatchStage({
  challenge,
  done,
  feedback,
  feedbackTone,
  wiggleKey,
  onChooseOption,
  onNext,
}: ReadMatchStageProps) {
  const displayWord = challenge.showSyllableSplit
    ? challenge.syllableDisplay
    : challenge.targetWord.toLocaleUpperCase('uk');

  const gridCols =
    challenge.options.length <= 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : challenge.options.length === 4
        ? 'grid-cols-2 sm:grid-cols-4'
        : 'grid-cols-2 sm:grid-cols-3';

  return (
    <section
      data-testid="read-match-stage"
      className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/25 p-5 sm:p-7 shadow-md animate-hop-in flex flex-col items-center text-center gap-5"
    >
      <div className="flex flex-col items-center gap-1.5">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">
          Прочитай і знайди картинку!
        </h2>
        <p className="text-sm sm:text-base font-bold text-[#5D473A] max-w-xl">
          Прочитай слово самостійно й натисни на правильний малюнок.
        </p>
      </div>

      {/* Big readable word card (no auto-play!) */}
      <div className="rounded-3xl bg-white border-3 border-[#E9961A]/55 px-7 py-4 flex items-center justify-center gap-3 shadow-xs">
        <span
          data-testid="read-match-target-word"
          className="font-display text-3xl sm:text-4xl font-bold tracking-wide text-[#3B281E]"
        >
          {displayWord}
        </span>

        {challenge.allowHintAudio && !done && (
          <button
            type="button"
            data-testid="read-match-hint-listen"
            onClick={() => soundEngine.speakUk([challenge.targetWord])}
            aria-label="Підказка: послухати слово"
            className="w-10 h-10 rounded-full bg-[#FDF4E3] hover:bg-[#FCEACA] border-2 border-[#E9961A]/50 flex items-center justify-center text-[#2D6A4F] cursor-pointer shrink-0"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        )}
      </div>

      <TaskChoiceDivider maxWidthClass="max-w-3xl" />

      {/* Picture options (no word captions until solved) */}
      <div className={`w-full max-w-3xl grid ${gridCols} gap-3 sm:gap-4`}>
        {challenge.options.map((opt) => (
          <ReadMatchOptionCard
            key={opt.id}
            opt={opt}
            done={done}
            isWiggling={wiggleKey === opt.id}
            onChoose={() => onChooseOption(opt.id)}
          />
        ))}
      </div>

      {feedback && (
        <p
          role="status"
          className={`text-base sm:text-lg font-bold ${
            feedbackTone === 'good' ? 'text-[#2D6A4F]' : 'text-[#9B3418]'
          }`}
        >
          {feedback}
        </p>
      )}

      {done && (
        <button
          type="button"
          onClick={onNext}
          className="px-7 py-3.5 rounded-2xl bg-[#2D6A4F] hover:bg-[#23533D] text-white font-display text-lg font-bold flex items-center gap-2 border-b-4 border-[#1B4332] cursor-pointer"
        >
          Далі
          <ArrowRight className="w-5 h-5" />
        </button>
      )}
    </section>
  );
}

/* ============================================================================
 * A1. «Яка літера сховалася?» (пропущена літера у слові)
 * ============================================================================ */

interface MissingLetterStageProps extends CommonStageProps {
  challenge: MissingLetterChallenge;
  onChooseLetter: (letter: string) => void;
}

export function MissingLetterStage({
  challenge,
  done,
  feedback,
  feedbackTone,
  wiggleKey,
  onChooseLetter,
  onNext,
}: MissingLetterStageProps) {
  return (
    <section
      data-testid="missing-letter-stage"
      className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/25 p-5 sm:p-7 shadow-md animate-hop-in flex flex-col items-center text-center gap-5"
    >
      <div className="flex flex-col items-center gap-1.5">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">
          Яка літера сховалася?
        </h2>
        <p className="text-sm sm:text-base font-bold text-[#5D473A] max-w-xl">
          Подивись на малюнок і слово та обери пропущену літеру.
        </p>
      </div>

      {/* Picture + listen button */}
      <div className="relative rounded-3xl bg-white border-3 border-[#3B281E]/18 p-4 shadow-xs flex items-center justify-center">
        <ZoomableWordPicture
          imageUrl={challenge.imageUrl}
          alt={done ? challenge.word : 'Зображення слова'}
          title={done ? challenge.word : 'Яка літера сховалася?'}
        />
        {!done && (
          <button
            type="button"
            data-testid="missing-letter-listen"
            onClick={() => soundEngine.speakUk([challenge.word])}
            aria-label={`Послухати слово: ${challenge.word}`}
            className="absolute top-2.5 right-2.5 w-10 h-10 rounded-full bg-[#FDF4E3] hover:bg-[#FCEACA] border-2 border-[#E9961A]/50 flex items-center justify-center text-[#2D6A4F] cursor-pointer"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Word slots with one missing letter */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
        {challenge.letters.map((ch, idx) => {
          const isBlank = idx === challenge.missingIndex;
          return (
            <div
              key={`${ch}-${idx}`}
              data-testid={isBlank ? 'missing-letter-blank' : `missing-letter-slot-${idx}`}
              className={`w-13 h-14 sm:w-15 sm:h-16 rounded-2xl border-3 flex items-center justify-center font-display text-2xl sm:text-3xl font-bold transition-colors ${
                isBlank && done
                  ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#2D6A4F] scale-105'
                  : isBlank
                    ? 'bg-[#FDF4E3] border-dashed border-[#E9961A] text-[#C97B1A]'
                    : 'bg-white border-[#3B281E]/22 text-[#3B281E]'
              }`}
            >
              {isBlank ? (done ? challenge.missingLetter : '?') : ch}
            </div>
          );
        })}
      </div>

      <TaskChoiceDivider />

      {/* Letter choices */}
      <BalancedChoiceGrid
        items={challenge.choices}
        getKey={(letter) => letter}
        gapClass="gap-2.5 sm:gap-3"
        renderItem={(letter) => {
          const isCorrect = done && letter === challenge.missingLetter;
          const isWiggling = wiggleKey === `misslet-${letter}`;
          return (
            <button
              type="button"
              data-testid={`missing-letter-choice-${letter}`}
              disabled={done}
              onClick={() => onChooseLetter(letter)}
              className={`w-16 h-17 sm:w-18 sm:h-19 rounded-2xl border-3 border-b-5 font-display text-3xl sm:text-4xl font-bold transition-transform ${
                isCorrect
                  ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#2D6A4F] scale-105'
                  : isWiggling
                    ? 'bg-[#FCEEE9] border-[#D95D39] text-[#9B3418] animate-wiggle-soft cursor-pointer'
                    : done
                      ? 'bg-white border-[#3B281E]/18 text-[#8A7567] opacity-60'
                      : 'bg-white hover:bg-[#FDF4E3] border-[#3B281E]/22 text-[#3B281E] hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer'
              }`}
            >
              {letter}
            </button>
          );
        }}
      />

      {feedback && (
        <p
          role="status"
          className={`text-base sm:text-lg font-bold ${
            feedbackTone === 'good' ? 'text-[#2D6A4F]' : 'text-[#9B3418]'
          }`}
        >
          {feedback}
        </p>
      )}

      {done && (
        <button
          type="button"
          onClick={onNext}
          className="px-7 py-3.5 rounded-2xl bg-[#2D6A4F] hover:bg-[#23533D] text-white font-display text-lg font-bold flex items-center gap-2 border-b-4 border-[#1B4332] cursor-pointer"
        >
          Далі
          <ArrowRight className="w-5 h-5" />
        </button>
      )}
    </section>
  );
}

/* ============================================================================
 * A2. «Велика і мала сестрички» (пари регістру + різні шрифти та італік)
 * ============================================================================ */

interface LetterCaseStageProps extends CommonStageProps {
  challenge: LetterCaseChallenge;
  selectedLeftPairId: string | null;
  matchedPairIds: readonly string[];
  onChooseSingle: (optionId: string) => void;
  onSelectLeftPair: (pairId: string) => void;
  onTapRightPair: (pairId: string) => void;
}

export function LetterCaseStage({
  challenge,
  selectedLeftPairId,
  matchedPairIds,
  done,
  feedback,
  feedbackTone,
  wiggleKey,
  onChooseSingle,
  onSelectLeftPair,
  onTapRightPair,
  onNext,
}: LetterCaseStageProps) {
  const isUpperToLower = challenge.direction === 'upper_to_lower';
  const title =
    challenge.mode === 'pairs'
      ? 'Збери всі пари великих і малих літер!'
      : isUpperToLower
        ? 'Знайди малу сестричку!'
        : 'Знайди велику сестричку!';
  const subtitle =
    challenge.mode === 'pairs'
      ? 'Літери можуть бути написані різними шрифтами — знайди кожній пару.'
      : isUpperToLower
        ? 'Обери таку саму малу літеру (шрифт може бути іншим).'
        : 'Обери таку саму велику літеру (шрифт може бути іншим).';

  const matchedSet = new Set(matchedPairIds);
  const rightOrder = challenge.pairTargetsOrder
    .map((id) => challenge.pairs.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <section
      data-testid="letter-case-stage"
      data-case-mode={challenge.mode}
      className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/25 p-5 sm:p-7 shadow-md animate-hop-in flex flex-col items-center text-center gap-5"
    >
      <div className="flex flex-col items-center gap-1.5">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">{title}</h2>
        <p className="text-sm sm:text-base font-bold text-[#5D473A] max-w-xl">{subtitle}</p>
      </div>

      {challenge.mode === 'single' ? (
        <>
          {/* Featured specimen card */}
          <div className="relative rounded-3xl bg-white border-3 border-[#E9961A]/60 w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center shadow-sm">
            <span className="text-6xl sm:text-7xl font-bold text-[#3B281E] select-none leading-none flex items-center justify-center">
              <span
                data-testid="letter-case-prompt"
                data-font-id={challenge.promptStyle.fontId}
                data-italic={challenge.promptStyle.isItalic ? 'true' : 'false'}
                className={getSpecimenFontClass(challenge.promptStyle)}
              >
                {challenge.promptDisplay}
              </span>
            </span>
            {!done && (
              <button
                type="button"
                data-testid="letter-case-listen"
                onClick={() => soundEngine.speakUk([spokenLetterLabel(challenge.targetLetter)])}
                aria-label={`Послухати літеру ${challenge.targetLetter}`}
                className="absolute -top-2.5 -right-2.5 w-10 h-10 rounded-full bg-[#FDF4E3] hover:bg-[#FCEACA] border-2 border-[#E9961A]/55 flex items-center justify-center text-[#2D6A4F] cursor-pointer shadow-xs"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            )}
          </div>

          <TaskChoiceDivider />

          {/* Opposite-case choices in varied fonts/italics */}
          <BalancedChoiceGrid
            items={challenge.options}
            getKey={(opt) => opt.id}
            gapClass="gap-3 sm:gap-3.5"
            renderItem={(opt) => {
              const isCorrect = done && opt.isTarget;
              const isWiggling = wiggleKey === opt.id;
              return (
                <button
                  type="button"
                  data-testid={`letter-case-option-${opt.id}`}
                  data-target={opt.isTarget ? 'true' : 'false'}
                  data-font-id={opt.style.fontId}
                  data-italic={opt.style.isItalic ? 'true' : 'false'}
                  disabled={done}
                  onClick={() => onChooseSingle(opt.id)}
                  className={`w-20 h-22 sm:w-22 sm:h-24 rounded-2xl border-3 border-b-5 flex items-center justify-center text-4xl sm:text-5xl font-bold transition-transform ${
                    isCorrect
                      ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#2D6A4F] scale-105'
                      : isWiggling
                        ? 'bg-[#FCEEE9] border-[#D95D39] text-[#9B3418] animate-wiggle-soft cursor-pointer'
                        : done
                          ? 'bg-white border-[#3B281E]/18 text-[#8A7567] opacity-60'
                          : 'bg-white hover:bg-[#FDF4E3] border-[#3B281E]/22 text-[#3B281E] hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer'
                  }`}
                >
                  <span className={getSpecimenFontClass(opt.style)}>{opt.display}</span>
                </button>
              );
            }}
          />
        </>
      ) : (
        /* Pairs matching mode */
        <div className="w-full max-w-md grid grid-cols-2 gap-6 sm:gap-10">
          <div className="flex flex-col gap-3">
            {challenge.pairs.map((pair) => {
              const isMatched = matchedSet.has(pair.id);
              const isSelected = !isMatched && selectedLeftPairId === pair.id;
              return (
                <button
                  key={pair.id}
                  type="button"
                  data-testid={`letter-case-left-${pair.id}`}
                  data-font-id={pair.promptStyle.fontId}
                  data-italic={pair.promptStyle.isItalic ? 'true' : 'false'}
                  disabled={done || isMatched}
                  onClick={() => onSelectLeftPair(pair.id)}
                  className={`relative h-18 sm:h-20 rounded-2xl border-3 border-b-5 flex items-center justify-center text-4xl sm:text-5xl font-bold transition-transform ${
                    isMatched
                      ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#2D6A4F]'
                      : isSelected
                        ? 'bg-[#FDF4E3] border-[#E9961A] text-[#3B281E] scale-[1.04] shadow-md cursor-pointer'
                        : 'bg-white hover:bg-[#FDF4E3]/60 border-[#3B281E]/22 text-[#3B281E] cursor-pointer'
                  }`}
                >
                  <span className={getSpecimenFontClass(pair.promptStyle)}>{pair.promptDisplay}</span>
                  {isMatched && (
                    <span className="absolute right-2.5 top-2.5 w-6 h-6 rounded-full bg-[#2D6A4F] text-white flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3">
            {rightOrder.map((pair) => {
              const isMatched = matchedSet.has(pair.id);
              const isWiggling = wiggleKey === `pair-right-${pair.id}`;
              return (
                <button
                  key={pair.id}
                  type="button"
                  data-testid={`letter-case-right-${pair.id}`}
                  data-font-id={pair.targetStyle.fontId}
                  data-italic={pair.targetStyle.isItalic ? 'true' : 'false'}
                  disabled={done || isMatched || !selectedLeftPairId}
                  onClick={() => onTapRightPair(pair.id)}
                  className={`relative h-18 sm:h-20 rounded-2xl border-3 border-b-5 flex items-center justify-center text-4xl sm:text-5xl font-bold transition-transform ${
                    isMatched
                      ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#2D6A4F]'
                      : isWiggling
                        ? 'bg-[#FCEEE9] border-[#D95D39] text-[#9B3418] animate-wiggle-soft cursor-pointer'
                        : selectedLeftPairId
                          ? 'bg-white hover:bg-[#FDF4E3] border-[#3B281E]/24 text-[#3B281E] hover:-translate-y-0.5 cursor-pointer'
                          : 'bg-white border-[#3B281E]/18 text-[#8A7567] opacity-70 cursor-default'
                  }`}
                >
                  <span className={getSpecimenFontClass(pair.targetStyle)}>{pair.targetDisplay}</span>
                  {isMatched && (
                    <span className="absolute right-2.5 top-2.5 w-6 h-6 rounded-full bg-[#2D6A4F] text-white flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {feedback && (
        <p
          role="status"
          className={`text-base sm:text-lg font-bold ${
            feedbackTone === 'good' ? 'text-[#2D6A4F]' : 'text-[#9B3418]'
          }`}
        >
          {feedback}
        </p>
      )}

      {done && (
        <button
          type="button"
          onClick={onNext}
          className="px-7 py-3.5 rounded-2xl bg-[#2D6A4F] hover:bg-[#23533D] text-white font-display text-lg font-bold flex items-center gap-2 border-b-4 border-[#1B4332] cursor-pointer"
        >
          Далі
          <ArrowRight className="w-5 h-5" />
        </button>
      )}
    </section>
  );
}

/* ============================================================================
 * A9. «Почуй літеру на слух» (аудіо-літера / аудіо-слово)
 * ============================================================================ */

interface HearLetterStageProps extends CommonStageProps {
  challenge: HearLetterChallenge;
  onChooseOption: (optionId: string) => void;
}

export function HearLetterStage({
  challenge,
  done,
  feedback,
  feedbackTone,
  wiggleKey,
  onChooseOption,
  onNext,
}: HearLetterStageProps) {
  const isWordMode = challenge.mode === 'word';
  const gridCols =
    challenge.options.length <= 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : challenge.options.length === 4
        ? 'grid-cols-2 sm:grid-cols-4'
        : 'grid-cols-2 sm:grid-cols-3';

  return (
    <section
      data-testid="hear-letter-stage"
      data-hear-mode={challenge.mode}
      className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/25 p-5 sm:p-7 shadow-md animate-hop-in flex flex-col items-center text-center gap-5"
    >
      <div className="flex flex-col items-center gap-1.5">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">
          {isWordMode ? 'Послухай і знайди картинку!' : 'Почуй літеру на слух!'}
        </h2>
        <p className="text-sm sm:text-base font-bold text-[#5D473A] max-w-xl">
          {isWordMode
            ? 'Натисни на динамік, послухай слово й обери правильний малюнок.'
            : 'Натисни на динамік, послухай звук і знайди потрібну літеру.'}
        </p>
      </div>

      {/* Prominent audio replay button */}
      {!done && (
        <>
          <button
            type="button"
            data-testid="hear-letter-listen"
            onClick={() => soundEngine.speakUk([challenge.spokenAudioLabel])}
            className="flex items-center gap-3 px-7 py-4 rounded-3xl bg-[#E9961A] hover:bg-[#D88712] text-white font-display font-bold text-xl sm:text-2xl border-b-4 border-[#B46E0B] shadow-md transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
          >
            <Volume2 className="w-7 h-7" />
            <span>{isWordMode ? 'Послухати слово' : 'Послухати літеру'}</span>
          </button>

          <TaskChoiceDivider maxWidthClass={isWordMode ? 'max-w-3xl' : 'max-w-xl'} />
        </>
      )}

      {isWordMode ? (
        <div className={`w-full max-w-3xl grid ${gridCols} gap-3 sm:gap-4`}>
          {challenge.options.map((opt) => (
            <HearLetterWordOptionCard
              key={opt.id}
              opt={opt}
              done={done}
              isWiggling={wiggleKey === opt.id}
              onChoose={() => onChooseOption(opt.id)}
            />
          ))}
        </div>
      ) : (
        <BalancedChoiceGrid
          items={challenge.options}
          getKey={(opt) => opt.id}
          gapClass="gap-3 sm:gap-3.5"
          renderItem={(opt) => {
            const isCorrect = done && opt.isTarget;
            const isWiggling = wiggleKey === opt.id;
            return (
              <button
                type="button"
                data-testid={`hear-letter-option-${opt.id}`}
                data-target={opt.isTarget ? 'true' : 'false'}
                disabled={done}
                onClick={() => onChooseOption(opt.id)}
                className={`w-20 h-22 sm:w-22 sm:h-24 rounded-2xl border-3 border-b-5 font-display text-4xl sm:text-5xl font-bold transition-transform ${
                  isCorrect
                    ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#2D6A4F] scale-105'
                    : isWiggling
                      ? 'bg-[#FCEEE9] border-[#D95D39] text-[#9B3418] animate-wiggle-soft cursor-pointer'
                      : done
                        ? 'bg-white border-[#3B281E]/18 text-[#8A7567] opacity-60'
                        : 'bg-white hover:bg-[#FDF4E3] border-[#3B281E]/22 text-[#3B281E] hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer'
                }`}
              >
                {opt.label}
              </button>
            );
          }}
        />
      )}

      {feedback && (
        <p
          role="status"
          className={`text-base sm:text-lg font-bold ${
            feedbackTone === 'good' ? 'text-[#2D6A4F]' : 'text-[#9B3418]'
          }`}
        >
          {feedback}
        </p>
      )}

      {done && (
        <button
          type="button"
          onClick={onNext}
          className="px-7 py-3.5 rounded-2xl bg-[#2D6A4F] hover:bg-[#23533D] text-white font-display text-lg font-bold flex items-center gap-2 border-b-4 border-[#1B4332] cursor-pointer"
        >
          Далі
          <ArrowRight className="w-5 h-5" />
        </button>
      )}
    </section>
  );
}

/* ============================================================================
 * A5. «Голосні та приголосні» (сортування у два кошики)
 * ============================================================================ */

interface VowelConsonantStageProps extends CommonStageProps {
  challenge: VowelConsonantChallenge;
  sortedIds: readonly string[];
  selectedCardId: string | null;
  onSelectCard: (cardId: string) => void;
  onChooseBasket: (basket: SoundKind) => void;
}

export function VowelConsonantStage({
  challenge,
  sortedIds,
  selectedCardId,
  onSelectCard,
  onChooseBasket,
  done,
  feedback,
  feedbackTone,
  wiggleKey,
  onNext,
}: VowelConsonantStageProps) {
  const isWordMode = challenge.mode === 'word';
  const unsortedCards = challenge.cards.filter((c) => !sortedIds.includes(c.id));
  const activeCard =
    unsortedCards.find((c) => c.id === selectedCardId) ?? unsortedCards[0] ?? null;
  const vowelSorted = challenge.cards.filter(
    (c) => c.kind === 'vowel' && sortedIds.includes(c.id)
  );
  const consonantSorted = challenge.cards.filter(
    (c) => c.kind === 'consonant' && sortedIds.includes(c.id)
  );

  const speakCard = (card: VowelConsonantChallenge['cards'][number]) => {
    soundEngine.speakUk([isWordMode ? card.label : spokenLetterLabel(card.letter)]);
  };

  return (
    <section
      data-testid="vowel-consonant-stage"
      data-vc-mode={challenge.mode}
      className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/25 p-5 sm:p-7 shadow-md animate-hop-in flex flex-col items-center text-center gap-5"
    >
      <div className="flex flex-col items-center gap-1.5">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">
          Голосні та приголосні
        </h2>
        <p className="text-sm sm:text-base font-bold text-[#5D473A] max-w-xl">
          {isWordMode
            ? 'Розклади картинки за першим звуком у два кошики!'
            : 'Розклади літери у два кошики: співочі голосні та приголосні!'}
        </p>
      </div>

      {!done && (
        <div className="text-sm sm:text-base font-extrabold text-[#3B281E]">
          Розкладено:{' '}
          <span className="font-display text-2xl text-[#2D6A4F] tabular-nums">
            {sortedIds.length}
          </span>{' '}
          з{' '}
          <span className="font-display text-2xl text-[#3B281E] tabular-nums">
            {challenge.cards.length}
          </span>
        </div>
      )}

      {!done && activeCard && (
        <div className="w-full max-w-2xl flex flex-col items-center gap-4">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="px-4 py-2 rounded-2xl bg-white border-2 border-[#3B281E]/18 flex items-center gap-3 shadow-xs">
              {isWordMode && activeCard.imageUrl ? (
                <img
                  src={activeCard.imageUrl}
                  alt={activeCard.label}
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 object-contain rounded-xl mix-blend-multiply select-none pointer-events-none"
                />
              ) : (
                <span className="font-display text-3xl font-bold text-[#3B281E] leading-none">
                  {activeCard.letter}
                </span>
              )}
              <span className="text-sm sm:text-base font-extrabold text-[#5D473A]">
                {isWordMode ? (
                  <>
                    <strong className="text-[#3B281E]">{activeCard.label}</strong>
                  </>
                ) : (
                  'Куди покласти цю літеру?'
                )}
              </span>
            </div>

            <button
              type="button"
              data-testid="vc-listen-btn"
              onClick={() => speakCard(activeCard)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FDF4E3] hover:bg-[#FCEACA] border-2 border-[#E9961A]/50 text-[#3B281E] font-extrabold text-sm cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-[#2D6A4F]" />
              <span>Послухати</span>
            </button>
          </div>

          <BalancedChoiceGrid
            items={unsortedCards}
            getKey={(card) => card.id}
            maxWidthClass="max-w-2xl"
            gapClass="gap-2.5 sm:gap-3"
            renderItem={(card) => {
              const isSelected = activeCard.id === card.id;
              const isVowel = card.kind === 'vowel';
              const hintClasses = challenge.showColorHint
                ? isVowel
                  ? isSelected
                    ? 'bg-[#FCECEF] border-[#C94A63] text-[#8F283D]'
                    : 'bg-[#FFF5F7] border-[#E08A9A] text-[#8F283D]'
                  : isSelected
                    ? 'bg-[#E6F4F3] border-[#26736E] text-[#174D4A]'
                    : 'bg-[#F2FAFA] border-[#78B5B1] text-[#174D4A]'
                : isSelected
                  ? 'bg-[#FDF4E3] border-[#C97B1A] text-[#3B281E]'
                  : 'bg-white border-[#3B281E]/20 text-[#3B281E]';

              return (
                <button
                  type="button"
                  data-testid={`vc-card-${card.id}`}
                  data-sound-kind={card.kind}
                  aria-pressed={isSelected}
                  onClick={() => {
                    onSelectCard(card.id);
                    speakCard(card);
                  }}
                  className={`relative rounded-2xl border-3 transition-transform cursor-pointer flex flex-col items-center justify-center ${
                    isWordMode
                      ? 'w-24 h-26 sm:w-28 sm:h-28 p-2 gap-1'
                      : 'w-16 h-16 sm:w-18 sm:h-18 font-display text-3xl sm:text-4xl font-bold'
                  } ${hintClasses} ${
                    isSelected
                      ? 'scale-105 shadow-md -translate-y-0.5'
                      : 'hover:-translate-y-0.5 shadow-xs'
                  }`}
                >
                  {isWordMode && card.imageUrl ? (
                    <>
                      <img
                        src={card.imageUrl}
                        alt={card.label}
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 sm:w-18 sm:h-18 object-contain rounded-xl mix-blend-multiply select-none pointer-events-none"
                      />
                      <span className="text-[11px] font-extrabold leading-none truncate max-w-full">
                        {card.label}
                      </span>
                    </>
                  ) : (
                    card.letter
                  )}
                </button>
              );
            }}
          />

          <TaskChoiceDivider maxWidthClass="max-w-2xl" />
        </div>
      )}

      {/* Two sorting baskets */}
      <div className="w-full max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
        <button
          type="button"
          data-testid="vc-basket-vowel"
          disabled={done || !activeCard}
          onClick={() => onChooseBasket('vowel')}
          className={`rounded-3xl border-3 border-b-5 p-4 flex flex-col items-center justify-start gap-3 transition-transform shadow-sm min-h-[9.5rem] ${
            done
              ? 'bg-[#EEF6E6] border-[#2D6A4F] cursor-default'
              : wiggleKey === 'vc-basket-vowel'
                ? 'bg-[#FCEEE9] border-[#D95D39] animate-wiggle-soft cursor-pointer'
                : 'bg-[#FFF5F7] hover:bg-[#FCECEF] border-[#C94A63]/65 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="w-7 h-7 rounded-full bg-[#C94A63] text-white flex items-center justify-center text-sm font-black shrink-0"
            >
              ●
            </span>
            <span className="font-display text-xl sm:text-2xl font-bold text-[#3B281E]">
              Голосні
            </span>
          </div>
          <span className="text-xs font-extrabold text-[#6E5849] leading-tight">
            Співочі звуки, що тягнуться
          </span>

          <div className="w-full flex flex-wrap items-center justify-center gap-1.5 pt-1">
            {vowelSorted.map((card) => (
              <span
                key={card.id}
                className="px-2.5 py-1 rounded-xl bg-white border-2 border-[#C94A63]/35 text-[#8F283D] font-display text-base font-bold leading-none flex items-center gap-1"
              >
                {done && <Check className="w-3.5 h-3.5 text-[#2D6A4F]" />}
                <span>{isWordMode ? card.label : card.letter}</span>
              </span>
            ))}
          </div>
        </button>

        <button
          type="button"
          data-testid="vc-basket-consonant"
          disabled={done || !activeCard}
          onClick={() => onChooseBasket('consonant')}
          className={`rounded-3xl border-3 border-b-5 p-4 flex flex-col items-center justify-start gap-3 transition-transform shadow-sm min-h-[9.5rem] ${
            done
              ? 'bg-[#EEF6E6] border-[#2D6A4F] cursor-default'
              : wiggleKey === 'vc-basket-consonant'
                ? 'bg-[#FCEEE9] border-[#D95D39] animate-wiggle-soft cursor-pointer'
                : 'bg-[#F2FAFA] hover:bg-[#E6F4F3] border-[#26736E]/65 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="w-7 h-7 rounded-full bg-[#26736E] text-white flex items-center justify-center text-base font-black shrink-0"
            >
              —
            </span>
            <span className="font-display text-xl sm:text-2xl font-bold text-[#3B281E]">
              Приголосні
            </span>
          </div>
          <span className="text-xs font-extrabold text-[#6E5849] leading-tight">
            Звуки, що не тягнуться
          </span>

          <div className="w-full flex flex-wrap items-center justify-center gap-1.5 pt-1">
            {consonantSorted.map((card) => (
              <span
                key={card.id}
                className="px-2.5 py-1 rounded-xl bg-white border-2 border-[#26736E]/35 text-[#174D4A] font-display text-base font-bold leading-none flex items-center gap-1"
              >
                {done && <Check className="w-3.5 h-3.5 text-[#2D6A4F]" />}
                <span>{isWordMode ? card.label : card.letter}</span>
              </span>
            ))}
          </div>
        </button>
      </div>

      {feedback && (
        <p
          role="status"
          className={`text-base sm:text-lg font-extrabold ${
            feedbackTone === 'good' ? 'text-[#2D6A4F]' : 'text-[#9B3418]'
          }`}
        >
          {feedback}
        </p>
      )}

      {done && (
        <button
          type="button"
          data-testid="visit-next-stage-btn"
          onClick={onNext}
          aria-label="Перейти до наступного етапу"
          className="flex items-center gap-2.5 px-8 py-3.5 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-2xl border-b-4 border-[#1B4332] shadow-md transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer animate-hop-in"
        >
          <span>Далі</span>
          <ArrowRight className="w-6 h-6" />
        </button>
      )}
    </section>
  );
}


