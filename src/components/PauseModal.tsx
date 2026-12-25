import React from 'react';
import { Home, Play, RotateCcw, Sparkles } from 'lucide-react';
import {
  DifficultyLevel,
  UI_SCALE_CHOICES,
  UiScaleOption,
  recordSecretUnlockScaleTap,
} from '../game/engine';
import { musicPreviewEngine } from '../utils/musicPreviewSynth';
import { soundEngine } from '../utils/sound';
import { PWAInstallButton } from './PWAInstallButton';

interface PauseModalProps {
  stars: number;
  visitsCompleted: number;
  difficulty: DifficultyLevel;
  uiScale: UiScaleOption;
  onChangeDifficulty: (level: DifficultyLevel) => void;
  onChangeUiScale: (scale: UiScaleOption) => void;
  onUnlockAllForTesting: () => void;
  onResume: () => void;
  onRestartProgress: () => void;
  onBackToTitle: () => void;
}

export function PauseModal({
  stars,
  visitsCompleted,
  difficulty,
  uiScale,
  onChangeDifficulty,
  onChangeUiScale,
  onUnlockAllForTesting,
  onResume,
  onRestartProgress,
  onBackToTitle,
}: PauseModalProps) {
  const scaleHistoryRef = React.useRef<UiScaleOption[]>([]);
  const [justUnlockedAll, setJustUnlockedAll] = React.useState(false);

  const handleScaleClick = (scale: UiScaleOption) => {
    const { nextHistory, unlocked } = recordSecretUnlockScaleTap(scaleHistoryRef.current, scale);
    scaleHistoryRef.current = nextHistory;
    onChangeUiScale(scale);
    if (unlocked) {
      soundEngine.playSuccessChime();
      musicPreviewEngine.playCue('new_friend_unlock', 'Секретне відкриття друзів', {
        volume: 0.78,
        priority: 4,
      });
      setJustUnlockedAll(true);
      onUnlockAllForTesting();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B281E]/55 p-3 sm:p-4"
    >
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-3xl bg-[#FFF9EE] border-4 border-[#3B281E] p-5 sm:p-7 shadow-xl animate-pop-celebrate flex flex-col gap-4 sm:gap-5">
        <div className="text-center">
          <h2 id="pause-title" className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">
            Перепочинок
          </h2>
          <p className="mt-1 text-sm sm:text-base font-bold text-[#6E5849]">
            Зібрано зірочок: <span className="tabular-nums text-[#E9961A]">{stars}</span> · Гостювань:{' '}
            <span className="tabular-nums">{visitsCompleted}</span>
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-extrabold text-[#5D473A]">Рівень завдань</span>
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#EFE6D2]">
            <button
              type="button"
              onClick={() => onChangeDifficulty('toddler')}
              className={`py-2 px-3 rounded-xl font-extrabold text-sm transition-colors cursor-pointer ${
                difficulty === 'toddler'
                  ? 'bg-[#2D6A4F] text-white shadow-sm'
                  : 'text-[#3B281E] hover:bg-white/60'
              }`}
            >
              3+ роки (1–5)
            </button>
            <button
              type="button"
              onClick={() => onChangeDifficulty('explorer')}
              className={`py-2 px-3 rounded-xl font-extrabold text-sm transition-colors cursor-pointer ${
                difficulty === 'explorer'
                  ? 'bg-[#2D6A4F] text-white shadow-sm'
                  : 'text-[#3B281E] hover:bg-white/60'
              }`}
            >
              4+ роки (1–10)
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-extrabold text-[#5D473A]">Масштаб інтерфейсу</span>
          <div
            role="group"
            aria-label="Вибір масштабу інтерфейсу"
            data-testid="ui-scale-selector"
            className="grid grid-cols-5 gap-1.5 p-1.5 rounded-2xl bg-[#EFE6D2]"
          >
            {UI_SCALE_CHOICES.map((choice) => {
              const isSelected = uiScale === choice.value;
              return (
                <button
                  key={String(choice.value)}
                  type="button"
                  data-scale-value={String(choice.value)}
                  aria-pressed={isSelected}
                  onClick={() => handleScaleClick(choice.value)}
                  className={`py-2 px-1 rounded-xl font-extrabold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#2D6A4F] text-white shadow-sm'
                      : 'text-[#3B281E] hover:bg-white/60'
                  }`}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
          {justUnlockedAll && (
            <div
              data-testid="secret-unlock-banner"
              role="status"
              className="mt-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#EEF6E6] border border-[#2D6A4F]/40 text-[#1B4332] text-xs sm:text-sm font-extrabold"
            >
              <Sparkles className="w-4 h-4 text-[#2D6A4F] shrink-0" />
              <span>Усіх звірят, подарунки та історії відкрито!</span>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-xl border-b-4 border-[#1B4332] cursor-pointer"
          >
            <Play className="w-6 h-6 fill-current" />
            <span>Продовжити</span>
          </button>

          <PWAInstallButton variant="modal" />

          <button
            type="button"
            onClick={onBackToTitle}
            className="w-full flex items-center justify-center gap-2.5 py-3 px-6 rounded-2xl bg-white hover:bg-[#F7EFE0] text-[#3B281E] font-extrabold text-base sm:text-lg border-2 border-[#3B281E]/25 cursor-pointer"
          >
            <Home className="w-5 h-5" />
            <span>На головний екран</span>
          </button>

          <button
            type="button"
            onClick={onRestartProgress}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-5 rounded-2xl bg-transparent hover:bg-[#FCEEE9] text-[#B94324] font-extrabold text-sm sm:text-base cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Почати гру спочатку</span>
          </button>
        </div>
      </div>
    </div>
  );
}
