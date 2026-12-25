export type SpeechRate = 0.6 | 0.7 | 0.8 | 0.9 | 1.0 | 1.1 | 1.2;

export const SPEECH_RATE_OPTIONS: ReadonlyArray<SpeechRate> = [0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2];
export const DEFAULT_SPEECH_RATE: SpeechRate = 0.8;

export interface AudioSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  speechEnabled: boolean;
  speechRate: SpeechRate;
}

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  musicEnabled: true,
  sfxEnabled: true,
  speechEnabled: true,
  speechRate: DEFAULT_SPEECH_RATE,
};

export interface RecentMusicEntry {
  sampleId: string;
  contextLabel: string;
  playedAt: number;
}

const SETTINGS_STORAGE_KEY = 'zviryata_v_gosti_audio_settings_v1';
const RECENT_MUSIC_STORAGE_KEY = 'zviryata_v_gosti_recent_music_v1';
const MAX_RECENT_MUSIC = 5;

export function normalizeSpeechRate(value: unknown): SpeechRate {
  if (typeof value !== 'number' || !Number.isFinite(value)) return DEFAULT_SPEECH_RATE;
  const rounded = Math.round(value * 10) / 10;
  let closest: SpeechRate = DEFAULT_SPEECH_RATE;
  let minDiff = Infinity;
  for (const opt of SPEECH_RATE_OPTIONS) {
    const diff = Math.abs(opt - rounded);
    if (diff < minDiff) {
      minDiff = diff;
      closest = opt;
    }
  }
  return closest;
}

export function loadAudioSettings(): AudioSettings {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { ...DEFAULT_AUDIO_SETTINGS };
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_AUDIO_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AudioSettings>;
    return {
      musicEnabled: typeof parsed.musicEnabled === 'boolean' ? parsed.musicEnabled : true,
      sfxEnabled: typeof parsed.sfxEnabled === 'boolean' ? parsed.sfxEnabled : true,
      speechEnabled: typeof parsed.speechEnabled === 'boolean' ? parsed.speechEnabled : true,
      speechRate: normalizeSpeechRate(parsed.speechRate),
    };
  } catch {
    return { ...DEFAULT_AUDIO_SETTINGS };
  }
}

export function saveAudioSettings(settings: AudioSettings): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadRecentMusic(): RecentMusicEntry[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(RECENT_MUSIC_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: RecentMusicEntry[] = [];
    for (const item of parsed) {
      if (
        item &&
        typeof item === 'object' &&
        typeof (item as RecentMusicEntry).sampleId === 'string' &&
        typeof (item as RecentMusicEntry).contextLabel === 'string' &&
        typeof (item as RecentMusicEntry).playedAt === 'number'
      ) {
        valid.push({
          sampleId: (item as RecentMusicEntry).sampleId,
          contextLabel: (item as RecentMusicEntry).contextLabel,
          playedAt: (item as RecentMusicEntry).playedAt,
        });
      }
      if (valid.length >= MAX_RECENT_MUSIC) break;
    }
    return valid;
  } catch {
    return [];
  }
}

export function pushRecentMusic(
  existing: RecentMusicEntry[],
  sampleId: string,
  contextLabel: string,
  playedAt: number = Date.now()
): RecentMusicEntry[] {
  return [{ sampleId, contextLabel, playedAt }, ...existing].slice(0, MAX_RECENT_MUSIC);
}

export function saveRecentMusic(entries: RecentMusicEntry[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(
      RECENT_MUSIC_STORAGE_KEY,
      JSON.stringify(entries.slice(0, MAX_RECENT_MUSIC))
    );
  } catch {
    // Ignore storage quota errors
  }
}
