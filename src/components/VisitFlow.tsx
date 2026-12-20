import React from 'react';
import { ArrowRight, BookOpen, Check, Eye, Gift, Home, Volume2 } from 'lucide-react';
import { AnimalId, getAnimalById, getLetterInfo, getTreatById, inflectByGender } from '../game/data';
import {
  LetterPictureOption,
  PackingTrayState,
  VisitMission,
  createPackingTrayState,
  evaluateBasketCount,
  evaluateDoorKnock,
  evaluateHostPrepTap,
  evaluateLetterChoice,
  evaluateLetterPictureTap,
  formatUkrainianPlural,
  getBasketTreatCount,
  getCelebrateSpeechChunks,
  getLetterMatchMode,
  moveTrayTreatToBasket,
  returnBasketTreatToTray,
  selectUkrainianPluralForm,
  splitIntoBalancedRows,
} from '../game/engine';
import { evaluateSyllableTap } from '../game/syllables';
import {
  AnimalStory,
  canOpenStoryChooser,
} from '../game/stories';
import { soundEngine, spokenLetterLabel, spokenNumberLabel } from '../utils/sound';
import { useMinWidth } from '../utils/useMinWidth';
import { useLongPressZoom } from './ImageZoomModal';
import { AlphabetIllustration, AnimalPortrait, CottageWelcomeScene, TreatSvg } from './StoryIcons';
import { StoryNarratorModal, StoryReaderModal } from './StoryReaderModal';

interface VisitFlowProps {
  mission: VisitMission;
  newlyUnlockedAnimalId: AnimalId | null;
  readStoryIds: readonly string[];
  onToggleStoryRead: (storyId: string, isRead: boolean) => void;
  onCompleteMission: (mission: VisitMission) => void;
  onReturnToVillage: () => void;
  onNextVisit: () => void;
}

type VisitStep =
  | 'remember'
  | 'pack_letter'
  | 'pack_count'
  | 'host_prep'
  | 'syllables'
  | 'knock_door'
  | 'celebrate';

interface LetterPictureCardProps {
  opt: LetterPictureOption;
  isSelected: boolean;
  disabled: boolean;
  isWiggling: boolean;
  onSelect: (optionId: string) => void;
}

