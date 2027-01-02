import React from 'react';
import {
  Check,
  Circle,
  CopyPlus,
  Eraser,
  Layers,
  Minus,
  Music,
  Play,
  Plus,
  RotateCcw,
  Save,
  Shuffle,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ALL_MUSIC_ROOM_PRESETS,
  MAX_STEPS,
  MUSIC_ROOM_LONG_PRESETS,
  MUSIC_ROOM_PRESETS,
  ROOM_INSTRUMENTS,
  ROOM_INSTRUMENT_MAP,
  ROOM_SCALES,
  RoomComposition,
  RoomInstrumentId,
  ScaleId,
  buildScaleNotes,
  cloneComposition,
  createTrackId,
  getScaleNoteForInstrument,
  loadSavedCompositions,
  noteToSolfegeUk,
  randomizeComposition,
  saveCompositions,
  setStepNote,
  toggleStepNote,
} from '../game/musicRoom';
import { musicRoomAudio } from '../utils/musicRoomAudio';
import { soundEngine } from '../utils/sound';

interface MusicRoomScreenProps {
  onClose: () => void;
  onSavedCountChange?: (count: number) => void;
}

function getShortCellLabel(instrument: RoomInstrumentId, notes: string[]): string {
  if (notes.length === 0) return '';
  if (instrument === 'shaker') return 'шш';
  if (instrument === 'wooddrum') {
    const isHigh = notes.some((n) => n.startsWith('G') || n.startsWith('A') || n.startsWith('E'));
    return isHigh ? 'ток' : 'бум';
  }
  const base = noteToSolfegeUk(notes[0]);
  return notes.length > 1 ? `${base}+${notes.length - 1}` : base;
}

function getOctaveFromNote(note: string, fallback: number): number {
  const m = /(-?\d)$/.exec(note);
  if (!m) return fallback;
  const n = Number(m[1]);
  return Number.isFinite(n) ? Math.max(2, Math.min(6, n)) : fallback;
}

function noteOctaveLabel(note: string): string {
  const m = /(-?\d)$/.exec(note);
  return m ? m[1] : '';
}

