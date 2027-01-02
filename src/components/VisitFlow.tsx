import React from 'react';
import { ArrowRight, BookOpen, Check, Eye, Gift, Home, Sparkles, Star, Volume2 } from 'lucide-react';
import { AnimalId, getAnimalById, getLetterInfo, getTreatById, inflectByGender } from '../game/data';
import {
  LetterPictureOption,
  PackingTrayState,
  VisitMission,
  VisitStageKind,
  VisitStageSlot,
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
  CompareChoice,
  FairShareState,
  createFairShareState,
  evaluateAddSubtractChoice,
  evaluateCompareChoice,
  evaluateFairShare,
  evaluateMissingNumberChoice,
  moveNextTableTreatToPlate,
  returnOnePlateTreatToTable,
} from '../game/mathTasks';
import {
  SoundKind,
  evaluateHearLetterChoice,
  evaluateLetterCasePairMatch,
  evaluateLetterCaseSingle,
  evaluateMissingLetterChoice,
  evaluateReadMatchChoice,
  evaluateSyllableCountAnswer,
  evaluateVowelConsonantPlacement,
  evaluateWordAnagramTap,
} from '../game/literacyTasks';
import { evaluateOddOneOutChoice } from '../game/logicTasks';
import { loadVisitDraft, saveVisitDraft } from '../game/sessionStorage';
import {
  ANIMAL_STORIES,
  AnimalStory,
  canOpenStoryChooser,
} from '../game/stories';
import { useBackHandler } from '../utils/backNavigation';
import { musicPreviewEngine } from '../utils/musicPreviewSynth';
import { soundEngine, spokenLetterLabel, spokenNumberLabel } from '../utils/sound';
import { useMinWidth } from '../utils/useMinWidth';
import { BalancedChoiceGrid } from './ChoiceLayout';
import { useLongPressZoom } from './ImageZoomModal';
import { AlphabetIllustration, AnimalPortrait, CottageWelcomeScene, TreatSvg } from './StoryIcons';
import { StoryNarratorModal, StoryReaderModal } from './StoryReaderModal';
import {
  AddSubtractStage,
  CompareStage,
  FairShareStage,
  MissingNumberStage,
} from './MathTaskStages';
import {
  HearLetterStage,
  LetterCaseStage,
  MissingLetterStage,
  ReadMatchStage,
  SyllableCountStage,
  VowelConsonantStage,
  WordAnagramStage,
} from './LiteracyTaskStages';
import { OddOneOutStage } from './LogicTaskStages';

interface VisitFlowProps {
  mission: VisitMission;
  newlyUnlockedAnimalId: AnimalId | null;
  readStoryIds: readonly string[];
  pendingIntroKind?: 'nature_meeting' | 'recommendation' | null;
  onOpenIntroduction?: () => void;
  onToggleStoryRead: (storyId: string, isRead: boolean) => void;
  onCompleteMission: (mission: VisitMission) => void;
  onReturnToVillage: () => void;
  onNextVisit: () => void;
}

type VisitStep =
  | 'remember'
  | 'pack_letter'
  | 'pack_count'
  | 'compare'
  | 'missing_number'
  | 'fair_share'
  | 'add_subtract'
  | 'missing_letter'
  | 'letter_case'
  | 'hear_letter'
  | 'vowel_consonant'
  | 'syllable_count'
  | 'word_anagram'
  | 'read_match'
  | 'odd_one_out'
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
  onSkip?: () => void;
}

function LetterPictureCard({
  opt,
  isSelected,
  disabled,
  isWiggling,
  onSelect,
  onSkip,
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
          if (disabled) {
            onSkip?.();
            return;
          }
          onSelect(opt.id);
        }}
        aria-disabled={disabled && !onSkip}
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
      ) : !disabled ? (
        <button
          type="button"
          onClick={() => {
            soundEngine.speakUk([opt.word]);
          }}
          aria-label={`Послухати: ${opt.word}`}
          className="absolute top-2.5 right-2.5 z-10 w-9 h-9 rounded-full bg-[#FDF4E3] hover:bg-[#FCEACA] border border-[#E9961A]/50 flex items-center justify-center text-[#2D6A4F] shadow-sm cursor-pointer"
        >
          <Volume2 className="w-4 h-4" />
        </button>
      ) : null}
    </div>
  );
}