function LetterPictureCard({
  opt,
  isSelected,
  disabled,
  isWiggling,
  onSelect,
}: LetterPictureCardProps) {
  const longPressProps = useLongPressZoom(
    {
      title: opt.word,
      imageUrl: opt.imageUrl,
      alt: opt.word,
    },
    { disableShortTap: true }
  );

  return (
    <div
      className={`relative rounded-3xl transition-transform ${
        isWiggling ? 'animate-wiggle-soft' : ''
      }`}
    >
      <button
        type="button"
        {...longPressProps}
        data-zoomable="true"
        onClick={() => {
          if (!disabled) {
            onSelect(opt.id);
          }
        }}
        aria-disabled={disabled}
        aria-label={isSelected ? `Обрано: ${opt.word}` : `Картинка: ${opt.word}`}
        data-target={opt.isTarget ? 'true' : 'false'}
        className={`w-full min-h-[9.25rem] sm:min-h-[10.25rem] p-3 rounded-3xl border-3 flex flex-col items-center justify-center gap-2 shadow-sm transition-transform touch-callout-none select-none ${
          isSelected
            ? 'bg-[#EEF6E6] border-[#2D6A4F] scale-[1.02] cursor-default'
            : disabled
              ? 'bg-white border-[#3B281E]/25 border-b-5 cursor-default opacity-80'
              : isWiggling
                ? 'bg-[#FCEEE9] border-[#D95D39] border-b-5 cursor-pointer'
                : 'bg-white hover:bg-[#FDF4E3] border-[#3B281E]/25 border-b-5 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer'
        }`}
      >
        <img
          src={opt.imageUrl}
          alt={opt.word}
          draggable={false}
          referrerPolicy="no-referrer"
          className="w-24 h-24 sm:w-28 sm:h-28 object-contain rounded-2xl mix-blend-multiply select-none pointer-events-none"
        />
        {isSelected && (
          <span className="font-display text-base sm:text-lg font-bold text-[#2D6A4F] leading-tight">
            {opt.word}
          </span>
        )}
      </button>

      {isSelected ? (
        <span
          aria-hidden="true"
          className="absolute top-2.5 left-2.5 w-7 h-7 rounded-full bg-[#2D6A4F] text-white flex items-center justify-center shadow-sm pointer-events-none"
        >
          <Check className="w-4 h-4" />
        </span>
      ) : (
        <button
          type="button"
          onClick={() => soundEngine.speakUk([opt.word])}
          aria-label={`Послухати: ${opt.word}`}
          className="absolute top-2.5 right-2.5 z-10 w-9 h-9 rounded-full bg-[#FDF4E3] hover:bg-[#FCEACA] border border-[#E9961A]/50 flex items-center justify-center text-[#2D6A4F] shadow-sm cursor-pointer"
        >
          <Volume2 className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export function VisitFlow({
  mission,
  newlyUnlockedAnimalId,
  readStoryIds,
  onToggleStoryRead,
  onCompleteMission,
  onReturnToVillage,
  onNextVisit,
}: VisitFlowProps) {
  const guest = getAnimalById(mission.guestId);
  const host = getAnimalById(mission.hostId);
  const treat = getTreatById(mission.treatId);
  const unlockedFriend = newlyUnlockedAnimalId ? getAnimalById(newlyUnlockedAnimalId) : null;
  const isWide = useMinWidth(640);
  const isDesktop = useMinWidth(900);
  const trayMaxPerRow = isDesktop ? 5 : 4;
  const hostPrepMaxPerRow = isWide ? 6 : 5;

  const [step, setStep] = React.useState<VisitStep>('remember');
  const [peekOpen, setPeekOpen] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string>('');
  const [feedbackTone, setFeedbackTone] = React.useState<'good' | 'hint'>('good');
  const [wiggleKey, setWiggleKey] = React.useState<string | null>(null);
  const [packingTray, setPackingTray] = React.useState<PackingTrayState>(() =>
    createPackingTrayState(mission.trayTotalCount)
  );
  const basketCount = getBasketTreatCount(packingTray);
  const [selectedPictureIds, setSelectedPictureIds] = React.useState<string[]>([]);
  const [letterChallengeDone, setLetterChallengeDone] = React.useState<boolean>(false);
  const [hostPrepIds, setHostPrepIds] = React.useState<string[]>([]);
  const [hostPrepDone, setHostPrepDone] = React.useState<boolean>(false);
  const [placedSyllableIds, setPlacedSyllableIds] = React.useState<string[]>([]);
  const [syllablesDone, setSyllablesDone] = React.useState<boolean>(false);
  const [knockCount, setKnockCount] = React.useState<number>(0);
  const [doorOpened, setDoorOpened] = React.useState<boolean>(false);
  const [knockPulse, setKnockPulse] = React.useState<boolean>(false);
  const knockPulseTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const [mistakesCount, setMistakesCount] = React.useState<number>(0);
  const [storyChooserOpen, setStoryChooserOpen] = React.useState<boolean>(false);
  const [chosenStoryForVisit, setChosenStoryForVisit] = React.useState<AnimalStory | null>(null);
  const [activeStory, setActiveStory] = React.useState<AnimalStory | null>(null);
  const transitionTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTransitionTimer = () => {
    if (transitionTimerRef.current !== null) {
      clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  };

  const speakAndTransition = (
    chunks: string | string[],
    minDelayMs: number,
    onComplete: () => void
  ) => {
    clearTransitionTimer();
    const startedAt = Date.now();
    soundEngine.speakUk(chunks, 380, () => {
      const elapsed = Date.now() - startedAt;
      const remaining = Math.max(220, minDelayMs - elapsed);
      clearTransitionTimer();
      transitionTimerRef.current = setTimeout(() => {
        transitionTimerRef.current = null;
        onComplete();
      }, remaining);
    });
  };

  const letterMatchMode = getLetterMatchMode(mission.targetLetter);
  const buildRememberLetterSpeech = () =>
    letterMatchMode === 'contains'
      ? [
          mission.targetLetter === 'Ь'
            ? 'М’який знак.'
            : `Літера, ${spokenLetterLabel(mission.targetLetter)}.`,
          `У слові, ${mission.targetLetterWord}.`,
        ]
      : [
          `Літера, ${spokenLetterLabel(mission.targetLetter)}.`,
          `Слово, ${mission.targetLetterWord}.`,
        ];

  // Reset internal state when mission changes
  React.useEffect(() => {
    clearTransitionTimer();
    setStep('remember');
    setPeekOpen(false);
    setFeedback('');
    setFeedbackTone('good');
    setWiggleKey(null);
    setPackingTray(createPackingTrayState(mission.trayTotalCount));
    setSelectedPictureIds([]);
    setLetterChallengeDone(false);
    setHostPrepIds([]);
    setHostPrepDone(false);
    setPlacedSyllableIds([]);
    setSyllablesDone(false);
    setKnockCount(0);
    setDoorOpened(false);
    setKnockPulse(false);
    if (knockPulseTimerRef.current) {
      clearTimeout(knockPulseTimerRef.current);
      knockPulseTimerRef.current = null;
    }
    setMistakesCount(0);
    setStoryChooserOpen(false);
    setChosenStoryForVisit(null);
    setActiveStory(null);
    soundEngine.playPageFlip();
    soundEngine.speakUk([
      'Запам’ятай запрошення!',
      ...buildRememberLetterSpeech(),
      `І число, ${spokenNumberLabel(mission.targetCount)}.`,
    ]);
    return () => {
      clearTransitionTimer();
    };
  }, [mission]);

  const handleStartPacking = () => {
    soundEngine.playPop();
    setFeedback('');
    setFeedbackTone('good');
    setStep('pack_letter');
    if (mission.letterChallengeType === 'pick_pictures') {
      const countLabel = mission.letterPictureTargetCount === 2 ? 'дві' : 'три';
      if (letterMatchMode === 'contains') {
        soundEngine.speakUk([
          mission.targetLetter === 'Ь'
            ? `Знайди ${countLabel} картинки, у словах яких є м’який знак!`
            : `Знайди ${countLabel} картинки, у словах яких є літера ${spokenLetterLabel(mission.targetLetter)}!`,
        ]);
      } else {
        soundEngine.speakUk([`Знайди ${countLabel} картинки на літеру з листівочки!`]);
      }
    } else {
      soundEngine.speakUk(['Яку літеру ми запам’ятали на листівочці?']);
    }
  };

  const handlePickLetter = (letter: string) => {
    if (letterChallengeDone) return;
    const res = evaluateLetterChoice(mission, letter);
    if (res.correct) {
      setLetterChallengeDone(true);
      soundEngine.playSuccessChime();
      setFeedbackTone('good');
      setFeedback(res.message);
      speakAndTransition(
        ['Чудово!', `Це літера ${spokenLetterLabel(letter)}.`],
        900,
        () => {
          setFeedback('');
          setStep('pack_count');
          soundEngine.speakUk(['А тепер поклади у кошик потрібну кількість подарунків!'], 380);
        }
      );
    } else {
      setMistakesCount((prev) => prev + 1);
      soundEngine.playSoftHint();
      soundEngine.speakUk([`Це літера ${spokenLetterLabel(letter)}.`, 'Спробуй згадати літеру з листівочки!']);
      setFeedbackTone('hint');
      setFeedback(res.message);
      setWiggleKey(`letter-${letter}`);
      setTimeout(() => setWiggleKey(null), 400);
    }
  };

  const handlePickLetterPicture = (optionId: string) => {
    if (letterChallengeDone) return;
    const res = evaluateLetterPictureTap(
      mission.letterPictureOptions,
      mission.letterPictureTargetCount,
      selectedPictureIds,
      optionId
    );
    if (res.accepted) {
      setSelectedPictureIds(res.nextIds);
      setFeedbackTone('good');
      setFeedback(res.message);
      if (res.completed) {
        setLetterChallengeDone(true);
        soundEngine.playSuccessChime();
        speakAndTransition(
          res.spokenChunks,
          950,
          () => {
            setFeedback('');
            setStep('pack_count');
            soundEngine.speakUk(['А тепер поклади у кошик потрібну кількість подарунків!'], 380);
          }
        );
      } else if (res.tappedOption) {
        soundEngine.playCountNote(res.nextIds.length);
        soundEngine.speakUk([res.tappedOption.word]);
      }
    } else if (res.message) {
      setMistakesCount((prev) => prev + 1);
      soundEngine.playSoftHint();
      soundEngine.speakUk(res.spokenChunks);
      setFeedbackTone('hint');
      setFeedback(res.message);
      setWiggleKey(`pic-${optionId}`);
      setTimeout(() => setWiggleKey(null), 400);
    }
  };

  const handleAddTreat = (trayIndex: number) => {
    const res = moveTrayTreatToBasket(packingTray, trayIndex);
    if (!res.moved) return;
    setPackingTray(res.nextState);
    soundEngine.playCountNote(res.basketCount);
    soundEngine.speakUk([spokenNumberLabel(res.basketCount)]);
    setFeedback('');
  };

  const handleRemoveTreat = (basketIndex: number) => {
    const res = returnBasketTreatToTray(packingTray, basketIndex);
    if (!res.moved) return;
    setPackingTray(res.nextState);
    soundEngine.playPop();
    setFeedback('');
  };

  const goToKnockDoor = () => {
    setFeedback('');
    setFeedbackTone('good');
    setStep('knock_door');
    if (mission.doorChallengeType === 'knocks') {
      const knockWord = selectUkrainianPluralForm(mission.targetCount, ['раз', 'рази', 'разів']);
      soundEngine.speakUk(['Постукай у двері', `${spokenNumberLabel(mission.targetCount)} ${knockWord}!`]);
    } else {
      soundEngine.speakUk(['Обери число з листівочки', 'щоб відчинити двері!']);
    }
  };

  const handleCheckBasket = () => {
    const res = evaluateBasketCount(mission, basketCount);
    if (res.status === 'exact') {
      soundEngine.playSuccessChime();
      setFeedbackTone('good');
      setFeedback(res.message);
      speakAndTransition(res.message, 850, () => {
        if (mission.explorerStep4Type === 'syllables' && mission.syllableChallenge) {
          setFeedback('');
          setStep('syllables');
          soundEngine.speakUk([mission.syllableChallenge.spokenPrompt]);
        } else if (mission.hostPrep) {
          setFeedback('');
          setStep('host_prep');
          if (mission.hostPrep.mode === 'clear_extras') {
            soundEngine.speakUk([
              `${host.shortName} готує для ${guest.genitiveName} улюблене частування!`,
              mission.hostPrep.topic === 'letter'
                ? `Це ${mission.hostPrep.guestTreatWord}! Прибери зайві літери!`
                : 'Порахуй частування і прибери зайві числа!',
            ]);
          } else {
            soundEngine.speakUk([
              `${host.shortName} накриває на стіл для ${guest.genitiveName}!`,
              mission.hostPrep.topic === 'letter'
                ? `Це ${mission.hostPrep.guestTreatWord}! Вибери потрібну літеру!`
                : 'Порахуй частування і вибери потрібне число!',
            ]);
          }
        } else {
          goToKnockDoor();
        }
      });
    } else {
      setMistakesCount((prev) => prev + 1);
      soundEngine.playSoftHint();
      soundEngine.speakUk(res.message);
      setFeedbackTone('hint');
      setFeedback(res.message);
      setWiggleKey('basket-btn');
      setTimeout(() => setWiggleKey(null), 400);
    }
  };

  const handleHostPrepTap = (itemId: string) => {
    if (!mission.hostPrep || hostPrepDone) return;
    const res = evaluateHostPrepTap(mission.hostPrep, itemId, hostPrepIds);
    if (res.accepted) {
      setHostPrepIds(res.nextIds);
      setFeedbackTone('good');
      setFeedback(res.message);
      if (res.completed) {
        setHostPrepDone(true);
        soundEngine.playSuccessChime();
        speakAndTransition(res.message, 900, () => {
          goToKnockDoor();
        });
      } else {
        soundEngine.playCountNote(res.nextIds.length);
      }
    } else if (res.message) {
      setMistakesCount((prev) => prev + 1);
      soundEngine.playSoftHint();
      soundEngine.speakUk(res.message);
      setFeedbackTone('hint');
      setFeedback(res.message);
      setWiggleKey(`prep-${itemId}`);
      setTimeout(() => setWiggleKey(null), 400);
    }
  };

  const handleSyllableTap = (tileId: string) => {
    if (!mission.syllableChallenge || syllablesDone) return;
    const res = evaluateSyllableTap(mission.syllableChallenge, placedSyllableIds, tileId);
    if (res.accepted) {
      setPlacedSyllableIds(res.nextPlacedIds);
      setFeedbackTone('good');
      setFeedback(res.message);
      if (res.completed) {
        setSyllablesDone(true);
        soundEngine.playSuccessChime();
        speakAndTransition(res.message, 950, () => {
          goToKnockDoor();
        });
      } else {
        soundEngine.playCountNote(res.nextPlacedIds.length);
      }
    } else if (res.message) {
      setMistakesCount((prev) => prev + 1);
      soundEngine.playSoftHint();
      setFeedbackTone('hint');
      setFeedback(res.message);
      setWiggleKey(`syl-${tileId}`);
      setTimeout(() => setWiggleKey(null), 400);
    }
  };

  const finishVisit = () => {
    setDoorOpened(true);
    soundEngine.playCelebration();
    onCompleteMission(mission);
    setTimeout(() => {
      setStep('celebrate');
      soundEngine.speakUk(getCelebrateSpeechChunks(host, mission.returnGiftTitle));
    }, 650);
  };

  const handleDoorKnockTap = () => {
    if (doorOpened) return;
    const next = knockCount + 1;
    setKnockCount(next);
    setKnockPulse(true);
    if (knockPulseTimerRef.current) clearTimeout(knockPulseTimerRef.current);
    knockPulseTimerRef.current = setTimeout(() => {
      setKnockPulse(false);
      knockPulseTimerRef.current = null;
    }, 500);
    soundEngine.playWoodKnock(next);

    const res = evaluateDoorKnock(mission, next);
    if (res.status === 'opened') {
      setFeedback(res.message);
      finishVisit();
    } else if (res.status === 'waiting') {
      setFeedback(res.message);
    } else {
      setMistakesCount((prev) => prev + 1);
      soundEngine.playSoftHint();
      setFeedback(res.message);
      setWiggleKey('door-knock');
      setTimeout(() => {
        setWiggleKey(null);
        setKnockCount(0);
      }, 650);
    }
  };

  const handleDoorNumberChoice = (digit: number) => {
    if (doorOpened) return;
    if (digit === mission.targetCount) {
      soundEngine.playWoodKnock(digit);
      setFeedback('Правильно! Двері відчиняються!');
      finishVisit();
    } else {
      setMistakesCount((prev) => prev + 1);
      soundEngine.playSoftHint();
      setFeedback(`Це число ${digit}. Спробуй згадати число з листівочки!`);
      soundEngine.speakUk([`Це число ${spokenNumberLabel(digit)}`]);
      setWiggleKey(`door-num-${digit}`);
      setTimeout(() => setWiggleKey(null), 400);
    }
  };

  const hasSyllablesStep =
    mission.explorerStep4Type === 'syllables' && mission.syllableChallenge !== null;
  const hasStep4 = hasSyllablesStep || mission.hostPrep !== null;
  const stepIndex =
    step === 'remember'
      ? 1
      : step === 'pack_letter'
        ? 2
        : step === 'pack_count'
          ? 3
          : step === 'host_prep' || step === 'syllables'
            ? 4
            : hasStep4
              ? 5
              : 4;

  return (
    <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 pb-10 pt-2 flex flex-col gap-5">
      {/* Compact Progress Steps Bar (no pills, clean editorial breadcrumbs) */}
      {step !== 'celebrate' && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-2">
          <div className="flex flex-wrap items-center gap-2 text-sm sm:text-base font-extrabold text-[#5D473A]">
            <span className={stepIndex === 1 ? 'text-[#2D6A4F] underline underline-offset-4' : ''}>
              1. Запам’ятай
            </span>
            <span aria-hidden="true">·</span>
            <span className={stepIndex === 2 ? 'text-[#2D6A4F] underline underline-offset-4' : ''}>
              2. Літера
            </span>
            <span aria-hidden="true">·</span>
            <span className={stepIndex === 3 ? 'text-[#2D6A4F] underline underline-offset-4' : ''}>
              3. Лічба
            </span>
            {hasStep4 && (
              <>
                <span aria-hidden="true">·</span>
                <span className={stepIndex === 4 ? 'text-[#2D6A4F] underline underline-offset-4' : ''}>
                  {hasSyllablesStep ? '4. Склади' : '4. Стіл'}
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span
              className={
                stepIndex === (hasStep4 ? 5 : 4)
                  ? 'text-[#2D6A4F] underline underline-offset-4'
                  : ''
              }
            >
              {hasStep4 ? '5. У гості' : '4. У гості'}
            </span>
          </div>

          {step !== 'remember' && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playPageFlip();
                setPeekOpen((prev) => !prev);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FDF4E3] hover:bg-[#FCEACA] border-2 border-[#E9961A]/50 text-[#3B281E] font-extrabold text-sm cursor-pointer"
            >
              <Eye className="w-4 h-4 text-[#C97B1A]" />
              <span>{peekOpen ? 'Сховати підказку' : 'Підглянути у листівочку'}</span>
            </button>
          )}
        </div>
      )}

      {/* Optional Peek Card */}
      {peekOpen && step !== 'remember' && step !== 'celebrate' && (
        <div className="rounded-2xl bg-[#FFFDF8] border-2 border-[#E9961A] p-4 flex items-center justify-center gap-6 animate-hop-in">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-[#6E5849]">Літера:</span>
            <span className="w-12 h-12 rounded-xl bg-[#FDF4E3] border-2 border-[#E9961A] flex items-center justify-center font-display text-3xl font-bold text-[#3B281E]">
              {mission.targetLetter}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-[#6E5849]">Число:</span>
            <span className="w-12 h-12 rounded-xl bg-[#EBF6FA] border-2 border-[#3A86A8] flex items-center justify-center font-display text-3xl font-bold text-[#3B281E] tabular-nums">
              {mission.targetCount}
            </span>
          </div>
        </div>
      )}

      {/* STEP 1: REMEMBER INVITATION */}
      {step === 'remember' && (
        <section className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/25 p-6 sm:p-8 shadow-md animate-hop-in flex flex-col items-center text-center gap-6">
          <div className="flex items-center gap-4">
            <AnimalPortrait animal={host} className="w-24 h-24 sm:w-28 sm:h-28" />
            <div className="text-left">
              <div className="text-sm font-extrabold text-[#6E5849]">Листівочка від друга</div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">
                {host.shortName} запрошує {guest.genitiveName}!
              </h1>
              <p className="text-base font-bold text-[#5D473A] mt-1">{host.greeting}</p>
            </div>
          </div>

          {/* Memory Target Plaque (no nested card-within-card) */}
          <div className="w-full max-w-xl grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex flex-col items-center justify-center gap-2.5 p-5 rounded-3xl bg-[#FDF4E3] border-2 border-[#E9961A]/40">
              <span className="text-sm font-extrabold text-[#6E5849]">Запам’ятай літеру</span>
              <div className="w-24 h-24 rounded-2xl bg-white border-3 border-[#E9961A] flex items-center justify-center font-display text-6xl font-bold text-[#3B281E]">
                {mission.targetLetter}
              </div>
              <div className="flex items-center gap-2">
                <AlphabetIllustration
                  info={{
                    ...getLetterInfo(mission.targetLetter),
                    word: mission.targetLetterWord,
                    spokenHint:
                      letterMatchMode === 'contains'
                        ? `${mission.targetLetter} — у слові ${mission.targetLetterWord}`
                        : `${mission.targetLetter} — ${mission.targetLetterWord}`,
                    imageUrl: mission.targetLetterImageUrl,
                  }}
                  className="w-12 h-12"
                />
                <span className="text-lg font-extrabold text-[#3B281E]">
                  {letterMatchMode === 'contains'
                    ? `${mission.targetLetter} — у слові ${mission.targetLetterWord}`
                    : `${mission.targetLetter} — ${mission.targetLetterWord}`}
                </span>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center gap-2.5 p-5 rounded-3xl bg-[#EBF6FA] border-2 border-[#3A86A8]/40">
              <span className="text-sm font-extrabold text-[#6E5849]">Запам’ятай скільки</span>
              <div className="w-24 h-24 rounded-2xl bg-white border-3 border-[#3A86A8] flex items-center justify-center font-display text-6xl font-bold text-[#3B281E] tabular-nums">
                {mission.targetCount}
              </div>
              {mission.difficulty === 'toddler' && (
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {Array.from({ length: mission.targetCount }).map((_, idx) => (
                    <span
                      key={idx}
                      className="w-3.5 h-3.5 rounded-full bg-[#3A86A8]"
                    />
                  ))}
                </div>
              )}
              <div className="flex items-center gap-2">
                <TreatSvg visual={treat.id} className="w-11 h-11" />
                <span className="text-lg font-extrabold text-[#3B281E]">
                  {formatUkrainianPlural(mission.targetCount, treat.plurals)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() =>
                soundEngine.speakUk([
                  'Запам’ятай!',
                  ...buildRememberLetterSpeech(),
                  `І число, ${spokenNumberLabel(mission.targetCount)}.`,
                ])
              }
              className="flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white hover:bg-[#F7EFE0] border-2 border-[#3B281E]/25 text-[#3B281E] font-extrabold text-lg cursor-pointer"
            >
              <Volume2 className="w-5 h-5 text-[#2D6A4F]" />
              <span>Послухати ще раз</span>
            </button>

            <button
              type="button"
              onClick={handleStartPacking}
              className="flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-2xl border-b-4 border-[#1B4332] shadow-md transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
            >
              <span>Ми запам’ятали!</span>
              <ArrowRight className="w-6 h-6" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 2: MEMORY LETTER SELECTION OR 6-PICTURE MATCHING */}
      {step === 'pack_letter' && (
        <section className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/25 p-6 sm:p-8 shadow-md animate-hop-in flex flex-col items-center text-center gap-5">
          <div className="flex items-center gap-4">
            <AnimalPortrait animal={guest} className="w-20 h-20" />
            <div className="text-left">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">
                {mission.letterChallengeType === 'pick_pictures'
                  ? letterMatchMode === 'contains'
                    ? 'Знайди картинки, де є ця літера!'
                    : 'Знайди картинки на літеру з листівочки!'
                  : 'Яка літера була на листівочці?'}
              </h2>
              <p className="text-base font-bold text-[#5D473A]">
                {mission.letterChallengeType === 'pick_pictures'
                  ? letterMatchMode === 'contains'
                    ? `Обери ${mission.letterPictureTargetCount === 2 ? '2' : '3'} картинки, у назвах яких є запам’ятована літера.`
                    : `Обери ${mission.letterPictureTargetCount === 2 ? '2' : '3'} картинки, назви яких починаються на запам’ятовану літеру.`
                  : `Підпиши бантик для подарунка ${inflectByGender(host.gender, { m: 'другу', f: 'подрузі', n: 'другу' })} ${host.dativeName}!`}
              </p>
            </div>
          </div>

          {mission.letterChallengeType === 'pick_pictures' ? (
            <>
              <div className="text-base font-extrabold text-[#3B281E]">
                Обрано:{' '}
                <span className="font-display text-2xl text-[#2D6A4F] tabular-nums">
                  {selectedPictureIds.length}
                </span>{' '}
                з{' '}
                <span className="font-display text-2xl text-[#3B281E] tabular-nums">
                  {mission.letterPictureTargetCount}
                </span>
              </div>

              <div
                data-testid="letter-picture-grid"
                className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4 w-full max-w-2xl"
              >
                {mission.letterPictureOptions.map((opt) => {
                  const isSelected = selectedPictureIds.includes(opt.id);
                  return (
                    <LetterPictureCard
                      key={opt.id}
                      opt={opt}
                      isSelected={isSelected}
                      disabled={isSelected || letterChallengeDone}
                      isWiggling={wiggleKey === `pic-${opt.id}`}
                      onSelect={handlePickLetterPicture}
                    />
                  );
                })}
              </div>
            </>
          ) : (
            <div
              className={`grid gap-4 w-full max-w-xl ${
                mission.letterChoices.length === 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'
              }`}
            >
              {mission.letterChoices.map((letter) => (
                <button
                  key={letter}
                  type="button"
                  onClick={() => handlePickLetter(letter)}
                  aria-label={`Обрати літеру ${letter}`}
                  className={`h-28 sm:h-32 rounded-3xl bg-white hover:bg-[#FDF4E3] border-3 border-[#3B281E]/25 border-b-6 font-display text-5xl sm:text-6xl font-bold text-[#3B281E] shadow-sm transition-transform hover:-translate-y-1 active:translate-y-0.5 cursor-pointer ${
                    wiggleKey === `letter-${letter}` ? 'animate-wiggle-soft border-[#D95D39]' : ''
                  }`}
                >
                  {letter}
                </button>
              ))}
            </div>
          )}

          {feedback && (
            <p
              className={`text-lg font-extrabold min-h-7 ${
                feedbackTone === 'hint' ? 'text-[#D95D39]' : 'text-[#2D6A4F]'
              }`}
            >
              {feedback}
            </p>
          )}
        </section>
      )}

      {/* STEP 3: COUNTING & PACKING TREATS */}
      {step === 'pack_count' && (
        <section className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/25 p-5 sm:p-6 shadow-md animate-hop-in flex flex-col items-center text-center gap-4">
          <div className="flex items-center gap-4">
            <AnimalPortrait animal={guest} className="w-16 h-16 sm:w-20 sm:h-20" />
            <div className="text-left">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">
                Склади гостинці у кошик!
              </h2>
              <p className="text-sm sm:text-base font-bold text-[#5D473A]">
                Натискай на смаколики, щоб покласти потрібну кількість з пам’яті.
              </p>
            </div>
          </div>

          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            {/* Available Treats Tray */}
            <div className="rounded-2xl bg-white border-2 border-[#3B281E]/18 p-4 flex flex-col items-center justify-start gap-3">
              <div className="min-h-8 flex items-center justify-center text-base font-extrabold text-[#5D473A]">
                Натисни, щоб покласти ({treat.giftTitle})
              </div>

              <div data-testid="treat-tray-grid" className="flex flex-col items-center gap-2.5">
                {splitIntoBalancedRows(
                  packingTray.traySlots.map((hasTreat, idx) => ({ hasTreat, idx })),
                  trayMaxPerRow
                ).map((row, rowIdx) => (
                  <div key={rowIdx} data-row-index={rowIdx} className="flex items-center justify-center gap-2.5">
                    {row.map(({ hasTreat, idx }) =>
                      hasTreat ? (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleAddTreat(idx)}
                          data-slot-index={idx}
                          data-filled="true"
                          aria-label={`Покласти ${treat.plurals[0]} у кошик (${idx + 1})`}
                          className="w-14 h-14 sm:w-15 sm:h-15 rounded-2xl bg-[#FFF9EE] hover:bg-[#FDF4E3] border-2 border-[#3B281E]/20 p-0.5 overflow-hidden flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                        >
                          <TreatSvg visual={treat.id} className="w-full h-full" />
                        </button>
                      ) : (
                        <div
                          key={idx}
                          aria-hidden="true"
                          data-slot-index={idx}
                          data-filled="false"
                          className="w-14 h-14 sm:w-15 sm:h-15 rounded-2xl border-2 border-dashed border-[#3B281E]/12 bg-[#FFF9EE]/40"
                        />
                      )
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Woven Basket */}
            <div className="rounded-2xl bg-[#FDF4E3] border-2 border-[#C97B1A]/50 p-4 flex flex-col items-center justify-start gap-3">
              <div className="min-h-8 flex items-center justify-center gap-2 text-base font-extrabold text-[#3B281E]">
                <span>У кошику зараз:</span>
                <span className="font-display text-3xl text-[#2D6A4F] tabular-nums leading-none">
                  {basketCount}
                </span>
              </div>

              <div data-testid="treat-basket-grid" className="flex flex-col items-center gap-2.5">
                {splitIntoBalancedRows(
                  packingTray.basketSlots.map((originTrayIdx, idx) => ({ originTrayIdx, idx })),
                  trayMaxPerRow
                ).map((row, rowIdx) => (
                  <div key={rowIdx} data-row-index={rowIdx} className="flex items-center justify-center gap-2.5">
                    {row.map(({ originTrayIdx, idx }) => {
                      const hasTreat = originTrayIdx !== null;
                      return hasTreat ? (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleRemoveTreat(idx)}
                          data-slot-index={idx}
                          data-filled="true"
                          aria-label={`Забрати гостинець з кошика (${idx + 1})`}
                          className="w-14 h-14 sm:w-15 sm:h-15 rounded-2xl bg-white border-2 border-[#C97B1A]/40 p-0.5 overflow-hidden flex items-center justify-center shadow-sm hover:bg-[#FCEEE9] transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                        >
                          <TreatSvg visual={treat.id} className="w-full h-full" />
                        </button>
                      ) : (
                        <div
                          key={idx}
                          aria-hidden="true"
                          data-slot-index={idx}
                          data-filled="false"
                          className="w-14 h-14 sm:w-15 sm:h-15 rounded-2xl border-2 border-dashed border-[#C97B1A]/25 bg-white/45"
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {feedback && (
            <p className="text-base sm:text-lg font-extrabold text-[#D95D39]">
              {feedback}
            </p>
          )}

          <button
            type="button"
            onClick={handleCheckBasket}
            className={`flex items-center gap-2.5 px-8 py-3.5 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-2xl border-b-4 border-[#1B4332] shadow-md transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer ${
              wiggleKey === 'basket-btn' ? 'animate-wiggle-soft' : ''
            }`}
          >
            <Check className="w-7 h-7" />
            <span>Готово! Нести в гості!</span>
          </button>
        </section>
      )}

      {/* STEP 4 (EXPLORER 4+): HOST PREPARES GUEST'S FAVORITE TREAT */}
      {step === 'host_prep' && mission.hostPrep && (() => {
        const guestTreat = getTreatById(mission.hostPrep.guestTreatId);
        return (
          <section className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/25 p-5 sm:p-6 shadow-md animate-hop-in flex flex-col items-center text-center gap-4">
            <div className="flex items-center gap-4">
              <AnimalPortrait animal={host} className="w-18 h-18 sm:w-20 sm:h-20" />
              <div className="text-left">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">
                  {mission.hostPrep.mode === 'clear_extras'
                    ? `${host.shortName} готується до зустрічі ${guest.genitiveName}!`
                    : `${host.shortName} накриває на стіл для ${guest.genitiveName}!`}
                </h2>
                <p className="text-sm sm:text-base font-bold text-[#5D473A]">
                  {mission.hostPrep.mode === 'clear_extras'
                    ? mission.hostPrep.topic === 'letter'
                      ? `Прибери зі столу зайві літери — залиш першу літеру улюбленого смаколика ${guest.genitiveName}!`
                      : `Порахуй смаколики, які полюбляє ${guest.shortName}, та прибери зайві числа!`
                    : mission.hostPrep.topic === 'letter'
                      ? `Вибери картки з першою літерою улюбленого смаколика ${guest.genitiveName} і накрий на стіл!`
                      : `Порахуй смаколики, які полюбляє ${guest.shortName}, та накрий стіл потрібним числом!`}
                </p>
              </div>
            </div>

            {/* Guest's Favorite Treat Visual Tray (Host prepares what the Guest loves in preparedCount) */}
            <div className="w-full max-w-xl rounded-2xl bg-white border-2 border-[#E9961A]/50 p-3.5 flex flex-col items-center gap-2.5">
              <div className="w-full flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <AnimalPortrait animal={guest} className="w-9 h-9 shrink-0" />
                  <span className="text-sm sm:text-base font-extrabold text-[#3B281E] text-left">
                    {guest.shortName} любить{' '}
                    <strong className="text-[#2D6A4F]">
                      {mission.hostPrep.topic === 'letter'
                        ? mission.hostPrep.guestTreatAccusativeWord
                        : guestTreat.accusativeGiftTitle}
                    </strong>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    soundEngine.speakUk(
                      mission.hostPrep!.topic === 'letter'
                        ? [
                            `${guest.shortName} любить ${mission.hostPrep!.guestTreatAccusativeWord}.`,
                            'Яка перша літера?',
                          ]
                        : [
                            `${host.shortName} готує ${guestTreat.accusativeGiftTitle}.`,
                            'Порахуй, скільки їх!',
                          ]
                    )
                  }
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FDF4E3] hover:bg-[#FCEACA] border border-[#E9961A]/40 text-xs font-extrabold text-[#3B281E] cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-[#2D6A4F]" />
                  <span>Послухати</span>
                </button>
              </div>

              <div
                data-testid="host-prep-treats"
                className="flex flex-col items-center justify-center gap-2 py-0.5"
                aria-label={`${mission.hostPrep.preparedCount} смаколиків`}
              >
                {splitIntoBalancedRows(
                  Array.from({ length: mission.hostPrep.preparedCount }, (_, idx) => idx),
                  hostPrepMaxPerRow
                ).map((row, rowIdx) => (
                  <div key={rowIdx} data-row-index={rowIdx} className="flex items-center justify-center gap-2">
                    {row.map((idx) => (
                      <TreatSvg
                        key={idx}
                        visual={mission.hostPrep!.guestTreatId}
                        className="w-12 h-12 sm:w-14 sm:h-14"
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {mission.hostPrep.mode === 'clear_extras' ? (
              <div className="w-full max-w-xl rounded-3xl bg-[#F7EFE0] border-3 border-[#C97B1A]/45 p-4 sm:p-5 flex flex-col gap-3">
                <div className="text-base font-extrabold text-[#3B281E]">
                  Залишилося прибрати зайвих:{' '}
                  <span className="font-display text-2xl text-[#D95D39] tabular-nums">
                    {mission.hostPrep.items.filter((i) => !i.isNeeded).length - hostPrepIds.length}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {mission.hostPrep.items.map((item) => {
                    const isCleared = hostPrepIds.includes(item.id);
                    if (isCleared) {
                      return (
                        <div
                          key={item.id}
                          aria-hidden="true"
                          className="h-20 sm:h-24 rounded-2xl border-2 border-dashed border-[#C97B1A]/30 bg-[#EFE6D2]/60 flex items-center justify-center text-[#2D6A4F]/45"
                        >
                          <Check className="w-7 h-7" />
                        </div>
                      );
                    }
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleHostPrepTap(item.id)}
                        aria-label={
                          mission.hostPrep!.topic === 'letter'
                            ? `Прибрати літеру ${item.label}`
                            : `Прибрати число ${item.label}`
                        }
                        className={`h-20 sm:h-24 rounded-2xl bg-white hover:bg-[#FCEEE9] border-3 border-[#3B281E]/25 border-b-5 font-display text-4xl sm:text-5xl font-bold text-[#3B281E] tabular-nums shadow-sm transition-transform hover:-translate-y-0.5 active:scale-95 cursor-pointer ${
                          wiggleKey === `prep-${item.id}` ? 'animate-wiggle-soft border-[#D95D39]' : ''
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="w-full max-w-xl flex flex-col gap-4">
                {/* Festive Table Placemats */}
                <div className="rounded-3xl bg-[#F7EFE0] border-3 border-[#2D6A4F]/35 p-4 flex flex-col items-center gap-2.5">
                  <div className="text-base font-extrabold text-[#3B281E]">
                    Святковий стіл: накрито{' '}
                    <span className="font-display text-2xl text-[#2D6A4F] tabular-nums">
                      {hostPrepIds.length}
                    </span>{' '}
                    з{' '}
                    <span className="font-display text-2xl text-[#3B281E] tabular-nums">
                      {mission.hostPrep.neededCount}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-4">
                    {Array.from({ length: mission.hostPrep.neededCount }).map((_, slotIdx) => {
                      const placedId = hostPrepIds[slotIdx];
                      const placedItem = placedId
                        ? mission.hostPrep!.items.find((i) => i.id === placedId)
                        : null;
                      if (placedItem) {
                        return (
                          <div
                            key={slotIdx}
                            className="relative w-18 h-18 sm:w-20 sm:h-20 rounded-2xl bg-[#2D6A4F] border-3 border-[#1B4332] text-white font-display text-3xl sm:text-4xl font-bold flex items-center justify-center shadow-md tabular-nums animate-hop-in"
                          >
                            {placedItem.label}
                            <div className="absolute -right-2 -bottom-2 w-8 h-8 rounded-xl bg-[#FFF9EE] border-2 border-[#1B4332] overflow-hidden flex items-center justify-center">
                              <TreatSvg visual={mission.hostPrep!.guestTreatId} className="w-full h-full" />
                            </div>
                          </div>
                        );
                      }
                      return (
                        <div
                          key={slotIdx}
                          className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl border-3 border-dashed border-[#C97B1A]/55 bg-white/70 text-[#C97B1A] font-display text-3xl font-bold flex items-center justify-center"
                        >
                          ?
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Cards Tray */}
                <div className="rounded-2xl bg-white border-2 border-[#3B281E]/18 p-3.5 sm:p-4 flex flex-col gap-2.5">
                  <div className="text-sm font-extrabold text-[#5D473A]">
                    Обери потрібні картки з таці:
                  </div>
                  <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                    {mission.hostPrep.items.map((item) => {
                      const isPlaced = hostPrepIds.includes(item.id);
                      if (isPlaced) {
                        return (
                          <div
                            key={item.id}
                            aria-hidden="true"
                            className="h-18 sm:h-20 rounded-2xl border-2 border-[#2D6A4F]/30 bg-[#EEF6E6] flex items-center justify-center text-[#2D6A4F]"
                          >
                            <Check className="w-7 h-7" />
                          </div>
                        );
                      }
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleHostPrepTap(item.id)}
                          aria-label={
                            mission.hostPrep!.topic === 'letter'
                              ? `Поставити на стіл літеру ${item.label}`
                              : `Поставити на стіл число ${item.label}`
                          }
                          className={`h-18 sm:h-20 rounded-2xl bg-[#FFF9EE] hover:bg-[#FDF4E3] border-3 border-[#3B281E]/25 border-b-5 font-display text-3xl sm:text-4xl font-bold text-[#3B281E] tabular-nums shadow-sm transition-transform hover:-translate-y-0.5 active:scale-95 cursor-pointer ${
                            wiggleKey === `prep-${item.id}` ? 'animate-wiggle-soft border-[#D95D39]' : ''
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {feedback && (
              <p
                className={`text-lg font-extrabold min-h-7 ${
                  feedbackTone === 'hint' ? 'text-[#D95D39]' : 'text-[#2D6A4F]'
                }`}
              >
                {feedback}
              </p>
            )}
          </section>
        );
      })()}

      {/* STEP 4 (EXPLORER 4+ ALTERNATE): ASSEMBLE WORD OR PHRASE FROM SYLLABLES */}
      {step === 'syllables' && mission.syllableChallenge && (() => {
        const challenge = mission.syllableChallenge;
        const headerAnimal = challenge.kind === 'guest' ? guest : host;
        let slotCursor = 0;

        return (
          <section
            data-testid="syllables-section"
            data-syllable-kind={challenge.kind}
            className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/25 p-5 sm:p-6 shadow-md animate-hop-in flex flex-col items-center text-center gap-4"
          >
            <div className="flex items-center gap-4">
              <AnimalPortrait animal={headerAnimal} className="w-18 h-18 sm:w-20 sm:h-20 shrink-0" />
              <div className="text-left">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">
                  Додай потрібні склади!
                </h2>
                <p className="text-sm sm:text-base font-bold text-[#5D473A]">
                  {challenge.questionText}
                </p>
              </div>
            </div>

            {/* Visual Hint Plaque + Listen Button */}
            <div className="w-full max-w-xl rounded-2xl bg-white border-2 border-[#E9961A]/50 p-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <div className="flex items-center justify-center shrink-0">
                {challenge.kind === 'house' && (
                  <img
                    src={host.cottageImageUrl}
                    alt={`Хатинка ${host.genitiveName}`}
                    referrerPolicy="no-referrer"
                    className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover border-2 border-[#E9961A]/40 shadow-sm"
                  />
                )}
                {challenge.kind === 'guest' && (
                  <AnimalPortrait animal={guest} className="w-24 h-24 sm:w-28 sm:h-28" />
                )}
                {challenge.kind === 'host' && (
                  <AnimalPortrait animal={host} className="w-24 h-24 sm:w-28 sm:h-28" />
                )}
                {challenge.kind === 'treat' && (
                  <TreatSvg visual={mission.treatId} className="w-24 h-24 sm:w-28 sm:h-28" />
                )}
                {challenge.kind === 'return_gift' && (
                  <TreatSvg visual={mission.returnGiftVisual} className="w-24 h-24 sm:w-28 sm:h-28" />
                )}
              </div>

              <div className="flex flex-col items-center sm:items-start gap-2.5">
                <p className="text-sm sm:text-base font-bold text-[#5D473A] text-center sm:text-left">
                  Натискай склади по черзі, щоб скласти повну назву!
                </p>
                <button
                  type="button"
                  onClick={() => soundEngine.speakUk([challenge.displayTitle])}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FDF4E3] hover:bg-[#FCEACA] border border-[#E9961A]/50 text-sm font-extrabold text-[#3B281E] cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-[#2D6A4F]" />
                  <span>Послухати</span>
                </button>
              </div>
            </div>

            {/* Word-grouped Syllable Slots */}
            <div className="w-full max-w-2xl rounded-3xl bg-[#F7EFE0] border-3 border-[#2D6A4F]/35 p-4 sm:p-5 flex flex-col items-center gap-3">
              <div className="text-sm sm:text-base font-extrabold text-[#3B281E]">
                Складено складів:{' '}
                <span className="font-display text-2xl text-[#2D6A4F] tabular-nums">
                  {placedSyllableIds.length}
                </span>{' '}
                з{' '}
                <span className="font-display text-2xl text-[#3B281E] tabular-nums">
                  {challenge.flatSyllables.length}
                </span>
              </div>

              <div
                data-testid="syllable-slots"
                className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 py-1"
              >
                {challenge.wordGroups.map((word, wordIdx) => (
                  <div
                    key={wordIdx}
                    data-word-index={wordIdx}
                    className="flex flex-wrap items-center justify-center gap-1.5"
                  >
                    {word.map((_, sIdx) => {
                      const globalIdx = slotCursor++;
                      const placedId = placedSyllableIds[globalIdx];
                      const placedTile = placedId
                        ? challenge.tiles.find((t) => t.id === placedId)
                        : null;
                      const isNext = globalIdx === placedSyllableIds.length && !syllablesDone;

                      if (placedTile) {
                        return (
                          <div
                            key={sIdx}
                            data-slot-index={globalIdx}
                            data-filled="true"
                            className="min-w-[3.25rem] sm:min-w-[4rem] h-12 sm:h-14 px-2.5 sm:px-3 rounded-2xl bg-[#2D6A4F] border-3 border-[#1B4332] text-white font-display text-lg sm:text-xl font-bold flex items-center justify-center shadow-md animate-hop-in"
                          >
                            {placedTile.text}
                          </div>
                        );
                      }

                      return (
                        <div
                          key={sIdx}
                          data-slot-index={globalIdx}
                          data-filled="false"
                          className={`min-w-[3.25rem] sm:min-w-[4rem] h-12 sm:h-14 px-2.5 sm:px-3 rounded-2xl border-3 border-dashed font-display text-xl font-bold flex items-center justify-center transition-colors ${
                            isNext
                              ? 'border-[#E9961A] bg-[#FDF4E3] text-[#C97B1A]'
                              : 'border-[#C97B1A]/35 bg-white/70 text-[#C97B1A]/45'
                          }`}
                        >
                          {isNext ? '?' : '·'}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            {/* Shuffled Wooden Syllable Tiles Bank */}
            <div className="w-full max-w-2xl rounded-2xl bg-white border-2 border-[#3B281E]/18 p-4 flex flex-col items-center gap-3">
              <div className="text-sm font-extrabold text-[#5D473A]">
                Обери наступний склад:
              </div>
              <div
                data-testid="syllable-tiles-bank"
                className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5"
              >
                {challenge.tiles.map((tile) => {
                  const isPlaced = placedSyllableIds.includes(tile.id);
                  if (isPlaced) {
                    return (
                      <div
                        key={tile.id}
                        aria-hidden="true"
                        className="min-w-[3.75rem] sm:min-w-[4.75rem] h-14 sm:h-16 px-3 rounded-2xl border-2 border-[#2D6A4F]/30 bg-[#EEF6E6] flex items-center justify-center text-[#2D6A4F]"
                      >
                        <Check className="w-6 h-6" />
                      </div>
                    );
                  }
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      data-testid={`syllable-tile-${tile.id}`}
                      data-syllable-text={tile.text}
                      onClick={() => handleSyllableTap(tile.id)}
                      aria-label={`Обрати склад ${tile.text}`}
                      className={`min-w-[3.75rem] sm:min-w-[4.75rem] h-14 sm:h-16 px-3 sm:px-4 rounded-2xl bg-[#FFF9EE] hover:bg-[#FDF4E3] border-3 border-[#3B281E]/25 border-b-5 font-display text-xl sm:text-2xl font-bold text-[#3B281E] shadow-sm transition-transform hover:-translate-y-0.5 active:scale-95 cursor-pointer ${
                        wiggleKey === `syl-${tile.id}` ? 'animate-wiggle-soft border-[#D95D39]' : ''
                      }`}
                    >
                      {tile.text}
                    </button>
                  );
                })}
              </div>
            </div>

            {feedback && (
              <p
                className={`text-lg font-extrabold min-h-7 ${
                  feedbackTone === 'hint' ? 'text-[#D95D39]' : 'text-[#2D6A4F]'
                }`}
              >
                {feedback}
              </p>
            )}
          </section>
        );
      })()}

      {/* STEP 4/5: KNOCK ON THE DOOR / MATCH HOUSE NUMBER */}
      {step === 'knock_door' && (
        <section className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/25 p-6 sm:p-8 shadow-md animate-hop-in flex flex-col items-center text-center gap-6">
          <div className="flex items-center gap-4">
            <AnimalPortrait animal={guest} className="w-20 h-20" />
            <div className="text-left">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">
                Ми біля хатинки {host.genitiveName}!
              </h2>
              <p className="text-base font-bold text-[#5D473A]">
                {mission.doorChallengeType === 'knocks'
                  ? 'Постукай у двері стільки разів, яке число було на листівочці!'
                  : 'Натисни на табличку з числом, яке було на листівочці!'}
              </p>
            </div>
          </div>

          {mission.doorChallengeType === 'knocks' ? (
            <div className="flex flex-col items-center gap-4">
              <button
                type="button"
                onClick={handleDoorKnockTap}
                aria-label="Постукати у двері"
                data-testid="door-knock-button"
                className={`group relative w-60 sm:w-68 aspect-[3/4] rounded-3xl overflow-hidden bg-[#FFF9EE] border-3 border-[#3B281E]/25 shadow-lg transition-transform hover:-translate-y-0.5 active:scale-95 cursor-pointer ${
                  wiggleKey === 'door-knock' ? 'animate-wiggle-soft' : ''
                } ${doorOpened ? 'opacity-65 scale-95' : ''}`}
              >
                <img
                  src={host.doorImageUrl}
                  alt={`Двері хатинки ${host.genitiveName}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain pointer-events-none select-none"
                />
                {knockPulse && (
                  <div
                    data-testid="door-knock-bubble"
                    className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-[#3B281E]/90 text-white font-display text-lg font-bold shadow-md whitespace-nowrap animate-hop-in pointer-events-none"
                  >
                    Тук-тук!
                  </div>
                )}
              </button>

              <div className="flex items-center gap-2 text-xl font-extrabold text-[#3B281E]">
                <span>Стуків:</span>
                <span className="font-display text-3xl text-[#2D6A4F] tabular-nums">
                  {knockCount}
                </span>
              </div>
            </div>
          ) : (
            <div
              className={`grid gap-4 w-full max-w-xl ${
                mission.doorNumberChoices.length === 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'
              }`}
            >
              {mission.doorNumberChoices.map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleDoorNumberChoice(num)}
                  aria-label={`Обрати число ${num}`}
                  className={`h-28 sm:h-32 rounded-3xl bg-white hover:bg-[#EBF6FA] border-3 border-[#3B281E]/25 border-b-6 font-display text-5xl font-bold text-[#3B281E] tabular-nums shadow-sm transition-transform hover:-translate-y-1 active:translate-y-0.5 cursor-pointer ${
                    wiggleKey === `door-num-${num}` ? 'animate-wiggle-soft border-[#D95D39]' : ''
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          )}

          {feedback && (
            <p className="text-lg font-extrabold text-[#2D6A4F] min-h-7">{feedback}</p>
          )}
        </section>
      )}

      {/* STEP 5: CELEBRATION & TWO-WAY GIFT EXCHANGE WITH COTTAGE WELCOME SCENE */}
      {step === 'celebrate' && (() => {
        const canChooseStory = canOpenStoryChooser(
          mistakesCount,
          mission.guestId,
          mission.hostId,
          chosenStoryForVisit
        );
        const chosenNarrator = chosenStoryForVisit
          ? getAnimalById(chosenStoryForVisit.narratorId)
          : null;

        return (
          <section
            data-testid="visit-celebrate-section"
            data-mistakes-count={mistakesCount}
            className="rounded-3xl bg-[#FFF9EE] border-4 border-[#2D6A4F] p-5 sm:p-8 shadow-lg animate-pop-celebrate flex flex-col items-center text-center gap-6"
          >
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2D6A4F]">
                Ура! Чудове гостювання!
              </h1>
              <p className="text-lg font-bold text-[#5D473A] mt-1">
                Ти чудово запам’ятав літеру <strong className="text-[#3B281E]">{mission.targetLetter}</strong> і число{' '}
                <strong className="text-[#3B281E] tabular-nums">{mission.targetCount}</strong>!
              </p>
            </div>

            {/* Large Cottage + Owner + Overlaid Guest Composition or Custom Interior Scene */}
            <CottageWelcomeScene
              host={host}
              guest={guest}
              treatVisual={mission.treatId}
              sceneStyle={mission.sceneStyle}
            />

            {/* Two-way Gifts */}
            <div className="w-full max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white border-2 border-[#3B281E]/15 p-4 flex items-center gap-3.5 text-left">
                <TreatSvg visual={mission.treatId} className="w-16 h-16 shrink-0" />
                <div>
                  <div className="text-xs font-extrabold text-[#6E5849]">
                    Твій подарунок для {host.genitiveName}
                  </div>
                  <div className="font-display text-lg font-bold text-[#3B281E]">
                    {formatUkrainianPlural(mission.targetCount, treat.plurals)}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white border-2 border-[#E9961A] p-4 flex items-center gap-3.5 text-left">
                <TreatSvg visual={mission.returnGiftVisual} className="w-16 h-16 shrink-0" />
                <div>
                  <div className="text-xs font-extrabold text-[#D95D39]">Подарунок тобі від {host.genitiveName}</div>
                  <div className="font-display text-lg font-bold text-[#3B281E]">
                    {mission.returnGiftTitle}
                  </div>
                </div>
              </div>
            </div>

            {/* New Animal Friend Unlock Banner */}
            {unlockedFriend && (
              <div className="w-full max-w-2xl rounded-2xl bg-[#EEF6E6] border-2 border-[#2D6A4F] p-4 flex items-center justify-center gap-4 animate-hop-in">
                <AnimalPortrait animal={unlockedFriend} className="w-18 h-18 shrink-0" />
                <div className="text-left">
                  <div className="text-sm font-extrabold text-[#2D6A4F]">Новий друг на галявині!</div>
                  <div className="font-display text-xl font-bold text-[#3B281E]">
                    {unlockedFriend.name} чекає у гості!
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
              <button
                type="button"
                onClick={onReturnToVillage}
                className="flex items-center gap-2 px-6 py-4 rounded-2xl bg-white hover:bg-[#F7EFE0] border-2 border-[#3B281E]/25 text-[#3B281E] font-extrabold text-lg cursor-pointer whitespace-nowrap"
              >
                <Home className="w-5 h-5 text-[#2D6A4F]" />
                <span>На галявину</span>
              </button>

              {canChooseStory ? (
                <button
                  type="button"
                  data-testid="tell-story-button"
                  onClick={() => {
                    if (chosenStoryForVisit !== null) return;
                    soundEngine.playPageFlip();
                    setStoryChooserOpen(true);
                  }}
                  className="flex items-center gap-2.5 px-7 py-4 rounded-2xl bg-[#FDF4E3] hover:bg-[#FCEACA] border-2 border-[#E9961A] border-b-4 text-[#3B281E] font-display font-bold text-xl shadow-sm transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="w-6 h-6 text-[#C97B1A]" />
                  <span>Розповісти історію</span>
                </button>
              ) : (
                mistakesCount === 0 &&
                chosenStoryForVisit !== null &&
                chosenNarrator !== null && (
                  <button
                    type="button"
                    data-testid="reread-story-button"
                    aria-label={`Перечитати обрану історію: ${chosenStoryForVisit.title}`}
                    onClick={() => {
                      soundEngine.playPageFlip();
                      setActiveStory(chosenStoryForVisit);
                    }}
                    className="flex items-center gap-2.5 px-6 py-4 rounded-2xl bg-[#FDF4E3] hover:bg-[#FCEACA] border-2 border-[#E9961A]/75 text-[#3B281E] font-bold text-lg shadow-sm transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer whitespace-nowrap"
                  >
                    <BookOpen className="w-5 h-5 text-[#C97B1A]" />
                    <span>Історія {chosenNarrator.genitiveName}</span>
                  </button>
                )
              )}

              <button
                type="button"
                onClick={onNextVisit}
                className="flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-xl border-b-4 border-[#1B4332] shadow-md cursor-pointer whitespace-nowrap"
              >
                <Gift className="w-6 h-6" />
                <span>Ще в гості!</span>
              </button>
            </div>
          </section>
        );
      })()}

      {step === 'celebrate' &&
        storyChooserOpen &&
        canOpenStoryChooser(
          mistakesCount,
          mission.guestId,
          mission.hostId,
          chosenStoryForVisit
        ) && (
          <StoryNarratorModal
            guest={guest}
            host={host}
            readStoryIds={readStoryIds}
            onSelectStory={(story) => {
              setChosenStoryForVisit(story);
              setStoryChooserOpen(false);
              setActiveStory(story);
            }}
            onClose={() => setStoryChooserOpen(false)}
          />
        )}

      {step === 'celebrate' && activeStory && (
        <StoryReaderModal
          story={activeStory}
          isRead={readStoryIds.includes(activeStory.id)}
          onToggleRead={onToggleStoryRead}
          onClose={() => setActiveStory(null)}
        />
      )}
    </main>
  );
}
