import React from 'react';
import { ArrowRight, Check, Volume2 } from 'lucide-react';
import type { OddOneOutChallenge } from '../game/logicTasks';
import { soundEngine } from '../utils/sound';
import { BalancedChoiceGrid, TaskChoiceDivider } from './ChoiceLayout';
import { useLongPressZoom } from './ImageZoomModal';

function OddOneOutCardButton({
  card,
  done,
  isWiggling,
  onChoose,
}: {
  card: OddOneOutChallenge['cards'][number];
  done: boolean;
  isWiggling: boolean;
  onChoose: () => void;
}) {
  const isOddCorrect = done && card.isOdd;
  const zoomProps = useLongPressZoom(
    {
      title: card.word,
      imageUrl: card.imageUrl,
      alt: card.word,
      softBgHex: '#FFFFFF',
    },
    { disableShortTap: true }
  );

  return (
    <button
      type="button"
      data-testid={`odd-one-out-card-${card.id}`}
      data-odd={card.isOdd ? 'true' : 'false'}
      data-zoomable="true"
      disabled={done}
      {...zoomProps}
      onClick={onChoose}
      className={`relative rounded-3xl border-3 border-b-5 p-3 sm:p-4 flex flex-col items-center justify-center gap-2 transition-transform shadow-sm w-full min-h-[9.25rem] sm:min-h-[10.5rem] ${
        isOddCorrect
          ? 'bg-[#EEF6E6] border-[#2D6A4F] scale-[1.03]'
          : isWiggling
            ? 'bg-[#FCEEE9] border-[#D95D39] animate-wiggle-soft cursor-pointer'
            : done
              ? 'bg-white border-[#3B281E]/18 opacity-70 cursor-default'
              : 'bg-white hover:bg-[#FDF4E3] border-[#3B281E]/22 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer'
      }`}
    >
      {isOddCorrect && (
        <span
          aria-hidden="true"
          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-[#2D6A4F] text-white flex items-center justify-center shadow-xs"
        >
          <Check className="w-4 h-4" />
        </span>
      )}
      <img
        src={card.imageUrl}
        alt={card.word}
        draggable={false}
        referrerPolicy="no-referrer"
        className="w-24 h-24 sm:w-28 sm:h-28 object-contain rounded-2xl mix-blend-multiply select-none pointer-events-none"
      />
      {done && (
        <span
          className={`font-display text-sm sm:text-base font-bold leading-tight ${
            isOddCorrect ? 'text-[#2D6A4F]' : 'text-[#5D473A]'
          }`}
        >
          {card.word}
        </span>
      )}
    </button>
  );
}

interface OddOneOutStageProps {
  challenge: OddOneOutChallenge;
  done: boolean;
  feedback: string;
  feedbackTone: 'good' | 'hint';
  wiggleKey: string | null;
  onChooseCard: (cardId: string) => void;
  onNext: () => void;
}

export function OddOneOutStage({
  challenge,
  done,
  feedback,
  feedbackTone,
  wiggleKey,
  onChooseCard,
  onNext,
}: OddOneOutStageProps) {
  return (
    <section
      data-testid="odd-one-out-stage"
      data-ooo-difficulty={challenge.difficulty}
      className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/25 p-5 sm:p-7 shadow-md animate-hop-in flex flex-col items-center text-center gap-5"
    >
      <div className="flex flex-col items-center gap-1.5">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">
          Що тут зайве?
        </h2>
        <p className="text-sm sm:text-base font-bold text-[#5D473A] max-w-xl">
          Розглянь картинки й натисни на ту, яка не підходить до інших!
        </p>
      </div>

      {!done && (
        <>
          <button
            type="button"
            data-testid="odd-one-out-listen"
            onClick={() => soundEngine.speakUk([challenge.spokenPrompt])}
            className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white hover:bg-[#F7EFE0] border-2 border-[#3B281E]/20 text-[#3B281E] font-extrabold text-sm cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-[#2D6A4F]" />
            <span>Послухати завдання</span>
          </button>

          <TaskChoiceDivider maxWidthClass="max-w-3xl" />
        </>
      )}

      <BalancedChoiceGrid
        items={challenge.cards}
        getKey={(card) => card.id}
        maxWidthClass="max-w-3xl"
        gapClass="gap-3 sm:gap-4"
        stretch
        stretchedCellClass="w-[9.25rem] sm:w-44 md:w-48"
        renderItem={(card) => (
          <OddOneOutCardButton
            card={card}
            done={done}
            isWiggling={wiggleKey === card.id}
            onChoose={() => onChooseCard(card.id)}
          />
        )}
      />

      {done && (
        <div
          data-testid="odd-one-out-explanation"
          className="px-5 py-2.5 rounded-2xl bg-[#EEF6E6] border-2 border-[#2D6A4F]/35 text-sm sm:text-base font-extrabold text-[#1B4332]"
        >
          Решта — {challenge.categoryLabel}. {challenge.explanation}
        </div>
      )}

      {feedback && (
        <p
          role="status"
          className={`text-base sm:text-lg font-extrabold ${
            feedbackTone === 'good' ? 'text-[#2D6A4F]' : 'text-[#C9502A]'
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
