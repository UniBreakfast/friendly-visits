import React from 'react';
import { ArrowRight, Check, Clock, Minus, Volume2 } from 'lucide-react';
import { getAnimalById, getTreatById } from '../game/data';
import { formatUkrainianPlural, splitIntoBalancedRows } from '../game/engine';
import {
  AddSubtractChallenge,
  CompareChallenge,
  CompareChoice,
  FairShareChallenge,
  FairShareState,
  MissingNumberChallenge,
  getFairSharePlateCounts,
} from '../game/mathTasks';
import { soundEngine } from '../utils/sound';
import { BalancedChoiceGrid, TaskChoiceDivider } from './ChoiceLayout';
import { AnimalPortrait, TreatSvg } from './StoryIcons';

interface CommonStageProps {
  done: boolean;
  feedback: string;
  feedbackTone: 'good' | 'hint';
  wiggleKey: string | null;
  onNext: () => void;
}

/* ============================================================================
 * B1. «Більше, менше чи порівну?»
 * ============================================================================ */

interface CompareStageProps extends CommonStageProps {
  guestId: CompareChallenge['treatId'] extends never ? never : string;
  guestAnimal: ReturnType<typeof getAnimalById>;
  hostAnimal: ReturnType<typeof getAnimalById>;
  challenge: CompareChallenge;
  onChoose: (choice: CompareChoice) => void;
}

