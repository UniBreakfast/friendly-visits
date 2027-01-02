import React from 'react';
import {
  AudioLines,
  BookOpen,
  BookOpenCheck,
  Calculator,
  CaseSensitive,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  DoorOpen,
  Divide,
  Ear,
  Hand,
  ListOrdered,
  Minus,
  Plus,
  PowerOff,
  Puzzle,
  RotateCcw,
  Scale,
  Shapes,
  ShoppingBasket,
  SlidersHorizontal,
  SpellCheck2,
  TextCursorInput,
  Utensils,
  X,
} from 'lucide-react';
import type { DifficultyLevel } from '../game/engine';
import { SYLLABLE_TARGET_KINDS, type SyllableTargetKind } from '../game/syllables';
import {
  BLITZ_INTERVAL_OPTIONS,
  EXTRA_TREATS_OPTIONS,
  HOST_PREP_CARD_COUNT_OPTIONS,
  LETTER_CHOICE_COUNT_OPTIONS,
  PICTURE_TARGET_COUNT_OPTIONS,
  STAGES_PER_VISIT_OPTIONS,
  SYLLABLE_DISTRACTOR_OPTIONS,
  SYLLABLE_KIND_LABELS,
  TASK_GROUP_REGISTRY,
  type AddSubtractOperationSetting,
  type AutoOption,
  type BlitzEveryNVisitsOption,
  type CompareModeSetting,
  type HearLetterModeSetting,
  type LetterCaseDirectionSetting,
  type LetterCaseModeSetting,
  type LetterPoolMode,
  type MissingLetterPositionSetting,
  type MissingPositionSetting,
  type OddOneOutDifficultySetting,
  type StagesPerVisitOption,
  type SyllableCountModeSetting,
  type TaskAvailability,
  type TaskGroupId,
  type VowelConsonantModeSetting,
  type TaskSettings,
  areAllTasksEnabled,
  areOnlyDoorKnocksEnabled,
  countActiveTasksForDifficulty,
  createDefaultTaskSettings,
  disableAllTasksExceptDoorKnocks,
  enableAllTasks,
  isTaskSettingsDefault,
} from '../game/taskSettings';
import { soundEngine } from '../utils/sound';

interface ControlPanelModalProps {
  difficulty: DifficultyLevel;
  settings: TaskSettings;
  onChange: (next: TaskSettings) => void;
  onClose: () => void;
}

const GROUP_ICONS: Record<TaskGroupId, React.ComponentType<{ className?: string }>> = {
  letter: BookOpen,
  packCount: ShoppingBasket,
  compare: Scale,
  missingNumber: ListOrdered,
  fairShare: Divide,
  addSubtract: Calculator,
  missingLetter: TextCursorInput,
  letterCase: CaseSensitive,
  hearLetter: Ear,
  vowelConsonant: AudioLines,
  syllableCount: Hand,
  wordAnagram: SpellCheck2,
  readMatch: BookOpenCheck,
  oddOneOut: Shapes,
  hostPrep: Utensils,
  syllables: Puzzle,
  door: DoorOpen,
};