export function VisitFlow({
  mission,
  newlyUnlockedAnimalId,
  readStoryIds,
  pendingIntroKind = null,
  onOpenIntroduction,
  onToggleStoryRead,
  onCompleteMission,
  onReturnToVillage,
  onNextVisit,
}: VisitFlowProps) {
  const guest = getAnimalById(mission.guestId);
  const host = getAnimalById(mission.hostId);
  const treat = getTreatById(mission.treatId);
  const isWide = useMinWidth(640);
  const isDesktop = useMinWidth(900);
  const trayMaxPerRow = isDesktop ? 5 : 4;
  const hostPrepMaxPerRow = isWide ? 6 : 5;

  const [initialDraft] = React.useState(() => loadVisitDraft(mission));
  const isDynamicPlan = Boolean(mission.stagePlan && mission.stagePlan.length > 0);
  const initialStageIndex =
    initialDraft && isDynamicPlan
      ? Math.min(Math.max(0, initialDraft.activeStageIndex ?? 0), mission.stagePlan!.length - 1)
      : 0;
  const initialFairShareTotal =
    (isDynamicPlan
      ? mission.stagePlan![initialStageIndex]?.fairShareChallenge?.totalCount
      : undefined) ??
    mission.fairShareChallenge?.totalCount ??
    0;

  const [activeStageIndex, setActiveStageIndex] = React.useState<number>(initialStageIndex);
  const [completedStageIds, setCompletedStageIds] = React.useState<string[]>(
    () => initialDraft?.completedStageIds ?? []
  );

  const [step, setStep] = React.useState<VisitStep>(() => {
    if (!initialDraft) return 'remember';
    if (initialDraft.step === 'knock_door' && initialDraft.doorOpened) return 'celebrate';
    return initialDraft.step;
  });
  const [peekOpen, setPeekOpen] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string>('');
  const [feedbackTone, setFeedbackTone] = React.useState<'good' | 'hint'>('good');
  const [wiggleKey, setWiggleKey] = React.useState<string | null>(null);
  const [packingTray, setPackingTray] = React.useState<PackingTrayState>(
    () => initialDraft?.packingTray ?? createPackingTrayState(mission.trayTotalCount)
  );
  const basketCount = getBasketTreatCount(packingTray);
  const [selectedPictureIds, setSelectedPictureIds] = React.useState<string[]>(
    () => initialDraft?.selectedPictureIds ?? []
  );
  const [letterChallengeDone, setLetterChallengeDone] = React.useState<boolean>(
    () => initialDraft?.letterChallengeDone ?? false
  );
  const [packCountDone, setPackCountDone] = React.useState<boolean>(false);
  const [mathTaskDone, setMathTaskDone] = React.useState<boolean>(
    () => initialDraft?.mathTaskDone ?? false
  );
  const [literacyTaskDone, setLiteracyTaskDone] = React.useState<boolean>(
    () => initialDraft?.literacyTaskDone ?? false
  );
  const [logicTaskDone, setLogicTaskDone] = React.useState<boolean>(
    () => initialDraft?.logicTaskDone ?? false
  );
  const [sortedVowelConsonantIds, setSortedVowelConsonantIds] = React.useState<string[]>(
    () => initialDraft?.sortedVowelConsonantIds ?? []
  );
  const [selectedVowelConsonantId, setSelectedVowelConsonantId] = React.useState<string | null>(
    null
  );
  const [syllableCountClaps, setSyllableCountClaps] = React.useState<number>(
    () => initialDraft?.syllableCountClaps ?? 0
  );
  const [placedAnagramIds, setPlacedAnagramIds] = React.useState<string[]>(
    () => initialDraft?.placedAnagramIds ?? []
  );
  const [selectedLeftCaseId, setSelectedLeftCaseId] = React.useState<string | null>(null);
  const [matchedCaseIds, setMatchedCaseIds] = React.useState<string[]>([]);
  const [fairShareState, setFairShareState] = React.useState<FairShareState>(() => {
    if (
      initialDraft?.fairShareState &&
      initialFairShareTotal > 0 &&
      initialDraft.fairShareState.itemLocations.length === initialFairShareTotal
    ) {
      return initialDraft.fairShareState;
    }
    return createFairShareState(initialFairShareTotal);
  });
  const [hostPrepIds, setHostPrepIds] = React.useState<string[]>(
    () => initialDraft?.hostPrepIds ?? []
  );
  const [hostPrepDone, setHostPrepDone] = React.useState<boolean>(
    () => initialDraft?.hostPrepDone ?? false
  );
  const [placedSyllableIds, setPlacedSyllableIds] = React.useState<string[]>(
    () => initialDraft?.placedSyllableIds ?? []
  );
  const [syllablesDone, setSyllablesDone] = React.useState<boolean>(
    () => initialDraft?.syllablesDone ?? false
  );
  const [knockCount, setKnockCount] = React.useState<number>(
    () => initialDraft?.knockCount ?? 0
  );
  const [doorOpened, setDoorOpened] = React.useState<boolean>(
    () => initialDraft?.doorOpened ?? false
  );
  const [knockPulse, setKnockPulse] = React.useState<boolean>(false);
  const [knockCooldown, setKnockCooldown] = React.useState<boolean>(false);
  const knockPulseTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const knockSettleTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const knockCooldownTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const [mistakesCount, setMistakesCount] = React.useState<number>(
    () => initialDraft?.mistakesCount ?? 0
  );
  const [storyChooserOpen, setStoryChooserOpen] = React.useState<boolean>(false);
  const [chosenStoryForVisit, setChosenStoryForVisit] = React.useState<AnimalStory | null>(() => {
    if (!initialDraft?.chosenStoryId) return null;
    return ANIMAL_STORIES.find((s) => s.id === initialDraft.chosenStoryId) ?? null;
  });
  const [activeStory, setActiveStory] = React.useState<AnimalStory | null>(null);
  const transitionTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingTransitionRef = React.useRef<(() => void) | null>(null);
  const doorTransitionTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const celebratedMissionRef = React.useRef<VisitMission | null>(
    initialDraft?.celebrated ? mission : null
  );
  const [starBurstVisible, setStarBurstVisible] = React.useState<boolean>(false);
  const [starFlyingOut, setStarFlyingOut] = React.useState<boolean>(false);
  const [starFlyOffset, setStarFlyOffset] = React.useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const starClusterRef = React.useRef<HTMLButtonElement | null>(null);
  const starHideTimerRef = React.useRef<number | null>(null);
  const hydratedMissionIdRef = React.useRef<string | null>(
    initialDraft ? mission.id : null
  );

  useBackHandler(storyChooserOpen, () => setStoryChooserOpen(false));
  useBackHandler(activeStory !== null, () => setActiveStory(null));

  const clearTransitionTimer = () => {
    if (transitionTimerRef.current !== null) {
      clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
    if (doorTransitionTimerRef.current !== null) {
      clearTimeout(doorTransitionTimerRef.current);
      doorTransitionTimerRef.current = null;
    }
  };

  const skipPendingTransition = (): boolean => {
    const nextAction = pendingTransitionRef.current;
    if (!nextAction) return false;
    pendingTransitionRef.current = null;
    clearTransitionTimer();
    soundEngine.clearSpeechQueue();
    musicPreviewEngine.stop(0.18);
    nextAction();
    return true;
  };

  const hasBothMusicAndSpeech = (): boolean => {
    const s = soundEngine.getSettings();
    return s.musicEnabled && s.speechEnabled;
  };

  const completeTransition = (nextAction: () => void) => {
    if (pendingTransitionRef.current !== nextAction) return;
    pendingTransitionRef.current = null;
    clearTransitionTimer();
    nextAction();
  };

  const playSuccessAndTransition = (
    options: {
      speechChunks: string | string[];
      cueSlot: string;
      cueIds: readonly string[];
      cueLabel: string;
      cueVolume?: number;
      minDelayMs: number;
    },
    onComplete: () => void
  ) => {
    clearTransitionTimer();
    const { speechChunks, cueSlot, cueIds, cueLabel, cueVolume = 0.62, minDelayMs } = options;
    const settings = soundEngine.getSettings();
    const useMusicInsteadOfSpeech = settings.musicEnabled;

    pendingTransitionRef.current = onComplete;

    if (useMusicInsteadOfSpeech) {
      // Stop any prompt speech cleanly so only the success miniature plays
      soundEngine.clearSpeechQueue();
      const started = musicPreviewEngine.playRandomCue(cueSlot, cueIds, cueLabel, {
        volume: cueVolume,
        priority: 2,
        onEnded: () => {
          completeTransition(onComplete);
        },
      });
      if (!started) {
        const waitedForCue = musicPreviewEngine.waitForCurrentCueEnd(() => {
          completeTransition(onComplete);
        });
        if (!waitedForCue) {
          if (settings.speechEnabled) {
            const startedAt = Date.now();
            soundEngine.speakUk(speechChunks, 380, () => {
              const elapsed = Date.now() - startedAt;
              const remaining = Math.max(220, minDelayMs - elapsed);
              clearTransitionTimer();
              transitionTimerRef.current = setTimeout(() => {
                transitionTimerRef.current = null;
                completeTransition(onComplete);
              }, remaining);
            });
          } else {
            transitionTimerRef.current = setTimeout(() => {
              transitionTimerRef.current = null;
              completeTransition(onComplete);
            }, minDelayMs);
          }
        }
      }
      return;
    }

    // Music is off: play warm acoustic chime + spoken confirmation and wait for speech
    soundEngine.playSuccessChime();
    const startedAt = Date.now();
    soundEngine.speakUk(speechChunks, 380, () => {
      const elapsed = Date.now() - startedAt;
      const remaining = Math.max(220, minDelayMs - elapsed);
      clearTransitionTimer();
      transitionTimerRef.current = setTimeout(() => {
        transitionTimerRef.current = null;
        completeTransition(onComplete);
      }, remaining);
    });
  };

  const activeSlot = isDynamicPlan ? (mission.stagePlan![activeStageIndex] ?? null) : null;
  const activeCompareChallenge = activeSlot?.compareChallenge ?? mission.compareChallenge;
  const activeMissingNumberChallenge =
    activeSlot?.missingNumberChallenge ?? mission.missingNumberChallenge;
  const activeFairShareChallenge = activeSlot?.fairShareChallenge ?? mission.fairShareChallenge;
  const activeAddSubtractChallenge =
    activeSlot?.addSubtractChallenge ?? mission.addSubtractChallenge;
  const activeMissingLetterChallenge =
    activeSlot?.missingLetterChallenge ?? mission.missingLetterChallenge;
  const activeLetterCaseChallenge =
    activeSlot?.letterCaseChallenge ?? mission.letterCaseChallenge;
  const activeHearLetterChallenge =
    activeSlot?.hearLetterChallenge ?? mission.hearLetterChallenge;
  const activeVowelConsonantChallenge =
    activeSlot?.vowelConsonantChallenge ?? mission.vowelConsonantChallenge;
  const activeSyllableCountChallenge =
    activeSlot?.syllableCountChallenge ?? mission.syllableCountChallenge;
  const activeWordAnagramChallenge =
    activeSlot?.wordAnagramChallenge ?? mission.wordAnagramChallenge;
  const activeReadMatchChallenge = activeSlot?.readMatchChallenge ?? mission.readMatchChallenge;
  const activeOddOneOutChallenge = activeSlot?.oddOneOutChallenge ?? mission.oddOneOutChallenge;
  const activeHostPrep = activeSlot?.hostPrep ?? mission.hostPrep;
  const activeSyllableChallenge = activeSlot?.syllableChallenge ?? mission.syllableChallenge;

  const hasLetterStep = !mission.skipLetterStep;
  const hasPackCountStep = !mission.skipPackCountStep;
  const hasCompareStep =
    mission.mathTaskType === 'compare' && Boolean(mission.compareChallenge);
  const hasMissingNumberStep =
    mission.mathTaskType === 'missing_number' && Boolean(mission.missingNumberChallenge);
  const hasFairShareStep =
    mission.mathTaskType === 'fair_share' && Boolean(mission.fairShareChallenge);
  const hasAddSubtractStep =
    mission.mathTaskType === 'add_subtract' && Boolean(mission.addSubtractChallenge);
  const hasMissingLetterStep =
    mission.literacyTaskType === 'missing_letter' && Boolean(mission.missingLetterChallenge);
  const hasLetterCaseStep =
    mission.literacyTaskType === 'letter_case' && Boolean(mission.letterCaseChallenge);
  const hasHearLetterStep =
    mission.literacyTaskType === 'hear_letter' && Boolean(mission.hearLetterChallenge);
  const hasVowelConsonantStep =
    mission.literacyTaskType === 'vowel_consonant' && Boolean(mission.vowelConsonantChallenge);
  const hasSyllableCountStep =
    mission.literacyTaskType === 'syllable_count' && Boolean(mission.syllableCountChallenge);
  const hasWordAnagramStep =
    mission.literacyTaskType === 'word_anagram' && Boolean(mission.wordAnagramChallenge);
  const hasReadMatchStep =
    mission.literacyTaskType === 'read_match' && Boolean(mission.readMatchChallenge);
  const hasOddOneOutStep =
    mission.logicTaskType === 'odd_one_out' && Boolean(mission.oddOneOutChallenge);
  const hasSyllablesStep =
    mission.explorerStep4Type === 'syllables' && mission.syllableChallenge !== null;
  const hasHostPrepStep =
    mission.explorerStep4Type !== 'syllables' && mission.hostPrep !== null;
  const hasDoorStep = !mission.skipDoorStep;

  const usesLetterInVisit = isDynamicPlan
    ? mission.stagePlan!.some(
        (s) =>
          s.kind === 'pack_letter' || (s.kind === 'host_prep' && s.hostPrep?.topic === 'letter')
      )
    : hasLetterStep || (hasHostPrepStep && mission.hostPrep?.topic === 'letter');
  const usesNumberInVisit = isDynamicPlan
    ? mission.stagePlan!.some(
        (s) =>
          s.kind === 'pack_count' ||
          s.kind === 'knock_door' ||
          (s.kind === 'host_prep' && s.hostPrep?.topic === 'number')
      )
    : hasPackCountStep || hasDoorStep || (hasHostPrepStep && mission.hostPrep?.topic === 'number');

  const enabledTaskSteps: VisitStep[] = [
    ...(hasLetterStep ? (['pack_letter'] as VisitStep[]) : []),
    ...(hasPackCountStep ? (['pack_count'] as VisitStep[]) : []),
    ...(hasCompareStep
      ? (['compare'] as VisitStep[])
      : hasMissingNumberStep
        ? (['missing_number'] as VisitStep[])
        : hasFairShareStep
          ? (['fair_share'] as VisitStep[])
          : hasAddSubtractStep
            ? (['add_subtract'] as VisitStep[])
            : []),
    ...(hasMissingLetterStep
      ? (['missing_letter'] as VisitStep[])
      : hasLetterCaseStep
        ? (['letter_case'] as VisitStep[])
        : hasHearLetterStep
          ? (['hear_letter'] as VisitStep[])
          : hasVowelConsonantStep
            ? (['vowel_consonant'] as VisitStep[])
            : hasSyllableCountStep
              ? (['syllable_count'] as VisitStep[])
              : hasWordAnagramStep
                ? (['word_anagram'] as VisitStep[])
                : hasReadMatchStep
                  ? (['read_match'] as VisitStep[])
                  : []),
    ...(hasOddOneOutStep ? (['odd_one_out'] as VisitStep[]) : []),
    ...(hasSyllablesStep
      ? (['syllables'] as VisitStep[])
      : hasHostPrepStep
        ? (['host_prep'] as VisitStep[])
        : []),
    ...(hasDoorStep ? (['knock_door'] as VisitStep[]) : []),
  ];

  const getNextStepAfter = (current: VisitStep): VisitStep | 'finish' => {
    if (current === 'remember') {
      return enabledTaskSteps[0] ?? 'finish';
    }
    const idx = enabledTaskSteps.indexOf(current);
    if (idx === -1) {
      return enabledTaskSteps[0] ?? 'finish';
    }
    return enabledTaskSteps[idx + 1] ?? 'finish';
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

  const buildRememberSpeech = (lead: string) => [
    lead,
    ...(usesLetterInVisit ? buildRememberLetterSpeech() : []),
    ...(usesNumberInVisit
      ? [
          usesLetterInVisit
            ? `І число, ${spokenNumberLabel(mission.targetCount)}.`
            : `Це число ${spokenNumberLabel(mission.targetCount)}`,
        ]
      : []),
  ];

  // Reset internal state when mission changes (preserve draft restored for the exact same mission.id)
  React.useEffect(() => {
    if (hydratedMissionIdRef.current === mission.id) {
      hydratedMissionIdRef.current = null;
      return () => {
        pendingTransitionRef.current = null;
        clearTransitionTimer();
      };
    }

    const savedDraft = loadVisitDraft(mission);
    if (savedDraft) {
      pendingTransitionRef.current = null;
      clearTransitionTimer();
      const restoredStep: VisitStep =
        savedDraft.step === 'knock_door' && savedDraft.doorOpened ? 'celebrate' : savedDraft.step;
      const planLen = mission.stagePlan?.length ?? 0;
      const restoredStageIndex =
        planLen > 0
          ? Math.min(Math.max(0, savedDraft.activeStageIndex ?? 0), planLen - 1)
          : 0;
      const restoredFairShareTotal =
        (planLen > 0
          ? mission.stagePlan![restoredStageIndex]?.fairShareChallenge?.totalCount
          : undefined) ??
        mission.fairShareChallenge?.totalCount ??
        0;
      celebratedMissionRef.current = savedDraft.celebrated ? mission : null;
      setActiveStageIndex(restoredStageIndex);
      setCompletedStageIds(savedDraft.completedStageIds ?? []);
      setStep(restoredStep);
      setPeekOpen(false);
      setFeedback('');
      setFeedbackTone('good');
      setWiggleKey(null);
      setPackingTray(savedDraft.packingTray);
      setSelectedPictureIds(savedDraft.selectedPictureIds);
      setLetterChallengeDone(savedDraft.letterChallengeDone);
      setPackCountDone(false);
      setMathTaskDone(savedDraft.mathTaskDone === true);
      setLiteracyTaskDone(savedDraft.literacyTaskDone === true);
      setLogicTaskDone(savedDraft.logicTaskDone === true);
      setSortedVowelConsonantIds(savedDraft.sortedVowelConsonantIds ?? []);
      setSelectedVowelConsonantId(null);
      setFairShareState(
        savedDraft.fairShareState &&
          restoredFairShareTotal > 0 &&
          savedDraft.fairShareState.itemLocations.length === restoredFairShareTotal
          ? savedDraft.fairShareState
          : createFairShareState(restoredFairShareTotal)
      );
      setHostPrepIds(savedDraft.hostPrepIds);
      setHostPrepDone(savedDraft.hostPrepDone);
      setPlacedSyllableIds(savedDraft.placedSyllableIds);
      setSyllablesDone(savedDraft.syllablesDone);
      setKnockCount(savedDraft.knockCount);
      setDoorOpened(savedDraft.doorOpened);
      setKnockPulse(false);
      setMistakesCount(savedDraft.mistakesCount);
      setStoryChooserOpen(false);
      setChosenStoryForVisit(
        savedDraft.chosenStoryId
          ? (ANIMAL_STORIES.find((s) => s.id === savedDraft.chosenStoryId) ?? null)
          : null
      );
      setActiveStory(null);
      return () => {
        pendingTransitionRef.current = null;
        clearTransitionTimer();
      };
    }

    const freshFairShareTotal =
      (mission.stagePlan && mission.stagePlan.length > 0
        ? mission.stagePlan[0]?.fairShareChallenge?.totalCount
        : undefined) ??
      mission.fairShareChallenge?.totalCount ??
      0;

    pendingTransitionRef.current = null;
    celebratedMissionRef.current = null;
    if (starHideTimerRef.current !== null) {
      window.clearTimeout(starHideTimerRef.current);
      starHideTimerRef.current = null;
    }
    setStarBurstVisible(false);
    setStarFlyingOut(false);
    setStarFlyOffset({ x: 0, y: 0 });
    clearTransitionTimer();
    setActiveStageIndex(0);
    setCompletedStageIds([]);
    setStep('remember');
    setPeekOpen(false);
    setFeedback('');
    setFeedbackTone('good');
    setWiggleKey(null);
    setPackingTray(createPackingTrayState(mission.trayTotalCount));
    setSelectedPictureIds([]);
    setLetterChallengeDone(false);
    setPackCountDone(false);
    setMathTaskDone(false);
    setFairShareState(createFairShareState(freshFairShareTotal));
    setLiteracyTaskDone(false);
    setLogicTaskDone(false);
    setSortedVowelConsonantIds([]);
    setSelectedVowelConsonantId(null);
    setSyllableCountClaps(0);
    setPlacedAnagramIds([]);
    setHostPrepIds([]);
    setHostPrepDone(false);
    setPlacedSyllableIds([]);
    setSyllablesDone(false);
    setKnockCount(0);
    setDoorOpened(false);
    setKnockPulse(false);
    setKnockCooldown(false);
    if (knockPulseTimerRef.current) {
      clearTimeout(knockPulseTimerRef.current);
      knockPulseTimerRef.current = null;
    }
    if (knockSettleTimerRef.current) {
      clearTimeout(knockSettleTimerRef.current);
      knockSettleTimerRef.current = null;
    }
    if (knockCooldownTimerRef.current) {
      clearTimeout(knockCooldownTimerRef.current);
      knockCooldownTimerRef.current = null;
    }
    setMistakesCount(0);
    setStoryChooserOpen(false);
    setChosenStoryForVisit(null);
    setActiveStory(null);
    soundEngine.playPageFlip();
    soundEngine.speakUk(buildRememberSpeech('Запам’ятай запрошення!'));
    return () => {
      pendingTransitionRef.current = null;
      clearTransitionTimer();
      if (knockSettleTimerRef.current) {
        clearTimeout(knockSettleTimerRef.current);
        knockSettleTimerRef.current = null;
      }
      if (knockCooldownTimerRef.current) {
        clearTimeout(knockCooldownTimerRef.current);
        knockCooldownTimerRef.current = null;
      }
    };
  }, [mission]);

  // Persist current visit draft so returning after OS kill/close resumes the same stage and choices
  React.useEffect(() => {
    saveVisitDraft({
      missionId: mission.id,
      step,
      packingTray,
      selectedPictureIds,
      letterChallengeDone,
      mathTaskDone,
      fairShareState,
      literacyTaskDone,
      logicTaskDone,
      sortedVowelConsonantIds,
      syllableCountClaps,
      placedAnagramIds,
      hostPrepIds,
      hostPrepDone,
      placedSyllableIds,
      syllablesDone,
      knockCount,
      doorOpened,
      mistakesCount,
      chosenStoryId: chosenStoryForVisit?.id ?? null,
      celebrated: celebratedMissionRef.current === mission || step === 'celebrate',
      activeStageIndex,
      completedStageIds,
    });
  }, [
    mission,
    step,
    packingTray,
    selectedPictureIds,
    letterChallengeDone,
    mathTaskDone,
    fairShareState,
    literacyTaskDone,
    logicTaskDone,
    sortedVowelConsonantIds,
    syllableCountClaps,
    placedAnagramIds,
    hostPrepIds,
    hostPrepDone,
    placedSyllableIds,
    syllablesDone,
    knockCount,
    doorOpened,
    mistakesCount,
    chosenStoryForVisit,
    activeStageIndex,
    completedStageIds,
  ]);

  const resetStateForSlot = (slot: VisitStageSlot) => {
    setFeedback('');
    setFeedbackTone('good');
    setWiggleKey(null);
    if (slot.kind === 'pack_letter') {
      setSelectedPictureIds([]);
      setLetterChallengeDone(false);
    } else if (slot.kind === 'pack_count') {
      setPackCountDone(false);
      setPackingTray(createPackingTrayState(mission.trayTotalCount));
    } else if (slot.kind === 'compare' || slot.kind === 'missing_number' || slot.kind === 'add_subtract') {
      setMathTaskDone(false);
    } else if (slot.kind === 'fair_share') {
      setMathTaskDone(false);
      setFairShareState(createFairShareState(slot.fairShareChallenge?.totalCount ?? 0));
    } else if (slot.kind === 'missing_letter') {
      setLiteracyTaskDone(false);
    } else if (slot.kind === 'letter_case') {
      setLiteracyTaskDone(false);
      setMatchedCaseIds([]);
      setSelectedLeftCaseId(slot.letterCaseChallenge?.pairs[0]?.id ?? null);
    } else if (slot.kind === 'hear_letter') {
      setLiteracyTaskDone(false);
    } else if (slot.kind === 'vowel_consonant') {
      setLiteracyTaskDone(false);
      setSortedVowelConsonantIds([]);
      setSelectedVowelConsonantId(slot.vowelConsonantChallenge?.cards[0]?.id ?? null);
    } else if (slot.kind === 'syllable_count') {
      setLiteracyTaskDone(false);
      setSyllableCountClaps(0);
    } else if (slot.kind === 'word_anagram') {
      setLiteracyTaskDone(false);
      setPlacedAnagramIds([]);
    } else if (slot.kind === 'read_match') {
      setLiteracyTaskDone(false);
    } else if (slot.kind === 'odd_one_out') {
      setLogicTaskDone(false);
    } else if (slot.kind === 'host_prep') {
      setHostPrepIds([]);
      setHostPrepDone(false);
    } else if (slot.kind === 'syllables') {
      setPlacedSyllableIds([]);
      setSyllablesDone(false);
    } else if (slot.kind === 'knock_door') {
      setKnockCount(0);
    }
  };

  const enterStep = (
    target: VisitStep | 'finish',
    speechDelayMs = 380,
    slotOverride?: VisitStageSlot
  ) => {
    const slot = slotOverride ?? activeSlot;
    const compareCh = slot?.compareChallenge ?? mission.compareChallenge;
    const missingCh = slot?.missingNumberChallenge ?? mission.missingNumberChallenge;
    const fairCh = slot?.fairShareChallenge ?? mission.fairShareChallenge;
    const addSubCh = slot?.addSubtractChallenge ?? mission.addSubtractChallenge;
    const missLetCh = slot?.missingLetterChallenge ?? mission.missingLetterChallenge;
    const letCaseCh = slot?.letterCaseChallenge ?? mission.letterCaseChallenge;
    const hearLetCh = slot?.hearLetterChallenge ?? mission.hearLetterChallenge;
    const vcCh = slot?.vowelConsonantChallenge ?? mission.vowelConsonantChallenge;
    const sylCountCh = slot?.syllableCountChallenge ?? mission.syllableCountChallenge;
    const anagramCh = slot?.wordAnagramChallenge ?? mission.wordAnagramChallenge;
    const readMatchCh = slot?.readMatchChallenge ?? mission.readMatchChallenge;
    const oddOneOutCh = slot?.oddOneOutChallenge ?? mission.oddOneOutChallenge;
    const sylCh = slot?.syllableChallenge ?? mission.syllableChallenge;
    const hpCh = slot?.hostPrep ?? mission.hostPrep;

    setFeedback('');
    setFeedbackTone('good');
    if (target === 'finish') {
      finishVisit();
      return;
    }
    if (target === 'pack_letter') {
      setStep('pack_letter');
      if (mission.letterChallengeType === 'pick_pictures') {
        const countLabel = mission.letterPictureTargetCount === 2 ? 'дві' : 'три';
        if (letterMatchMode === 'contains') {
          soundEngine.speakUk(
            [
              mission.targetLetter === 'Ь'
                ? `Знайди ${countLabel} картинки, у словах яких є м’який знак!`
                : `Знайди ${countLabel} картинки, у словах яких є літера ${spokenLetterLabel(mission.targetLetter)}!`,
            ],
            speechDelayMs
          );
        } else {
          soundEngine.speakUk([`Знайди ${countLabel} картинки на літеру з листівочки!`], speechDelayMs);
        }
      } else {
        soundEngine.speakUk(['Яку літеру ми запам’ятали на листівочці?'], speechDelayMs);
      }
      return;
    }
    if (target === 'pack_count') {
      setStep('pack_count');
      soundEngine.speakUk(
        ['А тепер поклади у кошик потрібну кількість подарунків!'],
        speechDelayMs || 380
      );
      return;
    }
    if (target === 'compare' && compareCh) {
      setStep('compare');
      soundEngine.speakUk([compareCh.spokenPrompt], speechDelayMs);
      return;
    }
    if (target === 'missing_number' && missingCh) {
      setStep('missing_number');
      soundEngine.speakUk([missingCh.spokenPrompt], speechDelayMs);
      return;
    }
    if (target === 'fair_share' && fairCh) {
      setStep('fair_share');
      soundEngine.speakUk([fairCh.spokenPrompt], speechDelayMs);
      return;
    }
    if (target === 'add_subtract' && addSubCh) {
      setStep('add_subtract');
      soundEngine.speakUk([addSubCh.spokenPrompt], speechDelayMs);
      return;
    }
    if (target === 'missing_letter' && missLetCh) {
      setStep('missing_letter');
      soundEngine.speakUk([missLetCh.spokenPrompt, missLetCh.word], speechDelayMs);
      return;
    }
    if (target === 'letter_case' && letCaseCh) {
      setStep('letter_case');
      if (letCaseCh.mode === 'pairs') {
        setMatchedCaseIds([]);
        setSelectedLeftCaseId(letCaseCh.pairs[0]?.id ?? null);
      }
      soundEngine.speakUk([letCaseCh.spokenPrompt], speechDelayMs);
      return;
    }
    if (target === 'hear_letter' && hearLetCh) {
      setStep('hear_letter');
      soundEngine.speakUk([hearLetCh.spokenPrompt, hearLetCh.spokenAudioLabel], speechDelayMs);
      return;
    }
    if (target === 'vowel_consonant' && vcCh) {
      setStep('vowel_consonant');
      setSelectedVowelConsonantId(vcCh.cards[0]?.id ?? null);
      soundEngine.speakUk([vcCh.spokenPrompt], speechDelayMs);
      return;
    }
    if (target === 'syllable_count' && sylCountCh) {
      setStep('syllable_count');
      soundEngine.speakUk([sylCountCh.spokenPrompt, sylCountCh.word], speechDelayMs);
      return;
    }
    if (target === 'word_anagram' && anagramCh) {
      setStep('word_anagram');
      soundEngine.speakUk([anagramCh.spokenPrompt, anagramCh.word], speechDelayMs);
      return;
    }
    if (target === 'read_match' && readMatchCh) {
      setStep('read_match');
      // Never auto-play the target word on A7 so the child reads it independently!
      soundEngine.speakUk([readMatchCh.spokenPrompt], speechDelayMs);
      return;
    }
    if (target === 'odd_one_out' && oddOneOutCh) {
      setStep('odd_one_out');
      soundEngine.speakUk([oddOneOutCh.spokenPrompt], speechDelayMs);
      return;
    }
    if (target === 'syllables' && sylCh) {
      setStep('syllables');
      soundEngine.speakUk([sylCh.spokenPrompt], speechDelayMs);
      return;
    }
    if (target === 'host_prep' && hpCh) {
      setStep('host_prep');
      if (hpCh.mode === 'clear_extras') {
        soundEngine.speakUk(
          [
            `${host.shortName} готує для ${guest.genitiveName} улюблене частування!`,
            hpCh.topic === 'letter'
              ? `Це ${hpCh.guestTreatWord}! Прибери зайві літери!`
              : 'Порахуй частування і прибери зайві числа!',
          ],
          speechDelayMs
        );
      } else {
        soundEngine.speakUk(
          [
            `${host.shortName} накриває на стіл для ${guest.genitiveName}!`,
            hpCh.topic === 'letter'
              ? `Це ${hpCh.guestTreatWord}! Вибери потрібну літеру!`
              : 'Порахуй частування і вибери потрібне число!',
          ],
          speechDelayMs
        );
      }
      return;
    }
    if (target === 'knock_door') {
      goToKnockDoor();
      return;
    }
    finishVisit();
  };

  const advanceFromCurrentStage = (legacyCurrent: VisitStep, speechDelayMs = 380) => {
    if (isDynamicPlan) {
      const currentSlot = mission.stagePlan![activeStageIndex];
      if (currentSlot) {
        setCompletedStageIds((prev) =>
          prev.includes(currentSlot.id) ? prev : [...prev, currentSlot.id]
        );
      }
      const nextIdx = activeStageIndex + 1;
      if (nextIdx >= mission.stagePlan!.length) {
        finishVisit();
        return;
      }
      const nextSlot = mission.stagePlan![nextIdx];
      setActiveStageIndex(nextIdx);
      resetStateForSlot(nextSlot);
      enterStep(nextSlot.kind, speechDelayMs, nextSlot);
      return;
    }
    enterStep(getNextStepAfter(legacyCurrent), speechDelayMs);
  };

  const handleStartPacking = () => {
    if (skipPendingTransition()) return;
    soundEngine.playPop();
    musicPreviewEngine.stop(0.18);
    soundEngine.clearSpeechQueue();
    if (isDynamicPlan) {
      const firstSlot = mission.stagePlan![0];
      if (!firstSlot) {
        finishVisit();
        return;
      }
      setActiveStageIndex(0);
      setCompletedStageIds([]);
      resetStateForSlot(firstSlot);
      enterStep(firstSlot.kind, 0, firstSlot);
      return;
    }
    enterStep(getNextStepAfter('remember'));
  };

  const handlePickLetter = (letter: string) => {
    if (letterChallengeDone) return;
    const res = evaluateLetterChoice(mission, letter);
    if (res.correct) {
      setLetterChallengeDone(true);
      setFeedbackTone('good');
      setFeedback(res.message);
      playSuccessAndTransition(
        {
          speechChunks: ['Чудово!', `Це літера ${spokenLetterLabel(letter)}.`],
          cueSlot: 'visit_letter',
          cueIds: ['marimba_breeze', 'marimba_celesta_hop', 'kalimba_meadow'],
          cueLabel: 'Літеру знайдено!',
          cueVolume: 0.62,
          minDelayMs: 900,
        },
        () => {
          advanceFromCurrentStage('pack_letter', 380);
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
        playSuccessAndTransition(
          {
            speechChunks: res.spokenChunks,
            cueSlot: 'visit_letter',
            cueIds: ['marimba_breeze', 'marimba_celesta_hop', 'kalimba_meadow'],
            cueLabel: 'Картинки на літеру знайдено!',
            cueVolume: 0.62,
            minDelayMs: 950,
          },
          () => {
            advanceFromCurrentStage('pack_letter', 380);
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
    if (packCountDone) return;
    const res = moveTrayTreatToBasket(packingTray, trayIndex);
    if (!res.moved) return;
    setPackingTray(res.nextState);
    soundEngine.playCountNote(res.basketCount);
    soundEngine.speakUk([spokenNumberLabel(res.basketCount)]);
    setFeedback('');
  };

  const handleRemoveTreat = (basketIndex: number) => {
    if (packCountDone) return;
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

  const advanceAfterPackCount = () => {
    advanceFromCurrentStage('pack_count');
  };

  const handleCheckBasket = () => {
    if (packCountDone) return;
    const res = evaluateBasketCount(mission, basketCount);
    if (res.status === 'exact') {
      setPackCountDone(true);
      setFeedbackTone('good');
      setFeedback(res.message);
      playSuccessAndTransition(
        {
          speechChunks: res.message,
          cueSlot: 'visit_basket',
          cueIds: ['basket_pack_skip', 'marimba_celesta_hop', 'guitar_marimba_trip'],
          cueLabel: 'Кошик зібрано!',
          cueVolume: 0.62,
          minDelayMs: 850,
        },
        advanceAfterPackCount
      );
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
    if (!activeHostPrep || hostPrepDone) return;
    const res = evaluateHostPrepTap(activeHostPrep, itemId, hostPrepIds);
    if (res.accepted) {
      setHostPrepIds(res.nextIds);
      setFeedbackTone('good');
      setFeedback(res.message);
      if (res.completed) {
        setHostPrepDone(true);
        playSuccessAndTransition(
          {
            speechChunks: res.message,
            cueSlot: 'visit_step4',
            cueIds: ['guitar_marimba_trip', 'forest_puzzle_think', 'kalimba_meadow'],
            cueLabel: 'Частування готове!',
            cueVolume: 0.62,
            minDelayMs: 900,
          },
          () => {
            advanceFromCurrentStage('host_prep');
          }
        );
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
    if (!activeSyllableChallenge || syllablesDone) return;
    const res = evaluateSyllableTap(activeSyllableChallenge, placedSyllableIds, tileId);
    if (res.accepted) {
      setPlacedSyllableIds(res.nextPlacedIds);
      setFeedbackTone('good');
      setFeedback(res.message);
      if (res.completed) {
        setSyllablesDone(true);
        playSuccessAndTransition(
          {
            speechChunks: res.message,
            cueSlot: 'visit_step4',
            cueIds: ['guitar_marimba_trip', 'forest_puzzle_think', 'kalimba_meadow'],
            cueLabel: 'Слово складено!',
            cueVolume: 0.62,
            minDelayMs: 950,
          },
          () => {
            advanceFromCurrentStage('syllables');
          }
        );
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
    soundEngine.clearSpeechQueue();
    const both = hasBothMusicAndSpeech();
    if (!both) {
      soundEngine.playCelebration();
    }
    onCompleteMission(mission);
    if (doorTransitionTimerRef.current !== null) {
      clearTimeout(doorTransitionTimerRef.current);
    }
    doorTransitionTimerRef.current = setTimeout(() => {
      doorTransitionTimerRef.current = null;
      setStep('celebrate');
    }, 650);
  };

  React.useEffect(() => {
    if (step !== 'celebrate' || !doorOpened) return;
    if (celebratedMissionRef.current === mission) return;
    celebratedMissionRef.current = mission;
    if (starHideTimerRef.current !== null) {
      window.clearTimeout(starHideTimerRef.current);
      starHideTimerRef.current = null;
    }
    setStarFlyingOut(false);
    setStarFlyOffset({ x: 0, y: 0 });
    setStarBurstVisible(true);
    let cancelled = false;
    const settings = soundEngine.getSettings();
    const speakGreeting = () => {
      if (cancelled) return;
      soundEngine.speakUk(getCelebrateSpeechChunks(host, mission.returnGiftTitle));
    };

    if (settings.musicEnabled) {
      soundEngine.clearSpeechQueue();
      const cueLabel = newlyUnlockedAnimalId ? 'Новий лісовий друг!' : 'Свято у гостях!';
      const cueOptions = {
        volume: newlyUnlockedAnimalId ? 0.72 : 0.64,
        priority: 4,
        onEnded: () => {
          // Wait for the celebration miniature to finish before reading the greeting aloud
          if (!cancelled && settings.speechEnabled) {
            speakGreeting();
          }
        },
      };
      const started = newlyUnlockedAnimalId
        ? musicPreviewEngine.playCue('new_friend_unlock', cueLabel, cueOptions)
        : musicPreviewEngine.playRandomCue(
            'visit_celebrate',
            ['level_clear_folk', 'door_knock_welcome', 'guitar_strum_sunny'],
            cueLabel,
            cueOptions
          );
      if (!started && settings.speechEnabled) {
        const waitedForCue = musicPreviewEngine.waitForCurrentCueEnd(() => {
          if (!cancelled) speakGreeting();
        });
        if (!waitedForCue) {
          speakGreeting();
        }
      }
    } else if (settings.speechEnabled) {
      speakGreeting();
    }

    return () => {
      cancelled = true;
    };
  }, [step, doorOpened, mission, newlyUnlockedAnimalId, host]);

  React.useEffect(() => {
    if (!starBurstVisible || starFlyingOut) return;
    if (starHideTimerRef.current !== null) {
      window.clearTimeout(starHideTimerRef.current);
    }
    starHideTimerRef.current = window.setTimeout(() => {
      starHideTimerRef.current = null;
      setStarBurstVisible(false);
      setStarFlyingOut(false);
    }, 3450);
    return () => {
      if (starHideTimerRef.current !== null) {
        window.clearTimeout(starHideTimerRef.current);
        starHideTimerRef.current = null;
      }
    };
  }, [starBurstVisible, starFlyingOut]);

  const handleRewardStarTap = (starsEarned: number) => {
    if (starFlyingOut || !starBurstVisible) return;
    const rect = starClusterRef.current?.getBoundingClientRect();
    const targetX = 36;
    const targetY = 30;
    if (rect) {
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      setStarFlyOffset({
        x: Math.round(targetX - centerX),
        y: Math.round(targetY - centerY),
      });
    } else {
      setStarFlyOffset({ x: -Math.round(window.innerWidth * 0.44), y: -Math.round(window.innerHeight * 0.44) });
    }
    if (starHideTimerRef.current !== null) {
      window.clearTimeout(starHideTimerRef.current);
      starHideTimerRef.current = null;
    }
    soundEngine.playStarCollect(starsEarned);
    setStarFlyingOut(true);
    starHideTimerRef.current = window.setTimeout(() => {
      starHideTimerRef.current = null;
      setStarBurstVisible(false);
      setStarFlyingOut(false);
      setStarFlyOffset({ x: 0, y: 0 });
    }, 760);
  };

  const handleDoorKnockTap = () => {
    if (doorOpened || knockCooldown) return;
    const next = knockCount + 1;
    setKnockCount(next);
    setKnockPulse(true);
    if (knockPulseTimerRef.current) clearTimeout(knockPulseTimerRef.current);
    knockPulseTimerRef.current = setTimeout(() => {
      setKnockPulse(false);
      knockPulseTimerRef.current = null;
    }, 500);
    soundEngine.playWoodKnock(next);

    if (!mission.strictDoorKnocks) {
      const res = evaluateDoorKnock(mission, next);
      setFeedbackTone('good');
      setFeedback(res.message);
      if (res.status === 'opened') {
        finishVisit();
      }
      return;
    }

    if (knockSettleTimerRef.current) {
      clearTimeout(knockSettleTimerRef.current);
      knockSettleTimerRef.current = null;
    }

    const immediate = evaluateDoorKnock(mission, next, { strict: true, settled: false });
    if (immediate.status === 'too_many') {
      setMistakesCount((prev) => prev + 1);
      setFeedbackTone('hint');
      setFeedback(immediate.message);
      setKnockCooldown(true);
      setKnockCount(0);
      setWiggleKey('door-knock');
      soundEngine.playSoftHint();
      soundEngine.speakUk(immediate.message);
      if (knockCooldownTimerRef.current) clearTimeout(knockCooldownTimerRef.current);
      knockCooldownTimerRef.current = setTimeout(() => {
        setKnockCooldown(false);
        setWiggleKey((prev) => (prev === 'door-knock' ? null : prev));
        knockCooldownTimerRef.current = null;
      }, 1800);
      return;
    }

    setFeedbackTone('good');
    setFeedback(immediate.message);
    knockSettleTimerRef.current = setTimeout(() => {
      knockSettleTimerRef.current = null;
      const settled = evaluateDoorKnock(mission, next, { strict: true, settled: true });
      setFeedbackTone(settled.status === 'opened' ? 'good' : 'hint');
      setFeedback(settled.message);
      if (settled.status === 'opened') {
        finishVisit();
      }
    }, 1100);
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

  const handleCompareChoose = (choice: CompareChoice) => {
    if (!activeCompareChallenge || mathTaskDone) return;
    const res = evaluateCompareChoice(activeCompareChallenge, choice);
    if (res.correct) {
      setMathTaskDone(true);
      setFeedbackTone('good');
      setFeedback(res.message);
      playSuccessAndTransition(
        {
          speechChunks: res.spokenChunks,
          cueSlot: 'visit_step4',
          cueIds: ['guitar_marimba_trip', 'forest_puzzle_think', 'kalimba_meadow'],
          cueLabel: 'Порівняння виконано!',
          cueVolume: 0.62,
          minDelayMs: 900,
        },
        () => {
          advanceFromCurrentStage('compare');
        }
      );
    } else {
      setMistakesCount((prev) => prev + 1);
      soundEngine.playSoftHint();
      soundEngine.speakUk(res.spokenChunks);
      setFeedbackTone('hint');
      setFeedback(res.message);
      setWiggleKey(`compare-${choice}`);
      setTimeout(() => setWiggleKey(null), 400);
    }
  };

  const handleMissingNumberChoose = (num: number) => {
    if (!activeMissingNumberChallenge || mathTaskDone) return;
    const res = evaluateMissingNumberChoice(activeMissingNumberChallenge, num);
    if (res.correct) {
      setMathTaskDone(true);
      setFeedbackTone('good');
      setFeedback(res.message);
      playSuccessAndTransition(
        {
          speechChunks: res.spokenChunks,
          cueSlot: 'visit_step4',
          cueIds: ['guitar_marimba_trip', 'forest_puzzle_think', 'kalimba_meadow'],
          cueLabel: 'Число знайдено!',
          cueVolume: 0.62,
          minDelayMs: 900,
        },
        () => {
          advanceFromCurrentStage('missing_number');
        }
      );
    } else {
      setMistakesCount((prev) => prev + 1);
      soundEngine.playSoftHint();
      soundEngine.speakUk(res.spokenChunks);
      setFeedbackTone('hint');
      setFeedback(res.message);
      setWiggleKey(`missing-${num}`);
      setTimeout(() => setWiggleKey(null), 400);
    }
  };

  const handleFairShareAdd = (plateIndex: number) => {
    if (!activeFairShareChallenge || mathTaskDone) return;
    const res = moveNextTableTreatToPlate(
      fairShareState,
      plateIndex,
      activeFairShareChallenge.plateCount
    );
    if (!res.moved) return;
    setFairShareState(res.nextState);
    soundEngine.playCountNote(res.newPlateCount);
    setFeedback('');
  };

  const handleFairShareRemove = (plateIndex: number) => {
    if (!activeFairShareChallenge || mathTaskDone) return;
    const res = returnOnePlateTreatToTable(fairShareState, plateIndex);
    if (!res.moved) return;
    setFairShareState(res.nextState);
    soundEngine.playPop();
    setFeedback('');
  };

  const handleFairShareCheck = () => {
    if (!activeFairShareChallenge || mathTaskDone) return;
    const res = evaluateFairShare(activeFairShareChallenge, fairShareState);
    if (res.correct) {
      setMathTaskDone(true);
      setFeedbackTone('good');
      setFeedback(res.message);
      playSuccessAndTransition(
        {
          speechChunks: res.spokenChunks,
          cueSlot: 'visit_step4',
          cueIds: ['guitar_marimba_trip', 'forest_puzzle_think', 'kalimba_meadow'],
          cueLabel: 'Поділили порівну!',
          cueVolume: 0.62,
          minDelayMs: 950,
        },
        () => {
          advanceFromCurrentStage('fair_share');
        }
      );
    } else {
      setMistakesCount((prev) => prev + 1);
      soundEngine.playSoftHint();
      soundEngine.speakUk(res.spokenChunks);
      setFeedbackTone('hint');
      setFeedback(res.message);
      setWiggleKey('fair-share-btn');
      setTimeout(() => setWiggleKey(null), 400);
    }
  };

  const handleSyllableCountChoose = (count: number) => {
    if (!activeSyllableCountChallenge || literacyTaskDone) return;
    const res = evaluateSyllableCountAnswer(activeSyllableCountChallenge, count);
    if (res.correct) {
      setLiteracyTaskDone(true);
      setFeedbackTone('good');
      setFeedback(res.message);
      playSuccessAndTransition(
        {
          speechChunks: res.spokenChunks,
          cueSlot: 'visit_step4',
          cueIds: ['guitar_marimba_trip', 'forest_puzzle_think', 'kalimba_meadow'],
          cueLabel: 'Склади пораховано!',
          cueVolume: 0.62,
          minDelayMs: 950,
        },
        () => {
          advanceFromCurrentStage('syllable_count');
        }
      );
    } else {
      setMistakesCount((prev) => prev + 1);
      soundEngine.playSoftHint();
      soundEngine.speakUk(res.spokenChunks);
      setFeedbackTone('hint');
      setFeedback(res.message);
      setWiggleKey(activeSyllableCountChallenge.mode === 'clap' ? 'sylcount-clap' : `sylcount-${count}`);
      setTimeout(() => setWiggleKey(null), 400);
    }
  };

  const handleSyllableClap = () => {
    if (!activeSyllableCountChallenge || literacyTaskDone) return;
    const next = Math.min(activeSyllableCountChallenge.maxSyllables + 2, syllableCountClaps + 1);
    setSyllableCountClaps(next);
    soundEngine.playWoodKnock(next);
    setFeedback('');
  };

  const handleSyllableUndoClap = () => {
    if (literacyTaskDone || syllableCountClaps === 0) return;
    setSyllableCountClaps((prev) => Math.max(0, prev - 1));
    soundEngine.playPop();
    setFeedback('');
  };

  const handleWordAnagramTap = (tileId: string) => {
    if (!activeWordAnagramChallenge || literacyTaskDone) return;
    const res = evaluateWordAnagramTap(activeWordAnagramChallenge, placedAnagramIds, tileId);
    if (!res.accepted) {
      if (res.message) {
        setMistakesCount((prev) => prev + 1);
        soundEngine.playSoftHint();
        soundEngine.speakUk(res.spokenChunks);
        setFeedbackTone('hint');
        setFeedback(res.message);
        setWiggleKey(tileId);
        setTimeout(() => setWiggleKey(null), 400);
      }
      return;
    }
    setPlacedAnagramIds(res.nextPlacedIds);
    setFeedbackTone('good');
    setFeedback(res.message);
    if (res.completed) {
      setLiteracyTaskDone(true);
      playSuccessAndTransition(
        {
          speechChunks: res.spokenChunks,
          cueSlot: 'visit_step4',
          cueIds: ['guitar_marimba_trip', 'forest_puzzle_think', 'kalimba_meadow'],
          cueLabel: 'Слово складено!',
          cueVolume: 0.62,
          minDelayMs: 950,
        },
        () => {
          advanceFromCurrentStage('word_anagram');
        }
      );
    } else {
      soundEngine.playCountNote(res.nextPlacedIds.length);
    }
  };

  const handleReadMatchChoose = (optionId: string) => {
    if (!activeReadMatchChallenge || literacyTaskDone) return;
    const res = evaluateReadMatchChoice(activeReadMatchChallenge, optionId);
    if (res.correct) {
      setLiteracyTaskDone(true);
      setFeedbackTone('good');
      setFeedback(res.message);
      playSuccessAndTransition(
        {
          speechChunks: res.spokenChunks,
          cueSlot: 'visit_step4',
          cueIds: ['guitar_marimba_trip', 'forest_puzzle_think', 'kalimba_meadow'],
          cueLabel: 'Слово прочитано!',
          cueVolume: 0.62,
          minDelayMs: 950,
        },
        () => {
          advanceFromCurrentStage('read_match');
        }
      );
    } else {
      setMistakesCount((prev) => prev + 1);
      soundEngine.playSoftHint();
      soundEngine.speakUk(res.spokenChunks);
      setFeedbackTone('hint');
      setFeedback(res.message);
      setWiggleKey(optionId);
      setTimeout(() => setWiggleKey(null), 400);
    }
  };

  const handleMissingLetterChoose = (letter: string) => {
    if (!activeMissingLetterChallenge || literacyTaskDone) return;
    const res = evaluateMissingLetterChoice(activeMissingLetterChallenge, letter);
    if (res.correct) {
      setLiteracyTaskDone(true);
      setFeedbackTone('good');
      setFeedback(res.message);
      playSuccessAndTransition(
        {
          speechChunks: res.spokenChunks,
          cueSlot: 'visit_step4',
          cueIds: ['guitar_marimba_trip', 'forest_puzzle_think', 'kalimba_meadow'],
          cueLabel: 'Літеру знайдено!',
          cueVolume: 0.62,
          minDelayMs: 950,
        },
        () => {
          advanceFromCurrentStage('missing_letter');
        }
      );
    } else {
      setMistakesCount((prev) => prev + 1);
      soundEngine.playSoftHint();
      soundEngine.speakUk(res.spokenChunks);
      setFeedbackTone('hint');
      setFeedback(res.message);
      setWiggleKey(`misslet-${letter}`);
      setTimeout(() => setWiggleKey(null), 400);
    }
  };

  const handleLetterCaseChooseSingle = (optionId: string) => {
    if (!activeLetterCaseChallenge || literacyTaskDone) return;
    const res = evaluateLetterCaseSingle(activeLetterCaseChallenge, optionId);
    if (res.correct) {
      setLiteracyTaskDone(true);
      setFeedbackTone('good');
      setFeedback(res.message);
      playSuccessAndTransition(
        {
          speechChunks: res.spokenChunks,
          cueSlot: 'visit_step4',
          cueIds: ['guitar_marimba_trip', 'forest_puzzle_think', 'kalimba_meadow'],
          cueLabel: 'Пару знайдено!',
          cueVolume: 0.62,
          minDelayMs: 950,
        },
        () => {
          advanceFromCurrentStage('letter_case');
        }
      );
    } else {
      setMistakesCount((prev) => prev + 1);
      soundEngine.playSoftHint();
      soundEngine.speakUk(res.spokenChunks);
      setFeedbackTone('hint');
      setFeedback(res.message);
      setWiggleKey(optionId);
      setTimeout(() => setWiggleKey(null), 400);
    }
  };

  const handleLetterCaseSelectLeft = (pairId: string) => {
    if (literacyTaskDone || matchedCaseIds.includes(pairId)) return;
    soundEngine.playPop();
    setSelectedLeftCaseId(pairId);
    setFeedback('');
  };

  const handleLetterCaseTapRight = (rightPairId: string) => {
    if (!activeLetterCaseChallenge || literacyTaskDone || !selectedLeftCaseId) return;
    const res = evaluateLetterCasePairMatch(
      selectedLeftCaseId,
      rightPairId,
      matchedCaseIds,
      activeLetterCaseChallenge.pairs.length
    );
    if (res.accepted) {
      setMatchedCaseIds(res.nextMatchedIds);
      setFeedbackTone('good');
      setFeedback(res.message);
      if (res.completed) {
        setLiteracyTaskDone(true);
        setSelectedLeftCaseId(null);
        playSuccessAndTransition(
          {
            speechChunks: ['Ура!', 'Усі пари знайдено!'],
            cueSlot: 'visit_step4',
            cueIds: ['guitar_marimba_trip', 'forest_puzzle_think', 'kalimba_meadow'],
            cueLabel: 'Усі сестрички разом!',
            cueVolume: 0.62,
            minDelayMs: 950,
          },
          () => {
            advanceFromCurrentStage('letter_case');
          }
        );
      } else {
        soundEngine.playCountNote(res.nextMatchedIds.length);
        const nextUnmatched = activeLetterCaseChallenge.pairs.find(
          (p) => !res.nextMatchedIds.includes(p.id)
        );
        setSelectedLeftCaseId(nextUnmatched?.id ?? null);
      }
    } else {
      setMistakesCount((prev) => prev + 1);
      soundEngine.playSoftHint();
      setFeedbackTone('hint');
      setFeedback(res.message);
      setWiggleKey(`pair-right-${rightPairId}`);
      setTimeout(() => setWiggleKey(null), 400);
    }
  };

  const handleHearLetterChoose = (optionId: string) => {
    if (!activeHearLetterChallenge || literacyTaskDone) return;
    const res = evaluateHearLetterChoice(activeHearLetterChallenge, optionId);
    if (res.correct) {
      setLiteracyTaskDone(true);
      setFeedbackTone('good');
      setFeedback(res.message);
      playSuccessAndTransition(
        {
          speechChunks: res.spokenChunks,
          cueSlot: 'visit_step4',
          cueIds: ['guitar_marimba_trip', 'forest_puzzle_think', 'kalimba_meadow'],
          cueLabel: 'Чудово почуто!',
          cueVolume: 0.62,
          minDelayMs: 950,
        },
        () => {
          advanceFromCurrentStage('hear_letter');
        }
      );
    } else {
      setMistakesCount((prev) => prev + 1);
      soundEngine.playSoftHint();
      soundEngine.speakUk(res.spokenChunks);
      setFeedbackTone('hint');
      setFeedback(res.message);
      setWiggleKey(optionId);
      setTimeout(() => setWiggleKey(null), 400);
    }
  };

  const handleAddSubtractChoose = (num: number) => {
    if (!activeAddSubtractChallenge || mathTaskDone) return;
    const res = evaluateAddSubtractChoice(activeAddSubtractChallenge, num);
    if (res.correct) {
      setMathTaskDone(true);
      setFeedbackTone('good');
      setFeedback(res.message);
      playSuccessAndTransition(
        {
          speechChunks: res.spokenChunks,
          cueSlot: 'visit_step4',
          cueIds: ['guitar_marimba_trip', 'forest_puzzle_think', 'kalimba_meadow'],
          cueLabel: 'Задачку розв’язано!',
          cueVolume: 0.62,
          minDelayMs: 950,
        },
        () => {
          advanceFromCurrentStage('add_subtract');
        }
      );
    } else {
      setMistakesCount((prev) => prev + 1);
      soundEngine.playSoftHint();
      soundEngine.speakUk(res.spokenChunks);
      setFeedbackTone('hint');
      setFeedback(res.message);
      setWiggleKey(`addsub-${num}`);
      setTimeout(() => setWiggleKey(null), 400);
    }
  };

  const handleVowelConsonantSelect = (cardId: string) => {
    if (literacyTaskDone || sortedVowelConsonantIds.includes(cardId)) return;
    setSelectedVowelConsonantId(cardId);
    setFeedback('');
  };

  const handleVowelConsonantBasket = (basket: SoundKind) => {
    if (!activeVowelConsonantChallenge || literacyTaskDone) return;
    const unsorted = activeVowelConsonantChallenge.cards.filter(
      (c) => !sortedVowelConsonantIds.includes(c.id)
    );
    const activeCard =
      unsorted.find((c) => c.id === selectedVowelConsonantId) ?? unsorted[0] ?? null;
    if (!activeCard) return;

    const res = evaluateVowelConsonantPlacement(
      activeVowelConsonantChallenge,
      activeCard.id,
      basket,
      sortedVowelConsonantIds
    );
    if (res.correct) {
      setSortedVowelConsonantIds(res.nextSortedIds);
      setFeedbackTone('good');
      setFeedback(res.message);
      const nextUnsorted = activeVowelConsonantChallenge.cards.filter(
        (c) => !res.nextSortedIds.includes(c.id)
      );
      setSelectedVowelConsonantId(nextUnsorted[0]?.id ?? null);
      if (res.allDone) {
        setLiteracyTaskDone(true);
        playSuccessAndTransition(
          {
            speechChunks: res.spokenChunks,
            cueSlot: 'visit_step4',
            cueIds: ['guitar_marimba_trip', 'forest_puzzle_think', 'kalimba_meadow'],
            cueLabel: 'Звуки розкладено!',
            cueVolume: 0.62,
            minDelayMs: 950,
          },
          () => {
            advanceFromCurrentStage('vowel_consonant');
          }
        );
      } else {
        soundEngine.playCountNote(res.nextSortedIds.length);
      }
    } else {
      setMistakesCount((prev) => prev + 1);
      soundEngine.playSoftHint();
      soundEngine.speakUk(res.spokenChunks);
      setFeedbackTone('hint');
      setFeedback(res.message);
      setWiggleKey(`vc-basket-${basket}`);
      setTimeout(() => setWiggleKey(null), 400);
    }
  };

  const handleOddOneOutChoose = (cardId: string) => {
    if (!activeOddOneOutChallenge || logicTaskDone) return;
    const res = evaluateOddOneOutChoice(activeOddOneOutChallenge, cardId);
    if (res.correct) {
      setLogicTaskDone(true);
      setFeedbackTone('good');
      setFeedback(res.message);
      playSuccessAndTransition(
        {
          speechChunks: res.spokenChunks,
          cueSlot: 'visit_step4',
          cueIds: ['guitar_marimba_trip', 'forest_puzzle_think', 'kalimba_meadow'],
          cueLabel: 'Зайве знайдено!',
          cueVolume: 0.62,
          minDelayMs: 1100,
        },
        () => {
          advanceFromCurrentStage('odd_one_out');
        }
      );
    } else {
      setMistakesCount((prev) => prev + 1);
      soundEngine.playSoftHint();
      soundEngine.speakUk(res.spokenChunks);
      setFeedbackTone('hint');
      setFeedback(res.message);
      setWiggleKey(cardId);
      setTimeout(() => setWiggleKey(null), 400);
    }
  };

  const STAGE_LABELS: Record<VisitStageKind, string> = {
    pack_letter: 'Літера',
    pack_count: 'Лічба',
    compare: 'Порівняй',
    missing_number: 'Сусіди',
    fair_share: 'Поділи',
    add_subtract: 'Задачка',
    missing_letter: 'Пропуск',
    letter_case: 'Пара',
    hear_letter: 'На слух',
    vowel_consonant: 'Звуки',
    syllable_count: 'Склади №',
    word_anagram: 'Анаграма',
    read_match: 'Читання',
    odd_one_out: 'Зайве',
    host_prep: 'Стіл',
    syllables: 'Склади',
    knock_door: 'У гості',
  };

  const breadcrumbItems: Array<{ key: string; label: string; isActive: boolean }> = isDynamicPlan
    ? [
        { key: 'remember', label: 'Запам’ятай', isActive: step === 'remember' },
        ...mission.stagePlan!.map((slot, idx) => ({
          key: slot.id,
          label: STAGE_LABELS[slot.kind],
          isActive: step !== 'remember' && step !== 'celebrate' && idx === activeStageIndex,
        })),
      ]
    : [
        { key: 'remember', label: 'Запам’ятай', isActive: step === 'remember' },
        ...(hasLetterStep
          ? [{ key: 'pack_letter', label: 'Літера', isActive: step === 'pack_letter' }]
          : []),
        ...(hasPackCountStep
          ? [{ key: 'pack_count', label: 'Лічба', isActive: step === 'pack_count' }]
          : []),
        ...(hasCompareStep
          ? [{ key: 'compare', label: 'Порівняй', isActive: step === 'compare' }]
          : hasMissingNumberStep
            ? [{ key: 'missing_number', label: 'Сусіди', isActive: step === 'missing_number' }]
            : hasFairShareStep
              ? [{ key: 'fair_share', label: 'Поділи', isActive: step === 'fair_share' }]
              : hasAddSubtractStep
                ? [{ key: 'add_subtract', label: 'Задачка', isActive: step === 'add_subtract' }]
                : []),
        ...(hasMissingLetterStep
          ? [{ key: 'missing_letter', label: 'Пропуск', isActive: step === 'missing_letter' }]
          : hasLetterCaseStep
            ? [{ key: 'letter_case', label: 'Пара', isActive: step === 'letter_case' }]
            : hasHearLetterStep
              ? [{ key: 'hear_letter', label: 'На слух', isActive: step === 'hear_letter' }]
              : hasVowelConsonantStep
                ? [{ key: 'vowel_consonant', label: 'Звуки', isActive: step === 'vowel_consonant' }]
                : hasSyllableCountStep
                  ? [{ key: 'syllable_count', label: 'Склади №', isActive: step === 'syllable_count' }]
                  : hasWordAnagramStep
                    ? [{ key: 'word_anagram', label: 'Анаграма', isActive: step === 'word_anagram' }]
                    : hasReadMatchStep
                      ? [{ key: 'read_match', label: 'Читання', isActive: step === 'read_match' }]
                      : []),
        ...(hasOddOneOutStep
          ? [{ key: 'odd_one_out', label: 'Зайве', isActive: step === 'odd_one_out' }]
          : []),
        ...(hasSyllablesStep
          ? [{ key: 'syllables', label: 'Склади', isActive: step === 'syllables' }]
          : hasHostPrepStep
            ? [{ key: 'host_prep', label: 'Стіл', isActive: step === 'host_prep' }]
            : []),
        ...(hasDoorStep
          ? [{ key: 'knock_door', label: 'У гості', isActive: step === 'knock_door' }]
          : []),
      ];

  const canPeek = usesLetterInVisit || usesNumberInVisit;

  return (
    <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 pb-10 pt-2 flex flex-col gap-5">
      {/* Compact Progress Steps Bar (no pills, clean editorial breadcrumbs) */}
      {step !== 'celebrate' && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-2">
          <div className="flex flex-wrap items-center gap-2 text-sm sm:text-base font-extrabold text-[#5D473A]">
            {mission.isBlitz && (
              <span
                data-testid="blitz-visit-label"
                className="text-[#C97B1A] mr-1"
              >
                Бліц:
              </span>
            )}
            {breadcrumbItems.map((item, idx) => (
              <React.Fragment key={item.key}>
                {idx > 0 && <span aria-hidden="true">·</span>}
                <span className={item.isActive ? 'text-[#2D6A4F] underline underline-offset-4' : ''}>
                  {idx + 1}. {item.label}
                </span>
              </React.Fragment>
            ))}
          </div>

          {step !== 'remember' && canPeek && (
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
      {peekOpen && canPeek && step !== 'remember' && step !== 'celebrate' && (
        <div className="rounded-2xl bg-[#FFFDF8] border-2 border-[#E9961A] p-4 flex items-center justify-center gap-6 animate-hop-in">
          {usesLetterInVisit && (
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-[#6E5849]">Літера:</span>
              <span className="w-12 h-12 rounded-xl bg-[#FDF4E3] border-2 border-[#E9961A] flex items-center justify-center font-display text-3xl font-bold text-[#3B281E]">
                {mission.targetLetter}
              </span>
            </div>
          )}
          {usesNumberInVisit && (
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-[#6E5849]">Число:</span>
              <span className="w-12 h-12 rounded-xl bg-[#EBF6FA] border-2 border-[#3A86A8] flex items-center justify-center font-display text-3xl font-bold text-[#3B281E] tabular-nums">
                {mission.targetCount}
              </span>
            </div>
          )}
        </div>
      )}

      {/* STEP 1: REMEMBER INVITATION */}
      {step === 'remember' && (
        <section className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/25 p-6 sm:p-8 shadow-md animate-hop-in flex flex-col items-center text-center gap-6">
          <div className="flex items-center gap-4">
            <AnimalPortrait animal={host} className="w-24 h-24 sm:w-28 sm:h-28" />
            <div className="text-left">
              <div className="text-sm font-extrabold text-[#6E5849]">
                {mission.isBlitz
                  ? `Бліц-похід · ${mission.stagePlan?.length ?? 0} завдань підряд`
                  : 'Листівочка від друга'}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">
                {host.shortName} запрошує {guest.accusativeName}!
              </h1>
              <p className="text-base font-bold text-[#5D473A] mt-1">{host.greeting}</p>
            </div>
          </div>

          {/* Memory Target Plaque (no nested card-within-card) */}
          {(usesLetterInVisit || usesNumberInVisit) && (
            <div
              className={`w-full grid gap-5 ${
                usesLetterInVisit && usesNumberInVisit
                  ? 'max-w-xl grid-cols-1 sm:grid-cols-2'
                  : 'max-w-sm grid-cols-1'
              }`}
            >
              {usesLetterInVisit && (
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
              )}

              {usesNumberInVisit && (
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
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-4">
            {(usesLetterInVisit || usesNumberInVisit) && (
              <button
                type="button"
                onClick={() => soundEngine.speakUk(buildRememberSpeech('Запам’ятай!'))}
                className="flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white hover:bg-[#F7EFE0] border-2 border-[#3B281E]/25 text-[#3B281E] font-extrabold text-lg cursor-pointer"
              >
                <Volume2 className="w-5 h-5 text-[#2D6A4F]" />
                <span>Послухати ще раз</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleStartPacking}
              className="flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-2xl border-b-4 border-[#1B4332] shadow-md transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
            >
              <span>{usesLetterInVisit || usesNumberInVisit ? 'Ми запам’ятали!' : 'Почати!'}</span>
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
            <BalancedChoiceGrid
              items={mission.letterChoices}
              getKey={(letter) => letter}
              gapClass="gap-4"
              maxWidthClass="max-w-xl"
              stretch
              renderItem={(letter) => {
                const isCorrectLetter = letterChallengeDone && letter === mission.targetLetter;
                return (
                  <button
                    type="button"
                    disabled={letterChallengeDone}
                    onClick={() => handlePickLetter(letter)}
                    aria-label={`Обрати літеру ${letter}`}
                    className={`w-full h-28 sm:h-32 rounded-3xl border-3 font-display text-5xl sm:text-6xl font-bold shadow-sm transition-transform ${
                      isCorrectLetter
                        ? 'bg-[#EEF6E6] border-[#2D6A4F] border-b-6 text-[#2D6A4F] cursor-default'
                        : letterChallengeDone
                          ? 'bg-white border-[#3B281E]/20 border-b-6 text-[#3B281E] opacity-55 cursor-default'
                          : `bg-white hover:bg-[#FDF4E3] border-[#3B281E]/25 border-b-6 text-[#3B281E] hover:-translate-y-1 active:translate-y-0.5 cursor-pointer ${
                              wiggleKey === `letter-${letter}` ? 'animate-wiggle-soft border-[#D95D39]' : ''
                            }`
                    }`}
                  >
                    {letter}
                  </button>
                );
              }}
            />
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

          {letterChallengeDone && (
            <button
              type="button"
              data-testid="visit-next-stage-btn"
              onClick={() => {
                if (!skipPendingTransition()) {
                  advanceFromCurrentStage('pack_letter');
                }
              }}
              aria-label="Перейти до наступного етапу"
              className="flex items-center gap-2.5 px-8 py-3.5 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-2xl border-b-4 border-[#1B4332] shadow-md transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer animate-hop-in"
            >
              <span>Далі</span>
              <ArrowRight className="w-6 h-6" />
            </button>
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
                          disabled={packCountDone}
                          onClick={() => handleAddTreat(idx)}
                          data-slot-index={idx}
                          data-filled="true"
                          aria-label={`Покласти ${treat.plurals[0]} у кошик (${idx + 1})`}
                          className={`w-14 h-14 sm:w-15 sm:h-15 rounded-2xl bg-[#FFF9EE] border-2 border-[#3B281E]/20 p-0.5 overflow-hidden flex items-center justify-center transition-transform ${
                            packCountDone
                              ? 'opacity-65 cursor-default'
                              : 'hover:bg-[#FDF4E3] hover:scale-105 active:scale-95 cursor-pointer'
                          }`}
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
                          disabled={packCountDone}
                          onClick={() => handleRemoveTreat(idx)}
                          data-slot-index={idx}
                          data-filled="true"
                          aria-label={`Забрати гостинець з кошика (${idx + 1})`}
                          className={`w-14 h-14 sm:w-15 sm:h-15 rounded-2xl bg-white border-2 border-[#C97B1A]/40 p-0.5 overflow-hidden flex items-center justify-center shadow-sm transition-transform ${
                            packCountDone
                              ? 'cursor-default'
                              : 'hover:bg-[#FCEEE9] hover:scale-105 active:scale-95 cursor-pointer'
                          }`}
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
            <p
              className={`text-base sm:text-lg font-extrabold ${
                feedbackTone === 'good' ? 'text-[#2D6A4F]' : 'text-[#D95D39]'
              }`}
            >
              {feedback}
            </p>
          )}

          {packCountDone ? (
            <button
              type="button"
              data-testid="visit-next-stage-btn"
              onClick={() => {
                if (!skipPendingTransition()) {
                  advanceAfterPackCount();
                }
              }}
              aria-label="Перейти до наступного етапу"
              className="flex items-center gap-2.5 px-8 py-3.5 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-2xl border-b-4 border-[#1B4332] shadow-md transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer animate-hop-in"
            >
              <span>Далі</span>
              <ArrowRight className="w-6 h-6" />
            </button>
          ) : (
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
          )}
        </section>
      )}

      {/* B1: COMPARE TWO PLATES / SIGNS */}
      {step === 'compare' && activeCompareChallenge && (
        <CompareStage
          guestAnimal={guest}
          hostAnimal={host}
          challenge={activeCompareChallenge}
          done={mathTaskDone}
          feedback={feedback}
          feedbackTone={feedbackTone}
          wiggleKey={wiggleKey}
          onChoose={handleCompareChoose}
          onNext={() => {
            if (!skipPendingTransition()) {
              advanceFromCurrentStage('compare');
            }
          }}
        />
      )}

      {/* B2: MISSING NUMBER / NEIGHBORS */}
      {step === 'missing_number' && activeMissingNumberChallenge && (
        <MissingNumberStage
          guestAnimal={guest}
          challenge={activeMissingNumberChallenge}
          done={mathTaskDone}
          feedback={feedback}
          feedbackTone={feedbackTone}
          wiggleKey={wiggleKey}
          onChoose={handleMissingNumberChoose}
          onNext={() => {
            if (!skipPendingTransition()) {
              advanceFromCurrentStage('missing_number');
            }
          }}
        />
      )}

      {/* B3: FAIR SHARE */}
      {step === 'fair_share' && activeFairShareChallenge && (
        <FairShareStage
          challenge={activeFairShareChallenge}
          state={fairShareState}
          done={mathTaskDone}
          feedback={feedback}
          feedbackTone={feedbackTone}
          wiggleKey={wiggleKey}
          onAddToPlate={handleFairShareAdd}
          onRemoveFromPlate={handleFairShareRemove}
          onCheck={handleFairShareCheck}
          onNext={() => {
            if (!skipPendingTransition()) {
              advanceFromCurrentStage('fair_share');
            }
          }}
        />
      )}

      {/* B4: ADD & SUBTRACT ON TREATS */}
      {step === 'add_subtract' && activeAddSubtractChallenge && (
        <AddSubtractStage
          guestAnimal={guest}
          challenge={activeAddSubtractChallenge}
          done={mathTaskDone}
          feedback={feedback}
          feedbackTone={feedbackTone}
          wiggleKey={wiggleKey}
          onChoose={handleAddSubtractChoose}
          onNext={() => {
            if (!skipPendingTransition()) {
              advanceFromCurrentStage('add_subtract');
            }
          }}
        />
      )}

      {/* A1: MISSING LETTER */}
      {step === 'missing_letter' && activeMissingLetterChallenge && (
        <MissingLetterStage
          challenge={activeMissingLetterChallenge}
          done={literacyTaskDone}
          feedback={feedback}
          feedbackTone={feedbackTone}
          wiggleKey={wiggleKey}
          onChooseLetter={handleMissingLetterChoose}
          onNext={() => {
            if (!skipPendingTransition()) {
              advanceFromCurrentStage('missing_letter');
            }
          }}
        />
      )}

      {/* A2: LETTER CASE PAIRS (VARIED FONTS & ITALIC) */}
      {step === 'letter_case' && activeLetterCaseChallenge && (
        <LetterCaseStage
          challenge={activeLetterCaseChallenge}
          selectedLeftPairId={
            selectedLeftCaseId ?? activeLetterCaseChallenge.pairs[0]?.id ?? null
          }
          matchedPairIds={matchedCaseIds}
          done={literacyTaskDone}
          feedback={feedback}
          feedbackTone={feedbackTone}
          wiggleKey={wiggleKey}
          onChooseSingle={handleLetterCaseChooseSingle}
          onSelectLeftPair={handleLetterCaseSelectLeft}
          onTapRightPair={handleLetterCaseTapRight}
          onNext={() => {
            if (!skipPendingTransition()) {
              advanceFromCurrentStage('letter_case');
            }
          }}
        />
      )}

      {/* A9: HEAR LETTER */}
      {step === 'hear_letter' && activeHearLetterChallenge && (
        <HearLetterStage
          challenge={activeHearLetterChallenge}
          done={literacyTaskDone}
          feedback={feedback}
          feedbackTone={feedbackTone}
          wiggleKey={wiggleKey}
          onChooseOption={handleHearLetterChoose}
          onNext={() => {
            if (!skipPendingTransition()) {
              advanceFromCurrentStage('hear_letter');
            }
          }}
        />
      )}

      {/* A5: VOWELS & CONSONANTS */}
      {step === 'vowel_consonant' && activeVowelConsonantChallenge && (
        <VowelConsonantStage
          challenge={activeVowelConsonantChallenge}
          sortedIds={sortedVowelConsonantIds}
          selectedCardId={selectedVowelConsonantId}
          done={literacyTaskDone}
          feedback={feedback}
          feedbackTone={feedbackTone}
          wiggleKey={wiggleKey}
          onSelectCard={handleVowelConsonantSelect}
          onChooseBasket={handleVowelConsonantBasket}
          onNext={() => {
            if (!skipPendingTransition()) {
              advanceFromCurrentStage('vowel_consonant');
            }
          }}
        />
      )}

      {/* A3: COUNT SYLLABLES */}
      {step === 'syllable_count' && activeSyllableCountChallenge && (
        <SyllableCountStage
          challenge={activeSyllableCountChallenge}
          clapCount={syllableCountClaps}
          done={literacyTaskDone}
          feedback={feedback}
          feedbackTone={feedbackTone}
          wiggleKey={wiggleKey}
          onChooseNumber={handleSyllableCountChoose}
          onClap={handleSyllableClap}
          onUndoClap={handleSyllableUndoClap}
          onCheckClaps={() => handleSyllableCountChoose(syllableCountClaps)}
          onNext={() => {
            if (!skipPendingTransition()) {
              advanceFromCurrentStage('syllable_count');
            }
          }}
        />
      )}

      {/* A6: WORD ANAGRAM */}
      {step === 'word_anagram' && activeWordAnagramChallenge && (
        <WordAnagramStage
          challenge={activeWordAnagramChallenge}
          placedTileIds={placedAnagramIds}
          done={literacyTaskDone}
          feedback={feedback}
          feedbackTone={feedbackTone}
          wiggleKey={wiggleKey}
          onTapTile={handleWordAnagramTap}
          onNext={() => {
            if (!skipPendingTransition()) {
              advanceFromCurrentStage('word_anagram');
            }
          }}
        />
      )}

      {/* A7: READ AND MATCH PICTURE */}
      {step === 'read_match' && activeReadMatchChallenge && (
        <ReadMatchStage
          challenge={activeReadMatchChallenge}
          done={literacyTaskDone}
          feedback={feedback}
          feedbackTone={feedbackTone}
          wiggleKey={wiggleKey}
          onChooseOption={handleReadMatchChoose}
          onNext={() => {
            if (!skipPendingTransition()) {
              advanceFromCurrentStage('read_match');
            }
          }}
        />
      )}

      {/* V1: ODD ONE OUT */}
      {step === 'odd_one_out' && activeOddOneOutChallenge && (
        <OddOneOutStage
          challenge={activeOddOneOutChallenge}
          done={logicTaskDone}
          feedback={feedback}
          feedbackTone={feedbackTone}
          wiggleKey={wiggleKey}
          onChooseCard={handleOddOneOutChoose}
          onNext={() => {
            if (!skipPendingTransition()) {
              advanceFromCurrentStage('odd_one_out');
            }
          }}
        />
      )}

      {/* STEP 4 (EXPLORER 4+): HOST PREPARES GUEST'S FAVORITE TREAT */}
      {step === 'host_prep' && activeHostPrep && (() => {
        const hp = activeHostPrep;
        const guestTreat = getTreatById(hp.guestTreatId);
        return (
          <section className="rounded-3xl bg-[#FFF9EE] border-3 border-[#3B281E]/25 p-5 sm:p-6 shadow-md animate-hop-in flex flex-col items-center text-center gap-4">
            <div className="flex items-center gap-4">
              <AnimalPortrait animal={host} className="w-18 h-18 sm:w-20 sm:h-20" />
              <div className="text-left">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">
                  {hp.mode === 'clear_extras'
                    ? `${host.shortName} готується до зустрічі ${guest.genitiveName}!`
                    : `${host.shortName} накриває на стіл для ${guest.genitiveName}!`}
                </h2>
                <p className="text-sm sm:text-base font-bold text-[#5D473A]">
                  {hp.mode === 'clear_extras'
                    ? hp.topic === 'letter'
                      ? `Прибери зі столу зайві літери — залиш першу літеру улюбленого смаколика ${guest.genitiveName}!`
                      : `Порахуй смаколики, які полюбляє ${guest.shortName}, та прибери зайві числа!`
                    : hp.topic === 'letter'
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
                      {hp.topic === 'letter'
                        ? hp.guestTreatAccusativeWord
                        : guestTreat.accusativeGiftTitle}
                    </strong>
                  </span>
                </div>

                {!hostPrepDone && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.speakUk(
                        hp.topic === 'letter'
                          ? [
                              `${guest.shortName} любить ${hp.guestTreatAccusativeWord}.`,
                              'Яка перша літера?',
                            ]
                          : [
                              `${host.shortName} готує ${guestTreat.accusativeGiftTitle}.`,
                              'Порахуй, скільки їх!',
                            ]
                      );
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FDF4E3] hover:bg-[#FCEACA] border border-[#E9961A]/40 text-xs font-extrabold text-[#3B281E] cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4 text-[#2D6A4F]" />
                    <span>Послухати</span>
                  </button>
                )}
              </div>

              <div
                data-testid="host-prep-treats"
                className="flex flex-col items-center justify-center gap-2 py-0.5"
                aria-label={`${hp.preparedCount} смаколиків`}
              >
                {splitIntoBalancedRows(
                  Array.from({ length: hp.preparedCount }, (_, idx) => idx),
                  hostPrepMaxPerRow
                ).map((row, rowIdx) => (
                  <div key={rowIdx} data-row-index={rowIdx} className="flex items-center justify-center gap-2">
                    {row.map((idx) => (
                      <TreatSvg
                        key={idx}
                        visual={hp.guestTreatId}
                        className="w-12 h-12 sm:w-14 sm:h-14"
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {hp.mode === 'clear_extras' ? (
              <div className="w-full max-w-xl rounded-3xl bg-[#F7EFE0] border-3 border-[#C97B1A]/45 p-4 sm:p-5 flex flex-col gap-3">
                <div className="text-base font-extrabold text-[#3B281E]">
                  Залишилося прибрати зайвих:{' '}
                  <span className="font-display text-2xl text-[#D95D39] tabular-nums">
                    {hp.items.filter((i) => !i.isNeeded).length - hostPrepIds.length}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {hp.items.map((item) => {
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
                        disabled={hostPrepDone}
                        onClick={() => handleHostPrepTap(item.id)}
                        aria-label={
                          hp.topic === 'letter'
                            ? `Прибрати літеру ${item.label}`
                            : `Прибрати число ${item.label}`
                        }
                        className={`h-20 sm:h-24 rounded-2xl border-3 font-display text-4xl sm:text-5xl font-bold tabular-nums shadow-sm transition-transform ${
                          hostPrepDone
                            ? 'bg-[#EEF6E6] border-[#2D6A4F] border-b-5 text-[#2D6A4F] cursor-default'
                            : `bg-white hover:bg-[#FCEEE9] border-[#3B281E]/25 border-b-5 text-[#3B281E] hover:-translate-y-0.5 active:scale-95 cursor-pointer ${
                                wiggleKey === `prep-${item.id}` ? 'animate-wiggle-soft border-[#D95D39]' : ''
                              }`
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
                      {hp.neededCount}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-4">
                    {Array.from({ length: hp.neededCount }).map((_, slotIdx) => {
                      const placedId = hostPrepIds[slotIdx];
                      const placedItem = placedId
                        ? hp.items.find((i) => i.id === placedId)
                        : null;
                      if (placedItem) {
                        return (
                          <div
                            key={slotIdx}
                            className="relative w-18 h-18 sm:w-20 sm:h-20 rounded-2xl bg-[#2D6A4F] border-3 border-[#1B4332] text-white font-display text-3xl sm:text-4xl font-bold flex items-center justify-center shadow-md tabular-nums animate-hop-in"
                          >
                            {placedItem.label}
                            <div className="absolute -right-2 -bottom-2 w-8 h-8 rounded-xl bg-[#FFF9EE] border-2 border-[#1B4332] overflow-hidden flex items-center justify-center">
                              <TreatSvg visual={hp.guestTreatId} className="w-full h-full" />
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
                    {hp.items.map((item) => {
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
                          disabled={hostPrepDone}
                          onClick={() => handleHostPrepTap(item.id)}
                          aria-label={
                            hp.topic === 'letter'
                              ? `Поставити на стіл літеру ${item.label}`
                              : `Поставити на стіл число ${item.label}`
                          }
                          className={`h-18 sm:h-20 rounded-2xl border-3 font-display text-3xl sm:text-4xl font-bold tabular-nums shadow-sm transition-transform ${
                            hostPrepDone
                              ? 'bg-[#FFF9EE] border-[#3B281E]/20 border-b-5 text-[#3B281E] opacity-55 cursor-default'
                              : `bg-[#FFF9EE] hover:bg-[#FDF4E3] border-[#3B281E]/25 border-b-5 text-[#3B281E] hover:-translate-y-0.5 active:scale-95 cursor-pointer ${
                                  wiggleKey === `prep-${item.id}` ? 'animate-wiggle-soft border-[#D95D39]' : ''
                                }`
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

            {hostPrepDone && (
              <button
                type="button"
                data-testid="visit-next-stage-btn"
                onClick={() => {
                  if (!skipPendingTransition()) {
                    advanceFromCurrentStage('host_prep');
                  }
                }}
                aria-label={isDynamicPlan ? 'Перейти до наступного етапу' : 'Перейти до дверей хатинки'}
                className="flex items-center gap-2.5 px-8 py-3.5 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-2xl border-b-4 border-[#1B4332] shadow-md transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer animate-hop-in"
              >
                <span>Далі</span>
                <ArrowRight className="w-6 h-6" />
              </button>
            )}
          </section>
        );
      })()}

      {/* STEP 4 (EXPLORER 4+ ALTERNATE): ASSEMBLE WORD OR PHRASE FROM SYLLABLES */}
      {step === 'syllables' && activeSyllableChallenge && (() => {
        const challenge = activeSyllableChallenge;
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
                {!syllablesDone && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.speakUk([challenge.displayTitle]);
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FDF4E3] hover:bg-[#FCEACA] border border-[#E9961A]/50 text-sm font-extrabold text-[#3B281E] cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4 text-[#2D6A4F]" />
                    <span>Послухати</span>
                  </button>
                )}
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
              <div data-testid="syllable-tiles-bank" className="w-full">
                <BalancedChoiceGrid
                  items={challenge.tiles}
                  getKey={(tile) => tile.id}
                  maxWidthClass="max-w-2xl"
                  gapClass="gap-2 sm:gap-2.5"
                  renderItem={(tile) => {
                    const isPlaced = placedSyllableIds.includes(tile.id);
                    if (isPlaced) {
                      return (
                        <div
                          aria-hidden="true"
                          className="min-w-[3.75rem] sm:min-w-[4.75rem] h-14 sm:h-16 px-3 rounded-2xl border-2 border-[#2D6A4F]/30 bg-[#EEF6E6] flex items-center justify-center text-[#2D6A4F]"
                        >
                          <Check className="w-6 h-6" />
                        </div>
                      );
                    }
                    return (
                      <button
                        type="button"
                        disabled={syllablesDone}
                        data-testid={`syllable-tile-${tile.id}`}
                        data-syllable-text={tile.text}
                        onClick={() => handleSyllableTap(tile.id)}
                        aria-label={`Обрати склад ${tile.text}`}
                        className={`min-w-[3.75rem] sm:min-w-[4.75rem] h-14 sm:h-16 px-3 sm:px-4 rounded-2xl border-3 font-display text-xl sm:text-2xl font-bold shadow-sm transition-transform ${
                          syllablesDone
                            ? 'bg-[#FFF9EE] border-[#3B281E]/20 border-b-5 text-[#3B281E] opacity-55 cursor-default'
                            : `bg-[#FFF9EE] hover:bg-[#FDF4E3] border-[#3B281E]/25 border-b-5 text-[#3B281E] hover:-translate-y-0.5 active:scale-95 cursor-pointer ${
                                wiggleKey === `syl-${tile.id}` ? 'animate-wiggle-soft border-[#D95D39]' : ''
                              }`
                        }`}
                      >
                        {tile.text}
                      </button>
                    );
                  }}
                />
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

            {syllablesDone && (
              <button
                type="button"
                data-testid="visit-next-stage-btn"
                onClick={() => {
                  if (!skipPendingTransition()) {
                    advanceFromCurrentStage('syllables');
                  }
                }}
                aria-label={isDynamicPlan ? 'Перейти до наступного етапу' : 'Перейти до дверей хатинки'}
                className="flex items-center gap-2.5 px-8 py-3.5 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-2xl border-b-4 border-[#1B4332] shadow-md transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer animate-hop-in"
              >
                <span>Далі</span>
                <ArrowRight className="w-6 h-6" />
              </button>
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
                  ? mission.strictDoorKnocks
                    ? 'Постукай у двері рівно стільки разів і зачекай!'
                    : 'Постукай у двері стільки разів, яке число було на листівочці!'
                  : 'Натисни на табличку з числом, яке було на листівочці!'}
              </p>
            </div>
          </div>

          {mission.doorChallengeType === 'knocks' ? (
            <div className="flex flex-col items-center gap-4">
              <button
                type="button"
                disabled={doorOpened || knockCooldown}
                onClick={handleDoorKnockTap}
                aria-label="Постукати у двері"
                data-testid="door-knock-button"
                className={`group relative w-60 sm:w-68 aspect-[3/4] rounded-3xl overflow-hidden bg-[#FFF9EE] border-3 shadow-lg transition-transform ${
                  doorOpened || knockCooldown
                    ? `opacity-65 scale-95 cursor-default ${
                        wiggleKey === 'door-knock'
                          ? 'animate-wiggle-soft border-[#D95D39]'
                          : 'border-[#3B281E]/25'
                      }`
                    : 'border-[#3B281E]/25 hover:-translate-y-0.5 active:scale-95 cursor-pointer'
                }`}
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
            <BalancedChoiceGrid
              items={mission.doorNumberChoices}
              getKey={(num) => num}
              gapClass="gap-4"
              maxWidthClass="max-w-xl"
              stretch
              renderItem={(num) => {
                const isCorrectNumber = doorOpened && num === mission.targetCount;
                return (
                  <button
                    type="button"
                    disabled={doorOpened}
                    onClick={() => handleDoorNumberChoice(num)}
                    aria-label={`Обрати число ${num}`}
                    className={`w-full h-28 sm:h-32 rounded-3xl border-3 font-display text-5xl font-bold tabular-nums shadow-sm transition-transform ${
                      isCorrectNumber
                        ? 'bg-[#EEF6E6] border-[#2D6A4F] border-b-6 text-[#2D6A4F] cursor-default'
                        : doorOpened
                          ? 'bg-white border-[#3B281E]/20 border-b-6 text-[#3B281E] opacity-55 cursor-default'
                          : `bg-white hover:bg-[#EBF6FA] border-[#3B281E]/25 border-b-6 text-[#3B281E] hover:-translate-y-1 active:translate-y-0.5 cursor-pointer ${
                              wiggleKey === `door-num-${num}` ? 'animate-wiggle-soft border-[#D95D39]' : ''
                            }`
                    }`}
                  >
                    {num}
                  </button>
                );
              }}
            />
          )}

          {feedback && (
            <p
              className={`text-lg font-extrabold min-h-7 ${
                feedbackTone === 'hint' ? 'text-[#C2410C]' : 'text-[#2D6A4F]'
              }`}
            >
              {feedback}
            </p>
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
        const starsEarned = mission.isBlitz ? 2 : 1;

        return (
          <section
            data-testid="visit-celebrate-section"
            data-mistakes-count={mistakesCount}
            data-stars-earned={starsEarned}
            className="rounded-3xl bg-[#FFF9EE] border-4 border-[#2D6A4F] p-5 sm:p-8 shadow-lg animate-pop-celebrate flex flex-col items-center text-center gap-6"
          >
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2D6A4F]">
                Ура! Чудове гостювання!
              </h1>
              <p className="text-lg font-bold text-[#5D473A] mt-1">
                {usesLetterInVisit && usesNumberInVisit ? (
                  <>
                    Ти чудово запам’ятав літеру <strong className="text-[#3B281E]">{mission.targetLetter}</strong> і число{' '}
                    <strong className="text-[#3B281E] tabular-nums">{mission.targetCount}</strong>!
                  </>
                ) : usesLetterInVisit ? (
                  <>
                    Ти чудово запам’ятав літеру <strong className="text-[#3B281E]">{mission.targetLetter}</strong>!
                  </>
                ) : usesNumberInVisit ? (
                  <>
                    Ти чудово запам’ятав число{' '}
                    <strong className="text-[#3B281E] tabular-nums">{mission.targetCount}</strong>!
                  </>
                ) : (
                  <>Ти чудово впорався з усіма завданнями!</>
                )}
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
                    soundEngine.clearSpeechQueue();
                    musicPreviewEngine.stop(0.18);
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

              {pendingIntroKind === 'nature_meeting' && onOpenIntroduction ? (
                <button
                  type="button"
                  data-testid="open-introduction-button"
                  onClick={() => {
                    soundEngine.playPop();
                    onOpenIntroduction();
                  }}
                  className="flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-xl border-b-4 border-[#1B4332] shadow-md cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-6 h-6" />
                  <span>Нове знайомство</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onNextVisit}
                  className="flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-xl border-b-4 border-[#1B4332] shadow-md cursor-pointer whitespace-nowrap"
                >
                  <Gift className="w-6 h-6" />
                  <span>Ще в гості!</span>
                </button>
              )}
            </div>
          </section>
        );
      })()}

      {step === 'celebrate' && starBurstVisible && (() => {
        const starsEarned = mission.isBlitz ? 2 : 1;
        return (
          <div
            data-testid="visit-stars-reward"
            data-stars-earned={starsEarned}
            role="status"
            aria-live="polite"
            aria-label={
              starsEarned === 2
                ? 'Бліц-нагорода: плюс дві зірочки'
                : 'Нагорода: плюс одна зірочка'
            }
            className={`fixed inset-0 z-50 pointer-events-none flex items-center justify-center p-4 ${
              starFlyingOut ? '' : 'animate-star-overlay-lifecycle'
            }`}
          >
            <div className="relative flex flex-col items-center justify-center">
              {/* Soft radial sunburst rays */}
              <svg
                aria-hidden="true"
                viewBox="0 0 240 240"
                className={`absolute w-84 h-84 sm:w-[26rem] sm:h-[26rem] transition-opacity duration-300 ${
                  starFlyingOut ? 'opacity-0' : 'animate-star-ray-spin'
                }`}
              >
                {Array.from({ length: 12 }).map((_, i) => (
                  <polygon
                    key={i}
                    points="120,120 103,2 137,2"
                    fill={starsEarned === 2 ? '#F7C234' : '#F9D162'}
                    opacity={i % 2 === 0 ? 0.65 : 0.34}
                    transform={`rotate(${i * 30} 120 120)`}
                  />
                ))}
              </svg>

              {/* Wide outer golden ambient glow */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    'radial-gradient(circle, rgba(255,214,76,0.78) 0%, rgba(247,194,52,0.46) 42%, rgba(247,194,52,0) 74%)',
                }}
                className={`absolute rounded-full blur-3xl transition-opacity duration-300 ${
                  starFlyingOut ? 'opacity-0' : 'animate-star-halo-pulse'
                } ${starsEarned === 2 ? 'w-[28rem] h-80' : 'w-[24rem] h-80'}`}
              />

              {/* Bright inner golden halo */}
              <div
                aria-hidden="true"
                className={`absolute rounded-full blur-2xl transition-opacity duration-300 ${
                  starFlyingOut ? 'opacity-0' : 'animate-star-halo-pulse'
                } ${
                  starsEarned === 2
                    ? 'w-80 h-52 bg-[#FFD24C]/85'
                    : 'w-60 h-52 bg-[#FFD24C]/80'
                }`}
              />

              {/* Twinkling golden sparkles */}
              <Sparkles
                aria-hidden="true"
                className={`absolute -top-10 -left-12 sm:-left-20 w-9 h-9 text-[#FFE066] drop-shadow-[0_0_12px_rgba(247,194,52,0.85)] transition-opacity duration-200 ${
                  starFlyingOut ? 'opacity-0' : 'animate-star-sparkle'
                }`}
                style={{ animationDelay: '0.08s' }}
              />
              <Sparkles
                aria-hidden="true"
                className={`absolute -top-8 -right-12 sm:-right-20 w-9 h-9 text-[#F7C234] drop-shadow-[0_0_12px_rgba(247,194,52,0.85)] transition-opacity duration-200 ${
                  starFlyingOut ? 'opacity-0' : 'animate-star-sparkle'
                }`}
                style={{ animationDelay: '0.32s' }}
              />
              <Sparkles
                aria-hidden="true"
                className={`absolute bottom-6 -left-14 sm:-left-24 w-7 h-7 text-[#FFD24C] drop-shadow-[0_0_10px_rgba(247,194,52,0.8)] transition-opacity duration-200 ${
                  starFlyingOut ? 'opacity-0' : 'animate-star-sparkle'
                }`}
                style={{ animationDelay: '0.52s' }}
              />
              <Sparkles
                aria-hidden="true"
                className={`absolute bottom-6 -right-14 sm:-right-24 w-7 h-7 text-[#F7C234] drop-shadow-[0_0_10px_rgba(247,194,52,0.8)] transition-opacity duration-200 ${
                  starFlyingOut ? 'opacity-0' : 'animate-star-sparkle'
                }`}
                style={{ animationDelay: '0.2s' }}
              />

              {/* Interactive floating oversized star(s) */}
              <button
                ref={starClusterRef}
                type="button"
                data-testid="visit-stars-reward-btn"
                onClick={() => handleRewardStarTap(starsEarned)}
                aria-label={starsEarned === 2 ? 'Спіймати зірочки' : 'Спіймати зірочку'}
                style={
                  starFlyingOut
                    ? {
                        transform: `translate3d(${starFlyOffset.x}px, ${starFlyOffset.y}px, 0) scale(0.14) rotate(-20deg)`,
                        opacity: 0,
                        transition:
                          'transform 720ms cubic-bezier(0.32, 0, 0.2, 1), opacity 680ms ease-in',
                      }
                    : undefined
                }
                className={`relative z-10 flex items-center justify-center gap-3 sm:gap-5 rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-[#F7C234]/70 ${
                  starFlyingOut
                    ? 'pointer-events-none'
                    : 'pointer-events-auto cursor-pointer hover:scale-105 active:scale-95 transition-transform duration-150'
                }`}
              >
                {starsEarned === 2 ? (
                  <>
                    <div
                      className="animate-star-reward-pop drop-shadow-[0_0_26px_rgba(247,194,52,0.9)] drop-shadow-[0_10px_20px_rgba(184,106,8,0.45)]"
                      style={
                        {
                          animationDelay: '0.05s',
                          '--star-rest-rotate': '-12deg',
                        } as React.CSSProperties
                      }
                    >
                      <Star
                        className="w-28 h-28 sm:w-36 sm:h-36 fill-[#F7C234] text-[#FFFDF5]"
                        strokeWidth={1.1}
                      />
                    </div>
                    <div
                      className="animate-star-reward-pop drop-shadow-[0_0_26px_rgba(255,210,76,0.92)] drop-shadow-[0_10px_20px_rgba(184,106,8,0.45)]"
                      style={
                        {
                          animationDelay: '0.22s',
                          '--star-rest-rotate': '12deg',
                        } as React.CSSProperties
                      }
                    >
                      <Star
                        className="w-28 h-28 sm:w-36 sm:h-36 fill-[#FFD24C] text-[#FFFDF5]"
                        strokeWidth={1.1}
                      />
                    </div>
                  </>
                ) : (
                  <div
                    className="animate-star-reward-pop drop-shadow-[0_0_30px_rgba(247,194,52,0.92)] drop-shadow-[0_10px_22px_rgba(184,106,8,0.45)]"
                    style={
                      {
                        animationDelay: '0.05s',
                        '--star-rest-rotate': '0deg',
                      } as React.CSSProperties
                    }
                  >
                    <Star
                      className="w-32 h-32 sm:w-40 sm:h-40 fill-[#F7C234] text-[#FFFDF5]"
                      strokeWidth={1.1}
                    />
                  </div>
                )}
              </button>
            </div>
          </div>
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