export function MusicRoomScreen({ onClose, onSavedCountChange }: MusicRoomScreenProps) {
  const [composition, setComposition] = React.useState<RoomComposition>(() =>
    cloneComposition(MUSIC_ROOM_PRESETS[0])
  );
  const [savedItems, setSavedItems] = React.useState<RoomComposition[]>(() =>
    loadSavedCompositions()
  );
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [isRecording, setIsRecording] = React.useState(false);
  const [chordMode, setChordMode] = React.useState(false);
  const [currentStep, setCurrentStep] = React.useState(-1);
  const [selectedTrackId, setSelectedTrackId] = React.useState<string>(
    () => MUSIC_ROOM_PRESETS[0].tracks[0].id
  );
  const [activeNotesByTrack, setActiveNotesByTrack] = React.useState<Record<string, string>>({});
  const [keyboardOctave, setKeyboardOctave] = React.useState<number>(
    () => ROOM_INSTRUMENT_MAP[MUSIC_ROOM_PRESETS[0].tracks[0].instrument].defaultOctave
  );
  const [showAddTrack, setShowAddTrack] = React.useState(false);
  const [showSaveBar, setShowSaveBar] = React.useState(false);
  const [saveTitle, setSaveTitle] = React.useState('');
  const [saveNotice, setSaveNotice] = React.useState<string | null>(null);
  const [pressedKey, setPressedKey] = React.useState<string | null>(null);
  const [libraryFilter, setLibraryFilter] = React.useState<'presets' | 'long' | 'saved'>('presets');
  const [windowIndex, setWindowIndex] = React.useState(0);
  const [followPlayhead, setFollowPlayhead] = React.useState(true);

  const compositionRef = React.useRef(composition);
  compositionRef.current = composition;
  const currentStepRef = React.useRef(currentStep);
  currentStepRef.current = currentStep;
  const pressedTimerRef = React.useRef<number | null>(null);
  const noticeTimerRef = React.useRef<number | null>(null);
  const saveInputRef = React.useRef<HTMLInputElement | null>(null);

  const selectedTrack =
    composition.tracks.find((t) => t.id === selectedTrackId) ?? composition.tracks[0];
  const selectedMeta = ROOM_INSTRUMENT_MAP[selectedTrack.instrument];

  const flashNotice = React.useCallback((text: string) => {
    setSaveNotice(text);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setSaveNotice(null);
      noticeTimerRef.current = null;
    }, 2400);
  }, []);

  React.useEffect(() => {
    if (showSaveBar) {
      window.setTimeout(() => saveInputRef.current?.focus(), 20);
    }
  }, [showSaveBar]);

  // Keep selected track valid when tracks change
  React.useEffect(() => {
    if (!composition.tracks.some((t) => t.id === selectedTrackId) && composition.tracks[0]) {
      const next = composition.tracks[0];
      setSelectedTrackId(next.id);
      setKeyboardOctave(ROOM_INSTRUMENT_MAP[next.instrument].defaultOctave);
    }
  }, [composition.tracks, selectedTrackId]);

  // Stop audio loop on unmount
  React.useEffect(() => {
    return () => {
      musicRoomAudio.stopLoop();
      if (pressedTimerRef.current !== null) window.clearTimeout(pressedTimerRef.current);
      if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const handleClose = React.useCallback(() => {
    musicRoomAudio.stopLoop();
    soundEngine.playPop();
    onClose();
  }, [onClose]);

  const togglePlay = React.useCallback(() => {
    if (isPlaying) {
      musicRoomAudio.stopLoop();
      setIsPlaying(false);
      setIsRecording(false);
      setCurrentStep(-1);
    } else {
      setIsPlaying(true);
      musicRoomAudio.startLoop(
        () => compositionRef.current,
        (step) => {
          currentStepRef.current = step;
          setCurrentStep(step);
        }
      );
    }
  }, [isPlaying]);

  // Keyboard shortcuts: Space toggles loop, Escape closes sub-bars then screen
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
      if (e.key === 'Escape') {
        if (showSaveBar) {
          e.stopPropagation();
          setShowSaveBar(false);
          return;
        }
        if (showAddTrack) {
          e.stopPropagation();
          setShowAddTrack(false);
          return;
        }
        e.stopPropagation();
        handleClose();
        return;
      }
      if (e.key === ' ' && !isTyping) {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [showSaveBar, showAddTrack, handleClose, togglePlay]);

  const keyboardNotes = React.useMemo(() => {
    if (selectedMeta.percussive) {
      return getScaleNoteForInstrument(selectedTrack.instrument, composition.scaleId);
    }
    return buildScaleNotes(composition.scaleId, keyboardOctave, 8);
  }, [selectedMeta.percussive, selectedTrack.instrument, composition.scaleId, keyboardOctave]);

  const getActiveNoteForTrack = React.useCallback(
    (trackId: string, instrument: RoomInstrumentId): string => {
      const stored = activeNotesByTrack[trackId];
      if (stored) return stored;
      const meta = ROOM_INSTRUMENT_MAP[instrument];
      if (meta.percussive) return meta.defaultNote;
      const notes = buildScaleNotes(composition.scaleId, meta.defaultOctave, 8);
      return notes[0] ?? meta.defaultNote;
    },
    [activeNotesByTrack, composition.scaleId]
  );

  const activeNoteForSelected = getActiveNoteForTrack(selectedTrack.id, selectedTrack.instrument);

  const handleSelectTrack = (trackId: string) => {
    const tr = composition.tracks.find((t) => t.id === trackId);
    if (!tr) return;
    setSelectedTrackId(tr.id);
    const storedNote = activeNotesByTrack[tr.id];
    const meta = ROOM_INSTRUMENT_MAP[tr.instrument];
    if (!meta.percussive) {
      setKeyboardOctave(getOctaveFromNote(storedNote ?? meta.defaultNote, meta.defaultOctave));
    }
  };

  const handleLoadComposition = (item: RoomComposition) => {
    soundEngine.playPop();
    const cloned = cloneComposition(item);
    setComposition(cloned);
    setActiveNotesByTrack({});
    setWindowIndex(0);
    setFollowPlayhead(true);
    const first = cloned.tracks[0];
    if (first) {
      setSelectedTrackId(first.id);
      setKeyboardOctave(ROOM_INSTRUMENT_MAP[first.instrument].defaultOctave);
    }
    setShowAddTrack(false);
    setShowSaveBar(false);
  };

  const handleScaleChange = (scaleId: ScaleId) => {
    setComposition((prev) => ({ ...prev, scaleId }));
    setActiveNotesByTrack({});
  };

  const handleStepCountChange = (stepCount: number) => {
    setComposition((prev) => ({ ...prev, stepCount }));
    setWindowIndex(0);
  };

  const handleBpmChange = (bpm: number) => {
    setComposition((prev) => ({ ...prev, bpm: Math.max(60, Math.min(160, bpm)) }));
  };

  const handleToggleStep = (trackId: string, stepIdx: number, shiftKey: boolean) => {
    const tr = composition.tracks.find((t) => t.id === trackId);
    if (!tr) return;
    handleSelectTrack(trackId);
    const note = getActiveNoteForTrack(trackId, tr.instrument);
    const mode = shiftKey || chordMode ? 'toggle_note' : 'toggle_cell';
    const prevCell = tr.steps[stepIdx] ?? [];
    const nextSteps = toggleStepNote(tr.steps, stepIdx, note, mode);
    const nextCell = nextSteps[stepIdx] ?? [];
    const addedSomething =
      nextCell.length > prevCell.length || (nextCell.length > 0 && prevCell.length === 0);

    setComposition((prev) => ({
      ...prev,
      tracks: prev.tracks.map((t) => (t.id === trackId ? { ...t, steps: nextSteps } : t)),
    }));

    if (addedSomething && !tr.muted && !isPlaying) {
      musicRoomAudio.playPreview(tr.instrument, note, tr.volume);
    }
  };

  const handleToggleMute = (trackId: string) => {
    setComposition((prev) => ({
      ...prev,
      tracks: prev.tracks.map((t) => (t.id === trackId ? { ...t, muted: !t.muted } : t)),
    }));
  };

  const handleTrackVolume = (trackId: string, volume: number) => {
    setComposition((prev) => ({
      ...prev,
      tracks: prev.tracks.map((t) =>
        t.id === trackId ? { ...t, volume: Math.max(0.1, Math.min(1, volume)) } : t
      ),
    }));
  };

  const handleClearTrack = (trackId: string) => {
    soundEngine.playPop();
    setComposition((prev) => ({
      ...prev,
      tracks: prev.tracks.map((t) =>
        t.id === trackId ? { ...t, steps: Array.from({ length: MAX_STEPS }, () => []) } : t
      ),
    }));
  };

  const handleRemoveTrack = (trackId: string) => {
    if (composition.tracks.length <= 1) return;
    soundEngine.playPop();
    setComposition((prev) => ({
      ...prev,
      tracks: prev.tracks.filter((t) => t.id !== trackId),
    }));
  };

  const handleAddTrack = (instrument: RoomInstrumentId) => {
    soundEngine.playPop();
    const meta = ROOM_INSTRUMENT_MAP[instrument];
    const id = createTrackId(instrument);
    const newTrack = {
      id,
      instrument,
      muted: false,
      volume: meta.defaultVolume,
      steps: Array.from({ length: MAX_STEPS }, () => [] as string[]),
    };
    setComposition((prev) => ({
      ...prev,
      tracks: [...prev.tracks, newTrack],
    }));
    setSelectedTrackId(id);
    if (!meta.percussive) {
      setKeyboardOctave(meta.defaultOctave);
    }
    setShowAddTrack(false);
    musicRoomAudio.playPreview(instrument, meta.defaultNote, meta.defaultVolume);
  };

  const handleRandomize = () => {
    soundEngine.playPop();
    setComposition((prev) => randomizeComposition(prev));
    flashNotice('Створено нову мелодію');
  };

  const handleClearAll = () => {
    soundEngine.playPop();
    setComposition((prev) => ({
      ...prev,
      tracks: prev.tracks.map((t) => ({
        ...t,
        steps: Array.from({ length: MAX_STEPS }, () => []),
      })),
    }));
  };

  const handleOpenSaveBar = () => {
    const isPreset = ALL_MUSIC_ROOM_PRESETS.some((p) => p.id === composition.id);
    setSaveTitle(isPreset ? `${composition.title} (мій варіант)` : composition.title);
    setShowSaveBar(true);
    setShowAddTrack(false);
  };

  const handleConfirmSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = saveTitle.trim() || 'Моя мелодія';
    const isExistingSaved = savedItems.some((s) => s.id === composition.id);
    const nextComp: RoomComposition = {
      ...cloneComposition(composition),
      id: isExistingSaved ? composition.id : `custom-${Date.now().toString(36)}`,
      title: trimmed,
      subtitle: `${composition.tracks.length} дор. · ${composition.bpm} BPM`,
      updatedAt: Date.now(),
    };
    const nextList = isExistingSaved
      ? savedItems.map((s) => (s.id === nextComp.id ? nextComp : s))
      : [nextComp, ...savedItems];
    setSavedItems(nextList);
    saveCompositions(nextList);
    onSavedCountChange?.(nextList.length);
    setComposition(nextComp);
    setShowSaveBar(false);
    setLibraryFilter('saved');
    soundEngine.playPop();
    flashNotice(`Збережено «${trimmed}»`);
  };

  const handleDeleteSaved = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    soundEngine.playPop();
    const nextList = savedItems.filter((item) => item.id !== id);
    setSavedItems(nextList);
    saveCompositions(nextList);
    onSavedCountChange?.(nextList.length);
    flashNotice('Мелодію видалено');
  };

  const handlePressKey = (note: string) => {
    setActiveNotesByTrack((prev) => ({ ...prev, [selectedTrack.id]: note }));
    setPressedKey(note);
    if (pressedTimerRef.current !== null) window.clearTimeout(pressedTimerRef.current);
    pressedTimerRef.current = window.setTimeout(() => setPressedKey(null), 160);

    musicRoomAudio.playPreview(selectedTrack.instrument, note, selectedTrack.volume);

    if (isRecording && isPlaying && currentStepRef.current >= 0) {
      const targetStep = currentStepRef.current % compositionRef.current.stepCount;
      setComposition((prev) => ({
        ...prev,
        tracks: prev.tracks.map((t) =>
          t.id === selectedTrack.id ? { ...t, steps: setStepNote(t.steps, targetStep, note) } : t
        ),
      }));
    }
  };

  const stepsPerBar: 6 | 8 = composition.stepsPerBar === 6 ? 6 : 8;
  const windowSize = stepsPerBar * 2;
  const totalBars = Math.max(1, Math.ceil(composition.stepCount / stepsPerBar));
  const windowCount = Math.max(1, Math.ceil(composition.stepCount / windowSize));
  const safeWindowIndex = Math.min(windowIndex, windowCount - 1);
  const windowStart = safeWindowIndex * windowSize;
  const windowEnd = Math.min(composition.stepCount, windowStart + windowSize);
  const visibleStepIndices = React.useMemo(
    () => Array.from({ length: Math.max(0, windowEnd - windowStart) }, (_, i) => windowStart + i),
    [windowStart, windowEnd]
  );

  // Auto-follow playhead across 2-bar windows for long melodies
  React.useEffect(() => {
    if (!isPlaying || !followPlayhead || currentStep < 0 || windowCount <= 1) return;
    const playheadWindow = Math.floor(currentStep / windowSize);
    if (playheadWindow !== windowIndex && playheadWindow < windowCount) {
      setWindowIndex(playheadWindow);
    }
  }, [isPlaying, followPlayhead, currentStep, windowSize, windowCount, windowIndex]);

  const durationEstimateSec = React.useMemo(() => {
    const secPerStep = 60 / Math.max(60, Math.min(160, composition.bpm)) / 2;
    return Math.round(composition.stepCount * secPerStep);
  }, [composition.stepCount, composition.bpm]);

  const isSelectedPreset = ALL_MUSIC_ROOM_PRESETS.some((p) => p.id === composition.id);
  const beatStep = stepsPerBar === 6 ? 2 : 4;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Музична кімната"
      data-testid="music-room-screen"
      className="fixed inset-0 z-50 flex flex-col bg-[#FBF6E8] text-[#3B281E] overflow-hidden"
    >
      {/* Top Header & Transport */}
      <header className="shrink-0 bg-[#FFF9EE] border-b-2 border-[#3B281E]/15 px-3 sm:px-5 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2.5 sm:gap-4">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Повернутися на галявину"
            data-testid="music-room-close-btn"
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#F4EBD7] hover:bg-[#EBDDC0] border-2 border-[#3B281E]/20 flex items-center justify-center shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9C4234]"
          >
            <X className="w-5 h-5 text-[#3B281E]" />
          </button>
          <div className="w-10 h-10 rounded-2xl bg-[#FBEAE6] border-2 border-[#CC6E5E]/60 hidden sm:flex items-center justify-center shrink-0">
            <Music className="w-5 h-5 text-[#9C4234]" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-lg sm:text-2xl font-bold leading-tight truncate text-[#3B281E]">
              Музична кімната
            </h1>
            <p className="text-xs font-bold text-[#6E5849] truncate">
              {composition.title}
              {saveNotice ? (
                <span className="text-[#2D6A4F]"> · {saveNotice}</span>
              ) : (
                <span>
                  {' '}
                  · {composition.tracks.length} дор. · {totalBars} такт. · ~{durationEstimateSec} с
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Play / Stop Loop */}
          <button
            type="button"
            data-testid="music-room-play-btn"
            onClick={togglePlay}
            className={`min-h-[42px] px-4 sm:px-5 rounded-2xl font-display font-bold text-sm sm:text-base flex items-center gap-2 border-b-3 shadow-sm cursor-pointer whitespace-nowrap shrink-0 transition-all active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] ${
              isPlaying
                ? 'bg-[#9C4234] hover:bg-[#84362A] text-white border-[#6B2A20]'
                : 'bg-[#2D6A4F] hover:bg-[#23563F] text-white border-[#1B4332]'
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="w-4 h-4 fill-current" />
                <span>Стоп</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Грати по колу</span>
              </>
            )}
          </button>

          {/* Live Record */}
          <button
            type="button"
            data-testid="music-room-record-btn"
            onClick={() => {
              if (!isPlaying) {
                setIsPlaying(true);
                setIsRecording(true);
                musicRoomAudio.startLoop(
                  () => compositionRef.current,
                  (step) => {
                    currentStepRef.current = step;
                    setCurrentStep(step);
                  }
                );
              } else {
                setIsRecording((r) => !r);
              }
            }}
            aria-pressed={isRecording}
            title="Натискайте клавіші знизу під час відтворення, щоб записати ноти"
            className={`min-h-[42px] px-3.5 rounded-2xl font-extrabold text-sm flex items-center gap-1.5 border-2 cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9C4234] ${
              isRecording
                ? 'bg-[#C2412D] border-[#962D1C] text-white'
                : 'bg-white border-[#3B281E]/20 text-[#3B281E] hover:bg-[#FBEAE6]'
            }`}
          >
            <Circle className={`w-3.5 h-3.5 ${isRecording ? 'fill-white animate-pulse' : 'fill-[#C2412D] text-[#C2412D]'}`} />
            <span>Запис</span>
          </button>

          {/* BPM Slider */}
          <label className="hidden md:flex items-center gap-2 bg-[#F4EBD7] border-2 border-[#3B281E]/15 rounded-2xl px-3 min-h-[42px] shrink-0">
            <span className="text-xs font-extrabold text-[#6E5849] whitespace-nowrap">Темп</span>
            <input
              type="range"
              min={60}
              max={160}
              step={2}
              value={composition.bpm}
              onChange={(e) => handleBpmChange(Number(e.target.value))}
              aria-label="Темп мелодії"
              className="w-20 accent-[#9C4234] cursor-pointer"
            />
            <span className="text-xs font-extrabold text-[#3B281E] tabular-nums w-8 text-right">
              {composition.bpm}
            </span>
          </label>

          {/* Step count selector */}
          <div className="flex items-center bg-[#F4EBD7] border-2 border-[#3B281E]/15 rounded-2xl p-0.5 shrink-0">
            {(composition.stepCount > 16
              ? ([16, 32, composition.stepCount].filter((v, i, arr) => arr.indexOf(v) === i).sort((a, b) => a - b))
              : ([8, 16, 32] as number[])
            ).map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => handleStepCountChange(cnt)}
                aria-pressed={composition.stepCount === cnt}
                className={`min-h-[36px] px-2.5 sm:px-3 rounded-xl text-xs font-extrabold tabular-nums cursor-pointer whitespace-nowrap transition-colors ${
                  composition.stepCount === cnt
                    ? 'bg-white text-[#3B281E] shadow-xs'
                    : 'text-[#6E5849] hover:text-[#3B281E]'
                }`}
              >
                {cnt}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Preset Library & Action Toolbar */}
      <section
        aria-label="Бібліотека мелодій та інструменти"
        className="shrink-0 bg-[#F4EBD7]/85 border-b border-[#3B281E]/15 px-3 sm:px-5 py-2 flex flex-col gap-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Library Switch + Actions */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <div className="flex items-center bg-[#EBDDC0]/80 rounded-xl p-0.5 border border-[#3B281E]/15">
              <button
                type="button"
                data-testid="music-room-tab-presets"
                onClick={() => setLibraryFilter('presets')}
                className={`min-h-[32px] px-3 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                  libraryFilter === 'presets'
                    ? 'bg-[#FFF9EE] text-[#3B281E] shadow-xs'
                    : 'text-[#6E5849] hover:text-[#3B281E]'
                }`}
              >
                Із гри ({MUSIC_ROOM_PRESETS.length})
              </button>
              <button
                type="button"
                data-testid="music-room-tab-long"
                onClick={() => setLibraryFilter('long')}
                className={`min-h-[32px] px-3 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                  libraryFilter === 'long'
                    ? 'bg-[#FFF9EE] text-[#3B281E] shadow-xs'
                    : 'text-[#6E5849] hover:text-[#3B281E]'
                }`}
              >
                Довгі ({MUSIC_ROOM_LONG_PRESETS.length})
              </button>
              <button
                type="button"
                data-testid="music-room-tab-saved"
                onClick={() => setLibraryFilter('saved')}
                className={`min-h-[32px] px-3 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                  libraryFilter === 'saved'
                    ? 'bg-[#FFF9EE] text-[#3B281E] shadow-xs'
                    : 'text-[#6E5849] hover:text-[#3B281E]'
                }`}
              >
                Мої ({savedItems.length})
              </button>
            </div>

            <select
              value={composition.scaleId}
              onChange={(e) => handleScaleChange(e.target.value as ScaleId)}
              aria-label="Лад або гама"
              className="min-h-[34px] rounded-xl bg-[#FFF9EE] border border-[#3B281E]/20 px-2.5 text-xs font-extrabold text-[#3B281E] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9C4234]"
            >
              {ROOM_SCALES.map((sc) => (
                <option key={sc.id} value={sc.id}>
                  {sc.label}
                </option>
              ))}
            </select>

            <label className="flex md:hidden items-center gap-1.5 bg-[#FFF9EE] border border-[#3B281E]/20 rounded-xl px-2.5 min-h-[34px]">
              <input
                type="range"
                min={60}
                max={160}
                step={2}
                value={composition.bpm}
                onChange={(e) => handleBpmChange(Number(e.target.value))}
                aria-label="Темп мелодії"
                className="w-14 accent-[#9C4234] cursor-pointer"
              />
              <span className="text-[11px] font-extrabold tabular-nums w-7 text-right">
                {composition.bpm}
              </span>
            </label>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={handleRandomize}
              className="min-h-[34px] px-3 rounded-xl bg-[#FFF9EE] hover:bg-white border border-[#E9961A]/70 text-[#8F550B] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Придумати</span>
            </button>

            <button
              type="button"
              onClick={handleClearAll}
              className="min-h-[34px] px-3 rounded-xl bg-[#FFF9EE] hover:bg-white border border-[#3B281E]/20 text-[#5D473A] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Очистити</span>
            </button>

            <button
              type="button"
              data-testid="music-room-save-btn"
              onClick={handleOpenSaveBar}
              className="min-h-[34px] px-3 rounded-xl bg-[#2D6A4F] hover:bg-[#23563F] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSelectedPreset ? 'Зберегти копію' : 'Зберегти'}</span>
            </button>
          </div>
        </div>

        {/* Inline Save Form */}
        {showSaveBar && (
          <form
            onSubmit={handleConfirmSave}
            className="flex items-center gap-2 bg-[#FFF9EE] border-2 border-[#2D6A4F]/45 rounded-2xl px-3 py-2"
          >
            <input
              ref={saveInputRef}
              type="text"
              value={saveTitle}
              onChange={(e) => setSaveTitle(e.target.value)}
              maxLength={42}
              placeholder="Назва вашої мелодії…"
              aria-label="Назва мелодії"
              className="flex-1 min-w-0 bg-transparent text-sm font-bold text-[#3B281E] placeholder:text-[#8E7A6A] focus:outline-none"
            />
            <button
              type="submit"
              className="min-h-[34px] px-3 rounded-xl bg-[#2D6A4F] hover:bg-[#23563F] text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Готово</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSaveBar(false)}
              className="min-h-[34px] px-2.5 rounded-xl bg-[#F4EBD7] hover:bg-[#EBDDC0] text-[#5D473A] text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0"
            >
              Скасувати
            </button>
          </form>
        )}

        {/* Horizontal Melodies Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {libraryFilter === 'presets' || libraryFilter === 'long' ? (
            (libraryFilter === 'long' ? MUSIC_ROOM_LONG_PRESETS : MUSIC_ROOM_PRESETS).map((preset) => {
              const active = composition.id === preset.id;
              const bars = Math.max(1, Math.ceil(preset.stepCount / (preset.stepsPerBar === 6 ? 6 : 8)));
              const estSec = Math.round(preset.stepCount * (60 / preset.bpm / 2));
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`preset-${preset.id}`}
                  onClick={() => handleLoadComposition(preset)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border-2 text-left shrink-0 cursor-pointer transition-all whitespace-nowrap ${
                    active
                      ? 'bg-[#9C4234] border-[#783025] text-white shadow-xs'
                      : 'bg-[#FFF9EE] border-[#3B281E]/18 text-[#3B281E] hover:border-[#CC6E5E]'
                  }`}
                >
                  <span className="block text-xs font-extrabold leading-tight">{preset.title}</span>
                  <span
                    className={`block text-[10px] font-bold leading-tight tabular-nums ${
                      active ? 'text-[#FDEEE6]' : 'text-[#6E5849]'
                    }`}
                  >
                    {libraryFilter === 'long'
                      ? `${bars} такт. · ~${estSec} с · ${preset.stepsPerBar === 6 ? '3/4' : '4/4'}`
                      : `${preset.tracks.length} дор. · ${preset.bpm} BPM`}
                  </span>
                </button>
              );
            })
          ) : savedItems.length === 0 ? (
            <p className="text-xs font-bold text-[#6E5849] py-2 px-1">
              Тут з’являться ваші збережені мелодії. Створіть або змініть будь-яку мелодію й натисніть «Зберегти».
            </p>
          ) : (
            savedItems.map((item) => {
              const active = composition.id === item.id;
              return (
                <div
                  key={item.id}
                  className={`flex items-center rounded-xl border-2 shrink-0 overflow-hidden transition-all ${
                    active
                      ? 'bg-[#9C4234] border-[#783025] text-white shadow-xs'
                      : 'bg-[#FFF9EE] border-[#3B281E]/18 text-[#3B281E] hover:border-[#CC6E5E]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleLoadComposition(item)}
                    className="min-h-[38px] pl-3.5 pr-2 py-1.5 text-left cursor-pointer whitespace-nowrap"
                  >
                    <span className="block text-xs font-extrabold leading-tight">{item.title}</span>
                    <span
                      className={`block text-[10px] font-bold leading-tight tabular-nums ${
                        active ? 'text-[#FDEEE6]' : 'text-[#6E5849]'
                      }`}
                    >
                      {item.tracks.length} дор. · {item.bpm} BPM
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteSaved(item.id, e)}
                    aria-label={`Видалити ${item.title}`}
                    className={`min-h-[38px] px-2 cursor-pointer transition-colors ${
                      active ? 'hover:bg-[#783025] text-[#FDEEE6]' : 'hover:bg-[#FBEAE6] text-[#9C4234]'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Main Multi-Track Step Sequencer */}
      <main className="flex-1 min-h-0 overflow-y-auto overflow-x-auto px-2 sm:px-5 py-3">
        <div className="min-w-[700px] max-w-6xl mx-auto flex flex-col gap-2">
          {/* Bar Window Selector (shown for long melodies > 2 bars) */}
          {windowCount > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {Array.from({ length: windowCount }, (_, wIdx) => {
                  const firstBar = wIdx * 2 + 1;
                  const lastBar = Math.min(totalBars, firstBar + 1);
                  const isViewing = safeWindowIndex === wIdx;
                  const hasPlayhead =
                    currentStep >= 0 && Math.floor(currentStep / windowSize) === wIdx;
                  return (
                    <button
                      key={wIdx}
                      type="button"
                      data-testid={`bar-window-${wIdx}`}
                      onClick={() => {
                        setWindowIndex(wIdx);
                        setFollowPlayhead(false);
                      }}
                      className={`min-h-[32px] px-3 rounded-xl border text-xs font-extrabold tabular-nums cursor-pointer whitespace-nowrap transition-colors ${
                        isViewing
                          ? 'bg-[#3B281E] border-[#3B281E] text-[#FFF9EE]'
                          : hasPlayhead
                            ? 'bg-[#FBEAE6] border-[#9C4234] text-[#9C4234]'
                            : 'bg-[#FFF9EE] border-[#3B281E]/18 text-[#5D473A] hover:bg-white'
                      }`}
                    >
                      {firstBar === lastBar ? `Такт ${firstBar}` : `Такти ${firstBar}–${lastBar}`}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setFollowPlayhead((v) => !v)}
                aria-pressed={followPlayhead}
                className={`min-h-[32px] px-2.5 rounded-xl border text-[11px] font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                  followPlayhead
                    ? 'bg-[#E2F3EA] border-[#2D6A4F]/60 text-[#2D6A4F]'
                    : 'bg-[#FFF9EE] border-[#3B281E]/18 text-[#6E5849]'
                }`}
              >
                {followPlayhead ? 'Слідувати за грою' : 'Сторінка зафіксована'}
              </button>
            </div>
          )}

          {/* Step Ruler */}
          <div className="flex items-center gap-2">
            <div className="w-[184px] sm:w-[216px] shrink-0 sticky left-0 z-20 bg-[#FBF6E8] pr-2 flex items-center justify-between">
              <span className="text-[11px] font-extrabold text-[#6E5849]">
                Доріжки{stepsPerBar === 6 ? ' · 3/4' : ''}
              </span>
              <span className="text-[11px] font-bold text-[#6E5849]">Гучн.</span>
            </div>
            <div
              className="flex-1 grid gap-1.5"
              style={{ gridTemplateColumns: `repeat(${Math.max(1, visibleStepIndices.length)}, minmax(36px, 1fr))` }}
            >
              {visibleStepIndices.map((idx) => {
                const isBarStart = idx % stepsPerBar === 0;
                const isBeatStart = idx % beatStep === 0;
                const isPlayhead = currentStep === idx;
                const barNum = Math.floor(idx / stepsPerBar) + 1;
                return (
                  <div
                    key={idx}
                    className={`h-6 rounded-lg flex items-center justify-center text-[11px] font-extrabold tabular-nums transition-colors ${
                      isPlayhead
                        ? 'bg-[#9C4234] text-white'
                        : isBarStart
                          ? 'bg-[#DFCEAC] text-[#3B281E]'
                          : isBeatStart
                            ? 'bg-[#EFE4CC] text-[#4E392C]'
                            : 'text-[#806A5A]'
                    }`}
                  >
                    {isBarStart && windowCount > 1 ? `Т${barNum}` : idx + 1}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Track Rows */}
          {composition.tracks.map((track) => {
            const meta = ROOM_INSTRUMENT_MAP[track.instrument];
            const isSelected = track.id === selectedTrack.id;
            return (
              <div key={track.id} className="flex items-stretch gap-2">
                {/* Sticky Track Controls */}
                <div
                  className={`w-[184px] sm:w-[216px] shrink-0 sticky left-0 z-10 rounded-2xl border-2 px-2 py-1.5 flex items-center gap-1.5 transition-colors ${
                    isSelected
                      ? 'bg-white border-[#9C4234] shadow-xs'
                      : 'bg-[#FFF9EE] border-[#3B281E]/15 hover:border-[#3B281E]/30'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSelectTrack(track.id)}
                    className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer py-1 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9C4234]"
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15"
                      style={{ backgroundColor: track.muted ? '#BFB5A8' : meta.color }}
                    />
                    <span
                      className={`text-xs sm:text-sm font-extrabold truncate ${
                        track.muted ? 'text-[#8E7D6F] line-through' : 'text-[#3B281E]'
                      }`}
                    >
                      {meta.shortLabel}
                    </span>
                  </button>

                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={track.volume}
                    onChange={(e) => handleTrackVolume(track.id, Number(e.target.value))}
                    aria-label={`Гучність ${meta.label}`}
                    className="w-10 sm:w-12 accent-[#2D6A4F] cursor-pointer shrink-0"
                  />

                  <button
                    type="button"
                    onClick={() => handleToggleMute(track.id)}
                    aria-label={track.muted ? `Увімкнути ${meta.label}` : `Приглушити ${meta.label}`}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                      track.muted
                        ? 'bg-[#FBEAE6] text-[#9C4234]'
                        : 'hover:bg-[#F4EBD7] text-[#5D473A]'
                    }`}
                  >
                    {track.muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleClearTrack(track.id)}
                    title="Очистити доріжку"
                    aria-label={`Очистити доріжку ${meta.label}`}
                    className="w-7 h-7 rounded-lg hover:bg-[#F4EBD7] text-[#6E5849] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRemoveTrack(track.id)}
                    disabled={composition.tracks.length <= 1}
                    title="Видалити доріжку"
                    aria-label={`Видалити доріжку ${meta.label}`}
                    className="w-7 h-7 rounded-lg hover:bg-[#FBEAE6] text-[#9C4234] disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Step Cells */}
                <div
                  className="flex-1 grid gap-1.5"
                  style={{ gridTemplateColumns: `repeat(${Math.max(1, visibleStepIndices.length)}, minmax(36px, 1fr))` }}
                >
                  {visibleStepIndices.map((idx) => {
                    const cell = track.steps[idx] ?? [];
                    const filled = cell.length > 0;
                    const isPlayhead = currentStep === idx;
                    const isBarAlt = Math.floor(idx / stepsPerBar) % 2 === 1;
                    const label = getShortCellLabel(track.instrument, cell);

                    return (
                      <button
                        key={idx}
                        type="button"
                        data-testid={`step-${track.instrument}-${idx}`}
                        aria-label={`${meta.label}, крок ${idx + 1}${filled ? `, ${cell.join(', ')}` : ', порожньо'}`}
                        aria-pressed={filled}
                        onClick={(e) => handleToggleStep(track.id, idx, e.shiftKey)}
                        style={
                          filled
                            ? {
                                backgroundColor: track.muted ? '#CEC5B9' : meta.color,
                                borderColor: track.muted ? '#B3A89A' : meta.borderColor,
                              }
                            : undefined
                        }
                        className={`min-h-[46px] rounded-xl border-2 flex items-center justify-center text-[10px] sm:text-[11px] font-extrabold leading-none cursor-pointer select-none transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9C4234] ${
                          filled
                            ? `text-white shadow-xs ${isPlayhead ? 'scale-105 ring-2 ring-[#E9961A]' : 'hover:brightness-105'}`
                            : isPlayhead
                              ? 'bg-[#FBEAE6] border-[#CC6E5E]/70'
                              : isBarAlt
                                ? 'bg-[#F3E9D4] border-[#3B281E]/12 hover:bg-[#ECE0C6]'
                                : 'bg-[#FFF9EE] border-[#3B281E]/14 hover:bg-[#F5EBD6]'
                        }`}
                      >
                        {filled ? label : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Add Track Button & Inline Picker */}
          <div className="pt-1 flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="music-room-add-track-btn"
                onClick={() => setShowAddTrack((v) => !v)}
                className="min-h-[42px] px-4 rounded-2xl bg-[#FFF9EE] hover:bg-white border-2 border-dashed border-[#9C4234]/55 text-[#9C4234] font-extrabold text-sm flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors"
              >
                <CopyPlus className="w-4 h-4" />
                <span>{showAddTrack ? 'Сховати інструменти' : 'Додати доріжку інструмента'}</span>
              </button>
            </div>

            {showAddTrack && (
              <div className="rounded-2xl bg-[#FFF9EE] border-2 border-[#3B281E]/15 p-3 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
                {ROOM_INSTRUMENTS.map((inst) => (
                  <button
                    key={inst.id}
                    type="button"
                    data-testid={`add-instrument-${inst.id}`}
                    onClick={() => handleAddTrack(inst.id)}
                    style={{ backgroundColor: inst.softBg, borderColor: inst.borderColor }}
                    className="min-h-[44px] px-3 py-2 rounded-xl border-2 text-left flex items-center gap-2 cursor-pointer hover:brightness-95 transition-all"
                  >
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: inst.color }}
                    />
                    <span className="text-xs font-extrabold text-[#3B281E] truncate">
                      {inst.label}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Bottom Live Synthesizer / Drum Pad */}
      <footer
        aria-label="Жива клавіатура вибраного інструмента"
        className="shrink-0 bg-[#FFF9EE] border-t-2 border-[#3B281E]/18 px-3 sm:px-5 py-2.5 sm:py-3"
      >
        <div className="max-w-6xl mx-auto flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15"
                style={{ backgroundColor: selectedMeta.color }}
              />
              <span className="font-display text-sm sm:text-base font-bold text-[#3B281E] truncate">
                {selectedMeta.label}
              </span>
              <span className="text-xs font-bold text-[#6E5849] hidden sm:inline">
                {isRecording && isPlaying
                  ? '· Запис активний — грайте на клавішах!'
                  : '· Натисніть клавішу, щоб вибрати ноту для сітки'}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Multi-note chord toggle */}
              <button
                type="button"
                onClick={() => setChordMode((v) => !v)}
                aria-pressed={chordMode}
                title="Додавати кілька нот в одну клітинку сітки"
                className={`min-h-[34px] px-2.5 rounded-xl border text-xs font-extrabold flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors ${
                  chordMode
                    ? 'bg-[#E9961A] border-[#B87310] text-white'
                    : 'bg-[#F4EBD7] border-[#3B281E]/18 text-[#5D473A] hover:bg-[#EBDDC0]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Акорд</span>
              </button>

              {/* Octave Shift (melodic instruments only) */}
              {!selectedMeta.percussive && (
                <div className="flex items-center gap-1 bg-[#F4EBD7] border border-[#3B281E]/18 rounded-xl p-0.5">
                  <button
                    type="button"
                    onClick={() => setKeyboardOctave((o) => Math.max(2, o - 1))}
                    disabled={keyboardOctave <= 2}
                    aria-label="Нижча октава"
                    className="w-7 h-7 rounded-lg hover:bg-white disabled:opacity-35 flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-extrabold tabular-nums px-1.5 text-[#3B281E]">
                    Окт {keyboardOctave}
                  </span>
                  <button
                    type="button"
                    onClick={() => setKeyboardOctave((o) => Math.min(6, o + 1))}
                    disabled={keyboardOctave >= 6}
                    aria-label="Вища октава"
                    className="w-7 h-7 rounded-lg hover:bg-white disabled:opacity-35 flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {selectedMeta.percussive ? (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {keyboardNotes.map((note, idx) => {
                const padLabel =
                  selectedTrack.instrument === 'wooddrum'
                    ? idx === 0
                      ? 'Басовий тук'
                      : 'Дзвінкий тук'
                    : idx === 0
                      ? 'М’який шейкер'
                      : 'Гучний шейкер';
                const isActive = activeNoteForSelected === note;
                const isPressed = pressedKey === note;
                return (
                  <button
                    key={note}
                    type="button"
                    onClick={() => handlePressKey(note)}
                    style={{
                      backgroundColor: isPressed ? selectedMeta.color : selectedMeta.softBg,
                      borderColor: isActive ? selectedMeta.color : selectedMeta.borderColor,
                    }}
                    className={`min-h-[58px] sm:min-h-[64px] rounded-2xl border-3 font-display font-bold text-base sm:text-lg flex items-center justify-center cursor-pointer transition-transform active:scale-[0.98] ${
                      isPressed ? 'text-white scale-[0.98]' : 'text-[#3B281E]'
                    } ${isActive ? 'ring-2 ring-[#E9961A]/80 ring-offset-1' : ''}`}
                  >
                    {padLabel}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 sm:gap-2">
              {keyboardNotes.map((note) => {
                const isActive = activeNoteForSelected === note;
                const isPressed = pressedKey === note;
                return (
                  <button
                    key={note}
                    type="button"
                    onClick={() => handlePressKey(note)}
                    style={
                      isPressed
                        ? { backgroundColor: selectedMeta.color, borderColor: selectedMeta.color }
                        : isActive
                          ? { backgroundColor: selectedMeta.softBg, borderColor: selectedMeta.color }
                          : undefined
                    }
                    className={`min-h-[54px] sm:min-h-[62px] rounded-2xl border-2 border-b-4 flex flex-col items-center justify-center cursor-pointer transition-transform active:translate-y-0.5 select-none ${
                      isPressed
                        ? 'text-white translate-y-0.5'
                        : isActive
                          ? 'text-[#3B281E] shadow-xs'
                          : 'bg-white border-[#3B281E]/22 hover:bg-[#FAF2E1] text-[#3B281E]'
                    }`}
                  >
                    <span className="font-display text-sm sm:text-base font-bold leading-tight">
                      {noteToSolfegeUk(note)}
                    </span>
                    <span
                      className={`text-[10px] font-bold tabular-nums leading-tight ${
                        isPressed ? 'text-white/85' : 'text-[#7C6555]'
                      }`}
                    >
                      {noteOctaveLabel(note)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}
