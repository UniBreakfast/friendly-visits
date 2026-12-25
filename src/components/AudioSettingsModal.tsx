import React from 'react';
import { MessageCircle, Music, Play, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import {
  AudioSettings,
  SPEECH_RATE_OPTIONS,
  SpeechRate,
} from '../utils/audioSettings';
import { soundEngine } from '../utils/sound';

interface AudioSettingsModalProps {
  settings: AudioSettings;
  onChange: (next: AudioSettings) => void;
  onClose: () => void;
}

export function AudioSettingsModal({
  settings,
  onChange,
  onClose,
}: AudioSettingsModalProps) {
  const handleToggleMusic = () => {
    const nextEnabled = !settings.musicEnabled;
    const next = { ...settings, musicEnabled: nextEnabled };
    onChange(next);
    if (next.sfxEnabled) soundEngine.playPop();
  };

  const handleToggleSfx = () => {
    const nextEnabled = !settings.sfxEnabled;
    const next = { ...settings, sfxEnabled: nextEnabled };
    onChange(next);
    if (nextEnabled) {
      // Play a pleasant soft marimba confirmation right after enabling
      window.setTimeout(() => soundEngine.playPop(), 30);
    }
  };

  const handleToggleSpeech = () => {
    const nextEnabled = !settings.speechEnabled;
    const next = { ...settings, speechEnabled: nextEnabled };
    onChange(next);
    if (next.sfxEnabled) soundEngine.playPop();
  };

  const handleSelectRate = (rate: SpeechRate) => {
    const next = { ...settings, speechRate: rate };
    onChange(next);
    if (next.sfxEnabled) soundEngine.playPop();
  };

  const handleTestSpeech = () => {
    if (!settings.speechEnabled) return;
    soundEngine.speakUk(['Привіт! Завітаймо у гості!']);
  };

  const allSilent = !settings.musicEnabled && !settings.sfxEnabled && !settings.speechEnabled;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="audio-settings-title"
      data-testid="audio-settings-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#3B281E]/55 p-3 sm:p-4"
    >
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-3xl bg-[#FFF9EE] border-4 border-[#3B281E] p-5 sm:p-6 shadow-xl animate-pop-celebrate flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#EEF6E6] border-2 border-[#2D6A4F]/25 flex items-center justify-center shrink-0">
              {allSilent ? (
                <VolumeX className="w-5 h-5 text-[#D95D39]" />
              ) : (
                <Volume2 className="w-5 h-5 text-[#2D6A4F]" />
              )}
            </div>
            <h2
              id="audio-settings-title"
              className="font-display text-2xl font-bold text-[#3B281E] truncate"
            >
              Налаштування звуку
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрити налаштування звуку"
            className="w-10 h-10 shrink-0 rounded-xl bg-white hover:bg-[#F5EBD6] border-2 border-[#3B281E]/20 flex items-center justify-center text-[#3B281E] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Music & Sound Effects toggles */}
        <div className="flex flex-col gap-2.5">
          <span className="text-sm font-extrabold text-[#5D473A]">Звуковий супровід</span>

          <button
            type="button"
            data-testid="toggle-music-btn"
            aria-pressed={settings.musicEnabled}
            onClick={handleToggleMusic}
            className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border-2 transition-colors cursor-pointer text-left ${
              settings.musicEnabled
                ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#1B4332]'
                : 'bg-white border-[#3B281E]/18 text-[#5D473A] hover:bg-[#F7EFE0]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <Music
                className={`w-5 h-5 shrink-0 ${
                  settings.musicEnabled ? 'text-[#2D6A4F]' : 'text-[#8C7768]'
                }`}
              />
              <div className="min-w-0">
                <div className="font-extrabold text-base leading-tight">Музичні мініатюри</div>
                <div className="text-xs font-semibold text-[#6E5849]">
                  Короткі мелодії на гітарі, арфі, маримбі
                </div>
              </div>
            </div>
            <span
              className={`shrink-0 px-2.5 py-1 rounded-xl text-xs font-black ${
                settings.musicEnabled
                  ? 'bg-[#2D6A4F] text-white'
                  : 'bg-[#EFE6D2] text-[#6E5849]'
              }`}
            >
              {settings.musicEnabled ? 'Увімк.' : 'Вимк.'}
            </span>
          </button>

          <button
            type="button"
            data-testid="toggle-sfx-btn"
            aria-pressed={settings.sfxEnabled}
            onClick={handleToggleSfx}
            className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border-2 transition-colors cursor-pointer text-left ${
              settings.sfxEnabled
                ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#1B4332]'
                : 'bg-white border-[#3B281E]/18 text-[#5D473A] hover:bg-[#F7EFE0]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <Sparkles
                className={`w-5 h-5 shrink-0 ${
                  settings.sfxEnabled ? 'text-[#2D6A4F]' : 'text-[#8C7768]'
                }`}
              />
              <div className="min-w-0">
                <div className="font-extrabold text-base leading-tight">Звуки дій</div>
                <div className="text-xs font-semibold text-[#6E5849]">
                  Стук у двері, сторінки, натискання та маримба
                </div>
              </div>
            </div>
            <span
              className={`shrink-0 px-2.5 py-1 rounded-xl text-xs font-black ${
                settings.sfxEnabled
                  ? 'bg-[#2D6A4F] text-white'
                  : 'bg-[#EFE6D2] text-[#6E5849]'
              }`}
            >
              {settings.sfxEnabled ? 'Увімк.' : 'Вимк.'}
            </span>
          </button>
        </div>

        {/* Speech toggle */}
        <div className="flex flex-col gap-2.5 pt-1 border-t border-[#3B281E]/12">
          <span className="text-sm font-extrabold text-[#5D473A]">Озвучення тексту</span>

          <button
            type="button"
            data-testid="toggle-speech-btn"
            aria-pressed={settings.speechEnabled}
            onClick={handleToggleSpeech}
            className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border-2 transition-colors cursor-pointer text-left ${
              settings.speechEnabled
                ? 'bg-[#EEF6E6] border-[#2D6A4F] text-[#1B4332]'
                : 'bg-white border-[#3B281E]/18 text-[#5D473A] hover:bg-[#F7EFE0]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <MessageCircle
                className={`w-5 h-5 shrink-0 ${
                  settings.speechEnabled ? 'text-[#2D6A4F]' : 'text-[#8C7768]'
                }`}
              />
              <div className="min-w-0">
                <div className="font-extrabold text-base leading-tight">Проговорювання</div>
                <div className="text-xs font-semibold text-[#6E5849]">
                  Літери, слова, підказки та числа голосом
                </div>
              </div>
            </div>
            <span
              className={`shrink-0 px-2.5 py-1 rounded-xl text-xs font-black ${
                settings.speechEnabled
                  ? 'bg-[#2D6A4F] text-white'
                  : 'bg-[#EFE6D2] text-[#6E5849]'
              }`}
            >
              {settings.speechEnabled ? 'Увімк.' : 'Вимк.'}
            </span>
          </button>
        </div>

        {/* Speech rate selector */}
        <div
          className={`flex flex-col gap-2 transition-opacity ${
            settings.speechEnabled ? 'opacity-100' : 'opacity-50'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-extrabold text-[#5D473A]">
              Швидкість мовлення:{' '}
              <span className="tabular-nums text-[#2D6A4F]">
                {settings.speechRate.toFixed(1)}
              </span>
            </span>

            <button
              type="button"
              disabled={!settings.speechEnabled}
              onClick={handleTestSpeech}
              data-testid="test-speech-btn"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white hover:bg-[#F5EBD6] border border-[#3B281E]/20 text-xs font-extrabold text-[#3B281E] cursor-pointer disabled:cursor-not-allowed"
            >
              <Play className="w-3.5 h-3.5 fill-current text-[#2D6A4F]" />
              <span>Послухати</span>
            </button>
          </div>

          <div
            role="group"
            aria-label="Швидкість мовлення"
            data-testid="speech-rate-selector"
            className="grid grid-cols-7 gap-1 p-1 rounded-2xl bg-[#EFE6D2]"
          >
            {SPEECH_RATE_OPTIONS.map((rate) => {
              const isSelected = settings.speechRate === rate;
              return (
                <button
                  key={rate}
                  type="button"
                  data-speech-rate={rate.toFixed(1)}
                  aria-pressed={isSelected}
                  disabled={!settings.speechEnabled}
                  onClick={() => handleSelectRate(rate)}
                  className={`py-2 rounded-xl text-xs sm:text-sm font-extrabold tabular-nums transition-colors cursor-pointer disabled:cursor-not-allowed ${
                    isSelected
                      ? 'bg-[#2D6A4F] text-white shadow-xs'
                      : 'text-[#3B281E] hover:bg-white/70'
                  }`}
                >
                  {rate.toFixed(1)}
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between px-1 text-[11px] font-bold text-[#7A6454]">
            <span>Повільніше</span>
            <span>Швидше</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-lg border-b-4 border-[#1B4332] cursor-pointer"
        >
          Готово
        </button>
      </div>
    </div>
  );
}
