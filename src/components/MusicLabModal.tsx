import React from 'react';
import { Clock, Mic, Music, Square, Volume2, X } from 'lucide-react';
import { RecentMusicEntry } from '../utils/audioSettings';
import {
  MUSIC_CATEGORIES,
  MUSIC_SAMPLES,
  MusicSampleDef,
  musicPreviewEngine,
} from '../utils/musicPreviewSynth';
import { TtsReviewPanel } from './TtsReviewPanel';

interface MusicLabModalProps {
  onClose: () => void;
}

function formatTimeShort(timestamp: number): string {
  try {
    return new Date(timestamp).toLocaleTimeString('uk-UA', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return '';
  }
}

export function MusicLabModal({ onClose }: MusicLabModalProps) {
  const [activeTab, setActiveTab] = React.useState<'music' | 'voices'>('music');
  const [playingKey, setPlayingKey] = React.useState<string | null>(null);
  const [progress, setProgress] = React.useState<number>(0);
  const [recentEntries, setRecentEntries] = React.useState<RecentMusicEntry[]>(() =>
    musicPreviewEngine.getRecentMusic()
  );
  const [voiceStopSignal, setVoiceStopSignal] = React.useState<number>(0);
  const rafRef = React.useRef<number | null>(null);
  const startTimeRef = React.useRef<number>(0);
  const durationMsRef = React.useRef<number>(0);

  React.useEffect(() => {
    setRecentEntries(musicPreviewEngine.getRecentMusic());
    return musicPreviewEngine.subscribeRecentMusic((entries) => {
      setRecentEntries(entries);
    });
  }, []);

  const stopMusicOnly = React.useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    musicPreviewEngine.stop();
    setPlayingKey(null);
    setProgress(0);
  }, []);

  const stopPlayback = React.useCallback(() => {
    stopMusicOnly();
    setVoiceStopSignal((n) => n + 1);
  }, [stopMusicOnly]);

  React.useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      musicPreviewEngine.stop();
    };
  }, []);

  const handlePlay = (sample: MusicSampleDef, keyOverride?: string) => {
    const targetKey = keyOverride ?? sample.id;
    if (playingKey === targetKey) {
      stopPlayback();
      return;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    setPlayingKey(targetKey);
    setProgress(0);
    startTimeRef.current = performance.now();
    durationMsRef.current = sample.durationSec * 1000;

    const isLoopable = Boolean(sample.loopable);
    const tick = () => {
      const elapsed = performance.now() - startTimeRef.current;
      const dur = Math.max(1, durationMsRef.current);
      if (isLoopable) {
        setProgress(((elapsed % dur) / dur) * 100);
        rafRef.current = requestAnimationFrame(tick);
      } else {
        const pct = Math.min(100, (elapsed / dur) * 100);
        setProgress(pct);
        if (pct < 100) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
        }
      }
    };
    rafRef.current = requestAnimationFrame(tick);

    musicPreviewEngine.playSample(sample.id, () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      setPlayingKey(null);
      setProgress(0);
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Приклади музичних мініатюр"
      className="fixed inset-0 z-50 flex flex-col bg-[#FBF6E8] text-[#3B281E]"
    >
      {/* Header */}
      <header className="shrink-0 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4 bg-[#FFF9EE] border-b-2 border-[#3B281E]/15 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-[#2D6A4F] text-white flex items-center justify-center shrink-0">
            {activeTab === 'voices' ? <Mic className="w-5 h-5" /> : <Music className="w-5 h-5" />}
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-xl sm:text-2xl font-bold leading-tight truncate">
              {activeTab === 'voices'
                ? 'Озвучка гри (Остап)'
                : 'Приклади синтезованої музики'}
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-[#6B5445] truncate">
              {activeTab === 'voices'
                ? 'Послідовний перегляд усіх фраз — позначайте місця для правки наголосів'
                : `Угорі — останні 5 мініатюр із гри · Нижче — уся фонотека (${MUSIC_SAMPLES.length})`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex rounded-xl bg-[#F5EBD6] border border-[#3B281E]/15 p-1 gap-1">
            <button
              type="button"
              data-testid="music-lab-tab-music"
              onClick={() => {
                stopPlayback();
                setActiveTab('music');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === 'music'
                  ? 'bg-[#2D6A4F] text-white shadow-xs'
                  : 'text-[#5B4536] hover:bg-white/60'
              }`}
            >
              Музика
            </button>
            <button
              type="button"
              data-testid="music-lab-tab-voices"
              onClick={() => {
                stopPlayback();
                setActiveTab('voices');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === 'voices'
                  ? 'bg-[#2D6A4F] text-white shadow-xs'
                  : 'text-[#5B4536] hover:bg-white/60'
              }`}
            >
              Озвучка
            </button>
          </div>

          {playingKey && (
            <button
              type="button"
              onClick={stopPlayback}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FCEEE9] hover:bg-[#F8DDD3] border-2 border-[#D95D39]/40 text-[#9B3418] font-bold text-sm cursor-pointer"
            >
              <Square className="w-4 h-4 fill-current" />
              <span className="hidden sm:inline">Зупинити</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              stopPlayback();
              onClose();
            }}
            aria-label="Закрити вікно музики"
            className="w-10 h-10 rounded-xl bg-white hover:bg-[#F5EBD6] border-2 border-[#3B281E]/20 flex items-center justify-center text-[#3B281E] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-10 py-5 sm:py-6">
        {activeTab === 'voices' ? (
          <TtsReviewPanel onBeforePlay={stopMusicOnly} stopSignal={voiceStopSignal} />
        ) : (
          <div className="max-w-5xl mx-auto flex flex-col gap-6 sm:gap-7 pb-6">
            {/* Last 5 played in game */}
            <section
              data-testid="recent-music-section"
              className="rounded-2xl bg-[#FFFDF6] border-2 border-[#E9961A]/35 p-4 sm:p-5 flex flex-col gap-3 shadow-xs"
            >
              <div className="flex items-center gap-2 border-b border-[#E9961A]/20 pb-2">
                <Clock className="w-5 h-5 text-[#9A5B0B] shrink-0" />
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#3B281E]">
                  Останні 5, що звучали у грі
                </h3>
              </div>

              {recentEntries.length === 0 ? (
                <p className="text-sm font-semibold text-[#6B5445] py-2">
                  Ще жодна мініатюра не звучала під час гри. Пограй трохи або відкрий історію — тут з’являться останні п’ять!
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                  {recentEntries.map((entry, idx) => {
                    const sample = MUSIC_SAMPLES.find((s) => s.id === entry.sampleId);
                    if (!sample) return null;
                    const entryKey = `recent-${idx}-${entry.playedAt}`;
                    const isActive = playingKey === entryKey;
                    return (
                      <button
                        key={entryKey}
                        type="button"
                        data-testid={`recent-music-item-${idx}`}
                        onClick={() => handlePlay(sample, entryKey)}
                        className={`relative overflow-hidden text-left p-3 rounded-xl border-2 transition-all cursor-pointer flex flex-col gap-1 ${
                          isActive
                            ? 'bg-[#EEF7EE] border-[#2D6A4F] shadow-sm'
                            : 'bg-[#FFF9EE] hover:bg-white border-[#3B281E]/16 hover:border-[#E9961A]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 text-[11px] font-black text-[#9A5B0B]">
                          <span>#{idx + 1}</span>
                          <span className="tabular-nums text-[#7A6454]">
                            {formatTimeShort(entry.playedAt)}
                          </span>
                        </div>
                        <span className="font-display font-bold text-sm leading-snug text-[#3B281E]">
                          {sample.title}
                        </span>
                        <span className="text-[11px] font-bold text-[#2D6A4F] leading-snug">
                          {entry.contextLabel}
                        </span>
                        <span className="text-[11px] font-semibold text-[#6B5445] mt-auto pt-1">
                          {isActive ? 'Грає…' : sample.instrumentsLabel}
                        </span>
                        {isActive && (
                          <div className="absolute inset-x-0 bottom-0 h-1 bg-[#2D6A4F]/15">
                            <div className="h-full bg-[#2D6A4F]" style={{ width: `${progress}%` }} />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Full Library */}
            {MUSIC_CATEGORIES.map((cat) => {
              const items = MUSIC_SAMPLES.filter((s) => s.category === cat.id);
              return (
                <section key={cat.id} className="flex flex-col gap-3">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#2D6A4F] border-b border-[#2D6A4F]/20 pb-1.5">
                    {cat.label}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {items.map((sample) => {
                      const isActive = playingKey === sample.id;
                      return (
                        <button
                          key={sample.id}
                          type="button"
                          data-testid={`music-sample-${sample.id}`}
                          onClick={() => handlePlay(sample)}
                          className={`relative overflow-hidden text-left p-3.5 sm:p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col gap-1.5 ${
                            isActive
                              ? 'bg-[#EEF7EE] border-[#2D6A4F] shadow-md -translate-y-0.5'
                              : 'bg-[#FFFDF8] hover:bg-white border-[#3B281E]/18 hover:border-[#E9961A] shadow-xs'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-display font-bold text-base sm:text-[1.02rem] leading-snug text-[#3B281E]">
                              {sample.title}
                            </span>
                            <span
                              className={`shrink-0 w-7 h-7 rounded-xl flex items-center justify-center ${
                                isActive
                                  ? 'bg-[#2D6A4F] text-white'
                                  : 'bg-[#F5EBD6] text-[#7A5622]'
                              }`}
                            >
                              {isActive ? (
                                <Volume2 className="w-4 h-4" />
                              ) : (
                                <Music className="w-3.5 h-3.5" />
                              )}
                            </span>
                          </div>

                          <p className="text-xs font-extrabold text-[#9A5B0B]">
                            {sample.instrumentsLabel}
                          </p>
                          <p className="text-xs font-medium text-[#6B5445] leading-snug flex-1">
                            {sample.moodNote}
                          </p>

                          <div className="flex items-center justify-between pt-1 text-[11px] font-bold text-[#7A6454]">
                            <span>
                              {sample.loopable ? '↻ ' : ''}
                              {sample.durationSec.toFixed(1).replace('.', ',')} с
                            </span>
                            <span>
                              {isActive
                                ? sample.loopable
                                  ? 'Грає по колу…'
                                  : 'Грає…'
                                : 'Слухати'}
                            </span>
                          </div>

                          {isActive && (
                            <div className="absolute inset-x-0 bottom-0 h-1 bg-[#2D6A4F]/15">
                              <div
                                className="h-full bg-[#2D6A4F]"
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