export function CompareStage({
  guestAnimal,
  hostAnimal,
  challenge,
  done,
  feedback,
  feedbackTone,
  wiggleKey,
  onChoose,
  onNext,
}: Omit<CompareStageProps, 'guestId'>) {
  const treat = getTreatById(challenge.treatId);
  const leftRows = splitIntoBalancedRows(
    Array.from({ length: challenge.leftCount }, (_, idx) => idx),
    3
  );
  const rightRows = splitIntoBalancedRows(
    Array.from({ length: challenge.rightCount }, (_, idx) => idx),
    3
  );

  const isCorrectChoice = (choice: CompareChoice): boolean => {
    if (!done) return false;
    if (challenge.mode === 'signs') {
      if (challenge.correctRelation === 'equal') return choice === 'equal';
      return challenge.correctRelation === 'left_more' ? choice === 'left' : choice === 'right';
    }
    if (challenge.correctRelation === 'equal') return choice === 'equal';
    if (challenge.questionKind === 'more') {
      return challenge.correctRelation === 'left_more' ? choice === 'left' : choice === 'right';
    }
    return challenge.correctRelation === 'left_more' ? choice === 'right' : choice === 'left';
  };

  const title =
    challenge.mode === 'signs'
      ? 'Обери потрібний знак!'
      : challenge.questionKind === 'more'
        ? 'У кого більше?'
        : 'У кого менше?';

  const subtitle =
    challenge.mode === 'signs'
      ? `Порівняй кількість: скільки ${treat.plurals[2]} у ${guestAnimal.genitiveName} і у ${hostAnimal.genitiveName}.`
      : challenge.allowEqual
        ? `Натисни на тарілку, де ${challenge.questionKind === 'more' ? 'більше' : 'менше'}, або кнопку «Порівну».`
        : `Натисни на тарілку, де ${challenge.questionKind === 'more' ? 'більше' : 'менше'} ${treat.plurals[2]}.`;

  const resolvedSign =
    challenge.correctRelation === 'left_more'
      ? '>'
      : challenge.correctRelation === 'right_more'
        ? '<'
        : '=';

  return (
    <section
      data-testid="compare-stage"
      className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/25 p-5 sm:p-7 shadow-md animate-hop-in flex flex-col items-center text-center gap-5"
    >
      <div className="flex flex-col items-center gap-1.5">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">{title}</h2>
        <p className="text-sm sm:text-base font-bold text-[#5D473A] max-w-xl">{subtitle}</p>
      </div>

      {/* Two plates comparison */}
      <div className="w-full max-w-2xl grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-stretch gap-3 sm:gap-4">
        {/* Guest plate */}
        <button
          type="button"
          data-testid="compare-plate-left"
          disabled={done || challenge.mode === 'signs'}
          onClick={() => challenge.mode === 'tap_plate' && onChoose('left')}
          className={`rounded-3xl border-3 p-4 flex flex-col items-center justify-between gap-3 transition-transform ${
            isCorrectChoice('left')
              ? 'bg-[#EEF6E6] border-[#2D6A4F] scale-[1.02]'
              : wiggleKey === 'compare-left'
                ? 'bg-[#FCEEE9] border-[#D95D39] animate-wiggle-soft'
                : challenge.mode === 'tap_plate' && !done
                  ? 'bg-white hover:bg-[#FDF4E3] border-[#3B281E]/20 hover:-translate-y-0.5 cursor-pointer'
                  : 'bg-white border-[#3B281E]/20'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <AnimalPortrait animal={guestAnimal} className="w-12 h-12 sm:w-14 sm:h-14" />
            <span className="font-display text-lg sm:text-xl font-bold text-[#3B281E]">
              {guestAnimal.shortName}
            </span>
          </div>

          <div className="min-h-[6.5rem] flex flex-col items-center justify-center gap-1.5">
            {leftRows.map((row, rIdx) => (
              <div key={rIdx} className="flex items-center justify-center gap-1.5">
                {row.map((idx) => (
                  <TreatSvg
                    key={idx}
                    visual={challenge.treatId}
                    className="w-10 h-10 sm:w-11 sm:h-11"
                  />
                ))}
              </div>
            ))}
          </div>

          <span className="text-sm font-extrabold text-[#5D473A] tabular-nums">
            {done || challenge.mode === 'signs'
              ? formatUkrainianPlural(challenge.leftCount, treat.plurals)
              : 'Порахуй'}
          </span>
        </button>

        {/* Center badge / sign slot */}
        <div className="flex items-center justify-center">
          <div
            className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-3 flex items-center justify-center font-display font-bold ${
              !done && challenge.mode !== 'signs'
                ? 'text-2xl sm:text-3xl leading-none pb-0.5'
                : 'text-4xl'
            } ${
              done
                ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#2D6A4F]'
                : 'bg-[#FDF4E3] border-[#E9961A]/60 text-[#C97B1A]'
            }`}
          >
            {done ? resolvedSign : challenge.mode === 'signs' ? '?' : 'чи'}
          </div>
        </div>

        {/* Host plate */}
        <button
          type="button"
          data-testid="compare-plate-right"
          disabled={done || challenge.mode === 'signs'}
          onClick={() => challenge.mode === 'tap_plate' && onChoose('right')}
          className={`rounded-3xl border-3 p-4 flex flex-col items-center justify-between gap-3 transition-transform ${
            isCorrectChoice('right')
              ? 'bg-[#EEF6E6] border-[#2D6A4F] scale-[1.02]'
              : wiggleKey === 'compare-right'
                ? 'bg-[#FCEEE9] border-[#D95D39] animate-wiggle-soft'
                : challenge.mode === 'tap_plate' && !done
                  ? 'bg-white hover:bg-[#FDF4E3] border-[#3B281E]/20 hover:-translate-y-0.5 cursor-pointer'
                  : 'bg-white border-[#3B281E]/20'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <AnimalPortrait animal={hostAnimal} className="w-12 h-12 sm:w-14 sm:h-14" />
            <span className="font-display text-lg sm:text-xl font-bold text-[#3B281E]">
              {hostAnimal.shortName}
            </span>
          </div>

          <div className="min-h-[6.5rem] flex flex-col items-center justify-center gap-1.5">
            {rightRows.map((row, rIdx) => (
              <div key={rIdx} className="flex items-center justify-center gap-1.5">
                {row.map((idx) => (
                  <TreatSvg
                    key={idx}
                    visual={challenge.treatId}
                    className="w-10 h-10 sm:w-11 sm:h-11"
                  />
                ))}
              </div>
            ))}
          </div>

          <span className="text-sm font-extrabold text-[#5D473A] tabular-nums">
            {done || challenge.mode === 'signs'
              ? formatUkrainianPlural(challenge.rightCount, treat.plurals)
              : 'Порахуй'}
          </span>
        </button>
      </div>

      {/* Mode controls */}
      {challenge.mode === 'signs' ? (
        <>
          <TaskChoiceDivider maxWidthClass="max-w-2xl" />
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          {(
            [
              { choice: 'left' as const, symbol: '>', label: 'Більше' },
              ...(challenge.allowEqual
                ? [{ choice: 'equal' as const, symbol: '=', label: 'Порівну' }]
                : []),
              { choice: 'right' as const, symbol: '<', label: 'Менше' },
            ]
          ).map((btn) => (
            <button
              key={btn.choice}
              type="button"
              disabled={done}
              data-testid={`compare-sign-${btn.choice}`}
              onClick={() => onChoose(btn.choice)}
              aria-label={btn.label}
              className={`min-w-[5.25rem] px-5 py-3.5 rounded-2xl border-3 border-b-5 font-display text-4xl font-bold transition-transform cursor-pointer disabled:cursor-default ${
                isCorrectChoice(btn.choice)
                  ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#2D6A4F]'
                  : wiggleKey === `compare-${btn.choice}`
                    ? 'bg-[#FCEEE9] border-[#D95D39] text-[#B43D1E] animate-wiggle-soft'
                    : 'bg-white hover:bg-[#FDF4E3] border-[#3B281E]/25 text-[#3B281E] hover:-translate-y-0.5 active:translate-y-0.5'
              }`}
            >
              {btn.symbol}
            </button>
          ))}
          </div>
        </>
      ) : (
        challenge.allowEqual && (
          <button
            type="button"
            disabled={done}
            data-testid="compare-equal-btn"
            onClick={() => onChoose('equal')}
            className={`px-7 py-3 rounded-2xl border-3 border-b-4 font-display text-xl font-bold transition-transform cursor-pointer disabled:cursor-default ${
              isCorrectChoice('equal')
                ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#2D6A4F]'
                : wiggleKey === 'compare-equal'
                  ? 'bg-[#FCEEE9] border-[#D95D39] text-[#B43D1E] animate-wiggle-soft'
                  : 'bg-white hover:bg-[#FDF4E3] border-[#3B281E]/25 text-[#3B281E]'
            }`}
          >
            = Порівну!
          </button>
        )
      )}

      {!done && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => soundEngine.speakUk([challenge.spokenPrompt])}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white hover:bg-[#F7EFE0] border-2 border-[#3B281E]/20 text-[#3B281E] font-extrabold text-sm cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-[#2D6A4F]" />
            <span>Послухати ще раз</span>
          </button>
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

/* ============================================================================
 * B2. «Сусіди числа» / «Яке число пропущене?»
 * ============================================================================ */

interface MissingNumberStageProps extends CommonStageProps {
  guestAnimal: ReturnType<typeof getAnimalById>;
  challenge: MissingNumberChallenge;
  onChoose: (num: number) => void;
}

export function MissingNumberStage({
  guestAnimal,
  challenge,
  done,
  feedback,
  feedbackTone,
  wiggleKey,
  onChoose,
  onNext,
}: MissingNumberStageProps) {
  return (
    <section
      data-testid="missing-number-stage"
      className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/25 p-5 sm:p-7 shadow-md animate-hop-in flex flex-col items-center text-center gap-5"
    >
      <div className="flex items-center gap-4">
        <AnimalPortrait animal={guestAnimal} className="w-18 h-18 sm:w-20 sm:h-20" />
        <div className="text-left">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">
            Яке число пропущене?
          </h2>
          <p className="text-sm sm:text-base font-bold text-[#5D473A]">
            {challenge.step === 2
              ? 'На стежці камінці йдуть через одне число (крок +2). Знайди потрібне!'
              : 'Допоможи відновити ряд чисел на лісовій стежці!'}
          </p>
        </div>
      </div>

      {/* Stepping stones row */}
      <div className="flex items-center justify-center gap-3 sm:gap-5 py-2">
        {challenge.sequence.map((val, idx) => {
          const isMissing = val === null;
          const display = isMissing ? (done ? challenge.answer : '?') : val;
          return (
            <React.Fragment key={idx}>
              {idx > 0 && (
                <span className="text-lg sm:text-2xl font-black text-[#C97B1A]/70 select-none">
                  {challenge.step === 2 ? '→' : '·'}
                </span>
              )}
              <div
                data-testid={`missing-stone-${idx}`}
                className={`w-20 h-20 sm:w-24 sm:h-24 rounded-3xl border-4 flex items-center justify-center font-display text-4xl sm:text-5xl font-bold tabular-nums shadow-sm ${
                  isMissing
                    ? done
                      ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#2D6A4F]'
                      : 'bg-[#FDF4E3] border-dashed border-[#E9961A] text-[#C97B1A]'
                    : 'bg-white border-[#3A86A8]/55 text-[#3B281E]'
                }`}
              >
                {display}
              </div>
            </React.Fragment>
          );
        })}
      </div>

      <TaskChoiceDivider />

      {/* Choice buttons (balanced rows: e.g. 3+3 for 6 and 3+2 for 5 instead of 5+1) */}
      <BalancedChoiceGrid
        items={challenge.choices}
        getKey={(num) => num}
        gapClass="gap-3 sm:gap-4"
        renderItem={(num) => {
          const isCorrect = done && num === challenge.answer;
          const isWiggling = wiggleKey === `missing-${num}`;
          return (
            <button
              type="button"
              disabled={done}
              data-testid={`missing-choice-${num}`}
              onClick={() => onChoose(num)}
              className={`w-18 h-18 sm:w-20 sm:h-20 rounded-2xl border-3 border-b-5 font-display text-3xl sm:text-4xl font-bold tabular-nums transition-transform cursor-pointer disabled:cursor-default ${
                isCorrect
                  ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#2D6A4F] scale-105'
                  : isWiggling
                    ? 'bg-[#FCEEE9] border-[#D95D39] text-[#B43D1E] animate-wiggle-soft'
                    : 'bg-white hover:bg-[#FDF4E3] border-[#3B281E]/25 text-[#3B281E] hover:-translate-y-0.5 active:translate-y-0.5'
              }`}
            >
              {num}
            </button>
          );
        }}
      />

      {!done && (
        <button
          type="button"
          onClick={() => soundEngine.speakUk([challenge.spokenPrompt])}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white hover:bg-[#F7EFE0] border-2 border-[#3B281E]/20 text-[#3B281E] font-extrabold text-sm cursor-pointer"
        >
          <Volume2 className="w-4 h-4 text-[#2D6A4F]" />
          <span>Послухати ще раз</span>
        </button>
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

/* ============================================================================
 * B3. «Допоможи поділити порівну»
 * ============================================================================ */

interface FairShareStageProps extends CommonStageProps {
  challenge: FairShareChallenge;
  state: FairShareState;
  onAddToPlate: (plateIndex: number) => void;
  onRemoveFromPlate: (plateIndex: number) => void;
  onCheck: () => void;
}

export function FairShareStage({
  challenge,
  state,
  done,
  feedback,
  feedbackTone,
  wiggleKey,
  onAddToPlate,
  onRemoveFromPlate,
  onCheck,
  onNext,
}: FairShareStageProps) {
  const treat = getTreatById(challenge.treatId);
  const { plateCounts, tableCount } = getFairSharePlateCounts(state, challenge.plateCount);
  const tableRows = splitIntoBalancedRows(
    Array.from({ length: tableCount }, (_, idx) => idx),
    6
  );

  return (
    <section
      data-testid="fair-share-stage"
      className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/25 p-5 sm:p-7 shadow-md animate-hop-in flex flex-col items-center text-center gap-4"
    >
      <div className="flex flex-col items-center gap-1">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">
          Поділи порівну!
        </h2>
        <p className="text-sm sm:text-base font-bold text-[#5D473A] max-w-xl">
          {challenge.plateCount === 3
            ? 'Натискай на тарілку, щоб покласти туди гостинець (третя тарілка — лишити на потім).'
            : 'Натискай на тарілку звірятка, щоб покласти туди гостинець.'}{' '}
          {challenge.allowRemainder
            ? 'Якщо щось не ділиться порівну — залиш на столі!'
            : 'Розклади всі смаколики порівну.'}
        </p>
      </div>

      {/* Shared table tray */}
      <div className="w-full max-w-xl rounded-2xl bg-white border-2 border-[#E9961A]/50 p-3.5 flex flex-col items-center gap-2 min-h-[5.5rem]">
        <div className="w-full flex items-center justify-between gap-2">
          <span className="text-xs sm:text-sm font-extrabold text-[#5D473A]">
            На столі:{' '}
            <strong className="tabular-nums text-[#2D6A4F]">
              {formatUkrainianPlural(tableCount, treat.plurals)}
            </strong>
          </span>
          {!done && (
            <button
              type="button"
              onClick={() => soundEngine.speakUk([challenge.spokenPrompt])}
              className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#FDF4E3] hover:bg-[#FCEACA] border border-[#E9961A]/40 text-xs font-extrabold text-[#3B281E] cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5 text-[#2D6A4F]" />
              <span>Послухати</span>
            </button>
          )}
        </div>

        {tableCount > 0 ? (
          <div className="flex flex-col items-center gap-1.5 py-1">
            {tableRows.map((row, rIdx) => (
              <div key={rIdx} className="flex items-center justify-center gap-1.5">
                {row.map((idx) => (
                  <TreatSvg
                    key={idx}
                    visual={challenge.treatId}
                    className="w-10 h-10 sm:w-11 sm:h-11"
                  />
                ))}
              </div>
            ))}
          </div>
        ) : (
          <span className="text-xs sm:text-sm font-bold text-[#7A6454] py-2">
            Усі смаколики на тарілках!
          </span>
        )}
      </div>

      {/* Animal plates */}
      <div
        className={`w-full max-w-2xl grid gap-3 sm:gap-4 ${
          challenge.plateCount === 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'
        }`}
      >
        {Array.from({ length: challenge.plateCount }, (_, plateIdx) => {
          const isSaveForLater = plateIdx === 2;
          const animalId = !isSaveForLater ? challenge.helperAnimalIds[plateIdx] : null;
          const animal = animalId ? getAnimalById(animalId) : null;
          const count = plateCounts[plateIdx] ?? 0;
          const treatRows = splitIntoBalancedRows(
            Array.from({ length: count }, (_, idx) => idx),
            3
          );
          const removeAriaLabel = isSaveForLater
            ? 'Повернути один гостинець з тарілки «На потім»'
            : `Повернути один гостинець від ${animal?.genitiveName ?? 'друга'}`;
          return (
            <div
              key={isSaveForLater ? 'save-for-later' : animalId ?? `plate-${plateIdx}`}
              className={`rounded-3xl border-3 p-3 sm:p-3.5 flex flex-col items-center justify-between gap-2.5 ${
                done
                  ? 'bg-[#EEF6E6] border-[#2D6A4F]'
                  : isSaveForLater
                    ? 'bg-[#FFFBF2] border-[#E9961A]/45'
                    : 'bg-white border-[#3B281E]/20'
              }`}
            >
              <button
                type="button"
                disabled={done || tableCount === 0}
                data-testid={`fair-share-plate-${plateIdx}`}
                onClick={() => onAddToPlate(plateIdx)}
                className="w-full flex flex-col items-center gap-2 cursor-pointer disabled:cursor-default"
              >
                <div className="w-full flex items-center justify-center gap-2 min-h-[3rem]">
                  {isSaveForLater ? (
                    <>
                      <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#FDF4E3] border-2 border-[#E9961A]/60 flex items-center justify-center text-[#B86A11] shrink-0">
                        <Clock className="w-5 h-5 sm:w-6 sm:h-6" />
                      </span>
                      <span className="font-display text-base sm:text-lg font-bold text-[#3B281E] leading-none whitespace-nowrap">
                        На потім
                      </span>
                    </>
                  ) : (
                    animal && (
                      <>
                        <AnimalPortrait animal={animal} className="w-10 h-10 sm:w-11 sm:h-11 shrink-0" />
                        <span className="font-display text-base sm:text-lg font-bold text-[#3B281E] leading-none truncate min-w-0">
                          {animal.shortName}
                        </span>
                      </>
                    )
                  )}
                </div>

                <div className="w-full min-h-[5.25rem] rounded-2xl bg-[#FFFDF8] border-2 border-dashed border-[#3B281E]/18 p-2 flex flex-col items-center justify-center gap-1">
                  {count > 0 ? (
                    treatRows.map((row, rIdx) => (
                      <div key={rIdx} className="flex items-center justify-center gap-1">
                        {row.map((idx) => (
                          <TreatSvg
                            key={idx}
                            visual={challenge.treatId}
                            className="w-9 h-9 sm:w-10 sm:h-10"
                          />
                        ))}
                      </div>
                    ))
                  ) : (
                    <span className="text-xs font-bold text-[#8C7768]">Натисни сюди +</span>
                  )}
                </div>
              </button>

              <div className="w-full flex items-center justify-between gap-2 px-1">
                <span
                  data-testid={`fair-share-count-${plateIdx}`}
                  className="text-sm font-black text-[#2D6A4F] tabular-nums"
                >
                  У тарілці: {count}
                </span>
                <button
                  type="button"
                  disabled={done || count === 0}
                  data-testid={`fair-share-remove-${plateIdx}`}
                  aria-label={removeAriaLabel}
                  onClick={() => onRemoveFromPlate(plateIdx)}
                  className="w-8 h-8 rounded-xl bg-[#FDF4E3] hover:bg-[#FCEACA] border border-[#E9961A]/50 text-[#3B281E] flex items-center justify-center cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                >
                  <Minus className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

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

      {done ? (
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
      ) : (
        <button
          type="button"
          data-testid="fair-share-check-btn"
          onClick={onCheck}
          className={`flex items-center gap-2.5 px-8 py-3.5 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-2xl border-b-4 border-[#1B4332] shadow-md transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer ${
            wiggleKey === 'fair-share-btn' ? 'animate-wiggle-soft' : ''
          }`}
        >
          <Check className="w-7 h-7" />
          <span>Перевірити!</span>
        </button>
      )}
    </section>
  );
}

/* ============================================================================
 * B4. «Додавання та віднімання на смаколиках»
 * ============================================================================ */

interface AddSubtractStageProps extends CommonStageProps {
  guestAnimal: ReturnType<typeof getAnimalById>;
  challenge: AddSubtractChallenge;
  onChoose: (num: number) => void;
}

export function AddSubtractStage({
  guestAnimal,
  challenge,
  done,
  feedback,
  feedbackTone,
  wiggleKey,
  onChoose,
  onNext,
}: AddSubtractStageProps) {
  const treat = getTreatById(challenge.treatId);
  const isAdd = challenge.operation === 'add';
  const symbol = isAdd ? '+' : '−';

  const storyText = isAdd
    ? `Було ${formatUkrainianPlural(challenge.firstCount, treat.plurals)}, ${guestAnimal.shortName} приносить ще ${formatUkrainianPlural(challenge.secondCount, treat.plurals)}. Скільки стало разом?`
    : `Було ${formatUkrainianPlural(challenge.firstCount, treat.plurals)}, з’їли ${formatUkrainianPlural(challenge.secondCount, treat.plurals)}. Скільки залишилося?`;

  const firstRows = splitIntoBalancedRows(
    Array.from({ length: challenge.firstCount }, (_, idx) => idx),
    4
  );
  const secondRows = splitIntoBalancedRows(
    Array.from({ length: challenge.secondCount }, (_, idx) => idx),
    4
  );

  return (
    <section
      data-testid="add-subtract-stage"
      data-operation={challenge.operation}
      className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/25 p-5 sm:p-7 shadow-md animate-hop-in flex flex-col items-center text-center gap-5"
    >
      <div className="flex items-center gap-4 max-w-2xl">
        <AnimalPortrait animal={guestAnimal} className="w-16 h-16 sm:w-20 sm:h-20 shrink-0" />
        <div className="text-left">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">
            {isAdd ? 'Скільки стало разом?' : 'Скільки залишилося?'}
          </h2>
          <p className="text-sm sm:text-base font-bold text-[#5D473A] leading-snug">
            {storyText}
          </p>
        </div>
      </div>

      {/* Visual treats board */}
      <div className="w-full max-w-2xl rounded-3xl bg-white border-3 border-[#3B281E]/18 px-4 py-5 flex flex-col items-center gap-4 shadow-xs">
        {isAdd ? (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5">
            <div
              data-testid="add-sub-group-first"
              className="flex flex-col items-center justify-center gap-1.5 min-h-[4.5rem] px-3 py-2 rounded-2xl bg-[#FFFDF8] border-2 border-[#3B281E]/12"
            >
              {firstRows.map((row, rIdx) => (
                <div key={rIdx} className="flex items-center justify-center gap-1.5">
                  {row.map((idx) => (
                    <TreatSvg
                      key={idx}
                      visual={challenge.treatId}
                      className="w-10 h-10 sm:w-12 sm:h-12"
                    />
                  ))}
                </div>
              ))}
            </div>

            <span
              aria-hidden="true"
              className="w-11 h-11 rounded-full bg-[#EEF6E6] border-2 border-[#2D6A4F]/55 flex items-center justify-center font-display text-3xl font-bold text-[#2D6A4F] shrink-0"
            >
              +
            </span>

            <div
              data-testid="add-sub-group-second"
              className="flex flex-col items-center justify-center gap-1.5 min-h-[4.5rem] px-3 py-2 rounded-2xl bg-[#F4FAEE] border-2 border-[#2D6A4F]/25"
            >
              {secondRows.map((row, rIdx) => (
                <div key={rIdx} className="flex items-center justify-center gap-1.5">
                  {row.map((idx) => (
                    <TreatSvg
                      key={idx}
                      visual={challenge.treatId}
                      className="w-10 h-10 sm:w-12 sm:h-12"
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div
            data-testid="add-sub-group-sub"
            className="flex flex-col items-center justify-center gap-2"
          >
            {splitIntoBalancedRows(
              Array.from({ length: challenge.firstCount }, (_, idx) => idx),
              5
            ).map((row, rIdx) => (
              <div key={rIdx} className="flex items-center justify-center gap-2">
                {row.map((idx) => {
                  const isRemoved = idx >= challenge.answer;
                  return (
                    <div
                      key={idx}
                      data-removed={isRemoved ? 'true' : 'false'}
                      className={`relative flex items-center justify-center p-1 rounded-xl transition-opacity ${
                        isRemoved ? 'opacity-45 bg-[#FCEEE9]' : ''
                      }`}
                    >
                      <TreatSvg
                        visual={challenge.treatId}
                        className="w-11 h-11 sm:w-12 sm:h-12"
                      />
                      {isRemoved && (
                        <svg
                          viewBox="0 0 40 40"
                          aria-hidden="true"
                          className="absolute inset-0 w-full h-full pointer-events-none"
                        >
                          <line
                            x1="7"
                            y1="33"
                            x2="33"
                            y2="7"
                            stroke="#C94A38"
                            strokeWidth="4"
                            strokeLinecap="round"
                          />
                        </svg>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {challenge.showEquation && (
          <div
            data-testid="add-sub-equation"
            className="flex items-center justify-center gap-2.5 sm:gap-3 font-display text-3xl sm:text-4xl font-bold text-[#3B281E] tabular-nums"
          >
            <span>{challenge.firstCount}</span>
            <span className={isAdd ? 'text-[#2D6A4F]' : 'text-[#C94A38]'}>{symbol}</span>
            <span>{challenge.secondCount}</span>
            <span className="text-[#7A6454]">=</span>
            <span
              className={`inline-flex items-center justify-center min-w-[2.75rem] h-11 sm:h-12 px-2 rounded-xl border-3 ${
                done
                  ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#2D6A4F]'
                  : 'bg-[#FDF4E3] border-dashed border-[#E9961A] text-[#C97B1A]'
              }`}
            >
              {done ? challenge.answer : '?'}
            </span>
          </div>
        )}
      </div>

      <TaskChoiceDivider />

      <BalancedChoiceGrid
        items={challenge.choices}
        getKey={(num) => num}
        gapClass="gap-3 sm:gap-4"
        renderItem={(num) => {
          const isCorrect = done && num === challenge.answer;
          const isWiggling = wiggleKey === `addsub-${num}`;
          return (
            <button
              type="button"
              disabled={done}
              data-testid={`add-sub-choice-${num}`}
              onClick={() => onChoose(num)}
              className={`w-18 h-18 sm:w-20 sm:h-20 rounded-2xl border-3 border-b-5 font-display text-3xl sm:text-4xl font-bold tabular-nums transition-transform cursor-pointer disabled:cursor-default ${
                isCorrect
                  ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#2D6A4F] scale-105'
                  : isWiggling
                    ? 'bg-[#FCEEE9] border-[#D95D39] text-[#B43D1E] animate-wiggle-soft'
                    : done
                      ? 'bg-white border-[#3B281E]/18 text-[#8A7567] opacity-60'
                      : 'bg-white hover:bg-[#FDF4E3] border-[#3B281E]/25 text-[#3B281E] hover:-translate-y-0.5 active:translate-y-0.5'
              }`}
            >
              {num}
            </button>
          );
        }}
      />

      {!done && (
        <button
          type="button"
          onClick={() => soundEngine.speakUk([challenge.spokenPrompt])}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white hover:bg-[#F7EFE0] border-2 border-[#3B281E]/20 text-[#3B281E] font-extrabold text-sm cursor-pointer"
        >
          <Volume2 className="w-4 h-4 text-[#2D6A4F]" />
          <span>Послухати ще раз</span>
        </button>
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

