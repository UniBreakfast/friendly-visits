export type RoomInstrumentId =
  | 'marimba'
  | 'celesta'
  | 'piano'
  | 'guitar'
  | 'ukulele'
  | 'harp'
  | 'flute'
  | 'bass'
  | 'pad'
  | 'shaker'
  | 'wooddrum';

export interface RoomInstrumentMeta {
  id: RoomInstrumentId;
  label: string;
  shortLabel: string;
  color: string;
  softBg: string;
  borderColor: string;
  defaultNote: string;
  defaultOctave: number;
  defaultVolume: number;
  percussive?: boolean;
  /** Suggested chord/note palette when previewing or randomly generating */
  defaultRole: 'melody' | 'harmony' | 'bass' | 'rhythm';
}

export const ROOM_INSTRUMENTS: readonly RoomInstrumentMeta[] = [
  {
    id: 'marimba',
    label: 'Маримба',
    shortLabel: 'Маримба',
    color: '#C2592B',
    softBg: '#FDEEE6',
    borderColor: '#D97B4A',
    defaultNote: 'E5',
    defaultOctave: 5,
    defaultVolume: 0.78,
    defaultRole: 'melody',
  },
  {
    id: 'celesta',
    label: 'Челеста',
    shortLabel: 'Челеста',
    color: '#2B7A8B',
    softBg: '#E6F4F7',
    borderColor: '#56A2B2',
    defaultNote: 'G5',
    defaultOctave: 5,
    defaultVolume: 0.72,
    defaultRole: 'melody',
  },
  {
    id: 'piano',
    label: 'Піаніно',
    shortLabel: 'Піаніно',
    color: '#4E5D7A',
    softBg: '#EDF0F6',
    borderColor: '#7888A6',
    defaultNote: 'C4',
    defaultOctave: 4,
    defaultVolume: 0.76,
    defaultRole: 'harmony',
  },
  {
    id: 'guitar',
    label: 'Гітара',
    shortLabel: 'Гітара',
    color: '#A96B16',
    softBg: '#FDF3DF',
    borderColor: '#D89A3C',
    defaultNote: 'G3',
    defaultOctave: 3,
    defaultVolume: 0.75,
    defaultRole: 'harmony',
  },
  {
    id: 'ukulele',
    label: 'Укулеле',
    shortLabel: 'Укулеле',
    color: '#B87B14',
    softBg: '#FCF5E2',
    borderColor: '#E0AE45',
    defaultNote: 'C4',
    defaultOctave: 4,
    defaultVolume: 0.74,
    defaultRole: 'harmony',
  },
  {
    id: 'harp',
    label: 'Арфа',
    shortLabel: 'Арфа',
    color: '#2D6A4F',
    softBg: '#E4F2EB',
    borderColor: '#559678',
    defaultNote: 'C4',
    defaultOctave: 4,
    defaultVolume: 0.74,
    defaultRole: 'harmony',
  },
  {
    id: 'flute',
    label: 'Сопілка',
    shortLabel: 'Сопілка',
    color: '#7A543E',
    softBg: '#F4EBE5',
    borderColor: '#AA826A',
    defaultNote: 'E5',
    defaultOctave: 5,
    defaultVolume: 0.72,
    defaultRole: 'melody',
  },
  {
    id: 'bass',
    label: 'Бас',
    shortLabel: 'Бас',
    color: '#5C4438',
    softBg: '#F1E9E4',
    borderColor: '#8E7162',
    defaultNote: 'C3',
    defaultOctave: 3,
    defaultVolume: 0.8,
    defaultRole: 'bass',
  },
  {
    id: 'pad',
    label: 'Теплий фон',
    shortLabel: 'Фон',
    color: '#5A6D4A',
    softBg: '#ECF2E7',
    borderColor: '#879E74',
    defaultNote: 'C4',
    defaultOctave: 4,
    defaultVolume: 0.62,
    defaultRole: 'harmony',
  },
  {
    id: 'shaker',
    label: 'Шейкер',
    shortLabel: 'Шейкер',
    color: '#8D6938',
    softBg: '#F7EFE2',
    borderColor: '#C19D67',
    defaultNote: 'C5',
    defaultOctave: 5,
    defaultVolume: 0.7,
    percussive: true,
    defaultRole: 'rhythm',
  },
  {
    id: 'wooddrum',
    label: 'Барабанчик',
    shortLabel: 'Тук-тук',
    color: '#9C4234',
    softBg: '#FBEAE6',
    borderColor: '#CC6E5E',
    defaultNote: 'C3',
    defaultOctave: 3,
    defaultVolume: 0.82,
    percussive: true,
    defaultRole: 'rhythm',
  },
];

export const ROOM_INSTRUMENT_MAP: Record<RoomInstrumentId, RoomInstrumentMeta> =
  Object.fromEntries(ROOM_INSTRUMENTS.map((m) => [m.id, m])) as Record<
    RoomInstrumentId,
    RoomInstrumentMeta
  >;

export type ScaleId =
  | 'pentatonic'
  | 'c_major'
  | 'g_major'
  | 'f_major'
  | 'd_major'
  | 'e_major'
  | 'eb_major'
  | 'ab_major'
  | 'a_minor';

export interface ScaleDef {
  id: ScaleId;
  label: string;
  pitchClasses: readonly string[];
  rootNote: string;
  /** Playable 8-key row for the interactive keyboard (high octave adjusted per instrument) */
  keyboardOffsets: readonly number[];
}

export const ROOM_SCALES: readonly ScaleDef[] = [
  {
    id: 'pentatonic',
    label: 'Пентатоніка (До)',
    pitchClasses: ['C', 'D', 'E', 'G', 'A'],
    rootNote: 'C',
    keyboardOffsets: [0, 1, 2, 3, 4, 5, 6, 7],
  },
  {
    id: 'c_major',
    label: 'До мажор',
    pitchClasses: ['C', 'D', 'E', 'F', 'G', 'A', 'B'],
    rootNote: 'C',
    keyboardOffsets: [0, 1, 2, 3, 4, 5, 6, 7],
  },
  {
    id: 'g_major',
    label: 'Соль мажор',
    pitchClasses: ['G', 'A', 'B', 'C', 'D', 'E', 'F#'],
    rootNote: 'G',
    keyboardOffsets: [0, 1, 2, 3, 4, 5, 6, 7],
  },
  {
    id: 'f_major',
    label: 'Фа мажор',
    pitchClasses: ['F', 'G', 'A', 'Bb', 'C', 'D', 'E'],
    rootNote: 'F',
    keyboardOffsets: [0, 1, 2, 3, 4, 5, 6, 7],
  },
  {
    id: 'd_major',
    label: 'Ре мажор',
    pitchClasses: ['D', 'E', 'F#', 'G', 'A', 'B', 'C#'],
    rootNote: 'D',
    keyboardOffsets: [0, 1, 2, 3, 4, 5, 6, 7],
  },
  {
    id: 'e_major',
    label: 'Мі мажор',
    pitchClasses: ['E', 'F#', 'G#', 'A', 'B', 'C#', 'D#'],
    rootNote: 'E',
    keyboardOffsets: [0, 1, 2, 3, 4, 5, 6, 7],
  },
  {
    id: 'eb_major',
    label: 'Мі♭ мажор',
    pitchClasses: ['Eb', 'F', 'G', 'Ab', 'Bb', 'C', 'D'],
    rootNote: 'Eb',
    keyboardOffsets: [0, 1, 2, 3, 4, 5, 6, 7],
  },
  {
    id: 'ab_major',
    label: 'Ля♭ мажор',
    pitchClasses: ['Ab', 'Bb', 'C', 'Db', 'Eb', 'F', 'G'],
    rootNote: 'Ab',
    keyboardOffsets: [0, 1, 2, 3, 4, 5, 6, 7],
  },
  {
    id: 'a_minor',
    label: 'Ля мінор',
    pitchClasses: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
    rootNote: 'A',
    keyboardOffsets: [0, 1, 2, 3, 4, 5, 6, 7],
  },
];

