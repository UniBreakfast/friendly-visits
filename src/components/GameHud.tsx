import React from 'react';
import { BookOpen, Gift, Home, Pause, Star, Volume2, VolumeX } from 'lucide-react';

interface GameHudProps {
  stars: number;
  giftsCount: number;
  unlockedCount: number;
  totalAnimals: number;
  muted: boolean;
  canGoHome: boolean;
  onGoHome: () => void;
  onOpenGifts: () => void;
  onOpenAlphabet: () => void;
  onOpenAudioSettings: () => void;
  onPause: () => void;
}

export function GameHud({
  stars,
  giftsCount,
  unlockedCount,
  totalAnimals,
  muted,
  canGoHome,
  onGoHome,
  onOpenGifts,
  onOpenAlphabet,
  onOpenAudioSettings,
  onPause,
}: GameHudProps) {
  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 pt-3 sm:pt-4 pb-2 flex items-center justify-between gap-2 sm:gap-3">
      {/* Left: Return to meadow or game badge + clean tabular progress */}
      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        {canGoHome ? (
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onGoHome();
            }}
            aria-label="Повернутися на галявину"
            className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#FFF9EE] hover:bg-white border-2 border-[#3B281E]/20 text-[#3B281E] font-extrabold text-sm sm:text-base shadow-sm transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <Home className="w-5 h-5 text-[#2D6A4F]" />
            <span>Галявина</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-[#FFF9EE] border-2 border-[#3B281E]/15 shadow-sm">
            <Star className="w-5 h-5 sm:w-6 sm:h-6 text-[#E9961A] fill-[#F7C234]" />
            <span className="font-display font-bold text-lg sm:text-xl text-[#3B281E] tabular-nums">
              {stars}
            </span>
            <span className="text-sm font-bold text-[#6E5849] hidden sm:inline">
              · Друзі {unlockedCount}/{totalAnimals}
            </span>
          </div>
        )}
      </div>

      {/* Right: Storybook tools & utility controls */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.blur();
            onOpenGifts();
          }}
          aria-label="Скринька подарунків"
          className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#FFF9EE] hover:bg-white border-2 border-[#3B281E]/20 text-[#3B281E] font-extrabold text-sm sm:text-base shadow-sm transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
        >
          <Gift className="w-5 h-5 text-[#D95D39]" />
          <span className="hidden sm:inline">Подарунки</span>
          <span className="font-black text-[#D95D39] tabular-nums">{giftsCount}</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.blur();
            onOpenAlphabet();
          }}
          aria-label="Весела Абетка і Цифри"
          className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#FFF9EE] hover:bg-white border-2 border-[#3B281E]/20 text-[#3B281E] font-extrabold text-sm sm:text-base shadow-sm transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
        >
          <BookOpen className="w-5 h-5 text-[#2D6A4F]" />
          <span className="hidden md:inline">Абетка 1·2·3</span>
        </button>

        <button
          type="button"
          tabIndex={-1}
          data-testid="hud-audio-settings-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onOpenAudioSettings();
          }}
          aria-label="Налаштування звуку"
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#FFF9EE] hover:bg-white border-2 border-[#3B281E]/20 flex items-center justify-center text-[#3B281E] shadow-sm transition-transform active:scale-95 cursor-pointer"
        >
          {muted ? <VolumeX className="w-5 h-5 text-[#D95D39]" /> : <Volume2 className="w-5 h-5 text-[#2D6A4F]" />}
        </button>

        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            e.currentTarget.blur();
            onPause();
          }}
          aria-label="Пауза"
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#FFF9EE] hover:bg-white border-2 border-[#3B281E]/20 flex items-center justify-center text-[#3B281E] shadow-sm transition-transform active:scale-95 cursor-pointer"
        >
          <Pause className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
