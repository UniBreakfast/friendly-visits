import React from 'react';
import { BookOpen, Music, Play, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { TITLE_BG_IMAGE } from '../game/data';
import { DifficultyLevel } from '../game/engine';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  difficulty: DifficultyLevel;
  visitsCompleted: number;
  muted: boolean;
  soundLabel?: string;
  onOpenAudioSettings: () => void;
  onOpenControlPanel: () => void;
  onSelectDifficulty: (level: DifficultyLevel) => void;
  onStartGame: () => void;
  onOpenAlphabet: () => void;
  onOpenMusicLab: () => void;
}

export function TitleScreen({
  difficulty,
  visitsCompleted,
  muted,
  soundLabel,
  onOpenAudioSettings,
  onOpenControlPanel,
  onSelectDifficulty,
  onStartGame,
  onOpenAlphabet,
  onOpenMusicLab,
}: TitleScreenProps) {
  const [bgFailed, setBgFailed] = React.useState(false);
  const [showKeyboardHint, setShowKeyboardHint] = React.useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return true;
    }
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  });

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(hover: hover) and (pointer: fine)')
        : null;
    const onPointerMediaChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setShowKeyboardHint(true);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key && e.key !== 'Unidentified') {
        setShowKeyboardHint(true);
      }
    };
    mq?.addEventListener('change', onPointerMediaChange);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      mq?.removeEventListener('change', onPointerMediaChange);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, []);

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-[#F5EEDB] flex flex-col justify-between">
      {/* Illustrated Key-Art Backdrop */}
      {!bgFailed && (
        <img
          src={TITLE_BG_IMAGE}
          alt="Сонячна лісова галявина з хатинкою звірят"
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
        />
      )}
      {bgFailed && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(135deg, #FBF6E8 0%, #E7F2DC 55%, #D5E8C8 100%)',
          }}
        />
      )}

      {/* Soft left vignette scrim so Ukrainian title and buttons always have high contrast */}
      <div
        className="md:hidden absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(100deg, rgba(255,249,238,0.94) 0%, rgba(255,249,238,0.86) 56%, rgba(255,249,238,0.52) 100%)',
        }}
      />
      <div
        className="hidden md:block absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(255,249,238,0.92) 0%, rgba(255,249,238,0.74) 44%, rgba(255,249,238,0.12) 76%, rgba(255,249,238,0) 100%)',
        }}
      />

      {/* Top utility install, control panel & mute controls */}
      <div className="relative z-10 flex flex-wrap items-center justify-end gap-2 sm:gap-3 p-3.5 sm:p-5 md:p-6">
        <button
          type="button"
          data-testid="open-control-panel-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onOpenControlPanel();
          }}
          aria-label="Панель керування завданнями"
          className="flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-[#FFF9EE]/95 border-2 border-[#3B281E]/20 text-[#3B281E] font-bold text-sm shadow-sm hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] transition-transform active:scale-95 cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4 sm:w-5 sm:h-5 text-[#2D6A4F]" />
          <span className="whitespace-nowrap">Керування</span>
        </button>

        <button
          type="button"
          data-testid="open-music-lab-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onOpenMusicLab();
          }}
          className="flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-[#FFF9EE]/95 border-2 border-[#E9961A]/50 text-[#3B281E] font-bold text-sm shadow-sm hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] transition-transform active:scale-95 cursor-pointer"
        >
          <Music className="w-4 h-4 sm:w-5 sm:h-5 text-[#9A5B0B]" />
          <span className="whitespace-nowrap">Музика</span>
        </button>

        <PWAInstallButton variant="toolbar" />

        <button
          type="button"
          data-testid="open-audio-settings-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onOpenAudioSettings();
          }}
          aria-label="Налаштування звуку"
          className="flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-[#FFF9EE]/95 border-2 border-[#3B281E]/20 text-[#3B281E] font-bold text-sm shadow-sm hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] transition-transform active:scale-95 cursor-pointer"
        >
          {muted ? <VolumeX className="w-5 h-5 text-[#D95D39]" /> : <Volume2 className="w-5 h-5 text-[#2D6A4F]" />}
          <span className="whitespace-nowrap">{soundLabel ?? (muted ? 'Тиша' : 'Звук')}</span>
        </button>
      </div>

      {/* Main Negative-Space Left Composition */}
      <main className="relative z-10 flex-1 flex items-center px-6 sm:px-12 lg:px-16 py-2 sm:py-4">
        <div className="w-full max-w-lg flex flex-col items-start gap-3.5 sm:gap-5">
          {/* Storybook Picture-Book Cover Title Lockup */}
          <header className="flex flex-col items-start gap-1.5 sm:gap-2.5">
            <div className="flex items-center gap-2.5 text-xs sm:text-[0.8125rem] font-black uppercase tracking-[0.16em] text-[#9A5B0B]">
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 text-[#E9961A] shrink-0"
                aria-hidden="true"
                fill="currentColor"
              >
                <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
              </svg>
              <span>Лісова книжка-гра</span>
              <span className="w-8 h-[2px] rounded-full bg-[#E9961A]/60" aria-hidden="true" />
            </div>

            <h1
              className="font-display font-bold tracking-[-0.02em] leading-[1.02] select-none"
              style={{ textShadow: '0 2px 14px rgba(255,249,238,0.95)' }}
            >
              <span className="block text-[clamp(2.25rem,7.2dvh,4.5rem)] text-[#3B281E]">
                Дружні
              </span>
              <span className="sr-only"> </span>
              <span className="relative inline-block pl-4 sm:pl-9 pt-0.5 text-[clamp(2.25rem,7.2dvh,4.5rem)] text-[#2D6A4F]">
                візити
                {/* Hand-drawn golden watercolor swash & leaf flourish beneath second word */}
                <svg
                  viewBox="0 0 260 22"
                  className="block w-full h-4 sm:h-5 mt-1 overflow-visible"
                  aria-hidden="true"
                  fill="none"
                >
                  <path
                    d="M4 13 Q92 3 214 11 Q236 12 252 7"
                    stroke="#E9961A"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    opacity="0.88"
                  />
                  <path
                    d="M16 17 Q110 9 202 15"
                    stroke="#F7C234"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    opacity="0.7"
                  />
                  <path
                    d="M242 7 C248 1 257 2 255 9 C250 11 244 10 242 7 Z"
                    fill="#4A9B5B"
                  />
                </svg>
              </span>
            </h1>

            <p
              className="text-sm sm:text-base font-extrabold text-[#5D473A] tracking-wide pt-0.5"
              style={{ textShadow: '0 1px 10px rgba(255,249,238,0.95)' }}
            >
              Літери · Цифри · Подарунки · Історії
            </p>
          </header>

          <p
            className="text-base sm:text-xl font-bold text-[#3B281E] leading-snug sm:leading-relaxed max-w-md text-balance"
            style={{ textShadow: '0 1px 10px rgba(255,249,238,0.9)' }}
          >
            Запам’ятай літеру та число, збери смачний кошик і постукай у двері до лісового друга!
          </p>

          {/* Age / Difficulty Selector */}
          <div
            role="group"
            aria-label="Вибір рівня складності"
            className="flex items-center gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-[#FFF9EE]/95 border-2 border-[#3B281E]/20 shadow-sm"
          >
            <button
              type="button"
              onClick={() => onSelectDifficulty('toddler')}
              className={`px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl text-sm sm:text-base font-extrabold transition-all whitespace-nowrap cursor-pointer ${
                difficulty === 'toddler'
                  ? 'bg-[#2D6A4F] text-white shadow-sm'
                  : 'text-[#3B281E] hover:bg-[#EFE6D2]'
              }`}
            >
              Малюки 3+ (1–5)
            </button>
            <button
              type="button"
              onClick={() => onSelectDifficulty('explorer')}
              className={`px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl text-sm sm:text-base font-extrabold transition-all whitespace-nowrap cursor-pointer ${
                difficulty === 'explorer'
                  ? 'bg-[#2D6A4F] text-white shadow-sm'
                  : 'text-[#3B281E] hover:bg-[#EFE6D2]'
              }`}
            >
              Допитливі 4+ (1–10)
            </button>
          </div>

          {/* Primary & Secondary Actions (<= 3 actions) */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-0.5">
            <button
              type="button"
              data-start="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onStartGame();
              }}
              className="flex items-center gap-2.5 sm:gap-3 px-6 py-3 sm:px-8 sm:py-4 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-xl sm:text-2xl shadow-md border-b-4 border-[#1B4332] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-current" />
              <span>{visitsCompleted > 0 ? 'Продовжити гру!' : 'Грати!'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenAlphabet}
              className="flex items-center gap-2 sm:gap-2.5 px-5 py-3 sm:px-6 sm:py-4 rounded-2xl bg-[#FFF9EE] hover:bg-white text-[#3B281E] font-extrabold text-base sm:text-lg border-2 border-[#3B281E]/25 shadow-sm transition-transform hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-[#D95D39]" />
              <span>Весела Абетка</span>
            </button>
          </div>
        </div>
      </main>

      {/* Clean single-line bottom hint */}
      <footer className="relative z-10 px-6 sm:px-12 lg:px-16 pb-3 sm:pb-5">
        <p
          className="text-xs sm:text-sm font-bold text-[#5D473A]"
          style={{ textShadow: '0 1px 10px rgba(255,249,238,0.95)' }}
        >
          {showKeyboardHint
            ? 'Enter або Пробіл — Грати · Esc — Пауза · Натискай на звірят і хатинки'
            : 'Натискай на звірят і хатинки'}
        </p>
      </footer>
    </div>
  );
}