const NOTE_SEMITONES: Record<string, number> = {
  C: 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  F: 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
};

const SOLFEGE_UK: Record<string, string> = {
  C: 'До',
  'C#': 'До♯',
  Db: 'Ре♭',
  D: 'Ре',
  'D#': 'Ре♯',
  Eb: 'Мі♭',
  E: 'Мі',
  F: 'Фа',
  'F#': 'Фа♯',
  Gb: 'Соль♭',
  G: 'Соль',
  'G#': 'Соль♯',
  Ab: 'Ля♭',
  A: 'Ля',
  'A#': 'Ля♯',
  Bb: 'Сі♭',
  B: 'Сі',
};

export function noteToSolfegeUk(note: string): string {
  const m = /^([A-G][#b]?)(-?\d)$/.exec(note.trim());
  if (!m) return note;
  return SOLFEGE_UK[m[1]] ?? m[1];
}

export function noteToShortDisplay(note: string): string {
  const m = /^([A-G][#b]?)(-?\d)$/.exec(note.trim());
  if (!m) return note;
  return `${SOLFEGE_UK[m[1]] ?? m[1]}${m[2]}`;
}

export function noteToFreq(note: string): number {
  const m = /^([A-G][#b]?)(-?\d)$/.exec(note.trim());
  if (!m) return 440;
  const semi = NOTE_SEMITONES[m[1]] ?? 0;
  const octave = Number(m[2]);
  const midi = (octave + 1) * 12 + semi;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Generates an ascending sequence of playable notes in `scaleId`, starting at `baseOctave`.
 */
export function buildScaleNotes(scaleId: ScaleId, baseOctave: number, count = 8): string[] {
  const scale = ROOM_SCALES.find((s) => s.id === scaleId) ?? ROOM_SCALES[0];
  const pcs = scale.pitchClasses;
  const out: string[] = [];
  let octave = baseOctave;
  let prevSemi = -1;
  for (let i = 0; i < count; i++) {
    const pc = pcs[i % pcs.length];
    const semi = NOTE_SEMITONES[pc] ?? 0;
    if (i > 0 && semi <= prevSemi) {
      octave += 1;
    }
    prevSemi = semi;
    out.push(`${pc}${octave}`);
  }
  return out;
}

export function getScaleNoteForInstrument(instrument: RoomInstrumentId, scaleId: ScaleId): string[] {
  const meta = ROOM_INSTRUMENT_MAP[instrument];
  if (meta.percussive) {
    return instrument === 'wooddrum' ? ['C3', 'G3'] : ['C5', 'G5'];
  }
  return buildScaleNotes(scaleId, meta.defaultOctave, 8);
}

export type StepCell = string[];

export interface RoomTrack {
  id: string;
  instrument: RoomInstrumentId;
  muted: boolean;
  volume: number;
  /** Length = 16 steps (can play 8 or 16) */
  steps: StepCell[];
}

export interface RoomComposition {
  id: string;
  title: string;
  subtitle?: string;
  bpm: number;
  stepCount: number;
  /** Eighth-note steps per bar: 8 for 4/4, 6 for 3/4 waltz. Defaults to 8. */
  stepsPerBar?: 6 | 8;
  scaleId: ScaleId;
  sourceSampleId?: string;
  group?: 'short' | 'long';
  tracks: RoomTrack[];
  updatedAt?: number;
}

export const MAX_STEPS = 96;

export function emptySteps(len = MAX_STEPS): StepCell[] {
  return Array.from({ length: len }, () => []);
}

export function ensureStepLength(steps: StepCell[], minLen = MAX_STEPS): StepCell[] {
  if (steps.length >= minLen) return steps;
  return [...steps, ...Array.from({ length: minLen - steps.length }, () => [])];
}

function makeSteps(map: Record<number, string | string[]>, len = MAX_STEPS): StepCell[] {
  const steps = emptySteps(len);
  for (const [idxStr, val] of Object.entries(map)) {
    const idx = Number(idxStr);
    if (!Number.isInteger(idx) || idx < 0 || idx >= len) continue;
    steps[idx] = Array.isArray(val) ? [...val] : [val];
  }
  return steps;
}

function pushUnique(steps: StepCell[], idx: number, notes: string | readonly string[]): void {
  if (idx < 0 || idx >= steps.length) return;
  const list = Array.isArray(notes) ? notes : [notes];
  const cell = steps[idx];
  for (const n of list) {
    if (!cell.includes(n)) cell.push(n);
  }
}

function makeTrack(
  id: string,
  instrument: RoomInstrumentId,
  map: Record<number, string | string[]>,
  volume?: number,
  muted = false
): RoomTrack {
  return {
    id,
    instrument,
    muted,
    volume: volume ?? ROOM_INSTRUMENT_MAP[instrument].defaultVolume,
    steps: makeSteps(map),
  };
}

function makeTrackFromSteps(
  id: string,
  instrument: RoomInstrumentId,
  steps: StepCell[],
  volume?: number,
  muted = false
): RoomTrack {
  return {
    id,
    instrument,
    muted,
    volume: volume ?? ROOM_INSTRUMENT_MAP[instrument].defaultVolume,
    steps: ensureStepLength(steps, MAX_STEPS),
  };
}

export function createTrackId(instrument: RoomInstrumentId, suffix?: string): string {
  const rand = Math.random().toString(36).slice(2, 6);
  return `${instrument}-${suffix ?? rand}`;
}

export function cloneComposition(comp: RoomComposition): RoomComposition {
  return {
    ...comp,
    tracks: comp.tracks.map((t) => ({
      ...t,
      steps: t.steps.map((s) => [...s]),
    })),
  };
}

export function toggleStepNote(
  steps: StepCell[],
  stepIndex: number,
  note: string,
  mode: 'toggle_cell' | 'toggle_note' = 'toggle_cell'
): StepCell[] {
  return steps.map((cell, idx) => {
    if (idx !== stepIndex) return cell;
    if (mode === 'toggle_cell') {
      return cell.length > 0 ? [] : [note];
    }
    return cell.includes(note) ? cell.filter((n) => n !== note) : [...cell, note];
  });
}

export function setStepNote(steps: StepCell[], stepIndex: number, note: string): StepCell[] {
  return steps.map((cell, idx) => {
    if (idx !== stepIndex) return cell;
    if (cell.includes(note)) return cell;
    return cell.length >= 4 ? [...cell.slice(1), note] : [...cell, note];
  });
}

/**
 * Generates a cheerful, always-harmonious pattern across `comp.stepCount` steps for existing tracks.
 */
export function randomizeComposition(comp: RoomComposition, rng: () => number = Math.random): RoomComposition {
  const scale = ROOM_SCALES.find((s) => s.id === comp.scaleId) ?? ROOM_SCALES[0];
  const pcs = scale.pitchClasses;
  const chordRoots = [0, 3 % pcs.length, 4 % pcs.length, 0];
  const spb = comp.stepsPerBar === 6 ? 6 : 8;
  const totalSteps = Math.max(spb, Math.min(MAX_STEPS, comp.stepCount || 16));
  const beatStep = spb === 6 ? 2 : 4;
  const barCount = Math.max(1, Math.ceil(totalSteps / beatStep));

  const tracks: RoomTrack[] = comp.tracks.map((track) => {
    const meta = ROOM_INSTRUMENT_MAP[track.instrument];
    const steps = emptySteps(MAX_STEPS);

    if (track.instrument === 'shaker') {
      const dense = rng() > 0.45;
      for (let i = 0; i < totalSteps; i++) {
        if (i % 2 === 1 || (dense && i % beatStep === 0 && rng() > 0.5)) {
          steps[i] = ['C5'];
        }
      }
      return { ...track, steps };
    }

    if (track.instrument === 'wooddrum') {
      for (let i = 0; i < totalSteps; i++) {
        if (i % beatStep === 0) steps[i] = ['C3'];
        else if (i % beatStep === 2 && rng() > 0.25) steps[i] = ['G3'];
        else if (i % 2 === 1 && rng() > 0.72) steps[i] = ['G3'];
      }
      return { ...track, steps };
    }

    if (track.instrument === 'bass') {
      for (let bar = 0; bar < barCount; bar++) {
        const rootIdx = chordRoots[bar % chordRoots.length];
        const note = `${pcs[rootIdx]}${meta.defaultOctave}`;
        const start = bar * beatStep;
        if (start < totalSteps) steps[start] = [note];
        if (beatStep === 4 && start + 2 < totalSteps && rng() > 0.45) steps[start + 2] = [note];
      }
      return { ...track, steps };
    }

    if (track.instrument === 'pad') {
      for (let bar = 0; bar < barCount; bar += 2) {
        const r = chordRoots[bar % chordRoots.length];
        const chord = [
          `${pcs[r]}4`,
          `${pcs[(r + 2) % pcs.length]}4`,
          `${pcs[(r + 4) % pcs.length]}4`,
        ];
        const start = bar * beatStep;
        if (start < totalSteps) steps[start] = chord;
      }
      return { ...track, steps };
    }

    if (meta.defaultRole === 'harmony') {
      const pattern = buildScaleNotes(comp.scaleId, meta.defaultOctave, 8);
      for (let bar = 0; bar < barCount; bar++) {
        const r = chordRoots[bar % chordRoots.length];
        const chord = [pattern[r], pattern[(r + 2) % 7], pattern[(r + 4) % 7]];
        const start = bar * beatStep;
        if (track.instrument === 'harp') {
          if (start < totalSteps) steps[start] = [chord[0]];
          if (start + 1 < totalSteps) steps[start + 1] = [chord[1]];
          if (start + 2 < totalSteps && beatStep >= 4) steps[start + 2] = [chord[2]];
          if (start + 3 < totalSteps && beatStep >= 4 && rng() > 0.35) steps[start + 3] = [chord[1]];
        } else {
          if (start < totalSteps) steps[start] = chord;
          if (beatStep === 4 && start + 2 < totalSteps && rng() > 0.3) steps[start + 2] = chord;
        }
      }
      return { ...track, steps };
    }

    // Melody instruments (marimba, celesta, flute)
    const melNotes = buildScaleNotes(comp.scaleId, meta.defaultOctave, 8);
    const density = track.instrument === 'flute' ? 0.42 : track.instrument === 'celesta' ? 0.52 : 0.68;
    for (let i = 0; i < totalSteps; i++) {
      const isStrong = i % beatStep === 0;
      const isEnding = i === totalSteps - 1;
      if (isStrong || (rng() < density && !isEnding)) {
        const pickIdx = isStrong
          ? chordRoots[Math.floor(i / beatStep) % chordRoots.length]
          : Math.floor(rng() * melNotes.length);
        steps[i] = [melNotes[Math.min(melNotes.length - 1, pickIdx)]];
      }
    }
    return { ...track, steps };
  });

  return {
    ...comp,
    tracks,
  };
}

/**
 * Editable multi-track presets transcribed straight from the game's synthesized miniatures
 * (src/utils/musicPreviewSynth.ts), plus a clean starter template.
 */
export const MUSIC_ROOM_PRESETS: readonly RoomComposition[] = [
  {
    id: 'preset-marimba-breeze',
    sourceSampleId: 'marimba_breeze',
    title: 'Веселий кошик',
    subtitle: 'Із гри · Маримба й бас',
    bpm: 120,
    stepCount: 16,
    scaleId: 'c_major',
    tracks: [
      makeTrack('mb-mar', 'marimba', {
        0: 'E5', 1: 'C5', 2: 'G5', 3: 'E5',
        4: 'A5', 5: 'E5', 6: 'G5', 7: 'E5',
        8: 'F5', 9: 'C5', 10: 'D5', 11: 'F5',
        12: 'E5', 13: 'G5', 14: ['C5', 'G5', 'C6'],
      }),
      makeTrack('mb-bas', 'bass', {
        0: 'C3', 2: 'G2', 4: 'A2', 6: 'E2',
        8: 'F2', 10: 'G2', 12: 'C3', 14: 'C3',
      }),
      makeTrack('mb-shk', 'shaker', {
        1: 'C5', 3: 'C5', 5: 'C5', 7: 'C5',
        9: 'C5', 11: 'C5', 13: 'C5', 15: 'C5',
      }, 0.55, true),
    ],
  },
  {
    id: 'preset-guitar-marimba-trip',
    sourceSampleId: 'guitar_marimba_trip',
    title: 'Збори в гості',
    subtitle: 'Із гри · Гітара, маримба, бас і шейкер',
    bpm: 114,
    stepCount: 16,
    scaleId: 'g_major',
    tracks: [
      makeTrack('gm-mar', 'marimba', {
        0: 'B4', 1: 'D5', 2: 'G5', 4: 'E5', 5: 'C5', 6: 'G5',
        8: 'F#5', 9: 'D5', 10: 'A5', 12: 'G5', 13: 'B5', 14: 'G5',
      }),
      makeTrack('gm-gtr', 'guitar', {
        0: ['G3', 'B3', 'D4', 'G4'], 2: ['G3', 'B3', 'D4', 'G4'],
        4: ['C3', 'G3', 'C4', 'E4'], 6: ['C3', 'G3', 'C4', 'E4'],
        8: ['D3', 'A3', 'D4', 'F#4'], 10: ['D3', 'A3', 'D4', 'F#4'],
        12: ['G3', 'B3', 'D4', 'G4'], 14: ['G3', 'B3', 'D4', 'G4'],
      }),
      makeTrack('gm-bas', 'bass', {
        0: 'G2', 4: 'C3', 8: 'D3', 12: 'G2',
      }),
      makeTrack('gm-shk', 'shaker', {
        1: 'C5', 3: 'C5', 5: 'C5', 7: 'C5',
        9: 'C5', 11: 'C5', 13: 'C5', 15: 'C5',
      }),
    ],
  },
  {
    id: 'preset-marimba-celesta-hop',
    sourceSampleId: 'marimba_celesta_hop',
    title: 'Стриб-скок до друга',
    subtitle: 'Із гри · Маримба та челеста',
    bpm: 124,
    stepCount: 16,
    scaleId: 'f_major',
    tracks: [
      makeTrack('mc-cel', 'celesta', {
        0: 'A5', 1: 'C6', 2: 'A5', 4: 'G5', 6: 'E5',
        8: 'F5', 9: 'A5', 10: 'F5', 12: 'D5', 13: 'F5', 14: 'G5',
      }),
      makeTrack('mc-mar', 'marimba', {
        0: 'F4', 1: 'A4', 2: 'C5', 3: 'A4',
        4: 'C4', 5: 'G4', 6: 'E5', 7: 'G4',
        8: 'D4', 9: 'F4', 10: 'A4', 11: 'F4',
        12: 'Bb3', 13: 'F4', 14: 'D5', 15: 'F4',
      }),
      makeTrack('mc-dr', 'wooddrum', {
        0: 'C3', 4: 'C3', 8: 'C3', 12: 'C3',
      }, 0.55, true),
    ],
  },
  {
    id: 'preset-kalimba-meadow',
    sourceSampleId: 'kalimba_meadow',
    title: 'Лісові дзвіночки',
    subtitle: 'Із гри · Дзвіночки, арфа та сопілка',
    bpm: 100,
    stepCount: 16,
    scaleId: 'pentatonic',
    tracks: [
      makeTrack('km-cel', 'celesta', {
        0: 'C5', 1: 'D5', 2: 'E5', 3: 'G5',
        4: 'A5', 5: 'G5', 6: 'E5', 7: 'D5',
        8: 'C5', 9: 'E5', 10: 'G5', 11: 'C6',
        12: 'A5', 13: 'G5', 14: 'E5', 15: 'C5',
      }),
      makeTrack('km-fl', 'flute', {
        4: 'E5', 7: 'G5', 10: 'C6', 14: 'G5',
      }),
      makeTrack('km-hrp', 'harp', {
        0: 'C4', 4: 'G3', 8: 'C4', 12: 'G3',
      }),
    ],
  },
  {
    id: 'preset-ukulele-walk',
    sourceSampleId: 'ukulele_walk',
    title: 'Стежинка з укулеле',
    subtitle: 'Із гри · Укулеле та щипковий бас',
    bpm: 118,
    stepCount: 16,
    scaleId: 'c_major',
    tracks: [
      makeTrack('uw-uke', 'ukulele', {
        0: ['G4', 'C4', 'E4', 'A4'], 1: ['G4', 'C4', 'E4'], 2: ['G4', 'C4', 'E4', 'A4'], 3: 'E5',
        4: ['G4', 'B3', 'D4', 'G4'], 5: ['B3', 'D4', 'G4'], 6: ['G4', 'B3', 'D4', 'G4'], 7: 'D5',
        8: ['A4', 'C4', 'E4', 'A4'], 9: ['C4', 'E4', 'A4'], 10: ['A4', 'C4', 'E4', 'A4'], 11: 'C5',
        12: ['A4', 'C4', 'F4', 'A4'], 13: ['C4', 'F4', 'A4'], 14: ['A4', 'C4', 'F4', 'A4'], 15: 'A4',
      }),
      makeTrack('uw-bas', 'bass', {
        0: 'C3', 2: 'C3', 4: 'G2', 6: 'G2',
        8: 'A2', 10: 'A2', 12: 'F2', 14: 'F2',
      }),
      makeTrack('uw-dr', 'wooddrum', {
        0: 'C3', 2: 'G3', 4: 'C3', 6: 'G3',
        8: 'C3', 10: 'G3', 12: 'C3', 14: 'G3',
      }, 0.58),
    ],
  },
  {
    id: 'preset-guitar-flute-duet',
    sourceSampleId: 'guitar_flute_duet',
    title: 'Сніданок біля хатинки',
    subtitle: 'Із гри · Гітара та сопілка',
    bpm: 86,
    stepCount: 16,
    scaleId: 'c_major',
    tracks: [
      makeTrack('gf-fl', 'flute', {
        0: 'E5', 2: 'G5', 4: 'A5', 6: 'F5',
        8: 'E5', 10: 'D5', 11: 'C5', 12: 'D5', 15: 'C5',
      }),
      makeTrack('gf-gtr', 'guitar', {
        0: 'C3', 1: 'G3', 2: 'C4', 3: 'E4',
        4: 'F3', 5: 'C4', 6: 'F4', 7: 'A4',
        8: 'A3', 9: 'E4', 10: 'A4', 11: 'C5',
        12: 'G3', 13: 'D4', 14: 'G4', 15: 'B4',
      }),
    ],
  },
  {
    id: 'preset-harp-flute-forest',
    sourceSampleId: 'harp_flute_forest',
    title: 'Тихий ліс',
    subtitle: 'Із гри · Арфа, сопілка й теплий фон',
    bpm: 76,
    stepCount: 16,
    scaleId: 'g_major',
    tracks: [
      makeTrack('hf-fl', 'flute', {
        1: 'D5', 4: 'F#5', 6: 'E5', 9: 'B4', 12: 'D5', 14: 'A4',
      }),
      makeTrack('hf-hrp', 'harp', {
        0: 'G3', 1: 'D4', 2: 'F#4', 3: 'B4', 4: 'D5', 5: 'B4', 6: 'F#4', 7: 'D4',
        8: 'E3', 9: 'B3', 10: 'D4', 11: 'G4', 12: 'B4', 13: 'G4', 14: 'D4', 15: 'B3',
      }),
      makeTrack('hf-pad', 'pad', {
        0: ['G3', 'B3', 'D4', 'F#4'],
        8: ['E3', 'G3', 'B3', 'D4'],
      }),
    ],
  },
  {
    id: 'preset-basket-pack-skip',
    sourceSampleId: 'basket_pack_skip',
    title: 'Веселі кроки',
    subtitle: 'Із гри · Укулеле, маримба і шейкер',
    bpm: 120,
    stepCount: 16,
    scaleId: 'c_major',
    tracks: [
      makeTrack('bp-mar', 'marimba', {
        0: 'C5', 1: 'E5', 2: 'G5', 3: 'E5',
        4: 'F5', 5: 'A5', 6: 'G5', 7: 'F5',
        8: 'D5', 9: 'G5', 10: 'B5', 11: 'G5',
        12: 'C6',
      }),
      makeTrack('bp-uke', 'ukulele', {
        0: ['G4', 'C4', 'E4', 'A4'], 2: ['G4', 'C4', 'E4', 'A4'],
        4: ['A4', 'C4', 'F4', 'A4'], 6: ['A4', 'C4', 'F4', 'A4'],
        8: ['G4', 'B3', 'D4', 'G4'], 10: ['G4', 'B3', 'D4', 'G4'],
        12: ['G4', 'C4', 'E4', 'C5'],
      }),
      makeTrack('bp-shk', 'shaker', {
        1: 'C5', 3: 'C5', 5: 'C5', 7: 'C5', 9: 'C5', 11: 'C5',
      }),
    ],
  },
  {
    id: 'preset-alphabet-meadow',
    sourceSampleId: 'alphabet_meadow_song',
    title: 'Співоча абетка',
    subtitle: 'Із гри · Піаніно, маримба та дзвіночки',
    bpm: 110,
    stepCount: 16,
    scaleId: 'c_major',
    tracks: [
      makeTrack('am-mar', 'marimba', {
        0: 'C5', 1: 'D5', 2: 'E5', 3: 'G5',
        4: 'A5', 5: 'G5', 6: 'E5', 8: 'C5',
        9: 'D5', 10: 'E5', 12: 'G5', 13: 'C6',
      }),
      makeTrack('am-cel', 'celesta', {
        0: 'C5', 3: 'G5', 6: 'E5', 9: 'D5', 13: 'C6',
      }),
      makeTrack('am-pno', 'piano', {
        0: ['C3', 'G3', 'E4'], 4: ['F3', 'C4', 'A4'],
        8: ['G3', 'D4', 'B4'], 13: ['C3', 'G3', 'C4', 'E4'],
      }),
    ],
  },
  {
    id: 'preset-forest-puzzle',
    sourceSampleId: 'forest_puzzle_think',
    title: 'Майстерня пазлів',
    subtitle: 'Із гри · Гітара, маримба й челеста',
    bpm: 94,
    stepCount: 16,
    scaleId: 'c_major',
    tracks: [
      makeTrack('fp-mar', 'marimba', {
        0: 'E5', 1: 'G5', 2: 'D5', 3: 'E5',
        4: 'C5', 5: 'E5', 6: 'A4', 7: 'C5',
        8: 'F5', 9: 'E5', 10: 'D5', 11: 'C5',
        12: 'D5', 13: 'G5',
      }),
      makeTrack('fp-gtr', 'guitar', {
        0: ['C3', 'G3', 'E4'], 4: ['A2', 'E3', 'C4'],
        8: ['F2', 'C3', 'A3'], 12: ['G2', 'D3', 'B3'],
      }),
      makeTrack('fp-cel', 'celesta', {
        13: 'B5', 15: 'C6',
      }),
    ],
  },
  {
    id: 'preset-empty',
    title: 'Власна мелодія',
    subtitle: 'Чисте полотно для творчості',
    bpm: 108,
    stepCount: 16,
    scaleId: 'pentatonic',
    tracks: [
      makeTrack('em-mar', 'marimba', {}),
      makeTrack('em-gtr', 'guitar', {}),
      makeTrack('em-bas', 'bass', {}),
      makeTrack('em-dr', 'wooddrum', {}),
    ],
  },
];

function beatToStep(barOffset: number, beat: number, stepsPerBar: 6 | 8): number {
  return barOffset + Math.max(0, Math.min(stepsPerBar - 1, Math.round(beat * 2)));
}

function buildMeadowAmbient(): RoomComposition {
  const spb = 8 as const;
  const bars: { bass: string; g: [string, string, string, string]; pad?: string[]; cel: [string, number][] }[] = [
    { bass: 'G2', g: ['D3', 'G3', 'B3', 'F#4'], pad: ['G3', 'B3', 'F#4'], cel: [['D5', 1.5], ['B5', 3.0]] },
    { bass: 'E2', g: ['B3', 'E4', 'G4', 'F#4'], cel: [['G5', 2.0]] },
    { bass: 'C3', g: ['G3', 'B3', 'E4', 'G4'], pad: ['C4', 'E4', 'B4'], cel: [['E5', 1.0], ['D5', 2.5]] },
    { bass: 'D2', g: ['A3', 'D4', 'F#4', 'B4'], cel: [['A5', 1.5], ['F#5', 3.25]] },
    { bass: 'B2', g: ['F#3', 'A3', 'D4', 'F#4'], pad: ['B3', 'D4', 'A4'], cel: [['D5', 2.0]] },
    { bass: 'E2', g: ['B3', 'D4', 'G4', 'B4'], cel: [['G5', 1.0], ['E5', 2.75]] },
    { bass: 'C3', g: ['G3', 'B3', 'E4', 'G4'], pad: ['C4', 'E4', 'G4'], cel: [['B4', 1.5], ['G5', 3.0]] },
    { bass: 'D2', g: ['A3', 'D4', 'G4', 'A4'], cel: [['F#5', 2.0], ['E5', 3.25]] },
  ];
  const gtr = emptySteps();
  const cel = emptySteps();
  const bas = emptySteps();
  const pad = emptySteps();
  const finger = [0, 1, 2, 3, 2, 1, 3, 2];
  bars.forEach((bar, bIdx) => {
    const o = bIdx * spb;
    pushUnique(bas, o, bar.bass);
    if (bar.pad) pushUnique(pad, o, bar.pad);
    finger.forEach((gi, s) => pushUnique(gtr, o + s, bar.g[gi]));
    bar.cel.forEach(([n, bt]) => pushUnique(cel, beatToStep(o, bt, spb), n));
  });
  return {
    id: 'preset-ambient-meadow',
    sourceSampleId: 'puzzle_ambient_meadow',
    group: 'long',
    title: 'Спокійна галявина',
    subtitle: 'Пазли · 8 тактів · Гітара, челеста, бас і фон',
    bpm: 68,
    stepCount: 64,
    stepsPerBar: 8,
    scaleId: 'g_major',
    tracks: [
      makeTrackFromSteps('am-gtr', 'guitar', gtr, 0.72),
      makeTrackFromSteps('am-cel', 'celesta', cel, 0.68),
      makeTrackFromSteps('am-bas', 'bass', bas, 0.72),
      makeTrackFromSteps('am-pad', 'pad', pad, 0.56),
    ],
  };
}

function buildHearthAmbient(): RoomComposition {
  const spb = 6 as const;
  const bars: { bass: string; ch: [string, string, string]; harp: [string, number][]; flute?: [string, number] }[] = [
    { bass: 'F2', ch: ['A3', 'C4', 'E4'], harp: [['C4', 0], ['E4', 1.5]], flute: ['A4', 0] },
    { bass: 'D2', ch: ['F3', 'A3', 'C4'], harp: [['A3', 0.5], ['F4', 2.0]], flute: ['G4', 0] },
    { bass: 'Bb2', ch: ['D3', 'F3', 'A3'], harp: [['F3', 0], ['A4', 1.5]], flute: ['F4', 0] },
    { bass: 'C3', ch: ['E3', 'G3', 'A3'], harp: [['G3', 1.0], ['E4', 2.0]] },
    { bass: 'F2', ch: ['A3', 'C4', 'E4'], harp: [['C4', 0], ['A4', 1.5]], flute: ['C5', 0] },
    { bass: 'A2', ch: ['C4', 'E4', 'G4'], harp: [['E4', 0.5], ['C5', 2.0]], flute: ['D5', 0] },
    { bass: 'D2', ch: ['F3', 'A3', 'C4'], harp: [['A3', 0], ['F4', 1.5]], flute: ['A4', 0] },
    { bass: 'G2', ch: ['Bb3', 'D4', 'A4'], harp: [['D4', 1.0], ['F4', 2.0]] },
    { bass: 'Bb2', ch: ['D3', 'F3', 'A3'], harp: [['F4', 0], ['D5', 1.5]], flute: ['F5', 0] },
    { bass: 'A2', ch: ['C4', 'F4', 'A4'], harp: [['F4', 0.5], ['C5', 2.0]], flute: ['E5', 0] },
    { bass: 'G2', ch: ['Bb3', 'D4', 'F4'], harp: [['D4', 0], ['Bb4', 1.5]], flute: ['D5', 0] },
    { bass: 'C3', ch: ['F3', 'G3', 'Bb3'], harp: [['G3', 0.5], ['E4', 1.5], ['Bb4', 2.25]], flute: ['C5', 0] },
  ];
  const fl = emptySteps();
  const hrp = emptySteps();
  const pno = emptySteps();
  bars.forEach((bar, bIdx) => {
    const o = bIdx * spb;
    pushUnique(pno, o, bar.bass);
    pushUnique(pno, o + 2, [bar.ch[0], bar.ch[1]]);
    pushUnique(pno, o + 4, bar.ch[2]);
    bar.harp.forEach(([n, bt]) => pushUnique(hrp, beatToStep(o, bt, spb), n));
    if (bar.flute) pushUnique(fl, beatToStep(o, bar.flute[1], spb), bar.flute[0]);
  });
  return {
    id: 'preset-ambient-hearth',
    sourceSampleId: 'puzzle_ambient_hearth',
    group: 'long',
    title: 'Теплий вечір у хатці',
    subtitle: 'Пазли · 12 тактів (вальс 3/4) · Піаніно, арфа і сопілка',
    bpm: 76,
    stepCount: 72,
    stepsPerBar: 6,
    scaleId: 'f_major',
    tracks: [
      makeTrackFromSteps('ah-fl', 'flute', fl, 0.7),
      makeTrackFromSteps('ah-hrp', 'harp', hrp, 0.68),
      makeTrackFromSteps('ah-pno', 'piano', pno, 0.74),
    ],
  };
}

function buildStreamAmbient(): RoomComposition {
  const spb = 8 as const;
  const bars: { harp: string[]; pad?: string[]; mar: [string, number][] }[] = [
    { harp: ['C3', 'G3', 'B3', 'E4', 'G4', 'E4', 'B3', 'G3'], pad: ['C4', 'E4', 'B4'], mar: [['E5', 1.0], ['G5', 2.5]] },
    { harp: ['A2', 'E3', 'G3', 'C4', 'E4', 'C4', 'G3', 'E3'], mar: [['C5', 1.5], ['D5', 3.0]] },
    { harp: ['F2', 'C3', 'E3', 'A3', 'C4', 'A3', 'E3', 'C3'], pad: ['F3', 'A3', 'E4'], mar: [['A4', 1.0], ['C5', 2.0], ['E5', 3.25]] },
    { harp: ['G2', 'D3', 'E3', 'B3', 'D4', 'B3', 'E3', 'D3'], mar: [['D5', 1.5], ['B4', 3.0]] },
    { harp: ['E2', 'B2', 'D3', 'G3', 'B3', 'G3', 'D3', 'B2'], pad: ['E3', 'G3', 'D4'], mar: [['G5', 1.0], ['F#5', 2.5]] },
    { harp: ['A2', 'E3', 'G3', 'C4', 'E4', 'C4', 'G3', 'E3'], mar: [['E5', 1.5], ['C5', 3.0]] },
    { harp: ['F2', 'C3', 'E3', 'A3', 'C4', 'E4', 'C4', 'A3'], pad: ['F3', 'A3', 'C4'], mar: [['A4', 1.0], ['B4', 2.5]] },
    { harp: ['G2', 'D3', 'G3', 'C4', 'D4', 'B3', 'G3', 'D3'], mar: [['D5', 1.0], ['G5', 2.75]] },
  ];
  const hrp = emptySteps();
  const mar = emptySteps();
  const pad = emptySteps();
  bars.forEach((bar, bIdx) => {
    const o = bIdx * spb;
    bar.harp.forEach((n, s) => pushUnique(hrp, o + s, n));
    if (bar.pad) pushUnique(pad, o, bar.pad);
    bar.mar.forEach(([n, bt]) => pushUnique(mar, beatToStep(o, bt, spb), n));
  });
  return {
    id: 'preset-ambient-stream',
    sourceSampleId: 'puzzle_ambient_stream',
    group: 'long',
    title: 'Лісовий струмочок',
    subtitle: 'Пазли · 8 тактів · Арфа, маримба і фон',
    bpm: 70,
    stepCount: 64,
    stepsPerBar: 8,
    scaleId: 'c_major',
    tracks: [
      makeTrackFromSteps('as-hrp', 'harp', hrp, 0.74),
      makeTrackFromSteps('as-mar', 'marimba', mar, 0.7),
      makeTrackFromSteps('as-pad', 'pad', pad, 0.54),
    ],
  };
}

function buildUkuleleAmbient(): RoomComposition {
  const spb = 8 as const;
  const bars: { bass: string; guitar: string[]; pad?: string[]; mar: [string, number][]; cel?: [string, number] }[] = [
    { bass: 'D2', guitar: ['D3', 'F#3', 'A3', 'C#4'], pad: ['D3', 'F#3', 'A3'], mar: [['F#5', 0.5], ['A5', 1.5], ['E5', 3.0]], cel: ['D6', 2.0] },
    { bass: 'B2', guitar: ['B2', 'F#3', 'A3', 'D4'], mar: [['D5', 1.0], ['F#5', 2.5]] },
    { bass: 'G2', guitar: ['G2', 'D3', 'G3', 'B3', 'F#4'], pad: ['G3', 'B3', 'D4'], mar: [['B4', 0.5], ['D5', 1.5], ['G5', 3.0]], cel: ['B5', 2.5] },
    { bass: 'A2', guitar: ['A2', 'E3', 'A3', 'C#4'], mar: [['E5', 1.0], ['C#5', 2.75]] },
    { bass: 'F#2', guitar: ['F#2', 'C#3', 'F#3', 'A3'], pad: ['F#3', 'A3', 'C#4'], mar: [['A4', 0.5], ['C#5', 2.0]], cel: ['F#5', 3.0] },
    { bass: 'B2', guitar: ['B2', 'F#3', 'A3', 'D4'], mar: [['D5', 1.0], ['E5', 2.5]] },
    { bass: 'G2', guitar: ['G2', 'D3', 'G3', 'B3'], pad: ['G3', 'B3', 'D4'], mar: [['B4', 0.5], ['D5', 1.5], ['F#5', 3.0]], cel: ['A5', 2.0] },
    { bass: 'A2', guitar: ['A2', 'E3', 'G3', 'D4'], mar: [['E5', 1.0], ['D5', 2.25], ['C#5', 3.25]] },
  ];
  const mar = emptySteps();
  const cel = emptySteps();
  const gtr = emptySteps();
  const bas = emptySteps();
  const pad = emptySteps();
  bars.forEach((bar, bIdx) => {
    const o = bIdx * spb;
    pushUnique(bas, o, bar.bass);
    pushUnique(bas, o + 4, bar.bass);
    pushUnique(gtr, o, bar.guitar);
    if (bar.pad) pushUnique(pad, o, bar.pad);
    bar.mar.forEach(([n, bt]) => pushUnique(mar, beatToStep(o, bt, spb), n));
    if (bar.cel) pushUnique(cel, beatToStep(o, bar.cel[1], spb), bar.cel[0]);
  });
  return {
    id: 'preset-ambient-ukulele',
    sourceSampleId: 'puzzle_ambient_ukulele',
    group: 'long',
    title: 'Сонячна майстерня',
    subtitle: 'Пазли · 8 тактів · Гітара, маримба, челеста і бас',
    bpm: 74,
    stepCount: 64,
    stepsPerBar: 8,
    scaleId: 'd_major',
    tracks: [
      makeTrackFromSteps('au-mar', 'marimba', mar, 0.72),
      makeTrackFromSteps('au-cel', 'celesta', cel, 0.65),
      makeTrackFromSteps('au-gtr', 'guitar', gtr, 0.64),
      makeTrackFromSteps('au-bas', 'bass', bas, 0.72),
      makeTrackFromSteps('au-pad', 'pad', pad, 0.48),
    ],
  };
}

function buildSimsSunroom(): RoomComposition {
  const spb = 8 as const;
  const bars: { lh: string[]; mel: [string, number][] }[] = [
    { lh: ['Eb2', 'Bb2', 'F3', 'G3', 'Bb3', 'D4', 'Bb3', 'G3'], mel: [['G5', 0.5], ['F5', 2.25], ['D5', 3.0]] },
    { lh: ['C2', 'G2', 'D3', 'Eb3', 'G3', 'Bb3', 'G3', 'Eb3'], mel: [['Eb5', 0.25], ['D5', 2.0], ['Bb4', 3.0]] },
    { lh: ['Ab2', 'Eb3', 'G3', 'Bb3', 'C4', 'Eb4', 'C4', 'Bb3'], mel: [['C5', 0.0], ['Eb5', 1.5], ['G5', 2.5]] },
    { lh: ['Bb2', 'F3', 'G3', 'C4', 'Eb4', 'F4', 'Eb4', 'C4'], mel: [['F5', 0.0], ['Eb5', 1.75], ['D5', 2.75]] },
    { lh: ['G2', 'D3', 'F3', 'Bb3', 'D4', 'F4', 'D4', 'Bb3'], mel: [['Bb4', 0.5], ['D5', 1.5], ['G5', 2.5]] },
    { lh: ['C3', 'G3', 'Bb3', 'D4', 'Eb4', 'G4', 'Eb4', 'D4'], mel: [['Ab5', 0.0], ['G5', 1.25], ['F5', 2.5], ['Eb5', 3.25]] },
    { lh: ['F2', 'C3', 'Eb3', 'G3', 'Ab3', 'C4', 'Ab3', 'G3'], mel: [['Eb5', 0.0], ['C5', 1.5], ['G5', 2.75]] },
    { lh: ['Bb2', 'F3', 'Ab3', 'C4', 'Eb4', 'C4', 'Ab3', 'F3'], mel: [['F5', 0.25], ['Eb5', 1.75], ['C5', 2.75]] },
    { lh: ['Eb2', 'Bb2', 'D3', 'G3', 'Bb3', 'D4', 'Eb4', 'Bb3'], mel: [['Bb5', 0.0], ['G5', 1.6], ['F5', 2.75]] },
    { lh: ['Ab2', 'Eb3', 'G3', 'C4', 'D4', 'Eb4', 'C4', 'G3'], mel: [['G5', 0.25], ['D5', 1.75], ['Eb5', 3.0]] },
    { lh: ['F2', 'C3', 'Eb3', 'Ab3', 'C4', 'Eb4', 'C4', 'Ab3'], mel: [['C5', 0.0], ['Eb5', 1.25], ['F5', 2.5]] },
    { lh: ['Bb2', 'F3', 'Ab3', 'C4', 'Eb4', 'F4', 'Eb4', 'C4'], mel: [['F5', 0.0], ['Eb5', 1.5], ['D5', 2.5]] },
  ];
  const mel = emptySteps();
  const lh = emptySteps();
  bars.forEach((bar, bIdx) => {
    const o = bIdx * spb;
    bar.lh.forEach((n, s) => pushUnique(lh, o + s, n));
    bar.mel.forEach(([n, bt]) => pushUnique(mel, beatToStep(o, bt, spb), n));
  });
  return {
    id: 'preset-ambient-sunroom',
    sourceSampleId: 'puzzle_ambient_sims_sunroom',
    group: 'long',
    title: 'Сонячна вітальня',
    subtitle: 'Розмальовки та пазли · 12 тактів · Фортепіано',
    bpm: 72,
    stepCount: 96,
    stepsPerBar: 8,
    scaleId: 'eb_major',
    tracks: [
      makeTrackFromSteps('sr-mel', 'piano', mel, 0.78),
      makeTrackFromSteps('sr-lh', 'piano', lh, 0.56),
    ],
  };
}

function buildSimsAttic(): RoomComposition {
  const spb = 6 as const;
  const bars: { lh: string[]; mel: [string, number][]; cel?: [string, number] }[] = [
    { lh: ['A2', 'E3', 'B3', 'C4', 'E4', 'B3'], mel: [['E5', 0.0], ['D5', 2.0]] },
    { lh: ['F2', 'C3', 'E3', 'A3', 'C4', 'A3'], mel: [['C5', 0.0]] },
    { lh: ['C3', 'G3', 'B3', 'D4', 'E4', 'B3'], mel: [['G5', 0.0], ['E5', 2.0]], cel: ['B5', 0.5] },
    { lh: ['G2', 'D3', 'E3', 'B3', 'D4', 'B3'], mel: [['D5', 0.0]] },
    { lh: ['D2', 'A2', 'C3', 'E3', 'F3', 'A3'], mel: [['F5', 0.0], ['E5', 1.5], ['D5', 2.25]] },
    { lh: ['A2', 'E3', 'G3', 'C4', 'E4', 'C4'], mel: [['C5', 0.0], ['B4', 1.75]] },
    { lh: ['E2', 'B2', 'D3', 'A3', 'B3', 'A3'], mel: [['A4', 0.0]] },
    { lh: ['G#2', 'D3', 'E3', 'B3', 'D4', 'E4'], mel: [['B4', 0.0], ['G#4', 2.0]], cel: ['E5', 2.0] },
    { lh: ['F2', 'C3', 'E3', 'G3', 'A3', 'C4'], mel: [['A5', 0.0], ['G5', 2.0]], cel: ['C6', 0.0] },
    { lh: ['E2', 'B2', 'D3', 'G3', 'B3', 'G3'], mel: [['G5', 0.0], ['F#5', 1.75]] },
    { lh: ['D2', 'A2', 'C3', 'E3', 'F3', 'A3'], mel: [['E5', 0.0], ['D5', 2.0]] },
    { lh: ['E2', 'C3', 'G3', 'B3', 'C4', 'G3'], mel: [['C5', 0.0]], cel: ['G5', 1.0] },
    { lh: ['F2', 'C3', 'E3', 'A3', 'C4', 'E4'], mel: [['A5', 0.0], ['E5', 1.5]] },
    { lh: ['G2', 'D3', 'E3', 'C4', 'D4', 'C4'], mel: [['D5', 0.0], ['C5', 2.0]] },
    { lh: ['D2', 'A2', 'C3', 'E3', 'F3', 'A3'], mel: [['F5', 0.0], ['E5', 1.5]] },
    { lh: ['E2', 'B2', 'D3', 'A3', 'B3', 'D4'], mel: [['B4', 0.0], ['D5', 1.5]], cel: ['E5', 2.0] },
  ];
  const mel = emptySteps();
  const lh = emptySteps();
  const cel = emptySteps();
  bars.forEach((bar, bIdx) => {
    const o = bIdx * spb;
    bar.lh.forEach((n, s) => pushUnique(lh, o + s, n));
    bar.mel.forEach(([n, bt]) => pushUnique(mel, beatToStep(o, bt, spb), n));
    if (bar.cel) pushUnique(cel, beatToStep(o, bar.cel[1], spb), bar.cel[0]);
  });
  return {
    id: 'preset-ambient-attic',
    sourceSampleId: 'puzzle_ambient_sims_attic',
    group: 'long',
    title: 'Тиха мансарда',
    subtitle: 'Розмальовки та пазли · 16 тактів (вальс 3/4) · Піаніно й челеста',
    bpm: 80,
    stepCount: 96,
    stepsPerBar: 6,
    scaleId: 'a_minor',
    tracks: [
      makeTrackFromSteps('sa-mel', 'piano', mel, 0.78),
      makeTrackFromSteps('sa-lh', 'piano', lh, 0.56),
      makeTrackFromSteps('sa-cel', 'celesta', cel, 0.54),
    ],
  };
}

function buildSimsPorch(): RoomComposition {
  const spb = 8 as const;
  const bars: { lh: string[]; mel: [string, number][]; pad?: string[] }[] = [
    { lh: ['Ab2', 'Eb3', 'G3', 'Bb3', 'C4', 'Eb4', 'C4', 'Bb3'], mel: [['C5', 0.0], ['Eb5', 1.25], ['G5', 2.5]], pad: ['Ab3', 'C4', 'G4'] },
    { lh: ['G2', 'Eb3', 'G3', 'Bb3', 'Eb4', 'Bb3', 'G3', 'Eb3'], mel: [['F5', 0.5], ['Eb5', 1.75], ['Bb4', 3.25]] },
    { lh: ['F2', 'C3', 'Eb3', 'G3', 'Ab3', 'C4', 'Ab3', 'G3'], mel: [['C5', 0.0], ['Ab4', 1.75], ['Eb5', 2.85]] },
    { lh: ['Db2', 'Ab2', 'Eb3', 'F3', 'Ab3', 'C4', 'Ab3', 'F3'], mel: [['F5', 0.0], ['Eb5', 2.0], ['C5', 3.0]] },
    { lh: ['C3', 'Eb3', 'G3', 'Ab3', 'C4', 'Eb4', 'C4', 'Ab3'], mel: [['G5', 0.25], ['F5', 1.75], ['Eb5', 2.9]], pad: ['C4', 'Eb4', 'G4'] },
    { lh: ['Db2', 'Ab2', 'C3', 'F3', 'Ab3', 'C4', 'Ab3', 'F3'], mel: [['Ab5', 0.0], ['F5', 1.5], ['Eb5', 2.75]] },
    { lh: ['Bb2', 'F3', 'Ab3', 'C4', 'Db4', 'F4', 'Db4', 'C4'], mel: [['Db5', 0.25], ['C5', 1.9], ['Ab4', 2.9]] },
    { lh: ['Eb2', 'Bb2', 'Db3', 'F3', 'Ab3', 'Bb3', 'Ab3', 'F3'], mel: [['Bb4', 0.0], ['C5', 2.0], ['Db5', 3.1]] },
    { lh: ['F2', 'C3', 'Eb3', 'G3', 'Ab3', 'C4', 'Eb4', 'C4'], mel: [['Ab5', 0.0], ['G5', 1.75], ['F5', 2.75]], pad: ['F3', 'Ab3', 'Eb4'] },
    { lh: ['Db2', 'Ab2', 'C3', 'Eb3', 'F3', 'Ab3', 'F3', 'Eb3'], mel: [['Eb5', 0.25], ['F5', 1.9], ['Ab5', 2.9]] },
    { lh: ['Bb2', 'F3', 'Ab3', 'Db4', 'F4', 'Db4', 'Ab3', 'F3'], mel: [['F5', 0.0], ['Eb5', 1.6], ['Db5', 2.75]] },
    { lh: ['Eb2', 'Bb2', 'Db3', 'F3', 'Ab3', 'C4', 'Ab3', 'F3'], mel: [['Eb5', 0.0], ['C5', 1.6], ['Bb4', 2.8]] },
  ];
  const mel = emptySteps();
  const lh = emptySteps();
  const pad = emptySteps();
  bars.forEach((bar, bIdx) => {
    const o = bIdx * spb;
    bar.lh.forEach((n, s) => pushUnique(lh, o + s, n));
    bar.mel.forEach(([n, bt]) => pushUnique(mel, beatToStep(o, bt, spb), n));
    if (bar.pad) pushUnique(pad, o, bar.pad);
  });
  return {
    id: 'preset-ambient-porch',
    sourceSampleId: 'puzzle_ambient_sims_porch',
    group: 'long',
    title: 'Прогулянка верандою',
    subtitle: 'Розмальовки та пазли · 12 тактів · Фортепіано й теплий фон',
    bpm: 78,
    stepCount: 96,
    stepsPerBar: 8,
    scaleId: 'ab_major',
    tracks: [
      makeTrackFromSteps('sp-mel', 'piano', mel, 0.78),
      makeTrackFromSteps('sp-lh', 'piano', lh, 0.56),
      makeTrackFromSteps('sp-pad', 'pad', pad, 0.52),
    ],
  };
}

function buildSimsGarden(): RoomComposition {
  const spb = 8 as const;
  const bars: { lh: string[]; mel: [string, number][]; harp: [string, number][] }[] = [
    { lh: ['E2', 'B2', 'F#3', 'G#3', 'B3', 'D#4', 'B3', 'G#3'], mel: [['G#5', 0.5], ['F#5', 2.5]], harp: [['B4', 1.0], ['D#5', 3.0]] },
    { lh: ['C#2', 'G#2', 'D#3', 'E3', 'G#3', 'B3', 'G#3', 'E3'], mel: [['E5', 0.25], ['D#5', 2.1], ['B4', 3.1]], harp: [['G#4', 1.5], ['B5', 3.25]] },
    { lh: ['A2', 'E3', 'G#3', 'B3', 'C#4', 'E4', 'C#4', 'B3'], mel: [['C#5', 0.0], ['E5', 1.75], ['G#5', 3.0]], harp: [['E4', 0.5], ['B4', 2.5]] },
    { lh: ['B2', 'F#3', 'G#3', 'C#4', 'E4', 'F#4', 'E4', 'C#4'], mel: [['F#5', 0.25], ['E5', 2.2], ['D#5', 3.15]], harp: [['B4', 1.5]] },
    { lh: ['G#2', 'D#3', 'F#3', 'B3', 'D#4', 'F#4', 'D#4', 'B3'], mel: [['B4', 0.5], ['D#5', 1.75], ['G#5', 3.0]], harp: [['F#4', 1.0], ['B5', 2.75]] },
    { lh: ['C#3', 'G#3', 'B3', 'D#4', 'E4', 'G#4', 'E4', 'D#4'], mel: [['A5', 0.0], ['G#5', 1.5], ['F#5', 3.0]], harp: [['B4', 0.5], ['E5', 2.25]] },
    { lh: ['F#2', 'C#3', 'E3', 'G#3', 'A3', 'C#4', 'A3', 'G#3'], mel: [['E5', 0.25], ['C#5', 2.0], ['G#5', 3.1]], harp: [['A4', 1.5]] },
    { lh: ['B2', 'F#3', 'A3', 'C#4', 'E4', 'C#4', 'A3', 'F#3'], mel: [['F#5', 0.0], ['E5', 1.75], ['C#5', 3.0]], harp: [['D#5', 2.5]] },
    { lh: ['A2', 'E3', 'G#3', 'B3', 'C#4', 'E4', 'G#4', 'E4'], mel: [['B5', 0.0], ['G#5', 1.9], ['E5', 3.0]], harp: [['C#5', 1.0], ['G#5', 3.0]] },
    { lh: ['G#2', 'D#3', 'F#3', 'B3', 'D#4', 'B3', 'F#3', 'D#3'], mel: [['F#5', 0.25], ['D#5', 2.0], ['B4', 3.2]], harp: [['B4', 1.5]] },
    { lh: ['F#2', 'C#3', 'E3', 'G#3', 'A3', 'C#4', 'E4', 'C#4'], mel: [['C#5', 0.0], ['E5', 1.6], ['F#5', 3.0]], harp: [['A4', 0.5], ['E5', 2.5]] },
    { lh: ['B2', 'F#3', 'A3', 'C#4', 'E4', 'F#4', 'E4', 'C#4'], mel: [['E5', 0.0], ['D#5', 1.6], ['B4', 2.9]], harp: [['F#4', 1.0], ['C#5', 2.75]] },
  ];
  const mel = emptySteps();
  const lh = emptySteps();
  const hrp = emptySteps();
  bars.forEach((bar, bIdx) => {
    const o = bIdx * spb;
    bar.lh.forEach((n, s) => pushUnique(lh, o + s, n));
    bar.mel.forEach(([n, bt]) => pushUnique(mel, beatToStep(o, bt, spb), n));
    bar.harp.forEach(([n, bt]) => pushUnique(hrp, beatToStep(o, bt, spb), n));
  });
  return {
    id: 'preset-ambient-garden',
    sourceSampleId: 'puzzle_ambient_sims_garden',
    group: 'long',
    title: 'Замальовки в саду',
    subtitle: 'Розмальовки та пазли · 12 тактів · Піаніно й арфа',
    bpm: 66,
    stepCount: 96,
    stepsPerBar: 8,
    scaleId: 'e_major',
    tracks: [
      makeTrackFromSteps('sg-mel', 'piano', mel, 0.78),
      makeTrackFromSteps('sg-lh', 'piano', lh, 0.56),
      makeTrackFromSteps('sg-hrp', 'harp', hrp, 0.58),
    ],
  };
}

export const MUSIC_ROOM_LONG_PRESETS: readonly RoomComposition[] = [
  buildMeadowAmbient(),
  buildHearthAmbient(),
  buildStreamAmbient(),
  buildUkuleleAmbient(),
  buildSimsSunroom(),
  buildSimsAttic(),
  buildSimsPorch(),
  buildSimsGarden(),
];

export const ALL_MUSIC_ROOM_PRESETS: readonly RoomComposition[] = [
  ...MUSIC_ROOM_PRESETS,
  ...MUSIC_ROOM_LONG_PRESETS,
];

const STORAGE_KEY = 'friendly-visits-music-room-v1';

export function loadSavedCompositions(): RoomComposition[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is RoomComposition =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.title === 'string' &&
          typeof item.bpm === 'number' &&
          Array.isArray(item.tracks)
      )
      .map((item) => {
        const rawCount = Number(item.stepCount);
        const stepCount =
          Number.isFinite(rawCount) && rawCount >= 6 && rawCount <= MAX_STEPS
            ? Math.round(rawCount)
            : 16;
        const stepsPerBar: 6 | 8 = item.stepsPerBar === 6 ? 6 : 8;
        return {
          ...item,
          stepCount,
          stepsPerBar,
          tracks: item.tracks
            .filter(
              (t) =>
                t &&
                typeof t.instrument === 'string' &&
                t.instrument in ROOM_INSTRUMENT_MAP &&
                Array.isArray(t.steps)
            )
            .map((t) => ({
              ...t,
              steps: Array.from({ length: MAX_STEPS }, (_, idx) =>
                Array.isArray(t.steps[idx]) ? t.steps[idx].filter((n) => typeof n === 'string') : []
              ),
            })),
        };
      })
      .filter((item) => item.tracks.length > 0);
  } catch {
    return [];
  }
}

export function saveCompositions(items: RoomComposition[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}