function ToggleRow({
  testId,
  label,
  hint,
  enabled,
  disabled,
  onToggle,
}: {
  testId: string;
  label: string;
  hint?: string;
  enabled: boolean;
  disabled?: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      aria-pressed={enabled}
      disabled={disabled}
      onClick={disabled ? undefined : onToggle}
      className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl border-2 transition-colors text-left ${
        disabled
          ? 'bg-[#F5EFE2] border-[#3B281E]/10 text-[#8B7565] opacity-60 cursor-not-allowed'
          : enabled
            ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#1B4332] cursor-pointer'
            : 'bg-white border-[#3B281E]/18 text-[#5D473A] hover:bg-[#F7EFE0] cursor-pointer'
      }`}
    >
      <div className="min-w-0">
        <div className="font-extrabold text-sm sm:text-base leading-tight">{label}</div>
        {hint && <div className="text-xs font-semibold text-[#6E5849] mt-0.5">{hint}</div>}
      </div>
      <span
        className={`shrink-0 px-2.5 py-1 rounded-xl text-xs font-black ${
          disabled
            ? 'bg-[#E6DCC8] text-[#8B7565]'
            : enabled
              ? 'bg-[#2D6A4F] text-white'
              : 'bg-[#EFE6D2] text-[#6E5849]'
        }`}
      >
        {enabled ? 'Увімк.' : 'Вимк.'}
      </span>
    </button>
  );
}

function SegmentedChoice<T extends string | number>({
  label,
  hint,
  value,
  options,
  disabled,
  testIdPrefix,
  onSelect,
}: {
  label: string;
  hint?: string;
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  disabled?: boolean;
  testIdPrefix?: string;
  onSelect: (val: T) => void;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${disabled ? 'opacity-50' : ''}`}>
      <div className="flex flex-col">
        <span className="text-xs font-extrabold text-[#5D473A]">{label}</span>
        {hint && <span className="text-[11px] font-semibold text-[#7A6454]">{hint}</span>}
      </div>
      <div className="flex flex-wrap gap-1 p-1 rounded-2xl bg-[#EFE6D2]">
        {options.map((opt) => {
          const isSelected = value === opt.value;
          return (
            <button
              key={String(opt.value)}
              type="button"
              disabled={disabled}
              aria-pressed={isSelected}
              data-testid={testIdPrefix ? `${testIdPrefix}-${String(opt.value)}` : undefined}
              onClick={() => onSelect(opt.value)}
              className={`flex-1 min-w-[2.5rem] px-2.5 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold tabular-nums transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap ${
                isSelected
                  ? 'bg-[#2D6A4F] text-white shadow-xs'
                  : 'text-[#3B281E] hover:bg-white/70'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function AutoNumberStepper({
  label,
  value,
  min,
  max,
  defaultHint,
  disabled,
  testIdPrefix,
  onChange,
}: {
  label: string;
  value: 'auto' | number;
  min: number;
  max: number;
  defaultHint: string;
  disabled?: boolean;
  testIdPrefix: string;
  onChange: (next: 'auto' | number) => void;
}) {
  const isAuto = value === 'auto';
  const currentNum = isAuto ? min : value;

  const handleDecrease = () => {
    if (disabled) return;
    if (isAuto) {
      onChange(min);
    } else if (currentNum > min) {
      onChange(currentNum - 1);
    }
  };

  const handleIncrease = () => {
    if (disabled) return;
    if (isAuto) {
      onChange(Math.min(max, min + 1));
    } else if (currentNum < max) {
      onChange(currentNum + 1);
    }
  };

  return (
    <div className={`flex items-center justify-between gap-2 ${disabled ? 'opacity-50' : ''}`}>
      <div className="min-w-0">
        <div className="text-xs font-extrabold text-[#5D473A]">{label}</div>
        <div className="text-[11px] font-semibold text-[#7A6454]">{defaultHint}</div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          disabled={disabled || isAuto}
          aria-pressed={isAuto}
          data-testid={`${testIdPrefix}-auto`}
          onClick={() => onChange('auto')}
          className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer disabled:cursor-not-allowed transition-colors ${
            isAuto
              ? 'bg-[#2D6A4F] text-white'
              : 'bg-[#EFE6D2] text-[#3B281E] hover:bg-[#E5DAC1]'
          }`}
        >
          Авто
        </button>
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFE6D2]">
          <button
            type="button"
            disabled={disabled || (!isAuto && currentNum <= min)}
            aria-label={`Зменшити ${label.toLowerCase()}`}
            data-testid={`${testIdPrefix}-dec`}
            onClick={handleDecrease}
            className="w-7 h-7 rounded-lg bg-white hover:bg-[#F7EFE0] text-[#3B281E] flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span
            data-testid={`${testIdPrefix}-value`}
            className="w-9 text-center text-sm font-black text-[#3B281E] tabular-nums"
          >
            {isAuto ? '—' : value}
          </span>
          <button
            type="button"
            disabled={disabled || (!isAuto && currentNum >= max)}
            aria-label={`Збільшити ${label.toLowerCase()}`}
            data-testid={`${testIdPrefix}-inc`}
            onClick={handleIncrease}
            className="w-7 h-7 rounded-lg bg-white hover:bg-[#F7EFE0] text-[#3B281E] flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

function getGroupSummary(groupId: TaskGroupId, settings: TaskSettings): string {
  switch (groupId) {
    case 'letter': {
      const enabledCount =
        (settings.letter.chooseLetterEnabled ? 1 : 0) +
        (settings.letter.pickPicturesEnabled ? 1 : 0);
      if (enabledCount === 0) return 'Вимкнено';
      const choicesLabel =
        settings.letter.choiceCount === 'auto' ? 'авто' : `${settings.letter.choiceCount} карт.`;
      const poolLabel =
        settings.letter.pool === 'auto'
          ? 'авто набір'
          : settings.letter.pool === 'basic'
            ? 'базові'
            : 'усі 33';
      return `${enabledCount}/2 режим. · ${choicesLabel} · ${poolLabel}`;
    }
    case 'packCount': {
      if (!settings.packCount.enabled) return 'Вимкнено';
      const minLabel =
        settings.packCount.minNumber === 'auto' ? 'авто' : String(settings.packCount.minNumber);
      const maxLabel =
        settings.packCount.maxNumber === 'auto' ? 'авто' : String(settings.packCount.maxNumber);
      return `Діапазон: ${minLabel}–${maxLabel} · +${settings.packCount.extraTreats} зайв.`;
    }
    case 'compare': {
      if (!settings.compare.enabled) return 'Вимкнено';
      const avail = settings.compare.availability === 'always' ? 'завжди' : 'з 4+';
      const modeLabel =
        settings.compare.mode === 'auto'
          ? 'авто'
          : settings.compare.mode === 'tap_plate'
            ? 'тарілки'
            : settings.compare.mode === 'signs'
              ? 'знаки'
              : 'обидва';
      return `${avail} · ${modeLabel}${settings.compare.allowEqual ? ' · є =' : ''}`;
    }
    case 'missingNumber': {
      if (!settings.missingNumber.enabled) return 'Вимкнено';
      const avail = settings.missingNumber.availability === 'always' ? 'завжди' : 'з 4+';
      const stepLabel =
        settings.missingNumber.step === 'auto'
          ? 'крок авто'
          : `крок ${settings.missingNumber.step}`;
      return `${avail} · ${stepLabel}`;
    }
    case 'fairShare': {
      if (!settings.fairShare.enabled) return 'Вимкнено';
      const avail = settings.fairShare.availability === 'always' ? 'завжди' : 'з 4+';
      const platesLabel =
        settings.fairShare.plateCount === 'auto'
          ? '2–3 тар.'
          : `${settings.fairShare.plateCount} тар.`;
      return `${avail} · ${platesLabel}${settings.fairShare.allowRemainder ? ' · з залишком' : ''}`;
    }
    case 'addSubtract': {
      if (!settings.addSubtract.enabled) return 'Вимкнено';
      const avail = settings.addSubtract.availability === 'always' ? 'завжди' : 'з 4+';
      const opLabel =
        settings.addSubtract.operation === 'add'
          ? 'лише +'
          : settings.addSubtract.operation === 'sub'
            ? 'лише −'
            : '+ і −';
      const maxLabel =
        settings.addSubtract.maxResult === 'auto'
          ? 'авто'
          : `до ${settings.addSubtract.maxResult}`;
      return `${avail} · ${opLabel} · ${maxLabel}`;
    }
    case 'missingLetter': {
      if (!settings.missingLetter.enabled) return 'Вимкнено';
      const avail = settings.missingLetter.availability === 'always' ? 'завжди' : 'з 4+';
      const posLabel =
        settings.missingLetter.position === 'start'
          ? 'початок'
          : settings.missingLetter.position === 'middle'
            ? 'середина'
            : settings.missingLetter.position === 'end'
              ? 'кінець'
              : 'різні позиції';
      return `${avail} · ${posLabel}`;
    }
    case 'letterCase': {
      if (!settings.letterCase.enabled) return 'Вимкнено';
      const avail = settings.letterCase.availability === 'always' ? 'завжди' : 'з 4+';
      const fontLabel = settings.letterCase.variedFonts
        ? settings.letterCase.allowItalic
          ? 'різні шрифти + курсив'
          : 'різні шрифти'
        : 'один шрифт';
      return `${avail} · ${fontLabel}`;
    }
    case 'hearLetter': {
      if (!settings.hearLetter.enabled) return 'Вимкнено';
      const avail = settings.hearLetter.availability === 'always' ? 'завжди' : 'з 4+';
      const modeLabel =
        settings.hearLetter.mode === 'letter'
          ? 'літери'
          : settings.hearLetter.mode === 'word'
            ? 'слова'
            : 'авто';
      return `${avail} · ${modeLabel}`;
    }
    case 'vowelConsonant': {
      if (!settings.vowelConsonant.enabled) return 'Вимкнено';
      const avail = settings.vowelConsonant.availability === 'always' ? 'завжди' : 'з 4+';
      const modeLabel =
        settings.vowelConsonant.mode === 'letter'
          ? 'літери'
          : settings.vowelConsonant.mode === 'word'
            ? 'слова'
            : 'авто';
      return `${avail} · ${modeLabel} · ${settings.vowelConsonant.cardCount} карт.`;
    }
    case 'syllableCount': {
      if (!settings.syllableCount.enabled) return 'Вимкнено';
      const avail = settings.syllableCount.availability === 'always' ? 'завжди' : 'з 4+';
      const modeLabel =
        settings.syllableCount.mode === 'auto'
          ? 'авто'
          : settings.syllableCount.mode === 'clap'
            ? 'плескіт'
            : 'число';
      const maxLabel =
        settings.syllableCount.maxSyllables === 'auto'
          ? 'авто'
          : `до ${settings.syllableCount.maxSyllables}`;
      return `${avail} · ${modeLabel} · ${maxLabel} скл.`;
    }
    case 'wordAnagram': {
      if (!settings.wordAnagram.enabled) return 'Вимкнено';
      const avail = settings.wordAnagram.availability === 'always' ? 'завжди' : 'з 4+';
      const lenLabel =
        settings.wordAnagram.maxWordLength === 'auto'
          ? 'авто'
          : `до ${settings.wordAnagram.maxWordLength} літ.`;
      return `${avail} · ${lenLabel}${settings.wordAnagram.distractorCount > 0 ? ` · +${settings.wordAnagram.distractorCount}` : ''}`;
    }
    case 'readMatch': {
      if (!settings.readMatch.enabled) return 'Вимкнено';
      const avail = settings.readMatch.availability === 'always' ? 'завжди' : 'з 4+';
      const chLabel =
        settings.readMatch.choiceCount === 'auto'
          ? 'авто'
          : `${settings.readMatch.choiceCount} карт.`;
      return `${avail} · ${chLabel}${settings.readMatch.showSyllableSplit ? ' · склади' : ''}`;
    }
    case 'oddOneOut': {
      if (!settings.oddOneOut.enabled) return 'Вимкнено';
      const avail = settings.oddOneOut.availability === 'always' ? 'завжди' : 'з 4+';
      const diffLabel =
        settings.oddOneOut.difficulty === 'simple'
          ? 'прості'
          : settings.oddOneOut.difficulty === 'property'
            ? 'за ознакою'
            : 'авто';
      const cntLabel =
        settings.oddOneOut.cardCount === 'auto'
          ? 'авто'
          : `${settings.oddOneOut.cardCount} карт.`;
      return `${avail} · ${diffLabel} · ${cntLabel}`;
    }
    case 'hostPrep': {
      const modeCount =
        (settings.hostPrep.clearExtrasEnabled ? 1 : 0) +
        (settings.hostPrep.setTableEnabled ? 1 : 0);
      if (modeCount === 0) return 'Вимкнено';
      const availLabel = settings.hostPrep.availability === 'always' ? 'завжди' : 'з 4+';
      return `${modeCount}/2 режим. · ${availLabel} · ${settings.hostPrep.totalCards} карт.`;
    }
    case 'syllables': {
      if (!settings.syllables.enabled) return 'Вимкнено';
      const kindCount = SYLLABLE_TARGET_KINDS.filter((k) => settings.syllables.kinds[k]).length;
      const availLabel = settings.syllables.availability === 'always' ? 'завжди' : 'з 4+';
      const distLabel =
        settings.syllables.distractorCount === 'auto'
          ? 'авто'
          : `${settings.syllables.distractorCount} зайв.`;
      return `${kindCount}/5 тем · ${availLabel} · ${distLabel}`;
    }
    case 'door': {
      const modeCount =
        (settings.door.knocksEnabled ? 1 : 0) + (settings.door.numberMatchEnabled ? 1 : 0);
      if (modeCount === 0) return 'Вимкнено';
      const choicesLabel =
        settings.door.numberChoiceCount === 'auto'
          ? 'авто'
          : `${settings.door.numberChoiceCount} чисел`;
      return `${modeCount}/2 режим. · ${choicesLabel}`;
    }
  }
}

export function ControlPanelModal({
  difficulty,
  settings,
  onChange,
  onClose,
}: ControlPanelModalProps) {
  const [expandedGroup, setExpandedGroup] = React.useState<TaskGroupId | null>('letter');
  const [warning, setWarning] = React.useState<string>('');
  const warningTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const groupRefs = React.useRef<Partial<Record<TaskGroupId, HTMLDivElement | null>>>({});

  React.useEffect(() => {
    if (typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
      if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    };
  }, []);

  const showWarning = (msg: string) => {
    setWarning(msg);
    soundEngine.playSoftHint();
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    warningTimerRef.current = setTimeout(() => {
      setWarning('');
      warningTimerRef.current = null;
    }, 5500);
  };

  const applyChange = (next: TaskSettings) => {
    if (countActiveTasksForDifficulty(next, difficulty) === 0) {
      showWarning(
        difficulty === 'toddler'
          ? 'Не можна вимкнути останнє завдання для «Малюки 3+». Блоки з позначкою «Лише 4+» для цього рівня не рахуються — увімкни інше завдання або перемкни в ньому «Завжди (і для 3+)».'
          : 'Не можна вимкнути останнє активне завдання для «Допитливі 4+». Спочатку увімкни інший тип завдань.'
      );
      return;
    }
    setWarning('');
    soundEngine.playPop();
    onChange(next);
  };

  const activeCountForCurrent = countActiveTasksForDifficulty(settings, difficulty);
  const allTasksEnabled = areAllTasksEnabled(settings);
  const onlyDoorKnocksEnabled = areOnlyDoorKnocksEnabled(settings);
  const isDefault = isTaskSettingsDefault(settings);
  const difficultyLabel = difficulty === 'toddler' ? 'Малюки 3+' : 'Допитливі 4+';

  const handleToggleGroup = (groupId: TaskGroupId) => {
    soundEngine.playPop();
    setExpandedGroup((prev) => {
      const next = prev === groupId ? null : groupId;
      if (next) {
        window.requestAnimationFrame(() => {
          groupRefs.current[next]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        });
      }
      return next;
    });
  };

  const handleResetDefaults = () => {
    soundEngine.playPop();
    setWarning('');
    onChange(createDefaultTaskSettings());
  };

  const handleEnableAllTasks = () => {
    applyChange(enableAllTasks(settings));
  };

  const handleDisableAllTasks = () => {
    applyChange(disableAllTasksExceptDoorKnocks(settings));
  };

  const isGroupActive = (groupId: TaskGroupId): boolean => {
    switch (groupId) {
      case 'letter':
        return settings.letter.chooseLetterEnabled || settings.letter.pickPicturesEnabled;
      case 'packCount':
        return settings.packCount.enabled;
      case 'compare':
        return settings.compare.enabled;
      case 'missingNumber':
        return settings.missingNumber.enabled;
      case 'fairShare':
        return settings.fairShare.enabled;
      case 'addSubtract':
        return settings.addSubtract.enabled;
      case 'missingLetter':
        return settings.missingLetter.enabled;
      case 'letterCase':
        return settings.letterCase.enabled;
      case 'hearLetter':
        return settings.hearLetter.enabled;
      case 'vowelConsonant':
        return settings.vowelConsonant.enabled;
      case 'syllableCount':
        return settings.syllableCount.enabled;
      case 'wordAnagram':
        return settings.wordAnagram.enabled;
      case 'readMatch':
        return settings.readMatch.enabled;
      case 'oddOneOut':
        return settings.oddOneOut.enabled;
      case 'hostPrep':
        return settings.hostPrep.clearExtrasEnabled || settings.hostPrep.setTableEnabled;
      case 'syllables':
        return settings.syllables.enabled;
      case 'door':
        return settings.door.knocksEnabled || settings.door.numberMatchEnabled;
    }
  };

  const handleQuickToggleGroup = (groupId: TaskGroupId) => {
    const active = isGroupActive(groupId);
    switch (groupId) {
      case 'letter':
        applyChange({
          ...settings,
          letter: {
            ...settings.letter,
            chooseLetterEnabled: !active,
            pickPicturesEnabled: !active,
          },
        });
        break;
      case 'packCount':
        applyChange({
          ...settings,
          packCount: {
            ...settings.packCount,
            enabled: !active,
          },
        });
        break;
      case 'compare':
        applyChange({
          ...settings,
          compare: {
            ...settings.compare,
            enabled: !active,
          },
        });
        break;
      case 'missingNumber':
        applyChange({
          ...settings,
          missingNumber: {
            ...settings.missingNumber,
            enabled: !active,
          },
        });
        break;
      case 'fairShare':
        applyChange({
          ...settings,
          fairShare: {
            ...settings.fairShare,
            enabled: !active,
          },
        });
        break;
      case 'addSubtract':
        applyChange({
          ...settings,
          addSubtract: {
            ...settings.addSubtract,
            enabled: !active,
          },
        });
        break;
      case 'missingLetter':
        applyChange({
          ...settings,
          missingLetter: {
            ...settings.missingLetter,
            enabled: !active,
          },
        });
        break;
      case 'letterCase':
        applyChange({
          ...settings,
          letterCase: {
            ...settings.letterCase,
            enabled: !active,
          },
        });
        break;
      case 'hearLetter':
        applyChange({
          ...settings,
          hearLetter: {
            ...settings.hearLetter,
            enabled: !active,
          },
        });
        break;
      case 'vowelConsonant':
        applyChange({
          ...settings,
          vowelConsonant: {
            ...settings.vowelConsonant,
            enabled: !active,
          },
        });
        break;
      case 'syllableCount':
        applyChange({
          ...settings,
          syllableCount: {
            ...settings.syllableCount,
            enabled: !active,
          },
        });
        break;
      case 'wordAnagram':
        applyChange({
          ...settings,
          wordAnagram: {
            ...settings.wordAnagram,
            enabled: !active,
          },
        });
        break;
      case 'readMatch':
        applyChange({
          ...settings,
          readMatch: {
            ...settings.readMatch,
            enabled: !active,
          },
        });
        break;
      case 'oddOneOut':
        applyChange({
          ...settings,
          oddOneOut: {
            ...settings.oddOneOut,
            enabled: !active,
          },
        });
        break;
      case 'hostPrep':
        applyChange({
          ...settings,
          hostPrep: {
            ...settings.hostPrep,
            clearExtrasEnabled: !active,
            setTableEnabled: !active,
          },
        });
        break;
      case 'syllables':
        applyChange({
          ...settings,
          syllables: {
            ...settings.syllables,
            enabled: !active,
          },
        });
        break;
      case 'door':
        applyChange({
          ...settings,
          door: {
            ...settings.door,
            knocksEnabled: !active,
            numberMatchEnabled: !active,
          },
        });
        break;
    }
  };

  const handleMinNumberChange = (nextMin: 'auto' | number) => {
    const minValue = nextMin as TaskSettings['packCount']['minNumber'];
    let maxValue = settings.packCount.maxNumber;
    if (minValue !== 'auto' && maxValue !== 'auto' && minValue > maxValue) {
      maxValue = Math.min(10, Math.max(2, minValue)) as TaskSettings['packCount']['maxNumber'];
    }
    applyChange({
      ...settings,
      packCount: {
        ...settings.packCount,
        minNumber: minValue,
        maxNumber: maxValue,
      },
    });
  };

  const handleMaxNumberChange = (nextMax: 'auto' | number) => {
    const maxValue = nextMax as TaskSettings['packCount']['maxNumber'];
    let minValue = settings.packCount.minNumber;
    if (minValue !== 'auto' && maxValue !== 'auto' && maxValue < minValue) {
      minValue = Math.max(1, Math.min(9, maxValue)) as TaskSettings['packCount']['minNumber'];
    }
    applyChange({
      ...settings,
      packCount: {
        ...settings.packCount,
        minNumber: minValue,
        maxNumber: maxValue,
      },
    });
  };

  const handleToggleHostTopic = (topic: 'letter' | 'number') => {
    const nextTopics = {
      ...settings.hostPrep.topics,
      [topic]: !settings.hostPrep.topics[topic],
    };
    if (!nextTopics.letter && !nextTopics.number) {
      showWarning('Для «Приготування столу» потрібна хоча б одна тема!');
      return;
    }
    applyChange({
      ...settings,
      hostPrep: {
        ...settings.hostPrep,
        topics: nextTopics,
      },
    });
  };

  const handleToggleSyllableKind = (kind: SyllableTargetKind) => {
    const nextKinds = {
      ...settings.syllables.kinds,
      [kind]: !settings.syllables.kinds[kind],
    };
    if (!SYLLABLE_TARGET_KINDS.some((k) => nextKinds[k])) {
      showWarning('Для складів потрібна хоча б одна тема!');
      return;
    }
    applyChange({
      ...settings,
      syllables: {
        ...settings.syllables,
        kinds: nextKinds,
      },
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="control-panel-title"
      data-testid="control-panel-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#3B281E]/55 p-3 sm:p-4 overscroll-contain"
    >
      <div className="w-full max-w-xl max-h-[92dvh] flex flex-col rounded-3xl bg-[#FFF9EE] border-4 border-[#3B281E] shadow-xl animate-pop-celebrate overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3 sm:px-6 sm:pt-6 border-b border-[#3B281E]/12 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#EEF6E6] border-2 border-[#2D6A4F]/25 flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-5 h-5 text-[#2D6A4F]" />
            </div>
            <div className="min-w-0">
              <h2
                id="control-panel-title"
                className="font-display text-2xl font-bold text-[#3B281E] leading-tight truncate"
              >
                Панель керування
              </h2>
              <p className="text-xs font-bold text-[#6E5849] leading-tight mt-0.5">
                {difficultyLabel}: активно{' '}
                <span className="tabular-nums text-[#2D6A4F]">{activeCountForCurrent}</span>{' '}
                реж. завдань
                {settings.stagesPerVisit !== 'auto' && (
                  <>
                    {' '}
                    · <span className="tabular-nums text-[#2D6A4F]">{settings.stagesPerVisit}</span> ет.
                  </>
                )}
                {settings.blitzEveryNVisits > 0 && (
                  <>
                    {' '}
                    · бліц кож.{' '}
                    <span className="tabular-nums text-[#2D6A4F]">{settings.blitzEveryNVisits}</span>-й
                  </>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрити панель керування"
            className="w-10 h-10 shrink-0 rounded-xl bg-white hover:bg-[#F5EBD6] border-2 border-[#3B281E]/20 flex items-center justify-center text-[#3B281E] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6 space-y-3">
          <p className="text-xs font-semibold text-[#6E5849] leading-relaxed">
            Вмикай або вимикай окремі типи завдань та налаштовуй їхню складність. Зміни
            застосовуються до нових візитів і зберігаються автоматично.
          </p>

          <div
            data-testid="stages-per-visit-card"
            className="shrink-0 rounded-2xl border-2 border-[#2D6A4F]/25 bg-[#FFFCF5] p-3.5 sm:p-4 flex flex-col gap-3.5"
          >
            <SegmentedChoice<StagesPerVisitOption>
              label="Етапів за візит"
              hint="Авто — класичний порядок. Число — випадковий набір з увімкнених завдань (двері завжди останні)."
              value={settings.stagesPerVisit}
              testIdPrefix="stages-per-visit"
              options={STAGES_PER_VISIT_OPTIONS.map((v) => ({
                value: v,
                label: v === 'auto' ? 'Авто' : String(v),
              }))}
              onSelect={(stagesPerVisit) =>
                applyChange({
                  ...settings,
                  stagesPerVisit,
                })
              }
            />
            <div className="border-t border-[#3B281E]/10 pt-3">
              <SegmentedChoice<BlitzEveryNVisitsOption>
                label="Бліц-похід (кожен N-й візит)"
                hint="Удвічі більше етапів одного випадкового типу завдань (без повторів і без завдань на запам’ятовування)."
                value={settings.blitzEveryNVisits}
                testIdPrefix="blitz-interval"
                options={BLITZ_INTERVAL_OPTIONS.map((v) => ({
                  value: v,
                  label: v === 0 ? 'Вимк.' : String(v),
                }))}
                onSelect={(blitzEveryNVisits) =>
                  applyChange({
                    ...settings,
                    blitzEveryNVisits,
                  })
                }
              />
            </div>
          </div>

          {/* Bulk enable / disable all tasks */}
          <div className="shrink-0 flex flex-col gap-1.5">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={allTasksEnabled}
                data-testid="enable-all-tasks-btn"
                onClick={handleEnableAllTasks}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl bg-[#EEF6E6] hover:bg-[#E1F0D3] border-2 border-[#2D6A4F]/35 text-[#1B4332] font-extrabold text-xs sm:text-sm cursor-pointer transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
              >
                <CheckCheck className="w-4 h-4 shrink-0" />
                <span>Увімкнути всі</span>
              </button>
              <button
                type="button"
                disabled={onlyDoorKnocksEnabled}
                data-testid="disable-all-tasks-btn"
                onClick={handleDisableAllTasks}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl bg-white hover:bg-[#F5EBD6] border-2 border-[#3B281E]/20 text-[#5D473A] font-extrabold text-xs sm:text-sm cursor-pointer transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
              >
                <PowerOff className="w-4 h-4 shrink-0" />
                <span>Вимкнути всі</span>
              </button>
            </div>
            <p className="text-[11px] font-semibold text-[#7A6454] px-1">
              «Вимкнути всі» лишає увімкненим лише стук у двері.
            </p>
          </div>

          {TASK_GROUP_REGISTRY.map((group) => {
            const Icon = GROUP_ICONS[group.id];
            const active = isGroupActive(group.id);
            const expanded = expandedGroup === group.id;
            const groupAvailability: TaskAvailability | null =
              group.id === 'compare'
                ? settings.compare.availability
                : group.id === 'missingNumber'
                  ? settings.missingNumber.availability
                  : group.id === 'fairShare'
                    ? settings.fairShare.availability
                    : group.id === 'addSubtract'
                      ? settings.addSubtract.availability
                      : group.id === 'missingLetter'
                        ? settings.missingLetter.availability
                        : group.id === 'letterCase'
                          ? settings.letterCase.availability
                          : group.id === 'hearLetter'
                            ? settings.hearLetter.availability
                            : group.id === 'vowelConsonant'
                              ? settings.vowelConsonant.availability
                              : group.id === 'syllableCount'
                                ? settings.syllableCount.availability
                                : group.id === 'wordAnagram'
                                  ? settings.wordAnagram.availability
                                  : group.id === 'readMatch'
                                    ? settings.readMatch.availability
                                    : group.id === 'oddOneOut'
                                      ? settings.oddOneOut.availability
                                      : group.id === 'hostPrep'
                                        ? settings.hostPrep.availability
                                        : group.id === 'syllables'
                                          ? settings.syllables.availability
                                          : null;
            const hiddenForToddler =
              difficulty === 'toddler' && active && groupAvailability === 'explorer_only';

            return (
              <div
                key={group.id}
                ref={(el) => {
                  groupRefs.current[group.id] = el;
                }}
                data-testid={`task-group-${group.id}`}
                className={`shrink-0 rounded-2xl border-2 transition-colors overflow-hidden ${
                  active
                    ? 'bg-white border-[#3B281E]/18'
                    : 'bg-[#F7F1E5] border-[#3B281E]/12'
                }`}
              >
                {/* Group header */}
                <div className="flex items-center gap-2 p-3 sm:p-3.5">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    data-testid={`expand-group-${group.id}`}
                    onClick={() => handleToggleGroup(group.id)}
                    className="flex-1 flex items-center gap-3 min-w-0 text-left cursor-pointer"
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        active
                          ? 'bg-[#EEF6E6] text-[#2D6A4F]'
                          : 'bg-[#EFE6D2] text-[#8C7768]'
                      }`}
                    >
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-display font-bold text-base sm:text-lg text-[#3B281E] leading-snug truncate">
                          {group.title}
                        </span>
                        {hiddenForToddler && (
                          <span className="shrink-0 px-1.5 py-0.5 rounded-md bg-[#F6E4C1] text-[#8C5A12] text-[10px] font-black leading-none whitespace-nowrap">
                            Лише 4+
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] sm:text-xs font-bold text-[#6E5849] leading-snug truncate">
                        {getGroupSummary(group.id, settings)}
                      </div>
                    </div>
                    <span className="text-[#6E5849] shrink-0">
                      {expanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  </button>

                  <button
                    type="button"
                    data-testid={`toggle-group-${group.id}`}
                    aria-pressed={active}
                    aria-label={`${active ? 'Вимкнути' : 'Увімкнути'} ${group.title}`}
                    onClick={() => handleQuickToggleGroup(group.id)}
                    className={`shrink-0 px-2.5 py-1.5 rounded-xl text-xs font-black cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#2D6A4F] text-white hover:bg-[#23563F]'
                        : 'bg-[#EFE6D2] text-[#6E5849] hover:bg-[#E4DAC3]'
                    }`}
                  >
                    {active ? 'Увімк.' : 'Вимк.'}
                  </button>
                </div>

                {/* Expanded group settings */}
                {expanded && (
                  <div className="px-3 pb-3 pt-2 sm:px-3.5 sm:pb-3.5 border-t border-[#3B281E]/10 bg-[#FFFCF5] flex flex-col gap-3">
                    {group.id === 'letter' && (
                      <>
                        <div className="flex flex-col gap-2">
                          <ToggleRow
                            testId="toggle-letter-choose"
                            label="Вибір літери"
                            hint="Вгадати літеру з листівочки серед карток"
                            enabled={settings.letter.chooseLetterEnabled}
                            onToggle={() =>
                              applyChange({
                                ...settings,
                                letter: {
                                  ...settings.letter,
                                  chooseLetterEnabled: !settings.letter.chooseLetterEnabled,
                                },
                              })
                            }
                          />
                          <ToggleRow
                            testId="toggle-letter-pictures"
                            label="Пошук картинок"
                            hint="Знайти картинки на запам’ятовану літеру"
                            enabled={settings.letter.pickPicturesEnabled}
                            onToggle={() =>
                              applyChange({
                                ...settings,
                                letter: {
                                  ...settings.letter,
                                  pickPicturesEnabled: !settings.letter.pickPicturesEnabled,
                                },
                              })
                            }
                          />
                        </div>

                        <SegmentedChoice<AutoOption<2 | 3 | 4 | 5 | 6>>
                          label="Карток літер для вибору"
                          hint="Авто: 3 картки для 3+, 4 картки для 4+"
                          value={settings.letter.choiceCount}
                          disabled={!settings.letter.chooseLetterEnabled}
                          testIdPrefix="letter-choice-count"
                          options={LETTER_CHOICE_COUNT_OPTIONS.map((v) => ({
                            value: v,
                            label: v === 'auto' ? 'Авто' : String(v),
                          }))}
                          onSelect={(choiceCount) =>
                            applyChange({
                              ...settings,
                              letter: { ...settings.letter, choiceCount },
                            })
                          }
                        />

                        <SegmentedChoice<AutoOption<2 | 3>>
                          label="Скільки картинок треба знайти (з 6)"
                          hint="Авто: випадково 2 або 3 картинки"
                          value={settings.letter.pictureTargetCount}
                          disabled={!settings.letter.pickPicturesEnabled}
                          testIdPrefix="picture-target-count"
                          options={PICTURE_TARGET_COUNT_OPTIONS.map((v) => ({
                            value: v,
                            label: v === 'auto' ? 'Авто' : String(v),
                          }))}
                          onSelect={(pictureTargetCount) =>
                            applyChange({
                              ...settings,
                              letter: { ...settings.letter, pictureTargetCount },
                            })
                          }
                        />

                        <SegmentedChoice<LetterPoolMode>
                          label="Набір літер"
                          hint="Авто: базові для 3+, усі 33 (з И, Ь) для 4+"
                          value={settings.letter.pool}
                          disabled={!active}
                          testIdPrefix="letter-pool"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 'basic', label: 'Базові' },
                            { value: 'all', label: 'Усі 33 (з И, Ь)' },
                          ]}
                          onSelect={(pool) =>
                            applyChange({
                              ...settings,
                              letter: { ...settings.letter, pool },
                            })
                          }
                        />
                      </>
                    )}

                    {group.id === 'packCount' && (
                      <>
                        <ToggleRow
                          testId="toggle-pack-count"
                          label="Збирання кошика"
                          hint="Перекласти потрібну кількість гостинців у кошик"
                          enabled={settings.packCount.enabled}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              packCount: {
                                ...settings.packCount,
                                enabled: !settings.packCount.enabled,
                              },
                            })
                          }
                        />

                        <div className="flex flex-col gap-2.5 pt-1">
                          <AutoNumberStepper
                            label="Мінімальне число"
                            value={settings.packCount.minNumber}
                            min={1}
                            max={9}
                            defaultHint="Авто: 1 для 3+, 2 для 4+"
                            testIdPrefix="count-min"
                            onChange={handleMinNumberChange}
                          />
                          <AutoNumberStepper
                            label="Максимальне число"
                            value={settings.packCount.maxNumber}
                            min={2}
                            max={10}
                            defaultHint="Авто: поступово до 5 (3+) або 10 (4+)"
                            testIdPrefix="count-max"
                            onChange={handleMaxNumberChange}
                          />
                        </div>

                        <SegmentedChoice<1 | 2 | 3 | 4>
                          label="Зайвих смаколиків у тарілці"
                          value={settings.packCount.extraTreats}
                          disabled={!settings.packCount.enabled}
                          testIdPrefix="extra-treats"
                          options={EXTRA_TREATS_OPTIONS.map((v) => ({
                            value: v,
                            label: `+${v}`,
                          }))}
                          onSelect={(extraTreats) =>
                            applyChange({
                              ...settings,
                              packCount: { ...settings.packCount, extraTreats },
                            })
                          }
                        />
                      </>
                    )}

                    {group.id === 'compare' && (
                      <>
                        <ToggleRow
                          testId="toggle-compare"
                          label="Більше, менше чи порівну?"
                          hint="Порівняти дві тарілки або обрати знак < = >"
                          enabled={settings.compare.enabled}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              compare: {
                                ...settings.compare,
                                enabled: !settings.compare.enabled,
                              },
                            })
                          }
                        />

                        <SegmentedChoice<TaskAvailability>
                          label="Коли показувати"
                          value={settings.compare.availability}
                          disabled={!settings.compare.enabled}
                          testIdPrefix="compare-availability"
                          options={[
                            { value: 'explorer_only', label: 'Лише 4+' },
                            { value: 'always', label: 'Завжди (і для 3+)' },
                          ]}
                          onSelect={(availability) =>
                            applyChange({
                              ...settings,
                              compare: { ...settings.compare, availability },
                            })
                          }
                        />

                        <SegmentedChoice<CompareModeSetting>
                          label="Режим завдання"
                          hint="Авто: тарілки для 3+; чергує тарілки і знаки < = > для 4+"
                          value={settings.compare.mode}
                          disabled={!settings.compare.enabled}
                          testIdPrefix="compare-mode"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 'tap_plate', label: 'Тарілки' },
                            { value: 'signs', label: 'Знаки < = >' },
                            { value: 'both', label: 'Обидва' },
                          ]}
                          onSelect={(mode) =>
                            applyChange({
                              ...settings,
                              compare: { ...settings.compare, mode },
                            })
                          }
                        />

                        <ToggleRow
                          testId="toggle-compare-equal"
                          label="Додавати рівну кількість (=)"
                          hint="Інколи на обох тарілках буде порівну"
                          enabled={settings.compare.allowEqual}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              compare: {
                                ...settings.compare,
                                allowEqual: !settings.compare.allowEqual,
                              },
                            })
                          }
                        />

                        <div className="flex flex-col gap-2.5 pt-1">
                          <AutoNumberStepper
                            label="Мінімальне число"
                            value={settings.compare.minNumber}
                            min={1}
                            max={9}
                            disabled={!settings.compare.enabled}
                            defaultHint="Авто: 1"
                            testIdPrefix="compare-min"
                            onChange={(nextMin) => {
                              const minValue = nextMin as TaskSettings['compare']['minNumber'];
                              let maxValue = settings.compare.maxNumber;
                              if (
                                minValue !== 'auto' &&
                                maxValue !== 'auto' &&
                                minValue >= maxValue
                              ) {
                                maxValue = Math.min(
                                  10,
                                  minValue + 1
                                ) as TaskSettings['compare']['maxNumber'];
                              }
                              applyChange({
                                ...settings,
                                compare: {
                                  ...settings.compare,
                                  minNumber: minValue,
                                  maxNumber: maxValue,
                                },
                              });
                            }}
                          />
                          <AutoNumberStepper
                            label="Максимальне число"
                            value={settings.compare.maxNumber}
                            min={2}
                            max={10}
                            disabled={!settings.compare.enabled}
                            defaultHint="Авто: 5 для 3+, 10 для 4+"
                            testIdPrefix="compare-max"
                            onChange={(nextMax) => {
                              const maxValue = nextMax as TaskSettings['compare']['maxNumber'];
                              let minValue = settings.compare.minNumber;
                              if (
                                minValue !== 'auto' &&
                                maxValue !== 'auto' &&
                                maxValue <= minValue
                              ) {
                                minValue = Math.max(
                                  1,
                                  maxValue - 1
                                ) as TaskSettings['compare']['minNumber'];
                              }
                              applyChange({
                                ...settings,
                                compare: {
                                  ...settings.compare,
                                  minNumber: minValue,
                                  maxNumber: maxValue,
                                },
                              });
                            }}
                          />
                        </div>
                      </>
                    )}

                    {group.id === 'missingNumber' && (
                      <>
                        <ToggleRow
                          testId="toggle-missing-number"
                          label="Сусіди числа"
                          hint="Відновити пропущене число на доріжці"
                          enabled={settings.missingNumber.enabled}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              missingNumber: {
                                ...settings.missingNumber,
                                enabled: !settings.missingNumber.enabled,
                              },
                            })
                          }
                        />

                        <SegmentedChoice<TaskAvailability>
                          label="Коли показувати"
                          value={settings.missingNumber.availability}
                          disabled={!settings.missingNumber.enabled}
                          testIdPrefix="missing-availability"
                          options={[
                            { value: 'explorer_only', label: 'Лише 4+' },
                            { value: 'always', label: 'Завжди (і для 3+)' },
                          ]}
                          onSelect={(availability) =>
                            applyChange({
                              ...settings,
                              missingNumber: { ...settings.missingNumber, availability },
                            })
                          }
                        />

                        <SegmentedChoice<'auto' | 1 | 2>
                          label="Крок між числами"
                          hint="Авто: крок 1 для 3+, інколи 2 для 4+"
                          value={settings.missingNumber.step}
                          disabled={!settings.missingNumber.enabled}
                          testIdPrefix="missing-step"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 1, label: '1' },
                            { value: 2, label: '2' },
                          ]}
                          onSelect={(step) =>
                            applyChange({
                              ...settings,
                              missingNumber: { ...settings.missingNumber, step },
                            })
                          }
                        />

                        <SegmentedChoice<MissingPositionSetting>
                          label="Де пропуск"
                          value={settings.missingNumber.position}
                          disabled={!settings.missingNumber.enabled}
                          testIdPrefix="missing-position"
                          options={[
                            { value: 'random', label: 'Випадково' },
                            { value: 'left', label: 'Зліва' },
                            { value: 'middle', label: 'Посеред.' },
                            { value: 'right', label: 'Справа' },
                          ]}
                          onSelect={(position) =>
                            applyChange({
                              ...settings,
                              missingNumber: { ...settings.missingNumber, position },
                            })
                          }
                        />

                        <SegmentedChoice<AutoOption<2 | 3 | 4 | 5 | 6>>
                          label="Кількість варіантів відповіді"
                          hint="Авто: 3 варіанти для 3+, 4 варіанти для 4+"
                          value={settings.missingNumber.choiceCount}
                          disabled={!settings.missingNumber.enabled}
                          testIdPrefix="missing-choices"
                          options={LETTER_CHOICE_COUNT_OPTIONS.map((v) => ({
                            value: v,
                            label: v === 'auto' ? 'Авто' : String(v),
                          }))}
                          onSelect={(choiceCount) =>
                            applyChange({
                              ...settings,
                              missingNumber: { ...settings.missingNumber, choiceCount },
                            })
                          }
                        />

                        <div className="flex flex-col gap-2.5 pt-1">
                          <AutoNumberStepper
                            label="Мінімальне число"
                            value={settings.missingNumber.minNumber}
                            min={1}
                            max={8}
                            disabled={!settings.missingNumber.enabled}
                            defaultHint="Авто: 1"
                            testIdPrefix="missing-min"
                            onChange={(nextMin) => {
                              const minValue =
                                nextMin as TaskSettings['missingNumber']['minNumber'];
                              let maxValue = settings.missingNumber.maxNumber;
                              if (
                                minValue !== 'auto' &&
                                maxValue !== 'auto' &&
                                minValue + 2 > maxValue
                              ) {
                                maxValue = Math.min(
                                  10,
                                  minValue + 2
                                ) as TaskSettings['missingNumber']['maxNumber'];
                              }
                              applyChange({
                                ...settings,
                                missingNumber: {
                                  ...settings.missingNumber,
                                  minNumber: minValue,
                                  maxNumber: maxValue,
                                },
                              });
                            }}
                          />
                          <AutoNumberStepper
                            label="Максимальне число"
                            value={settings.missingNumber.maxNumber}
                            min={3}
                            max={10}
                            disabled={!settings.missingNumber.enabled}
                            defaultHint="Авто: 5 для 3+, 10 для 4+"
                            testIdPrefix="missing-max"
                            onChange={(nextMax) => {
                              const maxValue =
                                nextMax as TaskSettings['missingNumber']['maxNumber'];
                              let minValue = settings.missingNumber.minNumber;
                              if (
                                minValue !== 'auto' &&
                                maxValue !== 'auto' &&
                                maxValue - 2 < minValue
                              ) {
                                minValue = Math.max(
                                  1,
                                  maxValue - 2
                                ) as TaskSettings['missingNumber']['minNumber'];
                              }
                              applyChange({
                                ...settings,
                                missingNumber: {
                                  ...settings.missingNumber,
                                  minNumber: minValue,
                                  maxNumber: maxValue,
                                },
                              });
                            }}
                          />
                        </div>
                      </>
                    )}

                    {group.id === 'fairShare' && (
                      <>
                        <ToggleRow
                          testId="toggle-fair-share"
                          label="Допоможи поділити порівну"
                          hint="Розкласти гостинці однаково на тарілки"
                          enabled={settings.fairShare.enabled}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              fairShare: {
                                ...settings.fairShare,
                                enabled: !settings.fairShare.enabled,
                              },
                            })
                          }
                        />

                        <SegmentedChoice<TaskAvailability>
                          label="Коли показувати"
                          value={settings.fairShare.availability}
                          disabled={!settings.fairShare.enabled}
                          testIdPrefix="fair-share-availability"
                          options={[
                            { value: 'explorer_only', label: 'Лише 4+' },
                            { value: 'always', label: 'Завжди (і для 3+)' },
                          ]}
                          onSelect={(availability) =>
                            applyChange({
                              ...settings,
                              fairShare: { ...settings.fairShare, availability },
                            })
                          }
                        />

                        <SegmentedChoice<'auto' | 2 | 3>
                          label="Кількість тарілок"
                          hint="Авто: 2 тарілки для 3+; інколи 3 для 4+ (третя — «На потім»)"
                          value={settings.fairShare.plateCount}
                          disabled={!settings.fairShare.enabled}
                          testIdPrefix="fair-share-plates"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 2, label: '2' },
                            { value: 3, label: '3 (+ на потім)' },
                          ]}
                          onSelect={(plateCount) =>
                            applyChange({
                              ...settings,
                              fairShare: { ...settings.fairShare, plateCount },
                            })
                          }
                        />

                        <SegmentedChoice<AutoOption<4 | 6 | 8 | 9 | 10 | 12>>
                          label="Максимум смаколиків"
                          hint="Авто: 6 для 3+; 10 (2 тар.) або 9 (3 тар.) для 4+"
                          value={settings.fairShare.maxTotal}
                          disabled={!settings.fairShare.enabled}
                          testIdPrefix="fair-share-max"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 4, label: '4' },
                            { value: 6, label: '6' },
                            { value: 8, label: '8' },
                            { value: 9, label: '9' },
                            { value: 10, label: '10' },
                            { value: 12, label: '12' },
                          ]}
                          onSelect={(maxTotal) =>
                            applyChange({
                              ...settings,
                              fairShare: { ...settings.fairShare, maxTotal },
                            })
                          }
                        />

                        <ToggleRow
                          testId="toggle-fair-share-remainder"
                          label="Дозволити залишок"
                          hint="Частина смаколиків може лишатися на столі"
                          enabled={settings.fairShare.allowRemainder}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              fairShare: {
                                ...settings.fairShare,
                                allowRemainder: !settings.fairShare.allowRemainder,
                              },
                            })
                          }
                        />
                      </>
                    )}

                    {group.id === 'syllableCount' && (
                      <>
                        <ToggleRow
                          testId="toggle-syllable-count"
                          label="Увімкнути «Порахуй склади»"
                          hint="Рахування складів числом або плесканням"
                          enabled={settings.syllableCount.enabled}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              syllableCount: {
                                ...settings.syllableCount,
                                enabled: !settings.syllableCount.enabled,
                              },
                            })
                          }
                        />

                        <SegmentedChoice<TaskAvailability>
                          label="Доступність"
                          value={settings.syllableCount.availability}
                          disabled={!settings.syllableCount.enabled}
                          testIdPrefix="syllable-count-availability"
                          options={[
                            { value: 'explorer_only', label: 'Тільки Дослідник' },
                            { value: 'always', label: 'Завжди' },
                          ]}
                          onSelect={(availability) =>
                            applyChange({
                              ...settings,
                              syllableCount: { ...settings.syllableCount, availability },
                            })
                          }
                        />

                        <SegmentedChoice<SyllableCountModeSetting>
                          label="Режим"
                          hint="Авто: число для 3+; чергує число і плескіт для 4+"
                          value={settings.syllableCount.mode}
                          disabled={!settings.syllableCount.enabled}
                          testIdPrefix="syllable-count-mode"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 'choose_number', label: 'Число' },
                            { value: 'clap', label: 'Плескіт' },
                          ]}
                          onSelect={(mode) =>
                            applyChange({
                              ...settings,
                              syllableCount: { ...settings.syllableCount, mode },
                            })
                          }
                        />

                        <SegmentedChoice<AutoOption<3 | 4 | 5>>
                          label="Максимум складів"
                          hint="Авто: до 3 складів для 3+, до 4 для 4+"
                          value={settings.syllableCount.maxSyllables}
                          disabled={!settings.syllableCount.enabled}
                          testIdPrefix="syllable-count-max"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 3, label: '3' },
                            { value: 4, label: '4' },
                            { value: 5, label: '5' },
                          ]}
                          onSelect={(maxSyllables) =>
                            applyChange({
                              ...settings,
                              syllableCount: { ...settings.syllableCount, maxSyllables },
                            })
                          }
                        />

                        <div className="flex flex-col gap-1.5">
                          <span className="text-xs font-extrabold text-[#5D473A]">Теми слів</span>
                          <div className="flex flex-wrap gap-2">
                            {(
                              [
                                ['alphabet', 'Абетка'],
                                ['animal', 'Звірята'],
                                ['treat', 'Смаколики'],
                              ] as const
                            ).map(([themeKey, label]) => {
                              const checked = settings.syllableCount.themes[themeKey];
                              const activeCount =
                                (settings.syllableCount.themes.alphabet ? 1 : 0) +
                                (settings.syllableCount.themes.animal ? 1 : 0) +
                                (settings.syllableCount.themes.treat ? 1 : 0);
                              return (
                                <button
                                  key={themeKey}
                                  type="button"
                                  data-testid={`syllable-count-theme-${themeKey}`}
                                  disabled={!settings.syllableCount.enabled || (checked && activeCount <= 1)}
                                  onClick={() =>
                                    applyChange({
                                      ...settings,
                                      syllableCount: {
                                        ...settings.syllableCount,
                                        themes: {
                                          ...settings.syllableCount.themes,
                                          [themeKey]: !checked,
                                        },
                                      },
                                    })
                                  }
                                  className={`px-3 py-1.5 rounded-xl border-2 text-xs font-extrabold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                                    checked
                                      ? 'bg-[#2D6A4F] border-[#2D6A4F] text-white'
                                      : 'bg-white border-[#3B281E]/18 text-[#5D473A]'
                                  }`}
                                >
                                  {label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </>
                    )}

                    {group.id === 'wordAnagram' && (
                      <>
                        <ToggleRow
                          testId="toggle-word-anagram"
                          label="Увімкнути «Слово з літер»"
                          hint="Зібрати слово з розсипаних літер по порядку"
                          enabled={settings.wordAnagram.enabled}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              wordAnagram: {
                                ...settings.wordAnagram,
                                enabled: !settings.wordAnagram.enabled,
                              },
                            })
                          }
                        />

                        <SegmentedChoice<TaskAvailability>
                          label="Доступність"
                          value={settings.wordAnagram.availability}
                          disabled={!settings.wordAnagram.enabled}
                          testIdPrefix="word-anagram-availability"
                          options={[
                            { value: 'explorer_only', label: 'Тільки Дослідник' },
                            { value: 'always', label: 'Завжди' },
                          ]}
                          onSelect={(availability) =>
                            applyChange({
                              ...settings,
                              wordAnagram: { ...settings.wordAnagram, availability },
                            })
                          }
                        />

                        <SegmentedChoice<AutoOption<3 | 4 | 5 | 6>>
                          label="Макс. довжина слова"
                          hint="Авто: до 4 літер для 3+, до 5 для 4+"
                          value={settings.wordAnagram.maxWordLength}
                          disabled={!settings.wordAnagram.enabled}
                          testIdPrefix="word-anagram-max-len"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 3, label: '3' },
                            { value: 4, label: '4' },
                            { value: 5, label: '5' },
                            { value: 6, label: '6' },
                          ]}
                          onSelect={(maxWordLength) =>
                            applyChange({
                              ...settings,
                              wordAnagram: { ...settings.wordAnagram, maxWordLength },
                            })
                          }
                        />

                        <SegmentedChoice<0 | 1 | 2>
                          label="Зайві літери-пастки"
                          value={settings.wordAnagram.distractorCount}
                          disabled={!settings.wordAnagram.enabled}
                          testIdPrefix="word-anagram-distractors"
                          options={[
                            { value: 0, label: '0' },
                            { value: 1, label: '1' },
                            { value: 2, label: '2' },
                          ]}
                          onSelect={(distractorCount) =>
                            applyChange({
                              ...settings,
                              wordAnagram: { ...settings.wordAnagram, distractorCount },
                            })
                          }
                        />

                        <ToggleRow
                          testId="toggle-word-anagram-outline"
                          label="Підказка контуром"
                          hint="Показувати ледь помітні літери у клітинках"
                          enabled={settings.wordAnagram.showHintOutline}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              wordAnagram: {
                                ...settings.wordAnagram,
                                showHintOutline: !settings.wordAnagram.showHintOutline,
                              },
                            })
                          }
                        />
                      </>
                    )}

                    {group.id === 'readMatch' && (
                      <>
                        <ToggleRow
                          testId="toggle-read-match"
                          label="Увімкнути «Прочитай слово»"
                          hint="Слово без автоозвучення — знайти правильну картинку"
                          enabled={settings.readMatch.enabled}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              readMatch: {
                                ...settings.readMatch,
                                enabled: !settings.readMatch.enabled,
                              },
                            })
                          }
                        />

                        <SegmentedChoice<TaskAvailability>
                          label="Доступність"
                          value={settings.readMatch.availability}
                          disabled={!settings.readMatch.enabled}
                          testIdPrefix="read-match-availability"
                          options={[
                            { value: 'explorer_only', label: 'Тільки Дослідник' },
                            { value: 'always', label: 'Завжди' },
                          ]}
                          onSelect={(availability) =>
                            applyChange({
                              ...settings,
                              readMatch: { ...settings.readMatch, availability },
                            })
                          }
                        />

                        <SegmentedChoice<AutoOption<4 | 5 | 6 | 8 | 10>>
                          label="Макс. довжина слова"
                          hint="Авто: до 5 літер для 3+, до 6 для 4+"
                          value={settings.readMatch.maxWordLength}
                          disabled={!settings.readMatch.enabled}
                          testIdPrefix="read-match-max-len"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 4, label: '4' },
                            { value: 5, label: '5' },
                            { value: 6, label: '6' },
                            { value: 8, label: '8' },
                            { value: 10, label: '10' },
                          ]}
                          onSelect={(maxWordLength) =>
                            applyChange({
                              ...settings,
                              readMatch: { ...settings.readMatch, maxWordLength },
                            })
                          }
                        />

                        <SegmentedChoice<AutoOption<3 | 4 | 5 | 6>>
                          label="Кількість картинок"
                          hint="Авто: 3 картинки для 3+, 4 картинки для 4+"
                          value={settings.readMatch.choiceCount}
                          disabled={!settings.readMatch.enabled}
                          testIdPrefix="read-match-choices"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 3, label: '3' },
                            { value: 4, label: '4' },
                            { value: 5, label: '5' },
                            { value: 6, label: '6' },
                          ]}
                          onSelect={(choiceCount) =>
                            applyChange({
                              ...settings,
                              readMatch: { ...settings.readMatch, choiceCount },
                            })
                          }
                        />

                        <ToggleRow
                          testId="toggle-read-match-audio-hint"
                          label="Кнопка «Послухати»"
                          hint="Дозволити підказку голосом (без автоозвучення)"
                          enabled={settings.readMatch.allowHintAudio}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              readMatch: {
                                ...settings.readMatch,
                                allowHintAudio: !settings.readMatch.allowHintAudio,
                              },
                            })
                          }
                        />

                        <ToggleRow
                          testId="toggle-read-match-syllable-split"
                          label="Поділ на склади"
                          hint="Показувати крапки між складами (напр., МЕ·ДОК)"
                          enabled={settings.readMatch.showSyllableSplit}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              readMatch: {
                                ...settings.readMatch,
                                showSyllableSplit: !settings.readMatch.showSyllableSplit,
                              },
                            })
                          }
                        />
                      </>
                    )}

                    {group.id === 'missingLetter' && (
                      <>
                        <ToggleRow
                          testId="toggle-missing-letter"
                          label="Увімкнути «Яка літера сховалася»"
                          hint="Слово з однією пропущеною літерою та картинкою"
                          enabled={settings.missingLetter.enabled}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              missingLetter: {
                                ...settings.missingLetter,
                                enabled: !settings.missingLetter.enabled,
                              },
                            })
                          }
                        />
                        <SegmentedChoice<TaskAvailability>
                          label="Доступність"
                          value={settings.missingLetter.availability}
                          disabled={!settings.missingLetter.enabled}
                          testIdPrefix="missing-letter-availability"
                          options={[
                            { value: 'explorer_only', label: 'Тільки Дослідник' },
                            { value: 'always', label: 'Завжди' },
                          ]}
                          onSelect={(availability) =>
                            applyChange({
                              ...settings,
                              missingLetter: { ...settings.missingLetter, availability },
                            })
                          }
                        />
                        <SegmentedChoice<MissingLetterPositionSetting>
                          label="Де пропущена літера"
                          value={settings.missingLetter.position}
                          disabled={!settings.missingLetter.enabled}
                          testIdPrefix="missing-letter-pos"
                          options={[
                            { value: 'random', label: 'Будь-яка' },
                            { value: 'start', label: 'Початок' },
                            { value: 'middle', label: 'Середина' },
                            { value: 'end', label: 'Кінець' },
                          ]}
                          onSelect={(position) =>
                            applyChange({
                              ...settings,
                              missingLetter: { ...settings.missingLetter, position },
                            })
                          }
                        />
                        <SegmentedChoice<AutoOption<3 | 4 | 5 | 6>>
                          label="Кількість варіантів"
                          hint="Авто: 3 варіанти для 3+, 4 варіанти для 4+"
                          value={settings.missingLetter.choiceCount}
                          disabled={!settings.missingLetter.enabled}
                          testIdPrefix="missing-letter-choices"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 3, label: '3' },
                            { value: 4, label: '4' },
                            { value: 5, label: '5' },
                            { value: 6, label: '6' },
                          ]}
                          onSelect={(choiceCount) =>
                            applyChange({
                              ...settings,
                              missingLetter: { ...settings.missingLetter, choiceCount },
                            })
                          }
                        />
                        <SegmentedChoice<LetterPoolMode>
                          label="Набір літер"
                          hint="Авто: базові для 3+, усі 33 для 4+"
                          value={settings.missingLetter.pool}
                          disabled={!settings.missingLetter.enabled}
                          testIdPrefix="missing-letter-pool"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 'basic', label: 'Базові' },
                            { value: 'all', label: 'Усі 33' },
                          ]}
                          onSelect={(pool) =>
                            applyChange({
                              ...settings,
                              missingLetter: { ...settings.missingLetter, pool },
                            })
                          }
                        />
                      </>
                    )}

                    {group.id === 'letterCase' && (
                      <>
                        <ToggleRow
                          testId="toggle-letter-case"
                          label="Увімкнути «Велика і мала сестрички»"
                          hint="Пари великої та малої літери в різних накресленнях"
                          enabled={settings.letterCase.enabled}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              letterCase: {
                                ...settings.letterCase,
                                enabled: !settings.letterCase.enabled,
                              },
                            })
                          }
                        />
                        <SegmentedChoice<TaskAvailability>
                          label="Доступність"
                          value={settings.letterCase.availability}
                          disabled={!settings.letterCase.enabled}
                          testIdPrefix="letter-case-availability"
                          options={[
                            { value: 'explorer_only', label: 'Тільки Дослідник' },
                            { value: 'always', label: 'Завжди' },
                          ]}
                          onSelect={(availability) =>
                            applyChange({
                              ...settings,
                              letterCase: { ...settings.letterCase, availability },
                            })
                          }
                        />
                        <SegmentedChoice<LetterCaseDirectionSetting>
                          label="Напрям"
                          hint="Авто: випадково А → а або а → А"
                          value={settings.letterCase.direction}
                          disabled={!settings.letterCase.enabled}
                          testIdPrefix="letter-case-direction"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 'upper_to_lower', label: 'А → а' },
                            { value: 'lower_to_upper', label: 'а → А' },
                            { value: 'both', label: 'Обидва' },
                          ]}
                          onSelect={(direction) =>
                            applyChange({
                              ...settings,
                              letterCase: { ...settings.letterCase, direction },
                            })
                          }
                        />
                        <SegmentedChoice<LetterCaseModeSetting>
                          label="Режим"
                          hint="Авто: одна картка для 3+; чергує одну й пари для 4+"
                          value={settings.letterCase.mode}
                          disabled={!settings.letterCase.enabled}
                          testIdPrefix="letter-case-mode"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 'single', label: 'Одна картка' },
                            { value: 'pairs', label: 'Кілька пар' },
                          ]}
                          onSelect={(mode) =>
                            applyChange({
                              ...settings,
                              letterCase: { ...settings.letterCase, mode },
                            })
                          }
                        />
                        <SegmentedChoice<AutoOption<3 | 4 | 5 | 6>>
                          label="Кількість варіантів"
                          hint="Авто: 3 варіанти для 3+, 4 варіанти для 4+"
                          value={settings.letterCase.choiceCount}
                          disabled={!settings.letterCase.enabled}
                          testIdPrefix="letter-case-choices"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 3, label: '3' },
                            { value: 4, label: '4' },
                            { value: 5, label: '5' },
                            { value: 6, label: '6' },
                          ]}
                          onSelect={(choiceCount) =>
                            applyChange({
                              ...settings,
                              letterCase: { ...settings.letterCase, choiceCount },
                            })
                          }
                        />
                        <ToggleRow
                          testId="toggle-letter-case-fonts"
                          label="Різні шрифти"
                          hint="Показувати літери різними шрифтами для тренування"
                          enabled={settings.letterCase.variedFonts}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              letterCase: {
                                ...settings.letterCase,
                                variedFonts: !settings.letterCase.variedFonts,
                              },
                            })
                          }
                        />
                        <ToggleRow
                          testId="toggle-letter-case-italic"
                          label="Іноді курсив"
                          hint="Додавати курсивні форми літер (напр., г, д, т, п)"
                          enabled={settings.letterCase.allowItalic}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              letterCase: {
                                ...settings.letterCase,
                                allowItalic: !settings.letterCase.allowItalic,
                              },
                            })
                          }
                        />
                        <SegmentedChoice<LetterPoolMode>
                          label="Набір літер"
                          hint="Авто: базові для 3+, усі 33 для 4+"
                          value={settings.letterCase.pool}
                          disabled={!settings.letterCase.enabled}
                          testIdPrefix="letter-case-pool"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 'basic', label: 'Базові' },
                            { value: 'all', label: 'Усі 33' },
                          ]}
                          onSelect={(pool) =>
                            applyChange({
                              ...settings,
                              letterCase: { ...settings.letterCase, pool },
                            })
                          }
                        />
                      </>
                    )}

                    {group.id === 'hearLetter' && (
                      <>
                        <ToggleRow
                          testId="toggle-hear-letter"
                          label="Увімкнути «Почуй літеру»"
                          hint="Завдання на слух: озвучується літера або слово"
                          enabled={settings.hearLetter.enabled}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              hearLetter: {
                                ...settings.hearLetter,
                                enabled: !settings.hearLetter.enabled,
                              },
                            })
                          }
                        />
                        <SegmentedChoice<TaskAvailability>
                          label="Доступність"
                          value={settings.hearLetter.availability}
                          disabled={!settings.hearLetter.enabled}
                          testIdPrefix="hear-letter-availability"
                          options={[
                            { value: 'explorer_only', label: 'Тільки Дослідник' },
                            { value: 'always', label: 'Завжди' },
                          ]}
                          onSelect={(availability) =>
                            applyChange({
                              ...settings,
                              hearLetter: { ...settings.hearLetter, availability },
                            })
                          }
                        />
                        <SegmentedChoice<HearLetterModeSetting>
                          label="Режим"
                          hint="Авто: чергує літери (65%) і слова (35%)"
                          value={settings.hearLetter.mode}
                          disabled={!settings.hearLetter.enabled}
                          testIdPrefix="hear-letter-mode"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 'letter', label: 'Літери' },
                            { value: 'word', label: 'Слова (картинки)' },
                          ]}
                          onSelect={(mode) =>
                            applyChange({
                              ...settings,
                              hearLetter: { ...settings.hearLetter, mode },
                            })
                          }
                        />
                        <SegmentedChoice<AutoOption<3 | 4 | 5 | 6>>
                          label="Кількість варіантів"
                          hint="Авто: 3 варіанти для 3+, 4 варіанти для 4+"
                          value={settings.hearLetter.choiceCount}
                          disabled={!settings.hearLetter.enabled}
                          testIdPrefix="hear-letter-choices"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 3, label: '3' },
                            { value: 4, label: '4' },
                            { value: 5, label: '5' },
                            { value: 6, label: '6' },
                          ]}
                          onSelect={(choiceCount) =>
                            applyChange({
                              ...settings,
                              hearLetter: { ...settings.hearLetter, choiceCount },
                            })
                          }
                        />
                        <SegmentedChoice<LetterPoolMode>
                          label="Набір літер"
                          hint="Авто: базові для 3+, усі 33 для 4+"
                          value={settings.hearLetter.pool}
                          disabled={!settings.hearLetter.enabled}
                          testIdPrefix="hear-letter-pool"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 'basic', label: 'Базові' },
                            { value: 'all', label: 'Усі 33' },
                          ]}
                          onSelect={(pool) =>
                            applyChange({
                              ...settings,
                              hearLetter: { ...settings.hearLetter, pool },
                            })
                          }
                        />
                      </>
                    )}

                    {group.id === 'addSubtract' && (
                      <>
                        <ToggleRow
                          testId="toggle-add-subtract"
                          label="Увімкнути «Додавання і віднімання»"
                          hint="Наочні задачки зі смаколиками (+ і −)"
                          enabled={settings.addSubtract.enabled}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              addSubtract: {
                                ...settings.addSubtract,
                                enabled: !settings.addSubtract.enabled,
                              },
                            })
                          }
                        />
                        <SegmentedChoice<TaskAvailability>
                          label="Коли показувати"
                          value={settings.addSubtract.availability}
                          disabled={!settings.addSubtract.enabled}
                          testIdPrefix="add-sub-availability"
                          options={[
                            { value: 'explorer_only', label: 'Лише 4+' },
                            { value: 'always', label: 'Завжди (і для 3+)' },
                          ]}
                          onSelect={(availability) =>
                            applyChange({
                              ...settings,
                              addSubtract: { ...settings.addSubtract, availability },
                            })
                          }
                        />
                        <SegmentedChoice<AddSubtractOperationSetting>
                          label="Дії"
                          hint="Авто: додавання для 3+; чергує + і − для 4+"
                          value={settings.addSubtract.operation}
                          disabled={!settings.addSubtract.enabled}
                          testIdPrefix="add-sub-operation"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 'add', label: 'Лише +' },
                            { value: 'sub', label: 'Лише −' },
                            { value: 'both', label: 'Обидві' },
                          ]}
                          onSelect={(operation) =>
                            applyChange({
                              ...settings,
                              addSubtract: { ...settings.addSubtract, operation },
                            })
                          }
                        />
                        <SegmentedChoice<AutoOption<5 | 6 | 7 | 8 | 9 | 10>>
                          label="Максимум результату"
                          hint="Авто: до 5 для 3+, до 10 для 4+"
                          value={settings.addSubtract.maxResult}
                          disabled={!settings.addSubtract.enabled}
                          testIdPrefix="add-sub-max"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 5, label: '5' },
                            { value: 6, label: '6' },
                            { value: 7, label: '7' },
                            { value: 8, label: '8' },
                            { value: 9, label: '9' },
                            { value: 10, label: '10' },
                          ]}
                          onSelect={(maxResult) =>
                            applyChange({
                              ...settings,
                              addSubtract: { ...settings.addSubtract, maxResult },
                            })
                          }
                        />
                        <SegmentedChoice<AutoOption<3 | 4 | 5 | 6>>
                          label="Кількість варіантів"
                          hint="Авто: 3 варіанти для 3+, 4 варіанти для 4+"
                          value={settings.addSubtract.choiceCount}
                          disabled={!settings.addSubtract.enabled}
                          testIdPrefix="add-sub-choices"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 3, label: '3' },
                            { value: 4, label: '4' },
                            { value: 5, label: '5' },
                            { value: 6, label: '6' },
                          ]}
                          onSelect={(choiceCount) =>
                            applyChange({
                              ...settings,
                              addSubtract: { ...settings.addSubtract, choiceCount },
                            })
                          }
                        />
                        <ToggleRow
                          testId="toggle-add-subtract-equation"
                          label="Показувати приклад (3 + 2 = ?)"
                          hint="Якщо вимкнено — розв’язання лише за малюнком"
                          enabled={settings.addSubtract.showEquation}
                          disabled={!settings.addSubtract.enabled}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              addSubtract: {
                                ...settings.addSubtract,
                                showEquation: !settings.addSubtract.showEquation,
                              },
                            })
                          }
                        />
                      </>
                    )}

                    {group.id === 'vowelConsonant' && (
                      <>
                        <ToggleRow
                          testId="toggle-vowel-consonant"
                          label="Увімкнути «Голосні та приголосні»"
                          hint="Розкласти літери або картинки у два кошики"
                          enabled={settings.vowelConsonant.enabled}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              vowelConsonant: {
                                ...settings.vowelConsonant,
                                enabled: !settings.vowelConsonant.enabled,
                              },
                            })
                          }
                        />
                        <SegmentedChoice<TaskAvailability>
                          label="Коли показувати"
                          value={settings.vowelConsonant.availability}
                          disabled={!settings.vowelConsonant.enabled}
                          testIdPrefix="vc-availability"
                          options={[
                            { value: 'explorer_only', label: 'Лише 4+' },
                            { value: 'always', label: 'Завжди (і для 3+)' },
                          ]}
                          onSelect={(availability) =>
                            applyChange({
                              ...settings,
                              vowelConsonant: { ...settings.vowelConsonant, availability },
                            })
                          }
                        />
                        <SegmentedChoice<VowelConsonantModeSetting>
                          label="Режим"
                          hint="Авто: чергує літери та картинки за першим звуком"
                          value={settings.vowelConsonant.mode}
                          disabled={!settings.vowelConsonant.enabled}
                          testIdPrefix="vc-mode"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 'letter', label: 'Літери' },
                            { value: 'word', label: 'Картинки' },
                          ]}
                          onSelect={(mode) =>
                            applyChange({
                              ...settings,
                              vowelConsonant: { ...settings.vowelConsonant, mode },
                            })
                          }
                        />
                        <SegmentedChoice<4 | 6 | 8>
                          label="Кількість карток"
                          value={settings.vowelConsonant.cardCount}
                          disabled={!settings.vowelConsonant.enabled}
                          testIdPrefix="vc-card-count"
                          options={[
                            { value: 4, label: '4' },
                            { value: 6, label: '6' },
                            { value: 8, label: '8' },
                          ]}
                          onSelect={(cardCount) =>
                            applyChange({
                              ...settings,
                              vowelConsonant: { ...settings.vowelConsonant, cardCount },
                            })
                          }
                        />
                        <ToggleRow
                          testId="toggle-vc-color-hint"
                          label="Кольорова підказка на картках"
                          hint="Рожева рамка для голосних, бірюзова — для приголосних"
                          enabled={settings.vowelConsonant.showColorHint}
                          disabled={!settings.vowelConsonant.enabled}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              vowelConsonant: {
                                ...settings.vowelConsonant,
                                showColorHint: !settings.vowelConsonant.showColorHint,
                              },
                            })
                          }
                        />
                      </>
                    )}

                    {group.id === 'oddOneOut' && (
                      <>
                        <ToggleRow
                          testId="toggle-odd-one-out"
                          label="Увімкнути «Що зайве?»"
                          hint="Знайти картинку, яка не підходить до інших"
                          enabled={settings.oddOneOut.enabled}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              oddOneOut: {
                                ...settings.oddOneOut,
                                enabled: !settings.oddOneOut.enabled,
                              },
                            })
                          }
                        />
                        <SegmentedChoice<TaskAvailability>
                          label="Коли показувати"
                          value={settings.oddOneOut.availability}
                          disabled={!settings.oddOneOut.enabled}
                          testIdPrefix="odd-one-out-availability"
                          options={[
                            { value: 'explorer_only', label: 'Лише 4+' },
                            { value: 'always', label: 'Завжди (і для 3+)' },
                          ]}
                          onSelect={(availability) =>
                            applyChange({
                              ...settings,
                              oddOneOut: { ...settings.oddOneOut, availability },
                            })
                          }
                        />
                        <SegmentedChoice<AutoOption<3 | 4 | 5>>
                          label="Кількість картинок"
                          hint="Авто: 3 картинки для 3+, 4 картинки для 4+"
                          value={settings.oddOneOut.cardCount}
                          disabled={!settings.oddOneOut.enabled}
                          testIdPrefix="odd-one-out-card-count"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 3, label: '3' },
                            { value: 4, label: '4' },
                            { value: 5, label: '5' },
                          ]}
                          onSelect={(cardCount) =>
                            applyChange({
                              ...settings,
                              oddOneOut: { ...settings.oddOneOut, cardCount },
                            })
                          }
                        />
                        <SegmentedChoice<OddOneOutDifficultySetting>
                          label="Складність категорій"
                          hint="Авто: прості для 3+; чергує прості та за ознакою для 4+"
                          value={settings.oddOneOut.difficulty}
                          disabled={!settings.oddOneOut.enabled}
                          testIdPrefix="odd-one-out-difficulty"
                          options={[
                            { value: 'auto', label: 'Авто' },
                            { value: 'simple', label: 'Прості' },
                            { value: 'property', label: 'За ознакою' },
                          ]}
                          onSelect={(difficulty) =>
                            applyChange({
                              ...settings,
                              oddOneOut: { ...settings.oddOneOut, difficulty },
                            })
                          }
                        />
                      </>
                    )}

                    {group.id === 'hostPrep' && (
                      <>
                        <div className="flex flex-col gap-2">
                          <ToggleRow
                            testId="toggle-host-prep-clear"
                            label="Прибери зайві"
                            hint="Залишити лише потрібні картки на столі"
                            enabled={settings.hostPrep.clearExtrasEnabled}
                            onToggle={() =>
                              applyChange({
                                ...settings,
                                hostPrep: {
                                  ...settings.hostPrep,
                                  clearExtrasEnabled: !settings.hostPrep.clearExtrasEnabled,
                                },
                              })
                            }
                          />
                          <ToggleRow
                            testId="toggle-host-prep-set"
                            label="Вибери потрібні"
                            hint="Позначити картки з потрібною літерою або числом"
                            enabled={settings.hostPrep.setTableEnabled}
                            onToggle={() =>
                              applyChange({
                                ...settings,
                                hostPrep: {
                                  ...settings.hostPrep,
                                  setTableEnabled: !settings.hostPrep.setTableEnabled,
                                },
                              })
                            }
                          />
                        </div>

                        <SegmentedChoice<TaskAvailability>
                          label="Коли показувати"
                          value={settings.hostPrep.availability}
                          disabled={!active}
                          testIdPrefix="host-prep-availability"
                          options={[
                            { value: 'explorer_only', label: 'Лише 4+' },
                            { value: 'always', label: 'Завжди (і для 3+)' },
                          ]}
                          onSelect={(availability) =>
                            applyChange({
                              ...settings,
                              hostPrep: { ...settings.hostPrep, availability },
                            })
                          }
                        />

                        <div className={`flex flex-col gap-1.5 ${!active ? 'opacity-50' : ''}`}>
                          <span className="text-xs font-extrabold text-[#5D473A]">Теми карток</span>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              disabled={!active}
                              aria-pressed={settings.hostPrep.topics.letter}
                              data-testid="host-prep-topic-letter"
                              onClick={() => handleToggleHostTopic('letter')}
                              className={`px-3 py-2 rounded-xl border-2 text-xs sm:text-sm font-extrabold cursor-pointer disabled:cursor-not-allowed transition-colors ${
                                settings.hostPrep.topics.letter
                                  ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#1B4332]'
                                  : 'bg-white border-[#3B281E]/18 text-[#5D473A]'
                              }`}
                            >
                              Літери
                            </button>
                            <button
                              type="button"
                              disabled={!active}
                              aria-pressed={settings.hostPrep.topics.number}
                              data-testid="host-prep-topic-number"
                              onClick={() => handleToggleHostTopic('number')}
                              className={`px-3 py-2 rounded-xl border-2 text-xs sm:text-sm font-extrabold cursor-pointer disabled:cursor-not-allowed transition-colors ${
                                settings.hostPrep.topics.number
                                  ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#1B4332]'
                                  : 'bg-white border-[#3B281E]/18 text-[#5D473A]'
                              }`}
                            >
                              Цифри
                            </button>
                          </div>
                        </div>

                        <SegmentedChoice<4 | 6 | 8>
                          label="Загальна кількість карток"
                          value={settings.hostPrep.totalCards}
                          disabled={!active}
                          testIdPrefix="host-prep-cards"
                          options={HOST_PREP_CARD_COUNT_OPTIONS.map((v) => ({
                            value: v,
                            label: String(v),
                          }))}
                          onSelect={(totalCards) =>
                            applyChange({
                              ...settings,
                              hostPrep: { ...settings.hostPrep, totalCards },
                            })
                          }
                        />
                      </>
                    )}

                    {group.id === 'syllables' && (
                      <>
                        <ToggleRow
                          testId="toggle-syllables"
                          label="Складання зі складів"
                          hint="Зібрати слово або фразу по порядку"
                          enabled={settings.syllables.enabled}
                          onToggle={() =>
                            applyChange({
                              ...settings,
                              syllables: {
                                ...settings.syllables,
                                enabled: !settings.syllables.enabled,
                              },
                            })
                          }
                        />

                        <SegmentedChoice<TaskAvailability>
                          label="Коли показувати"
                          value={settings.syllables.availability}
                          disabled={!settings.syllables.enabled}
                          testIdPrefix="syllables-availability"
                          options={[
                            { value: 'explorer_only', label: 'Лише 4+' },
                            { value: 'always', label: 'Завжди (і для 3+)' },
                          ]}
                          onSelect={(availability) =>
                            applyChange({
                              ...settings,
                              syllables: { ...settings.syllables, availability },
                            })
                          }
                        />

                        <div
                          className={`flex flex-col gap-1.5 ${
                            !settings.syllables.enabled ? 'opacity-50' : ''
                          }`}
                        >
                          <span className="text-xs font-extrabold text-[#5D473A]">Теми слів</span>
                          <div className="flex flex-wrap gap-1.5">
                            {SYLLABLE_TARGET_KINDS.map((kind) => {
                              const checked = settings.syllables.kinds[kind];
                              return (
                                <button
                                  key={kind}
                                  type="button"
                                  disabled={!settings.syllables.enabled}
                                  aria-pressed={checked}
                                  data-testid={`syllable-kind-${kind}`}
                                  onClick={() => handleToggleSyllableKind(kind)}
                                  className={`px-3 py-1.5 rounded-xl border-2 text-xs font-extrabold cursor-pointer disabled:cursor-not-allowed transition-colors ${
                                    checked
                                      ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#1B4332]'
                                      : 'bg-white border-[#3B281E]/18 text-[#5D473A]'
                                  }`}
                                >
                                  {SYLLABLE_KIND_LABELS[kind]}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <SegmentedChoice<AutoOption<0 | 1 | 2 | 3>>
                          label="Зайвих складів-пасток"
                          hint="Авто: 2 для коротких слів, 1 для середніх, 0 для довгих"
                          value={settings.syllables.distractorCount}
                          disabled={!settings.syllables.enabled}
                          testIdPrefix="syllables-distractors"
                          options={SYLLABLE_DISTRACTOR_OPTIONS.map((v) => ({
                            value: v,
                            label: v === 'auto' ? 'Авто' : String(v),
                          }))}
                          onSelect={(distractorCount) =>
                            applyChange({
                              ...settings,
                              syllables: { ...settings.syllables, distractorCount },
                            })
                          }
                        />
                      </>
                    )}

                    {group.id === 'door' && (
                      <>
                        <div className="flex flex-col gap-2">
                          <ToggleRow
                            testId="toggle-door-knocks"
                            label="Стукіт у двері"
                            hint="Постукати потрібну кількість разів"
                            enabled={settings.door.knocksEnabled}
                            onToggle={() =>
                              applyChange({
                                ...settings,
                                door: {
                                  ...settings.door,
                                  knocksEnabled: !settings.door.knocksEnabled,
                                },
                              })
                            }
                          />
                          <ToggleRow
                            testId="toggle-door-strict-knocks"
                            label="Точний підрахунок стуків"
                            hint="Якщо постукати забагато разів — помилка, коротка пауза й спроба з нуля"
                            enabled={settings.door.strictKnockCount}
                            disabled={!settings.door.knocksEnabled}
                            onToggle={() =>
                              applyChange({
                                ...settings,
                                door: {
                                  ...settings.door,
                                  strictKnockCount: !settings.door.strictKnockCount,
                                },
                              })
                            }
                          />
                          <ToggleRow
                            testId="toggle-door-number-match"
                            label="Вибір числа"
                            hint="Знайти число з листівочки на дверях"
                            enabled={settings.door.numberMatchEnabled}
                            onToggle={() =>
                              applyChange({
                                ...settings,
                                door: {
                                  ...settings.door,
                                  numberMatchEnabled: !settings.door.numberMatchEnabled,
                                },
                              })
                            }
                          />
                        </div>

                        <SegmentedChoice<AutoOption<2 | 3 | 4 | 5 | 6>>
                          label="Карток чисел для вибору"
                          hint="Авто: 3 картки для 3+, 4 картки для 4+"
                          value={settings.door.numberChoiceCount}
                          disabled={!settings.door.numberMatchEnabled}
                          testIdPrefix="door-choice-count"
                          options={LETTER_CHOICE_COUNT_OPTIONS.map((v) => ({
                            value: v,
                            label: v === 'auto' ? 'Авто' : String(v),
                          }))}
                          onSelect={(numberChoiceCount) =>
                            applyChange({
                              ...settings,
                              door: { ...settings.door, numberChoiceCount },
                            })
                          }
                        />
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {warning && (
          <div
            role="alert"
            data-testid="control-panel-warning"
            className="mx-5 mb-2 sm:mx-6 px-3.5 py-2.5 rounded-2xl bg-[#FCEAE4] border-2 border-[#D95D39]/55 text-[#8F3116] text-xs sm:text-sm font-extrabold leading-snug shrink-0 flex items-start justify-between gap-2"
          >
            <span>{warning}</span>
            <button
              type="button"
              aria-label="Закрити підказку"
              onClick={() => setWarning('')}
              className="shrink-0 p-0.5 rounded-lg hover:bg-[#D95D39]/15 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Footer actions */}
        <div className="flex items-center gap-2.5 px-5 py-4 sm:px-6 border-t border-[#3B281E]/12 bg-[#FFF9EE] shrink-0">
          <button
            type="button"
            disabled={isDefault}
            data-testid="reset-task-settings-btn"
            onClick={handleResetDefaults}
            className="flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-white hover:bg-[#F5EBD6] border-2 border-[#3B281E]/20 text-[#3B281E] font-extrabold text-sm cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Стандартні</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-lg border-b-4 border-[#1B4332] cursor-pointer"
          >
            Готово
          </button>
        </div>
      </div>
    </div>
  );
}
