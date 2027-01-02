import {
  RecentMusicEntry,
  loadRecentMusic,
  pushRecentMusic,
  saveRecentMusic,
} from './audioSettings';
import { getSharedAudioContext, getSharedRoomImpulse } from './sharedAudioContext';

export type MusicInstrumentId =
  | 'guitar'
  | 'ukulele'
  | 'harp'
  | 'marimba'
  | 'celesta'
  | 'flute'
  | 'piano'
  | 'bass'
  | 'pad'
  | 'shaker';

export type MusicCategoryId = 'acoustic' | 'cozy' | 'playful' | 'celebration' | 'theme' | 'ambient';

export interface MusicSampleDef {
  id: string;
  title: string;
  category: MusicCategoryId;
  instrumentsLabel: string;
  moodNote: string;
  durationSec: number;
  tempoBpm: number;
  loopable?: boolean;
}

export const MUSIC_CATEGORIES: { id: MusicCategoryId; label: string }[] = [
  { id: 'acoustic', label: 'Гітара та укулеле' },
  { id: 'cozy', label: 'Затишні та казкові' },
  { id: 'playful', label: 'Веселі та ігрові' },
  { id: 'celebration', label: 'Святкові та нагороди' },
  { id: 'theme', label: 'Міні-теми та заставки' },
  { id: 'ambient', label: 'Фонові для пазлів (зациклені)' },
];

export const MUSIC_SAMPLES: MusicSampleDef[] = [
  // Acoustic & Folk
  {
    id: 'guitar_morning',
    title: 'Ранок на галявині',
    category: 'acoustic',
    instrumentsLabel: 'Акустична гітара',
    moodNote: 'Теплий перебір акордів G–Em–C–D',
    durationSec: 5.4,
    tempoBpm: 92,
  },
  {
    id: 'guitar_strum_sunny',
    title: 'Сонячний візит',
    category: 'acoustic',
    instrumentsLabel: 'Гітара · Бас · Шейкер',
    moodNote: 'Живий бій зі світлим фінальним акордом',
    durationSec: 4.8,
    tempoBpm: 112,
  },
  {
    id: 'ukulele_walk',
    title: 'Стежинка з укулеле',
    category: 'acoustic',
    instrumentsLabel: 'Укулеле · Щипковий бас',
    moodNote: 'Легка й сонячна прогулянка C–G–Am–F',
    durationSec: 4.6,
    tempoBpm: 118,
  },
  {
    id: 'guitar_flute_duet',
    title: 'Сніданок біля хатинки',
    category: 'acoustic',
    instrumentsLabel: 'Гітара · Сопілка',
    moodNote: 'Перебір гітари та ніжна мелодія сопілки',
    durationSec: 6.2,
    tempoBpm: 86,
  },

  // Cozy & Storytime
  {
    id: 'harp_story_open',
    title: 'Відкриття казочки',
    category: 'cozy',
    instrumentsLabel: 'Арфа',
    moodNote: 'Переливчасті арпеджіо перед читанням історії',
    durationSec: 5.2,
    tempoBpm: 84,
  },
  {
    id: 'music_box_lullaby',
    title: 'Скринька перед сном',
    category: 'cozy',
    instrumentsLabel: 'Музична скринька · Челеста',
    moodNote: 'Делікатний вальс у фа мажорі',
    durationSec: 6.4,
    tempoBpm: 102,
  },
  {
    id: 'piano_fireplace',
    title: 'Затишок у хатці',
    category: 'cozy',
    instrumentsLabel: 'М’яке піаніно',
    moodNote: 'Оксамитові акорди з теплою мелодією',
    durationSec: 5.8,
    tempoBpm: 80,
  },
  {
    id: 'harp_flute_forest',
    title: 'Тихий ліс',
    category: 'cozy',
    instrumentsLabel: 'Арфа · Сопілка · Теплий фон',
    moodNote: 'Мрійлива мініатюра для спокійних сцен',
    durationSec: 6.6,
    tempoBpm: 76,
  },

  // Playful & Marimba
  {
    id: 'marimba_breeze',
    title: 'Веселий кошик',
    category: 'playful',
    instrumentsLabel: 'Маримба · Бас',
    moodNote: 'М’які дерев’яні клавіші для зборів',
    durationSec: 4.55,
    tempoBpm: 120,
  },
  {
    id: 'marimba_celesta_hop',
    title: 'Стриб-скок до друга',
    category: 'playful',
    instrumentsLabel: 'Маримба · Челеста',
    moodNote: 'Іскриста й рухлива мелодія з дзвіночками',
    durationSec: 5.1,
    tempoBpm: 124,
  },
  {
    id: 'guitar_marimba_trip',
    title: 'Збори в гості',
    category: 'playful',
    instrumentsLabel: 'Гітара · Маримба · Бас · Шейкер',
    moodNote: 'Бадьорий ансамбль із чотирьох інструментів',
    durationSec: 5.6,
    tempoBpm: 114,
  },
  {
    id: 'kalimba_meadow',
    title: 'Лісові дзвіночки',
    category: 'playful',
    instrumentsLabel: 'Дзвіночки · Сопілка',
    moodNote: 'Пентатонічний візерунок із м’яким відлунням',
    durationSec: 4.9,
    tempoBpm: 100,
  },

  // Celebrations & Rewards
  {
    id: 'puzzle_complete_harp',
    title: 'Пазл складено!',
    category: 'celebration',
    instrumentsLabel: 'Арфа · Піаніно · Челеста',
    moodNote: 'Світлий фінальний акорд із переливом',
    durationSec: 4.2,
    tempoBpm: 108,
  },
  {
    id: 'gift_fanfare_warm',
    title: 'Сюрприз-подарунок',
    category: 'celebration',
    instrumentsLabel: 'Укулеле · Маримба · Дзвіночки',
    moodNote: 'Коротка радісна привітальна фраза',
    durationSec: 3.6,
    tempoBpm: 122,
  },
  {
    id: 'new_friend_unlock',
    title: 'Новий лісовий друг',
    category: 'celebration',
    instrumentsLabel: 'Гітара · Арфа · Сопілка',
    moodNote: 'Урочиста, але дуже ніжна мелодія відкриття',
    durationSec: 5.0,
    tempoBpm: 96,
  },
  {
    id: 'level_clear_folk',
    title: 'Ура, ми в гостях!',
    category: 'celebration',
    instrumentsLabel: 'Гітара · Сопілка · Маримба · Бас',
    moodNote: 'Дружня народно-казкова перемога',
    durationSec: 4.5,
    tempoBpm: 118,
  },

  // Mini Themes
  {
    id: 'title_waltz',
    title: 'Заставка гри (вальс)',
    category: 'theme',
    instrumentsLabel: 'Піаніно · Сопілка · Челеста',
    moodNote: 'Казковий вальс на 3/4 для титульного екрану',
    durationSec: 6.7,
    tempoBpm: 112,
  },
  {
    id: 'gallery_dream',
    title: 'Галерея спогадів',
    category: 'theme',
    instrumentsLabel: 'Арфа · Теплий фон · Челеста',
    moodNote: 'Ніжна акварельна атмосфера перегляду',
    durationSec: 6.2,
    tempoBpm: 82,
  },
  // Additional contextual miniatures
  {
    id: 'autumn_tea_cozy',
    title: 'Чай із варенням',
    category: 'cozy',
    instrumentsLabel: 'Гітара · М’яке піаніно',
    moodNote: 'Затишна пауза й тепла розмова за столом',
    durationSec: 5.2,
    tempoBpm: 84,
  },
  {
    id: 'harp_story_close',
    title: 'Сторінку закрито',
    category: 'cozy',
    instrumentsLabel: 'Арфа · Челеста',
    moodNote: 'Світлий завершальний акорд після прочитаної історії',
    durationSec: 3.8,
    tempoBpm: 88,
  },
  {
    id: 'forest_puzzle_think',
    title: 'Майстерня пазлів',
    category: 'playful',
    instrumentsLabel: 'Гітара · Маримба · Челеста',
    moodNote: 'Спокійна допитлива мелодія для початку складання',
    durationSec: 6.0,
    tempoBpm: 94,
  },
  {
    id: 'basket_pack_skip',
    title: 'Веселі кроки',
    category: 'playful',
    instrumentsLabel: 'Укулеле · Маримба · Шейкер',
    moodNote: 'Легкий ритм для збирання смаколиків у кошик',
    durationSec: 4.1,
    tempoBpm: 120,
  },
  {
    id: 'alphabet_meadow_song',
    title: 'Співоча абетка',
    category: 'theme',
    instrumentsLabel: 'Піаніно · Маримба · Дзвіночки',
    moodNote: 'Привітна мелодія відкриття абетки та цифр',
    durationSec: 4.6,
    tempoBpm: 110,
  },
  {
    id: 'door_knock_welcome',
    title: 'Двері відчиняються!',
    category: 'celebration',
    instrumentsLabel: 'Гітара · Сопілка · Челеста',
    moodNote: 'Коротка радісна зустріч біля хатинки друга',
    durationSec: 3.7,
    tempoBpm: 112,
  },

  // Long Seamless Looping Ambient Puzzle Themes
  {
    id: 'puzzle_ambient_meadow',
    title: 'Спокійна галявина',
    category: 'ambient',
    instrumentsLabel: 'Гітара · Теплий фон · Челеста',
    moodNote: 'Неспішний зациклений перебір у соль мажорі для пазлів',
    durationSec: 28.2,
    tempoBpm: 68,
    loopable: true,
  },
  {
    id: 'puzzle_ambient_hearth',
    title: 'Теплий вечір у хатці',
    category: 'ambient',
    instrumentsLabel: 'М’яке піаніно · Арфа · Сопілка',
    moodNote: 'Затишний зациклений вальс 3/4 для спокійного складання',
    durationSec: 28.4,
    tempoBpm: 76,
    loopable: true,
  },
  {
    id: 'puzzle_ambient_stream',
    title: 'Лісовий струмочок',
    category: 'ambient',
    instrumentsLabel: 'Арфа · Маримба · Теплий фон',
    moodNote: 'Плавне зациклене дзюрчання струн у до мажорі',
    durationSec: 27.4,
    tempoBpm: 70,
    loopable: true,
  },
  {
    id: 'puzzle_ambient_ukulele',
    title: 'Сонячна майстерня',
    category: 'ambient',
    instrumentsLabel: 'Акустична гітара · Маримба · Бас · Челеста',
    moodNote: 'М’яка зациклена мелодія для спокійної гри',
    durationSec: 25.9,
    tempoBpm: 74,
    loopable: true,
  },
  {
    id: 'puzzle_ambient_sims_sunroom',
    title: 'Сонячна вітальня',
    category: 'ambient',
    instrumentsLabel: 'Сольне фортепіано',
    moodNote: 'Мрійливе нью-ейдж фортепіано в мі-бемоль мажорі з плинними арпеджіо',
    durationSec: 40.0,
    tempoBpm: 72,
    loopable: true,
  },
  {
    id: 'puzzle_ambient_sims_attic',
    title: 'Тиха мансарда',
    category: 'ambient',
    instrumentsLabel: 'Фортепіано · Челеста',
    moodNote: 'Ніжний задумливий вальс 3/4 у ля мінорі з прозорими відлуннями',
    durationSec: 36.0,
    tempoBpm: 80,
    loopable: true,
  },
  {
    id: 'puzzle_ambient_sims_porch',
    title: 'Прогулянка верандою',
    category: 'ambient',
    instrumentsLabel: 'Фортепіано · Теплий фон',
    moodNote: 'Світла лірична мелодія у ля-бемоль мажорі з м’якими переливами',
    durationSec: 36.9,
    tempoBpm: 78,
    loopable: true,
  },
  {
    id: 'puzzle_ambient_sims_garden',
    title: 'Замальовки в саду',
    category: 'ambient',
    instrumentsLabel: 'Фортепіано · Арфа',
    moodNote: 'Прозоре імпресіоністичне фортепіано в мі мажорі з краплями арфи',
    durationSec: 43.6,
    tempoBpm: 66,
    loopable: true,
  },
];

export const PUZZLE_AMBIENT_IDS: readonly string[] = [
  'puzzle_ambient_meadow',
  'puzzle_ambient_hearth',
  'puzzle_ambient_stream',
  'puzzle_ambient_ukulele',
  'puzzle_ambient_sims_sunroom',
  'puzzle_ambient_sims_attic',
  'puzzle_ambient_sims_porch',
  'puzzle_ambient_sims_garden',
];

interface LoopBarSpec {
  barDurationSec: number;
  totalBars: number;
}

// ---------- Pitch Helpers ----------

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

function noteToFreq(note: string): number {
  const m = /^([A-G][#b]?)(-?\d)$/.exec(note.trim());
  if (!m) return 440;
  const semi = NOTE_SEMITONES[m[1]] ?? 0;
  const octave = Number(m[2]);
  const midi = (octave + 1) * 12 + semi;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// ---------- Acoustic-Inspired Synthesis Engine ----------

interface VoiceBus {
  ctx: AudioContext;
  dry: GainNode;
  reverb: GainNode;
  baseTime: number;
  pluckCache: Map<string, AudioBuffer>;
}

class MusicPreviewEngine {
  private ctx: AudioContext | null = null;
  private musicOutGain: GainNode | null = null;
  private musicCompressor: DynamicsCompressorNode | null = null;
  private activeSessionGain: GainNode | null = null;
  private activeDuckGain: GainNode | null = null;
  private activeRevSend: GainNode | null = null;
  private activeStopTimer: number | null = null;
  private activeLoopTimer: number | null = null;
  private activeSessionId = 0;
  private activeSampleId: string | null = null;
  private activeIsCue = false;
  private activeIsLoop = false;
  private activeCuePriority = 0;
  private lastPuzzleAmbientId: string | null = null;
  private lastCueBySlot = new Map<string, string>();
  private pendingLoop: {
    sampleId: string;
    contextLabel: string;
    volume: number;
    priority: number;
  } | null = null;
  private musicEnabled = true;
  private ducked = false;
  private recentMusic: RecentMusicEntry[] = loadRecentMusic();
  private recentListeners = new Set<(entries: RecentMusicEntry[]) => void>();
  private onEndedCb: (() => void) | null = null;
  private cueEndListeners = new Set<() => void>();
  private pluckCache = new Map<string, AudioBuffer>();
  private noiseBuffer: AudioBuffer | null = null;

  private ensureContext(): AudioContext | null {
    const ctx = getSharedAudioContext();
    if (!ctx) return null;
    if (this.ctx !== ctx) {
      this.ctx = ctx;
      this.musicOutGain = null;
      this.musicCompressor = null;
      this.activeSessionGain = null;
      this.activeDuckGain = null;
      this.noiseBuffer = null;
      this.pluckCache.clear();
    }
    return ctx;
  }

  private ensureOutputBus(ctx: AudioContext): DynamicsCompressorNode {
    if (!this.musicOutGain || !this.musicCompressor) {
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-12, ctx.currentTime);
      compressor.knee.setValueAtTime(18, ctx.currentTime);
      compressor.ratio.setValueAtTime(2.6, ctx.currentTime);
      compressor.attack.setValueAtTime(0.015, ctx.currentTime);
      compressor.release.setValueAtTime(0.24, ctx.currentTime);

      const master = ctx.createGain();
      master.gain.value = 0.78;

      compressor.connect(master);
      master.connect(ctx.destination);

      this.musicCompressor = compressor;
      this.musicOutGain = master;
    }

    return this.musicCompressor;
  }

  private persistentConvolver: ConvolverNode | null = null;
  private persistentConvolverCtx: AudioContext | null = null;

  private getPersistentConvolver(ctx: AudioContext, target: AudioNode): ConvolverNode {
    if (!this.persistentConvolver || this.persistentConvolverCtx !== ctx) {
      const convolver = ctx.createConvolver();
      convolver.normalize = true;
      convolver.buffer = getSharedRoomImpulse(ctx);
      convolver.connect(target);
      this.persistentConvolver = convolver;
      this.persistentConvolverCtx = ctx;
    }
    return this.persistentConvolver;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 0.65);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  /**
   * Karplus-Strong plucked string buffer synthesis for realistic warm nylon guitar,
   * bright ukulele, and shimmering harp notes.
   */
  private getPluckBuffer(
    ctx: AudioContext,
    freq: number,
    durationSec: number,
    decay: number,
    brightness: number
  ): AudioBuffer {
    const key = `${Math.round(freq * 10)}_${Math.round(durationSec * 10)}_${Math.round(decay * 1000)}_${Math.round(brightness * 100)}`;
    const existing = this.pluckCache.get(key);
    if (existing && existing.sampleRate === ctx.sampleRate) {
      return existing;
    }

    const sr = ctx.sampleRate;
    // Cap synthetic string buffer length so mobile/tablet CPUs don't stall scheduling
    const cappedDuration = Math.min(durationSec, 1.75);
    const totalLen = Math.max(128, Math.floor(sr * cappedDuration));
    const buf = ctx.createBuffer(1, totalLen, sr);
    const out = buf.getChannelData(0);

    const period = Math.max(8, sr / freq);
    const N = Math.floor(period);
    const line = new Float32Array(N);

    // Warm shaped excitation burst (deterministic blend of soft noise + fingerbody pulse)
    let prevNoise = 0;
    let seed = (Math.round(freq * 17) + 12345) >>> 0;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return (seed / 0xffffffff) * 2 - 1;
    };
    for (let i = 0; i < N; i++) {
      const r = rand();
      prevNoise = prevNoise + (r - prevNoise) * brightness;
      const body = Math.sin((2 * Math.PI * i) / N) * 0.25;
      line[i] = prevNoise * 0.8 + body;
    }

    // Remove DC offset for clean low end
    let mean = 0;
    for (let i = 0; i < N; i++) mean += line[i];
    mean /= N;
    for (let i = 0; i < N; i++) line[i] -= mean;

    let idx = 0;
    for (let i = 0; i < totalLen; i++) {
      const cur = line[idx];
      const nextIdx = (idx + 1) % N;
      const nxt = line[nextIdx];
      // Two-point averaging filter models string energy loss into warm wood
      const blend = 0.5 * brightness + 0.5 * 0.45;
      const avg = (cur * blend + nxt * (1 - blend)) * decay;
      line[idx] = avg;
      // Gentle anti-click onset & tail fade
      let s = cur;
      if (i < 24) s *= i / 24;
      const tail = totalLen - i;
      if (tail < 1200) s *= tail / 1200;
      out[i] = s;
      idx = nextIdx;
    }

    // Keep cache bounded
    if (this.pluckCache.size > 160) {
      this.pluckCache.clear();
    }
    this.pluckCache.set(key, buf);
    return buf;
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.pendingLoop = null;
      if (this.activeIsCue) {
        this.stop();
      }
    }
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public setDucked(ducked: boolean): void {
    this.ducked = ducked;
    if (this.activeDuckGain && this.ctx && this.activeIsCue) {
      const now = this.ctx.currentTime;
      const target = ducked ? 0.28 : 1.0;
      try {
        this.activeDuckGain.gain.cancelScheduledValues(now);
        this.activeDuckGain.gain.setValueAtTime(Math.max(0.05, this.activeDuckGain.gain.value), now);
        this.activeDuckGain.gain.linearRampToValueAtTime(target, now + (ducked ? 0.14 : 0.32));
      } catch {
        // ignore
      }
    }
  }

  public getRecentMusic(): RecentMusicEntry[] {
    return this.recentMusic;
  }

  public subscribeRecentMusic(listener: (entries: RecentMusicEntry[]) => void): () => void {
    this.recentListeners.add(listener);
    return () => {
      this.recentListeners.delete(listener);
    };
  }

  private recordRecentCue(sampleId: string, contextLabel: string): void {
    this.recentMusic = pushRecentMusic(this.recentMusic, sampleId, contextLabel);
    saveRecentMusic(this.recentMusic);
    this.recentListeners.forEach((listener) => {
      try {
        listener(this.recentMusic);
      } catch {
        // ignore
      }
    });
  }

  public stop(fadeOutSec: number = 0.3): void {
    this.activeSessionId += 1;
    if (this.activeStopTimer !== null) {
      window.clearTimeout(this.activeStopTimer);
      this.activeStopTimer = null;
    }
    if (this.activeLoopTimer !== null) {
      window.clearTimeout(this.activeLoopTimer);
      this.activeLoopTimer = null;
    }
    if (this.activeSessionGain && this.ctx) {
      const g = this.activeSessionGain;
      const rev = this.activeRevSend;
      const now = this.ctx.currentTime;
      const safeFade = Math.max(0.06, fadeOutSec);
      try {
        g.gain.cancelScheduledValues(now);
        // setTargetAtTime smoothly avoids clicks/discontinuities even mid-ramp on mobile WebKit/Blink
        g.gain.setTargetAtTime(0.0001, now, safeFade / 3.5);
        window.setTimeout(() => {
          try {
            g.disconnect();
            rev?.disconnect();
          } catch {
            // ignore
          }
        }, Math.ceil((safeFade + 0.18) * 1000));
      } catch {
        // ignore
      }
      this.activeSessionGain = null;
      this.activeRevSend = null;
    }
    this.activeDuckGain = null;
    this.activeSampleId = null;
    this.activeIsCue = false;
    this.activeIsLoop = false;
    this.activeCuePriority = 0;
    this.onEndedCb = null;
    this.cueEndListeners.clear();
  }

  public stopCue(): void {
    if (this.activeIsCue) {
      this.stop(0.32);
    }
  }

  public stopLoop(fadeOutSec: number = 0.45): void {
    this.pendingLoop = null;
    if (this.activeIsLoop) {
      this.stop(fadeOutSec);
    }
  }

  private getLoopSpec(sampleId: string): LoopBarSpec | null {
    switch (sampleId) {
      case 'puzzle_ambient_meadow':
        return { barDurationSec: (60 / 68) * 4, totalBars: 8 };
      case 'puzzle_ambient_hearth':
        return { barDurationSec: (60 / 76) * 3, totalBars: 12 };
      case 'puzzle_ambient_stream':
        return { barDurationSec: (60 / 70) * 4, totalBars: 8 };
      case 'puzzle_ambient_ukulele':
        return { barDurationSec: (60 / 74) * 4, totalBars: 8 };
      case 'puzzle_ambient_sims_sunroom':
        return { barDurationSec: (60 / 72) * 4, totalBars: 12 };
      case 'puzzle_ambient_sims_attic':
        return { barDurationSec: (60 / 80) * 3, totalBars: 16 };
      case 'puzzle_ambient_sims_porch':
        return { barDurationSec: (60 / 78) * 4, totalBars: 12 };
      case 'puzzle_ambient_sims_garden':
        return { barDurationSec: (60 / 66) * 4, totalBars: 12 };
      default:
        return null;
    }
  }

  private startPlayback(
    sampleId: string,
    volume: number,
    isCue: boolean,
    priority: number,
    onEnded?: () => void,
    loopIndefinitely: boolean = false
  ): void {
    this.stop(0.18);
    const ctx = this.ensureContext();
    if (!ctx) {
      onEnded?.();
      return;
    }
    const meta = MUSIC_SAMPLES.find((s) => s.id === sampleId);
    if (!meta) {
      onEnded?.();
      return;
    }

    const sessionId = this.activeSessionId;
    const loopSpec = this.getLoopSpec(sampleId);

    // Reuse one shared compressor and one lightweight mono room convolver (no per-play allocation!)
    const masterBus = this.ensureOutputBus(ctx);
    const convolver = this.getPersistentConvolver(ctx, masterBus);

    // Extra lookahead gives mobile/tablet threads breathing room before note 1 fires
    const baseTime = ctx.currentTime + 0.14;
    const safeVol = Math.min(0.8, Math.max(0.05, volume));
    const fadeInSec = loopSpec ? 0.85 : 0.2;
    const fadeOutSec = loopSpec ? 1.1 : 0.72;

    const sessionGain = ctx.createGain();
    sessionGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    sessionGain.gain.setValueAtTime(0.0001, baseTime);
    sessionGain.gain.linearRampToValueAtTime(safeVol * 0.35, baseTime + Math.min(0.28, fadeInSec * 0.35));
    sessionGain.gain.exponentialRampToValueAtTime(Math.max(0.0002, safeVol), baseTime + fadeInSec);

    if (!loopIndefinitely) {
      // Start fade-out after the full miniature duration so final chords always ring clearly
      const fadeOutStart = baseTime + meta.durationSec + (loopSpec ? 0.15 : 0.35);
      const fadeOutEnd = fadeOutStart + fadeOutSec;
      sessionGain.gain.setValueAtTime(Math.max(0.0002, safeVol), fadeOutStart);
      sessionGain.gain.exponentialRampToValueAtTime(0.0001, fadeOutEnd);

      const totalMs = Math.ceil((fadeOutEnd - ctx.currentTime + 0.14) * 1000);
      this.activeStopTimer = window.setTimeout(() => {
        if (this.activeSessionId === sessionId && this.activeSampleId === sampleId) {
          const cb = this.onEndedCb;
          const endListeners = Array.from(this.cueEndListeners);
          const nextLoop = this.pendingLoop;
          this.pendingLoop = null;
          this.stop(0.12);
          cb?.();
          for (const listener of endListeners) {
            try {
              listener();
            } catch {
              // ignore
            }
          }
          if (nextLoop && this.musicEnabled) {
            this.recordRecentCue(nextLoop.sampleId, nextLoop.contextLabel);
            this.startPlayback(nextLoop.sampleId, nextLoop.volume, true, nextLoop.priority, undefined, true);
          }
        }
      }, totalMs);
    }

    const duckGain = ctx.createGain();
    const initialDuck = isCue && this.ducked ? 0.28 : 1.0;
    duckGain.gain.setValueAtTime(initialDuck, ctx.currentTime);

    const dry = ctx.createGain();
    dry.gain.value = loopSpec ? 0.8 : 0.88;

    // Reverb send stays inside the session gain & duck envelope so fades/ducking stay seamless
    const reverbSend = ctx.createGain();
    reverbSend.gain.value = loopSpec ? 0.36 : 0.26;

    dry.connect(duckGain);
    reverbSend.connect(duckGain);
    duckGain.connect(sessionGain);
    sessionGain.connect(masterBus);

    const revBusSend = ctx.createGain();
    revBusSend.gain.value = loopSpec ? 0.3 : 0.22;
    sessionGain.connect(revBusSend);
    revBusSend.connect(convolver);

    this.activeSessionGain = sessionGain;
    this.activeDuckGain = duckGain;
    this.activeRevSend = revBusSend;
    this.activeSampleId = sampleId;
    this.activeIsCue = isCue;
    this.activeIsLoop = loopIndefinitely;
    this.activeCuePriority = priority;
    this.onEndedCb = onEnded ?? null;

    if (loopSpec) {
      // Bar-by-bar lookahead scheduling keeps peak concurrent nodes tiny on tablets
      const lookaheadSec = 0.28;
      let barIndex = 0;
      let nextBarTime = baseTime;

      const scheduleNextBar = () => {
        if (this.activeSessionId !== sessionId || this.ctx !== ctx) return;
        if (!loopIndefinitely && barIndex >= loopSpec.totalBars) return;

        // Resync smoothly if the browser tab was backgrounded or timer throttled
        if (ctx.currentTime > nextBarTime + 0.65) {
          nextBarTime = ctx.currentTime + 0.14;
        }

        const barBus: VoiceBus = {
          ctx,
          dry,
          reverb: reverbSend,
          baseTime: nextBarTime,
          pluckCache: this.pluckCache,
        };
        this.scheduleAmbientBar(barBus, sampleId, barIndex % loopSpec.totalBars);

        barIndex += 1;
        nextBarTime += loopSpec.barDurationSec;

        if (!loopIndefinitely && barIndex >= loopSpec.totalBars) return;

        const delayMs = Math.max(80, Math.round((nextBarTime - lookaheadSec - ctx.currentTime) * 1000));
        this.activeLoopTimer = window.setTimeout(scheduleNextBar, delayMs);
      };

      scheduleNextBar();
    } else {
      const bus: VoiceBus = { ctx, dry, reverb: reverbSend, baseTime, pluckCache: this.pluckCache };
      this.scheduleSample(bus, sampleId);
    }
  }

  /** Audition playback inside the temporary Music Lab modal (ignores game mute toggle). */
  public playSample(sampleId: string, onEnded?: () => void): void {
    this.pendingLoop = null;
    const loopIndefinitely = this.getLoopSpec(sampleId) !== null;
    this.startPlayback(sampleId, 0.78, false, 10, onEnded, loopIndefinitely);
  }

  /** Contextual in-game music miniature (respects musicEnabled, ducks under speech, logs last 5). */
  public playCue(
    sampleId: string,
    contextLabel: string,
    options: { volume?: number; priority?: number; onEnded?: () => void } = {}
  ): boolean {
    if (!this.musicEnabled) {
      return false;
    }
    const meta = MUSIC_SAMPLES.find((s) => s.id === sampleId);
    if (!meta) {
      return false;
    }
    const { volume = 0.62, priority = 1, onEnded } = options;
    // Never interrupt Music Lab audition playback or a higher-priority active cue
    if (this.activeSampleId && !this.activeIsCue) {
      return false;
    }
    if (this.activeSampleId && this.activeIsCue && priority < this.activeCuePriority) {
      return false;
    }

    this.pendingLoop = null;
    this.recordRecentCue(sampleId, contextLabel);
    this.startPlayback(sampleId, volume, true, priority, onEnded, false);
    return true;
  }

  /** Quiet seamless looping background track (respects musicEnabled unless temporarily overridden, logs last 5). */
  public playLoopingCue(
    sampleId: string,
    contextLabel: string,
    options: { volume?: number; priority?: number; ignoreMusicSetting?: boolean } = {}
  ): boolean {
    const { volume = 0.46, priority = 1, ignoreMusicSetting = false } = options;
    if (!ignoreMusicSetting && !this.musicEnabled) {
      return false;
    }
    const meta = MUSIC_SAMPLES.find((s) => s.id === sampleId);
    if (!meta || !this.getLoopSpec(sampleId)) {
      return false;
    }
    if (this.activeSampleId && !this.activeIsCue) {
      return false;
    }
    if (this.activeSampleId && this.activeIsCue && priority < this.activeCuePriority) {
      // Queue behind short higher-priority cues (e.g. puzzle purchase fanfare) so background music always starts after it ends
      if (!this.activeIsLoop) {
        this.pendingLoop = { sampleId, contextLabel, volume, priority };
        return true;
      }
      return false;
    }

    this.pendingLoop = null;
    this.recordRecentCue(sampleId, contextLabel);
    this.startPlayback(sampleId, volume, true, priority, undefined, true);
    return true;
  }

  /** Randomly picks one of the long looping puzzle ambient tracks (avoids back-to-back repeats). */
  public playRandomPuzzleAmbient(
    contextLabel: string,
    options: { volume?: number; priority?: number; ignoreMusicSetting?: boolean } = {}
  ): string | null {
    const candidates =
      PUZZLE_AMBIENT_IDS.length > 1
        ? PUZZLE_AMBIENT_IDS.filter((id) => id !== this.lastPuzzleAmbientId)
        : [...PUZZLE_AMBIENT_IDS];
    const picked = candidates[Math.floor(Math.random() * candidates.length)] ?? PUZZLE_AMBIENT_IDS[0];
    this.lastPuzzleAmbientId = picked;
    const started = this.playLoopingCue(picked, contextLabel, options);
    return started ? picked : null;
  }

  /** Plays a randomly chosen cue from `sampleIds` for `slotKey`, avoiding back-to-back repeats. */
  public playRandomCue(
    slotKey: string,
    sampleIds: readonly string[],
    contextLabel: string,
    options: { volume?: number; priority?: number; onEnded?: () => void } = {}
  ): boolean {
    if (!this.musicEnabled || sampleIds.length === 0) {
      return false;
    }
    const lastId = this.lastCueBySlot.get(slotKey) ?? null;
    const candidates =
      sampleIds.length > 1 ? sampleIds.filter((id) => id !== lastId) : [...sampleIds];
    const picked = candidates[Math.floor(Math.random() * candidates.length)] ?? sampleIds[0];
    this.lastCueBySlot.set(slotKey, picked);
    return this.playCue(picked, contextLabel, options);
  }

  public isPlayingCue(): boolean {
    return this.activeSampleId !== null && this.activeIsCue && !this.activeIsLoop;
  }

  public waitForCurrentCueEnd(callback: () => void): boolean {
    if (!this.isPlayingCue()) {
      return false;
    }
    this.cueEndListeners.add(callback);
    return true;
  }

  // ---------- Instrument Primitives ----------

  private playGuitar(bus: VoiceBus, note: string, beatTime: number, dur = 1.9, vel = 0.32, reverbAmt = 0.35) {
    const freq = noteToFreq(note);
    const t = bus.baseTime + beatTime;
    const src = bus.ctx.createBufferSource();
    src.buffer = this.getPluckBuffer(bus.ctx, freq, Math.max(0.8, dur), 0.9962, 0.56);

    const body = bus.ctx.createBiquadFilter();
    body.type = 'peaking';
    body.frequency.value = Math.min(340, Math.max(140, freq * 1.1));
    body.Q.value = 1.2;
    body.gain.value = 3.5;

    const lp = bus.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(4800, freq * 9), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(700, freq * 2.5), t + Math.min(dur, 1.4));

    const gain = bus.ctx.createGain();
    gain.gain.setValueAtTime(vel, t);
    gain.gain.setValueAtTime(vel, t + dur * 0.65);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    const rev = bus.ctx.createGain();
    rev.gain.value = reverbAmt;

    src.connect(body);
    body.connect(lp);
    lp.connect(gain);
    gain.connect(bus.dry);
    gain.connect(rev);
    rev.connect(bus.reverb);
    src.start(t);
    src.stop(t + dur + 0.05);
  }

  private playGuitarChord(
    bus: VoiceBus,
    notes: string[],
    startSec: number,
    dur = 2.0,
    vel = 0.24,
    strumSec = 0.026,
    upstroke = false
  ) {
    const ordered = upstroke ? [...notes].reverse() : notes;
    ordered.forEach((n, i) => {
      const jitter = (i % 2 === 0 ? 1 : -1) * 0.002;
      this.playGuitar(bus, n, startSec + i * strumSec + jitter, dur, vel * (0.92 + (i === 0 ? 0.14 : 0)), 0.36);
    });
  }

  private playUkulele(bus: VoiceBus, note: string, startSec: number, dur = 1.15, vel = 0.26) {
    const freq = noteToFreq(note);
    const t = bus.baseTime + startSec;
    const src = bus.ctx.createBufferSource();
    src.buffer = this.getPluckBuffer(bus.ctx, freq, Math.max(0.6, dur), 0.9935, 0.72);

    const hp = bus.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 260;

    const lp = bus.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(5200, t);
    lp.frequency.exponentialRampToValueAtTime(1600, t + dur);

    const gain = bus.ctx.createGain();
    gain.gain.setValueAtTime(vel, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    const rev = bus.ctx.createGain();
    rev.gain.value = 0.28;

    src.connect(hp);
    hp.connect(lp);
    lp.connect(gain);
    gain.connect(bus.dry);
    gain.connect(rev);
    rev.connect(bus.reverb);
    src.start(t);
    src.stop(t + dur + 0.04);
  }

  private playUkeChord(bus: VoiceBus, notes: string[], startSec: number, dur = 0.95, vel = 0.2, upstroke = false) {
    const ordered = upstroke ? [...notes].reverse() : notes;
    ordered.forEach((n, i) => {
      this.playUkulele(bus, n, startSec + i * 0.018, dur, vel * (upstroke ? 0.9 : 1));
    });
  }

  private playHarp(bus: VoiceBus, note: string, startSec: number, dur = 2.8, vel = 0.26) {
    const freq = noteToFreq(note);
    const t = bus.baseTime + startSec;
    const src = bus.ctx.createBufferSource();
    src.buffer = this.getPluckBuffer(bus.ctx, freq, Math.max(1.2, dur), 0.9974, 0.62);

    const lp = bus.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(5400, freq * 10), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(900, freq * 2.4), t + dur);

    const gain = bus.ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(vel, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    const rev = bus.ctx.createGain();
    rev.gain.value = 0.68;

    src.connect(lp);
    lp.connect(gain);
    gain.connect(bus.dry);
    gain.connect(rev);
    rev.connect(bus.reverb);
    src.start(t);
    src.stop(t + dur + 0.06);
  }

  private playMarimba(bus: VoiceBus, note: string, startSec: number, dur = 0.55, vel = 0.28) {
    const freq = noteToFreq(note);
    const t = bus.baseTime + startSec;

    const fund = bus.ctx.createOscillator();
    fund.type = 'sine';
    fund.frequency.setValueAtTime(freq, t);

    // Classic rosewood marimba 4x overtone
    const overtone = bus.ctx.createOscillator();
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 4, t);

    const gFund = bus.ctx.createGain();
    gFund.gain.setValueAtTime(0.0001, t);
    gFund.gain.linearRampToValueAtTime(vel, t + 0.004);
    gFund.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    const gOver = bus.ctx.createGain();
    gOver.gain.setValueAtTime(0.0001, t);
    gOver.gain.linearRampToValueAtTime(vel * 0.28, t + 0.002);
    gOver.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.14, dur * 0.35));

    // Tiny soft mallet tap
    const tap = bus.ctx.createBufferSource();
    tap.buffer = this.getNoiseBuffer(bus.ctx);
    const bp = bus.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = Math.min(2800, Math.max(900, freq * 2.5));
    bp.Q.value = 3;
    const gTap = bus.ctx.createGain();
    gTap.gain.setValueAtTime(vel * 0.14, t);
    gTap.gain.exponentialRampToValueAtTime(0.0001, t + 0.018);

    const rev = bus.ctx.createGain();
    rev.gain.value = 0.34;

    fund.connect(gFund);
    overtone.connect(gOver);
    tap.connect(bp);
    bp.connect(gTap);

    gFund.connect(bus.dry);
    gOver.connect(bus.dry);
    gTap.connect(bus.dry);
    gFund.connect(rev);
    gOver.connect(rev);
    rev.connect(bus.reverb);

    fund.start(t);
    overtone.start(t);
    tap.start(t);
    fund.stop(t + dur + 0.04);
    overtone.stop(t + dur + 0.04);
    tap.stop(t + 0.03);
  }

  private playCelesta(bus: VoiceBus, note: string, startSec: number, dur = 1.65, vel = 0.17) {
    const freq = noteToFreq(note);
    const t = bus.baseTime + startSec;

    const osc1 = bus.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, t);

    const osc2 = bus.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, t);

    // Subtle crystalline shimmer
    const osc3 = bus.ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 3.005, t);

    const g1 = bus.ctx.createGain();
    g1.gain.setValueAtTime(0.0001, t);
    g1.gain.linearRampToValueAtTime(vel, t + 0.005);
    g1.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    const g2 = bus.ctx.createGain();
    g2.gain.setValueAtTime(0.0001, t);
    g2.gain.linearRampToValueAtTime(vel * 0.25, t + 0.003);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.6);

    const g3 = bus.ctx.createGain();
    g3.gain.setValueAtTime(0.0001, t);
    g3.gain.linearRampToValueAtTime(vel * 0.12, t + 0.002);
    g3.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.35);

    const rev = bus.ctx.createGain();
    rev.gain.value = 0.72;

    osc1.connect(g1);
    osc2.connect(g2);
    osc3.connect(g3);
    g1.connect(bus.dry);
    g2.connect(bus.dry);
    g3.connect(bus.dry);
    g1.connect(rev);
    g2.connect(rev);
    rev.connect(bus.reverb);

    osc1.start(t);
    osc2.start(t);
    osc3.start(t);
    osc1.stop(t + dur + 0.05);
    osc2.stop(t + dur + 0.05);
    osc3.stop(t + dur + 0.05);
  }

  private playFlute(bus: VoiceBus, note: string, startSec: number, dur = 0.75, vel = 0.19) {
    const freq = noteToFreq(note);
    const t = bus.baseTime + startSec;

    const osc = bus.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 0.992, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.04);

    // Warm sine core
    const sine = bus.ctx.createOscillator();
    sine.type = 'sine';
    sine.frequency.setValueAtTime(freq, t);

    // Delayed natural vibrato
    const vib = bus.ctx.createOscillator();
    vib.type = 'sine';
    vib.frequency.setValueAtTime(4.8, t);
    const vibGain = bus.ctx.createGain();
    vibGain.gain.setValueAtTime(0, t);
    vibGain.gain.linearRampToValueAtTime(freq * 0.007, t + Math.min(0.32, dur * 0.6));
    vib.connect(vibGain);
    vibGain.connect(osc.frequency);
    vibGain.connect(sine.frequency);

    // Soft breath onset
    const breath = bus.ctx.createBufferSource();
    breath.buffer = this.getNoiseBuffer(bus.ctx);
    const bp = bus.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(freq * 1.9, t);
    bp.Q.value = 1.6;
    const gBreath = bus.ctx.createGain();
    gBreath.gain.setValueAtTime(0.0001, t);
    gBreath.gain.linearRampToValueAtTime(vel * 0.22, t + 0.045);
    gBreath.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(dur * 0.7, 0.32));

    const lp = bus.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(2800, freq * 3.1), t);

    const env = bus.ctx.createGain();
    const atk = Math.min(0.065, dur * 0.25);
    const rel = Math.min(0.16, dur * 0.32);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vel, t + atk);
    env.gain.setValueAtTime(vel * 0.88, Math.max(t + atk, t + dur - rel));
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    const oscMix = bus.ctx.createGain();
    oscMix.gain.value = 0.38;
    const sineMix = bus.ctx.createGain();
    sineMix.gain.value = 0.82;

    osc.connect(oscMix);
    sine.connect(sineMix);
    oscMix.connect(lp);
    sineMix.connect(lp);
    lp.connect(env);
    breath.connect(bp);
    bp.connect(gBreath);
    gBreath.connect(env);

    const rev = bus.ctx.createGain();
    rev.gain.value = 0.62;
    env.connect(bus.dry);
    env.connect(rev);
    rev.connect(bus.reverb);

    osc.start(t);
    sine.start(t);
    vib.start(t);
    breath.start(t);
    osc.stop(t + dur + 0.05);
    sine.stop(t + dur + 0.05);
    vib.stop(t + dur + 0.05);
    breath.stop(t + dur + 0.05);
  }

  private playPiano(
    bus: VoiceBus,
    note: string,
    startSec: number,
    dur = 1.6,
    vel = 0.22,
    warmFelt = false
  ) {
    const freq = noteToFreq(note);
    const t = bus.baseTime + startSec;
    const isLow = warmFelt && freq < 260;
    const isHigh = warmFelt && freq > 440;
    const effVel = !warmFelt
      ? vel
      : freq < 260
        ? vel * Math.min(1.75, Math.pow(260 / freq, 0.58))
        : freq > 330
          ? vel * Math.pow(330 / freq, 0.95)
          : vel;

    // Felt piano: slight warm unison detune
    const o1 = bus.ctx.createOscillator();
    o1.type = 'triangle';
    o1.frequency.setValueAtTime(freq, t);

    const o2 = bus.ctx.createOscillator();
    o2.type = 'sawtooth';
    o2.frequency.setValueAtTime(freq * 1.0018, t);

    const o2Gain = bus.ctx.createGain();
    o2Gain.gain.value = !warmFelt ? 0.16 : isLow ? 0.15 : isHigh ? 0.014 : 0.065;

    const lp = bus.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    if (warmFelt) {
      if (isHigh) {
        const startCut = Math.min(1150, freq * 2.1);
        const endCut = Math.min(startCut * 0.9, Math.max(320, freq * 1.15));
        lp.frequency.setValueAtTime(startCut, t);
        lp.frequency.exponentialRampToValueAtTime(
          endCut,
          t + Math.min(dur, 1.4)
        );
      } else {
        lp.frequency.setValueAtTime(Math.max(580, Math.min(1750, freq * 4.6)), t);
        lp.frequency.exponentialRampToValueAtTime(
          Math.max(300, freq * 1.65),
          t + Math.min(dur, 1.6)
        );
      }
    } else {
      lp.frequency.setValueAtTime(Math.min(3000, freq * 6.5), t);
      lp.frequency.exponentialRampToValueAtTime(
        Math.max(460, freq * 1.6),
        t + Math.min(dur, 1.3)
      );
    }

    const attackSec = !warmFelt ? 0.012 : isHigh ? 0.052 : 0.022;
    const env = bus.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(effVel, t + attackSec);
    env.gain.exponentialRampToValueAtTime(
      effVel * (warmFelt && isLow ? 0.56 : 0.45),
      t + Math.min(warmFelt ? 0.48 : 0.35, dur * 0.45)
    );
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    const rev = bus.ctx.createGain();
    rev.gain.value = !warmFelt ? 0.55 : isHigh ? 0.85 : isLow ? 0.46 : 0.6;

    o1.connect(lp);
    o2.connect(o2Gain);
    o2Gain.connect(lp);
    lp.connect(env);
    env.connect(bus.dry);
    env.connect(rev);
    rev.connect(bus.reverb);

    o1.start(t);
    o2.start(t);
    o1.stop(t + dur + 0.05);
    o2.stop(t + dur + 0.05);
  }

  private playBass(bus: VoiceBus, note: string, startSec: number, dur = 0.9, vel = 0.34) {
    const freq = noteToFreq(note);
    const t = bus.baseTime + startSec;

    const osc = bus.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 1.012, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.035);

    const sub = bus.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, t);

    const lp = bus.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, t);
    lp.frequency.exponentialRampToValueAtTime(160, t + Math.min(dur, 0.5));

    const env = bus.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vel, t + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(lp);
    sub.connect(lp);
    lp.connect(env);
    env.connect(bus.dry);

    osc.start(t);
    sub.start(t);
    osc.stop(t + dur + 0.05);
    sub.stop(t + dur + 0.05);
  }

  private playPad(bus: VoiceBus, notes: string[], startSec: number, dur = 2.4, vel = 0.055) {
    const t = bus.baseTime + startSec;
    const lp = bus.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(920, t);

    const env = bus.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vel, t + Math.min(0.65, dur * 0.35));
    env.gain.setValueAtTime(vel, t + dur * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    const rev = bus.ctx.createGain();
    rev.gain.value = 0.85;
    lp.connect(env);
    env.connect(bus.dry);
    env.connect(rev);
    rev.connect(bus.reverb);

    notes.forEach((n) => {
      const f = noteToFreq(n);
      [-5, 5].forEach((cents) => {
        const osc = bus.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, t);
        osc.detune.setValueAtTime(cents, t);
        osc.connect(lp);
        osc.start(t);
        osc.stop(t + dur + 0.06);
      });
    });
  }

  private playShaker(bus: VoiceBus, startSec: number, vel = 0.045) {
    const t = bus.baseTime + startSec;
    const src = bus.ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(bus.ctx);

    const hp = bus.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 5400;

    const env = bus.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vel, t + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);

    src.connect(hp);
    hp.connect(env);
    env.connect(bus.dry);
    src.start(t);
    src.stop(t + 0.075);
  }

  // ---------- Composed Miniatures (18 examples, 3.6 - 6.7s) ----------

  private scheduleSample(bus: VoiceBus, id: string) {
    switch (id) {
      case 'guitar_morning': {
        // Warm fingerpicked acoustic guitar in G major (G - Em - C - D - G)
        const b = 60 / 92;
        const chords: [string, string, string, string, string][] = [
          ['G3', 'B3', 'D4', 'G4', 'B4'],
          ['E3', 'B3', 'E4', 'G4', 'B4'],
          ['C3', 'G3', 'C4', 'E4', 'G4'],
          ['D3', 'A3', 'D4', 'F#4', 'A4'],
        ];
        chords.forEach((ch, ci) => {
          const bar = ci * 2 * b;
          const pattern = [0, 1, 2, 4, 3, 2, 1, 3];
          pattern.forEach((idx, si) => {
            const vel = si === 0 ? 0.34 : si === 3 ? 0.28 : 0.22;
            this.playGuitar(bus, ch[idx], bar + si * (b * 0.25), 1.65, vel, 0.4);
          });
        });
        this.playGuitarChord(bus, ['G3', 'B3', 'D4', 'G4', 'B4'], 8 * b, 2.1, 0.26, 0.032);
        return;
      }

      case 'guitar_strum_sunny': {
        // Upbeat strummed guitar + bass + shaker in D major
        const b = 60 / 112;
        const prog: { bass: string; ch: string[] }[] = [
          { bass: 'D2', ch: ['D3', 'A3', 'D4', 'F#4'] },
          { bass: 'A2', ch: ['A3', 'C#4', 'E4', 'A4'] },
          { bass: 'B2', ch: ['B3', 'D4', 'F#4', 'B4'] },
          { bass: 'G2', ch: ['G3', 'B3', 'D4', 'G4'] },
        ];
        prog.forEach((bar, i) => {
          const s = i * 2 * b;
          this.playBass(bus, bar.bass, s, b * 1.4, 0.34);
          this.playGuitarChord(bus, bar.ch, s, 0.9, 0.22, 0.022, false);
          this.playShaker(bus, s + 0.5 * b, 0.042);
          this.playGuitarChord(bus, bar.ch, s + 0.75 * b, 0.55, 0.14, 0.016, true);
          this.playGuitarChord(bus, bar.ch, s + 1.0 * b, 0.75, 0.19, 0.02, false);
          this.playShaker(bus, s + 1.5 * b, 0.048);
          this.playGuitarChord(bus, bar.ch, s + 1.5 * b, 0.5, 0.14, 0.015, true);
        });
        const end = 8 * b;
        this.playBass(bus, 'D2', end, 1.8, 0.36);
        this.playGuitarChord(bus, ['D3', 'A3', 'D4', 'F#4', 'A4'], end, 2.0, 0.25, 0.03, false);
        return;
      }

      case 'ukulele_walk': {
        // Sunny C - G - Am - F - C ukulele + pizzicato bass
        const b = 60 / 118;
        const prog: { bass: string; ch: string[]; mel: string }[] = [
          { bass: 'C3', ch: ['G4', 'C4', 'E4', 'A4'], mel: 'E5' },
          { bass: 'G2', ch: ['G4', 'B3', 'D4', 'G4'], mel: 'D5' },
          { bass: 'A2', ch: ['A4', 'C4', 'E4', 'A4'], mel: 'C5' },
          { bass: 'F2', ch: ['A4', 'C4', 'F4', 'A4'], mel: 'A4' },
        ];
        prog.forEach((p, i) => {
          const s = i * 2 * b;
          this.playBass(bus, p.bass, s, b * 0.9, 0.3);
          this.playUkeChord(bus, p.ch, s, 0.65, 0.19, false);
          this.playUkeChord(bus, p.ch, s + b * 0.5, 0.45, 0.12, true);
          this.playBass(bus, p.bass, s + b, b * 0.7, 0.22);
          this.playUkeChord(bus, p.ch, s + b, 0.6, 0.18, false);
          this.playUkulele(bus, p.mel, s + b * 1.5, 0.6, 0.25);
        });
        const end = 8 * b;
        this.playBass(bus, 'C3', end, 1.4, 0.32);
        this.playUkeChord(bus, ['G4', 'C4', 'E4', 'C5'], end, 1.5, 0.23, false);
        return;
      }

      case 'guitar_flute_duet': {
        // Gentle guitar arpeggio + singing wooden flute in C major
        const b = 60 / 86;
        const chords: string[][] = [
          ['C3', 'G3', 'C4', 'E4'],
          ['F3', 'C4', 'F4', 'A4'],
          ['A3', 'E4', 'A4', 'C5'],
          ['G3', 'D4', 'G4', 'B4'],
        ];
        chords.forEach((ch, i) => {
          const s = i * 2 * b;
          [0, 1, 2, 3, 2, 1, 2, 3].forEach((idx, k) => {
            this.playGuitar(bus, ch[idx], s + k * b * 0.25, 1.4, k === 0 ? 0.27 : 0.17, 0.42);
          });
        });
        const fluteMel: [string, number, number][] = [
          ['E5', 0.25, 1.0],
          ['G5', 1.25, 0.75],
          ['A5', 2.0, 1.1],
          ['F5', 3.1, 0.85],
          ['E5', 4.0, 0.9],
          ['D5', 5.0, 0.5],
          ['C5', 5.5, 0.5],
          ['D5', 6.0, 1.4],
          ['C5', 7.8, 2.2],
        ];
        fluteMel.forEach(([n, at, dur]) => this.playFlute(bus, n, at * b, dur * b, 0.18));
        this.playGuitarChord(bus, ['C3', 'G3', 'C4', 'E4', 'G4'], 7.8 * b, 2.2, 0.22, 0.038);
        return;
      }

      case 'harp_story_open': {
        // Lush shimmering harp glissando chords (Cmaj9 - Fmaj7 - Dm9 - G6 - Cmaj9)
        const seq: { t: number; notes: string[]; dur: number }[] = [
          { t: 0.0, notes: ['C3', 'G3', 'B3', 'D4', 'E4', 'G4', 'B4'], dur: 2.5 },
          { t: 1.25, notes: ['F3', 'C4', 'E4', 'A4', 'C5'], dur: 2.3 },
          { t: 2.4, notes: ['D3', 'A3', 'C4', 'E4', 'F4', 'A4'], dur: 2.1 },
          { t: 3.4, notes: ['G3', 'D4', 'E4', 'G4', 'B4', 'D5'], dur: 2.0 },
          { t: 4.15, notes: ['C3', 'G3', 'D4', 'E4', 'G4', 'B4', 'C5', 'E5'], dur: 3.0 },
        ];
        seq.forEach((step) => {
          step.notes.forEach((n, i) => {
            this.playHarp(bus, n, step.t + i * 0.075, step.dur, 0.2 + (i / step.notes.length) * 0.06);
          });
        });
        return;
      }

      case 'music_box_lullaby': {
        // Delicate 3/4 waltz music box in F major
        const b = 60 / 102;
        const bars: { ch: [string, string, string]; mel: [string, number][] }[] = [
          { ch: ['F4', 'A4', 'C5'], mel: [['C6', 0], ['A5', 1], ['F5', 2]] },
          { ch: ['G4', 'Bb4', 'D5'], mel: [['Bb5', 0], ['G5', 1.5], ['A5', 2]] },
          { ch: ['C4', 'G4', 'Bb4'], mel: [['G5', 0], ['E5', 1], ['C5', 2]] },
          { ch: ['F4', 'A4', 'C5'], mel: [['A5', 0], ['F5', 2]] },
        ];
        bars.forEach((bar, bi) => {
          const s = bi * 3 * b;
          this.playCelesta(bus, bar.ch[0], s, 1.5, 0.13);
          this.playCelesta(bus, bar.ch[1], s + b, 1.1, 0.1);
          this.playCelesta(bus, bar.ch[2], s + 2 * b, 1.1, 0.1);
          bar.mel.forEach(([n, at]) => this.playCelesta(bus, n, s + at * b, 1.7, 0.17));
        });
        const end = 12 * b;
        ['F4', 'A4', 'C5', 'F5', 'A5'].forEach((n, i) => {
          this.playCelesta(bus, n, end + i * 0.06, 2.2, 0.13);
        });
        return;
      }

      case 'piano_fireplace': {
        // Felt piano chords + tender right-hand melody in Eb/C -> warm F major
        const b = 60 / 80;
        const chords: { t: number; notes: string[] }[] = [
          { t: 0, notes: ['F3', 'C4', 'E4', 'A4'] },
          { t: 2, notes: ['D3', 'A3', 'C4', 'F4'] },
          { t: 4, notes: ['Bb2', 'F3', 'A3', 'D4'] },
          { t: 6, notes: ['C3', 'G3', 'Bb3', 'E4'] },
        ];
        chords.forEach((c) => {
          c.notes.forEach((n, i) => this.playPiano(bus, n, c.t * b + i * 0.028, 2.2 * b, 0.15));
        });
        const mel: [string, number, number][] = [
          ['C5', 0.25, 0.9],
          ['A4', 1.1, 0.8],
          ['F5', 2.0, 1.2],
          ['E5', 3.2, 0.7],
          ['D5', 4.0, 1.1],
          ['C5', 5.2, 0.75],
          ['Bb4', 6.0, 0.8],
          ['A4', 6.9, 0.9],
          ['G4', 7.4, 0.5],
        ];
        mel.forEach(([n, at, dur]) => this.playPiano(bus, n, at * b, dur * b + 0.35, 0.22));
        ['F3', 'C4', 'F4', 'A4', 'C5', 'F5'].forEach((n, i) => {
          this.playPiano(bus, n, 7.9 * b + i * 0.04, 2.4, 0.16);
        });
        return;
      }

      case 'harp_flute_forest': {
        // Dreamy forest: soft pad + flowing harp + airy wooden flute
        const b = 60 / 76;
        this.playPad(bus, ['G3', 'B3', 'D4', 'F#4'], 0, 4.2 * b, 0.05);
        this.playPad(bus, ['E3', 'G3', 'B3', 'D4'], 4.0 * b, 4.2 * b, 0.05);

        const harp1 = ['G3', 'D4', 'F#4', 'B4', 'D5', 'B4', 'F#4', 'D4'];
        const harp2 = ['E3', 'B3', 'D4', 'G4', 'B4', 'G4', 'D4', 'B3'];
        harp1.forEach((n, i) => this.playHarp(bus, n, i * 0.5 * b, 2.0, 0.17));
        harp2.forEach((n, i) => this.playHarp(bus, n, 4 * b + i * 0.5 * b, 2.0, 0.17));

        const flute: [string, number, number][] = [
          ['D5', 0.5, 1.5],
          ['F#5', 2.0, 1.0],
          ['E5', 3.0, 1.0],
          ['B4', 4.3, 1.6],
          ['D5', 6.0, 1.0],
          ['A4', 7.0, 0.8],
          ['B4', 7.9, 2.2],
        ];
        flute.forEach(([n, at, dur]) => this.playFlute(bus, n, at * b, dur * b, 0.17));
        ['G3', 'D4', 'G4', 'B4', 'D5'].forEach((n, i) => {
          this.playHarp(bus, n, 7.9 * b + i * 0.07, 2.8, 0.18);
        });
        return;
      }

      case 'marimba_breeze': {
        // Playful wooden marimba + pizzicato bass in C major
        const b = 60 / 120;
        const bassLine: [string, number][] = [
          ['C3', 0], ['G2', 1], ['A2', 2], ['E2', 3],
          ['F2', 4], ['G2', 5], ['C3', 6], ['C3', 7],
        ];
        bassLine.forEach(([n, at]) => this.playBass(bus, n, at * b, b * 0.85, 0.3));
        const riff: [string, number][] = [
          ['E5', 0], ['C5', 0.5], ['G5', 1], ['E5', 1.5],
          ['A5', 2], ['E5', 2.5], ['G5', 3], ['E5', 3.5],
          ['F5', 4], ['C5', 4.5], ['D5', 5], ['F5', 5.5],
          ['E5', 6], ['G5', 6.5], ['C6', 7],
        ];
        riff.forEach(([n, at], i) => this.playMarimba(bus, n, at * b, 0.55, i === riff.length - 1 ? 0.32 : 0.25));
        this.playMarimba(bus, 'C5', 7 * b, 1.0, 0.22);
        this.playMarimba(bus, 'G5', 7 * b, 1.0, 0.22);
        return;
      }

      case 'marimba_celesta_hop': {
        // Bouncy marimba chords + sparkling celesta melody in F major
        const b = 60 / 124;
        const chords: [string, string, string][] = [
          ['F4', 'A4', 'C5'],
          ['C4', 'G4', 'E5'],
          ['D4', 'F4', 'A4'],
          ['Bb3', 'F4', 'D5'],
        ];
        chords.forEach((ch, i) => {
          const s = i * 2 * b;
          this.playMarimba(bus, ch[0], s, 0.45, 0.2);
          this.playMarimba(bus, ch[1], s + 0.5 * b, 0.4, 0.16);
          this.playMarimba(bus, ch[2], s + 1.0 * b, 0.4, 0.16);
          this.playMarimba(bus, ch[1], s + 1.5 * b, 0.4, 0.14);
        });
        const mel: [string, number][] = [
          ['A5', 0], ['C6', 0.5], ['A5', 1], ['G5', 2], ['E5', 3],
          ['F5', 4], ['A5', 4.5], ['F5', 5], ['D5', 6], ['F5', 6.5], ['G5', 7],
        ];
        mel.forEach(([n, at]) => this.playCelesta(bus, n, at * b, 1.1, 0.16));
        const end = 8 * b;
        ['F4', 'A4', 'C5'].forEach((n) => this.playMarimba(bus, n, end, 0.7, 0.2));
        this.playCelesta(bus, 'F5', end, 1.8, 0.17);
        this.playCelesta(bus, 'C6', end + 0.04, 1.8, 0.14);
        return;
      }

      case 'guitar_marimba_trip': {
        // Ensemble: guitar + marimba + bass + shaker in G major
        const b = 60 / 114;
        const prog = [
          { bass: 'G2', ch: ['G3', 'B3', 'D4', 'G4'] },
          { bass: 'C3', ch: ['C3', 'G3', 'C4', 'E4'] },
          { bass: 'D3', ch: ['D3', 'A3', 'D4', 'F#4'] },
          { bass: 'G2', ch: ['G3', 'B3', 'D4', 'G4'] },
        ];
        prog.forEach((p, i) => {
          const s = i * 2 * b;
          this.playBass(bus, p.bass, s, b * 1.2, 0.3);
          this.playGuitarChord(bus, p.ch, s, 0.85, 0.17, 0.02);
          this.playShaker(bus, s + 0.5 * b, 0.036);
          this.playGuitarChord(bus, p.ch, s + 1.0 * b, 0.65, 0.14, 0.018, true);
          this.playShaker(bus, s + 1.5 * b, 0.042);
        });
        const mar: [string, number][] = [
          ['B4', 0], ['D5', 0.5], ['G5', 1], ['E5', 2], ['C5', 2.5], ['G5', 3],
          ['F#5', 4], ['D5', 4.5], ['A5', 5], ['G5', 6], ['B5', 6.5], ['G5', 7],
        ];
        mar.forEach(([n, at]) => this.playMarimba(bus, n, at * b, 0.5, 0.23));
        const end = 8 * b;
        this.playBass(bus, 'G2', end, 1.5, 0.32);
        this.playGuitarChord(bus, ['G3', 'B3', 'D4', 'G4', 'B4'], end, 1.8, 0.2, 0.026);
        this.playMarimba(bus, 'G5', end, 0.9, 0.24);
        return;
      }

      case 'kalimba_meadow': {
        // Pentatonic bell/kalimba shimmer + soft flute answer
        const b = 60 / 100;
        const notes = ['C5', 'D5', 'E5', 'G5', 'A5', 'G5', 'E5', 'D5', 'C5', 'E5', 'G5', 'C6'];
        notes.forEach((n, i) => {
          this.playCelesta(bus, n, i * 0.5 * b, 1.4, 0.14);
          if (i % 4 === 0) this.playHarp(bus, i === 0 || i === 8 ? 'C4' : 'G3', i * 0.5 * b, 1.8, 0.18);
        });
        this.playFlute(bus, 'E5', 2.0 * b, 1.6 * b, 0.15);
        this.playFlute(bus, 'G5', 3.6 * b, 1.2 * b, 0.16);
        this.playFlute(bus, 'C6', 5.0 * b, 2.2 * b, 0.15);
        return;
      }

      case 'puzzle_complete_harp': {
        // Sparkling completion flourish: ascending harp + warm piano chord + celesta stars
        const run = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'E5', 'G5', 'C6'];
        run.forEach((n, i) => this.playHarp(bus, n, i * 0.075, 2.3, 0.21));
        const peak = 0.85;
        ['C3', 'G3', 'C4', 'E4', 'G4', 'B4'].forEach((n, i) => {
          this.playPiano(bus, n, peak + i * 0.025, 2.5, 0.16);
        });
        const sparkles: [string, number][] = [
          ['G5', 1.15], ['B5', 1.32], ['C6', 1.5], ['E6', 1.72],
        ];
        sparkles.forEach(([n, t]) => this.playCelesta(bus, n, t, 2.1, 0.15));
        return;
      }

      case 'gift_fanfare_warm': {
        // Cheerful warm surprise fanfare
        const b = 60 / 122;
        this.playUkeChord(bus, ['G4', 'C4', 'E4', 'G4'], 0, 0.7, 0.22);
        this.playMarimba(bus, 'C5', 0, 0.4, 0.26);
        this.playMarimba(bus, 'E5', 0.45 * b, 0.4, 0.26);
        this.playMarimba(bus, 'G5', 0.9 * b, 0.45, 0.28);
        this.playUkeChord(bus, ['A4', 'C4', 'F4', 'A4'], 1.4 * b, 0.7, 0.22);
        this.playMarimba(bus, 'A5', 1.4 * b, 0.45, 0.28);
        this.playUkeChord(bus, ['G4', 'B3', 'D4', 'G4'], 2.2 * b, 0.7, 0.22);
        this.playMarimba(bus, 'B5', 2.2 * b, 0.45, 0.28);
        const fin = 3.0 * b;
        this.playUkeChord(bus, ['G4', 'C4', 'E4', 'C5'], fin, 1.8, 0.25);
        this.playMarimba(bus, 'C6', fin, 0.9, 0.3);
        this.playCelesta(bus, 'E6', fin + 0.08, 1.7, 0.16);
        this.playCelesta(bus, 'G6', fin + 0.18, 1.8, 0.12);
        return;
      }

      case 'new_friend_unlock': {
        // Gentle triumphant friend-unlocked phrase
        const b = 60 / 96;
        this.playGuitarChord(bus, ['G3', 'B3', 'D4', 'G4'], 0, 1.3, 0.22, 0.025);
        this.playFlute(bus, 'D5', 0.05, 0.65 * b, 0.18);
        this.playFlute(bus, 'G5', 0.7 * b, 0.75 * b, 0.2);
        this.playGuitarChord(bus, ['C3', 'G3', 'C4', 'E4'], 1.5 * b, 1.3, 0.22, 0.025);
        this.playFlute(bus, 'A5', 1.5 * b, 1.0 * b, 0.21);
        this.playGuitarChord(bus, ['D3', 'A3', 'D4', 'F#4'], 2.6 * b, 1.2, 0.22, 0.025);
        this.playFlute(bus, 'F#5', 2.6 * b, 0.75 * b, 0.2);
        const fin = 3.5 * b;
        ['G3', 'B3', 'D4', 'G4', 'B4', 'D5'].forEach((n, i) => {
          this.playHarp(bus, n, fin + i * 0.06, 2.6, 0.2);
        });
        this.playFlute(bus, 'G5', fin, 2.2 * b, 0.2);
        return;
      }

      case 'level_clear_folk': {
        // Lively folk cadence: guitar + flute + marimba + bass
        const b = 60 / 118;
        const bars = [
          { bass: 'D2', ch: ['D3', 'A3', 'D4', 'F#4'], mel: 'F#5' },
          { bass: 'G2', ch: ['G3', 'B3', 'D4', 'G4'], mel: 'G5' },
          { bass: 'A2', ch: ['A3', 'E4', 'A4', 'C#5'], mel: 'A5' },
        ];
        bars.forEach((p, i) => {
          const s = i * 1.5 * b;
          this.playBass(bus, p.bass, s, b * 1.2, 0.3);
          this.playGuitarChord(bus, p.ch, s, 0.85, 0.19, 0.02);
          this.playMarimba(bus, p.mel, s, 0.45, 0.22);
          this.playFlute(bus, p.mel, s + 0.05, 0.9 * b, 0.16);
        });
        const fin = 4.6 * b;
        this.playBass(bus, 'D2', fin, 1.7, 0.32);
        this.playGuitarChord(bus, ['D3', 'A3', 'D4', 'F#4', 'A4'], fin, 1.9, 0.23, 0.028);
        this.playMarimba(bus, 'D6', fin, 0.8, 0.26);
        this.playFlute(bus, 'D6', fin + 0.05, 1.6, 0.18);
        return;
      }

      case 'title_waltz': {
        // Cozy 3/4 storybook title waltz: felt piano + flute + celesta
        const b = 60 / 112;
        const bars: { bass: string; ch: [string, string, string]; mel: [string, number, number][] }[] = [
          { bass: 'G2', ch: ['B3', 'D4', 'G4'], mel: [['D5', 0, 2], ['G5', 2, 1]] },
          { bass: 'E2', ch: ['G3', 'B3', 'E4'], mel: [['F#5', 0, 1], ['E5', 1, 1], ['B4', 2, 1]] },
          { bass: 'C3', ch: ['E3', 'G3', 'C4'], mel: [['E5', 0, 2], ['D5', 2, 1]] },
          { bass: 'G2', ch: ['B3', 'D4', 'G4'], mel: [['B4', 0, 3]] },
        ];
        bars.forEach((bar, bi) => {
          const s = bi * 3 * b;
          this.playPiano(bus, bar.bass, s, 2.2 * b, 0.2);
          this.playPiano(bus, bar.ch[0], s + b, 1.0 * b, 0.11);
          this.playPiano(bus, bar.ch[1], s + b, 1.0 * b, 0.1);
          this.playPiano(bus, bar.ch[2], s + 2 * b, 1.0 * b, 0.1);
          bar.mel.forEach(([n, at, dur]) => {
            this.playFlute(bus, n, s + at * b, dur * b, 0.17);
            if (at === 0) this.playCelesta(bus, n, s + at * b, 1.4, 0.1);
          });
        });
        return;
      }

      case 'gallery_dream': {
        // Watercolor memory gallery theme: harp + soft pad + celesta
        const b = 60 / 82;
        this.playPad(bus, ['F3', 'A3', 'C4', 'E4'], 0, 4.4 * b, 0.048);
        this.playPad(bus, ['C3', 'G3', 'B3', 'E4'], 4.0 * b, 4.4 * b, 0.048);

        const arp1 = ['F3', 'C4', 'E4', 'A4', 'C5', 'A4', 'E4', 'C4'];
        const arp2 = ['C3', 'G3', 'B3', 'E4', 'G4', 'E4', 'B3', 'G3'];
        arp1.forEach((n, i) => this.playHarp(bus, n, i * 0.5 * b, 2.1, 0.18));
        arp2.forEach((n, i) => this.playHarp(bus, n, 4 * b + i * 0.5 * b, 2.1, 0.18));

        const sparkles: [string, number][] = [
          ['E5', 0.5], ['A5', 1.5], ['G5', 2.5], ['E5', 3.5],
          ['G5', 4.5], ['B5', 5.5], ['C6', 6.5],
        ];
        sparkles.forEach(([n, at]) => this.playCelesta(bus, n, at * b, 1.9, 0.14));
        return;
      }

      case 'autumn_tea_cozy': {
        // Warm nylon guitar + gentle felt piano chords
        const b = 60 / 84;
        const bars = [
          { ch: ['D3', 'A3', 'D4', 'F#4'], mel: ['A4', 'F#4', 'E4'] },
          { ch: ['G3', 'B3', 'D4', 'G4'], mel: ['B4', 'A4', 'G4'] },
          { ch: ['A3', 'E4', 'A4', 'C#5'], mel: ['E5', 'C#5', 'A4'] },
          { ch: ['D3', 'A3', 'D4', 'F#4'], mel: ['D5'] },
        ];
        bars.forEach((bar, bi) => {
          const s = bi * 2.0 * b;
          this.playGuitarChord(bus, bar.ch, s, 2.1 * b, 0.19, 0.03);
          bar.mel.forEach((n, ni) => {
            this.playPiano(bus, n, s + ni * 0.62 * b, bi === 3 ? 2.4 * b : 0.9 * b, 0.17);
          });
        });
        return;
      }

      case 'harp_story_close': {
        // Gentle descending-then-ascending closing book cadence
        const notes = ['C5', 'G4', 'E4', 'C4', 'G4', 'B4', 'D5', 'E5', 'G5', 'C6'];
        notes.forEach((n, i) => {
          this.playHarp(bus, n, i * 0.11, 2.1, i === notes.length - 1 ? 0.22 : 0.16);
        });
        const chimes: [string, number][] = [['E5', 0.95], ['G5', 1.15], ['C6', 1.38]];
        chimes.forEach(([n, t]) => this.playCelesta(bus, n, t, 2.0, 0.13));
        return;
      }

      case 'forest_puzzle_think': {
        // Curious, calm wooden-table puzzle groove: guitar + marimba + celesta
        const b = 60 / 94;
        const bars = [
          { g: ['C3', 'G3', 'E4'], m: ['E5', 'G5', 'D5', 'E5'] },
          { g: ['A2', 'E3', 'C4'], m: ['C5', 'E5', 'A4', 'C5'] },
          { g: ['F2', 'C3', 'A3'], m: ['F5', 'E5', 'D5', 'C5'] },
          { g: ['G2', 'D3', 'B3'], m: ['D5', 'G5'] },
        ];
        bars.forEach((bar, bi) => {
          const s = bi * 2.0 * b;
          bar.g.forEach((n, ni) => this.playGuitar(bus, n, s + ni * 0.28 * b, 1.8 * b, 0.2, 0.34));
          bar.m.forEach((n, ni) => {
            this.playMarimba(bus, n, s + ni * 0.5 * b, 0.55, 0.19);
            if (bi === 3 && ni === 1) {
              this.playCelesta(bus, 'B5', s + ni * 0.5 * b + 0.08, 2.0, 0.13);
            }
          });
        });
        this.playGuitarChord(bus, ['C3', 'G3', 'C4', 'E4'], 7.6 * b, 1.8, 0.2, 0.03);
        return;
      }

      case 'basket_pack_skip': {
        // Sunny bouncy ukulele + marimba + shaker skip
        const b = 60 / 120;
        const prog = [
          { ch: ['G4', 'C4', 'E4', 'A4'], m: ['C5', 'E5', 'G5', 'E5'] },
          { ch: ['A4', 'C4', 'F4', 'A4'], m: ['F5', 'A5', 'G5', 'F5'] },
          { ch: ['G4', 'B3', 'D4', 'G4'], m: ['D5', 'G5', 'B5', 'G5'] },
          { ch: ['G4', 'C4', 'E4', 'C5'], m: ['C6'] },
        ];
        prog.forEach((bar, bi) => {
          const s = bi * 2.0 * b;
          this.playUkeChord(bus, bar.ch, s, 0.85, 0.2);
          if (bi < 3) {
            this.playUkeChord(bus, bar.ch, s + b, 0.65, 0.16, true);
            this.playShaker(bus, s + 0.5 * b, 0.07);
            this.playShaker(bus, s + 1.5 * b, 0.07);
          }
          bar.m.forEach((n, ni) => {
            this.playMarimba(bus, n, s + ni * 0.5 * b, bi === 3 ? 0.9 : 0.42, 0.22);
          });
        });
        return;
      }

      case 'alphabet_meadow_song': {
        // Friendly sparkling alphabet opening motif
        const b = 60 / 110;
        const mel: [string, number][] = [
          ['C5', 0], ['D5', 0.5], ['E5', 1], ['G5', 1.5],
          ['A5', 2.2], ['G5', 2.7], ['E5', 3.2], ['C5', 4.0],
          ['D5', 4.6], ['E5', 5.2], ['G5', 5.8], ['C6', 6.4],
        ];
        this.playPiano(bus, 'C3', 0, 2.0 * b, 0.18);
        this.playPiano(bus, 'F3', 2.2 * b, 1.8 * b, 0.17);
        this.playPiano(bus, 'G3', 4.2 * b, 1.6 * b, 0.17);
        this.playPiano(bus, 'C3', 6.4 * b, 2.4 * b, 0.2);
        mel.forEach(([n, at], i) => {
          this.playMarimba(bus, n, at * b, i === mel.length - 1 ? 0.9 : 0.42, 0.2);
          if (i % 3 === 0 || i === mel.length - 1) {
            this.playCelesta(bus, n, at * b, 1.4, 0.12);
          }
        });
        return;
      }

      case 'door_knock_welcome': {
        // Warm welcome cadence right as a friend's cottage door swings open
        const b = 60 / 112;
        this.playGuitarChord(bus, ['G3', 'B3', 'D4', 'G4'], 0, 1.0, 0.22, 0.022);
        this.playFlute(bus, 'D5', 0.04, 0.55 * b, 0.18);
        this.playFlute(bus, 'G5', 0.62 * b, 0.6 * b, 0.2);
        this.playGuitarChord(bus, ['C3', 'G3', 'C4', 'E4'], 1.3 * b, 1.1, 0.22, 0.022);
        this.playFlute(bus, 'E5', 1.34 * b, 0.6 * b, 0.19);
        this.playGuitarChord(bus, ['D3', 'A3', 'D4', 'F#4'], 2.1 * b, 1.0, 0.2, 0.022);
        this.playFlute(bus, 'F#5', 2.14 * b, 0.55 * b, 0.19);
        const fin = 2.85 * b;
        this.playGuitarChord(bus, ['G3', 'B3', 'D4', 'G4', 'B4'], fin, 2.0, 0.23, 0.026);
        this.playFlute(bus, 'G5', fin, 1.7, 0.21);
        this.playCelesta(bus, 'B5', fin + 0.08, 1.8, 0.13);
        this.playCelesta(bus, 'D6', fin + 0.2, 1.8, 0.11);
        return;
      }
    }
  }

  // ---------- Long Seamless Looping Ambient Puzzle Themes (bar-by-bar) ----------

  private scheduleAmbientBar(bus: VoiceBus, id: string, barIndex: number) {
    switch (id) {
      case 'puzzle_ambient_meadow': {
        // 8 bars, 4/4, 68 BPM (~28.2s seamless loop) — Gmaj7 Em9 Cmaj7 D6 Bm7 Em7 Cmaj7 Dsus4
        const b = 60 / 68;
        const bars: {
          bass: string;
          g: [string, string, string, string];
          pad?: [string, string, string];
          cel: [string, number][];
        }[] = [
          { bass: 'G2', g: ['D3', 'G3', 'B3', 'F#4'], pad: ['G3', 'B3', 'F#4'], cel: [['D5', 1.5], ['B5', 3.0]] },
          { bass: 'E2', g: ['B3', 'E4', 'G4', 'F#4'], cel: [['G5', 2.0]] },
          { bass: 'C3', g: ['G3', 'B3', 'E4', 'G4'], pad: ['C4', 'E4', 'B4'], cel: [['E5', 1.0], ['D5', 2.5]] },
          { bass: 'D2', g: ['A3', 'D4', 'F#4', 'B4'], cel: [['A5', 1.5], ['F#5', 3.25]] },
          { bass: 'B2', g: ['F#3', 'A3', 'D4', 'F#4'], pad: ['B3', 'D4', 'A4'], cel: [['D5', 2.0]] },
          { bass: 'E2', g: ['B3', 'D4', 'G4', 'B4'], cel: [['G5', 1.0], ['E5', 2.75]] },
          { bass: 'C3', g: ['G3', 'B3', 'E4', 'G4'], pad: ['C4', 'E4', 'G4'], cel: [['B4', 1.5], ['G5', 3.0]] },
          { bass: 'D2', g: ['A3', 'D4', 'G4', 'A4'], cel: [['F#5', 2.0], ['E5', 3.25]] },
        ];
        const bar = bars[barIndex % bars.length];
        if (bar.pad) {
          this.playPad(bus, bar.pad, 0, b * 8.1, 0.032);
        }
        this.playBass(bus, bar.bass, 0, b * 3.4, 0.16);
        const finger = [0, 1, 2, 3, 2, 1, 3, 2];
        finger.forEach((gi, step) => {
          const vel = step === 0 ? 0.24 : step === 3 || step === 6 ? 0.19 : 0.16;
          this.playGuitar(bus, bar.g[gi], step * 0.5 * b, Math.min(1.75, b * 2.1), vel, 0.48);
        });
        bar.cel.forEach(([note, beat]) => {
          this.playCelesta(bus, note, beat * b, 1.9, 0.095);
        });
        return;
      }

      case 'puzzle_ambient_hearth': {
        // 12 bars, 3/4 waltz, 76 BPM (~28.4s seamless loop) — gentle felt piano, harp, whispered flute
        const b = 60 / 76;
        const bars: {
          bass: string;
          ch: [string, string, string];
          harp: [string, number][];
          flute?: [string, number, number];
        }[] = [
          { bass: 'F2', ch: ['A3', 'C4', 'E4'], harp: [['C4', 0], ['E4', 1.5]], flute: ['A4', 0, 2.2] },
          { bass: 'D2', ch: ['F3', 'A3', 'C4'], harp: [['A3', 0.5], ['F4', 2.0]], flute: ['G4', 0, 1.6] },
          { bass: 'Bb2', ch: ['D3', 'F3', 'A3'], harp: [['F3', 0], ['A4', 1.5]], flute: ['F4', 0, 2.4] },
          { bass: 'C3', ch: ['E3', 'G3', 'A3'], harp: [['G3', 1.0], ['E4', 2.0]] },
          { bass: 'F2', ch: ['A3', 'C4', 'E4'], harp: [['C4', 0], ['A4', 1.5]], flute: ['C5', 0, 2.2] },
          { bass: 'A2', ch: ['C4', 'E4', 'G4'], harp: [['E4', 0.5], ['C5', 2.0]], flute: ['D5', 0, 1.4] },
          { bass: 'D2', ch: ['F3', 'A3', 'C4'], harp: [['A3', 0], ['F4', 1.5]], flute: ['A4', 0, 2.4] },
          { bass: 'G2', ch: ['Bb3', 'D4', 'A4'], harp: [['D4', 1.0], ['F4', 2.0]] },
          { bass: 'Bb2', ch: ['D3', 'F3', 'A3'], harp: [['F4', 0], ['D5', 1.5]], flute: ['F5', 0, 2.0] },
          { bass: 'A2', ch: ['C4', 'F4', 'A4'], harp: [['F4', 0.5], ['C5', 2.0]], flute: ['E5', 0, 1.8] },
          { bass: 'G2', ch: ['Bb3', 'D4', 'F4'], harp: [['D4', 0], ['Bb4', 1.5]], flute: ['D5', 0, 2.1] },
          { bass: 'C3', ch: ['F3', 'G3', 'Bb3'], harp: [['G3', 0.5], ['E4', 1.5], ['Bb4', 2.25]], flute: ['C5', 0, 2.2] },
        ];
        const bar = bars[barIndex % bars.length];
        this.playPiano(bus, bar.bass, 0, b * 2.9, 0.16);
        this.playPiano(bus, bar.ch[0], b, b * 1.4, 0.088);
        this.playPiano(bus, bar.ch[1], b, b * 1.4, 0.082);
        this.playPiano(bus, bar.ch[2], b * 2, b * 1.25, 0.085);
        bar.harp.forEach(([note, beat]) => {
          this.playHarp(bus, note, beat * b, 1.7, 0.125);
        });
        if (bar.flute) {
          const [note, beat, durBeats] = bar.flute;
          this.playFlute(bus, note, beat * b, durBeats * b, 0.095);
        }
        return;
      }

      case 'puzzle_ambient_stream': {
        // 8 bars, 4/4, 70 BPM (~27.4s seamless loop) — flowing harp brook + warm marimba droplets + soft pad
        const b = 60 / 70;
        const bars: {
          harp: string[];
          pad?: [string, string, string];
          mar: [string, number][];
        }[] = [
          { harp: ['C3', 'G3', 'B3', 'E4', 'G4', 'E4', 'B3', 'G3'], pad: ['C4', 'E4', 'B4'], mar: [['E5', 1.0], ['G5', 2.5]] },
          { harp: ['A2', 'E3', 'G3', 'C4', 'E4', 'C4', 'G3', 'E3'], mar: [['C5', 1.5], ['D5', 3.0]] },
          { harp: ['F2', 'C3', 'E3', 'A3', 'C4', 'A3', 'E3', 'C3'], pad: ['F3', 'A3', 'E4'], mar: [['A4', 1.0], ['C5', 2.0], ['E5', 3.25]] },
          { harp: ['G2', 'D3', 'E3', 'B3', 'D4', 'B3', 'E3', 'D3'], mar: [['D5', 1.5], ['B4', 3.0]] },
          { harp: ['E2', 'B2', 'D3', 'G3', 'B3', 'G3', 'D3', 'B2'], pad: ['E3', 'G3', 'D4'], mar: [['G5', 1.0], ['F#5', 2.5]] },
          { harp: ['A2', 'E3', 'G3', 'C4', 'E4', 'C4', 'G3', 'E3'], mar: [['E5', 1.5], ['C5', 3.0]] },
          { harp: ['F2', 'C3', 'E3', 'A3', 'C4', 'E4', 'C4', 'A3'], pad: ['F3', 'A3', 'C4'], mar: [['A4', 1.0], ['B4', 2.5]] },
          { harp: ['G2', 'D3', 'G3', 'C4', 'D4', 'B3', 'G3', 'D3'], mar: [['D5', 1.0], ['G5', 2.75]] },
        ];
        const bar = bars[barIndex % bars.length];
        if (bar.pad) {
          this.playPad(bus, bar.pad, 0, b * 8.1, 0.03);
        }
        bar.harp.forEach((note, i) => {
          const vel = i === 0 ? 0.175 : i === 4 ? 0.15 : 0.125;
          this.playHarp(bus, note, i * 0.5 * b, 1.65, vel);
        });
        bar.mar.forEach(([note, beat]) => {
          this.playMarimba(bus, note, beat * b, 0.65, 0.155);
        });
        return;
      }

      case 'puzzle_ambient_ukulele': {
        // 8 bars, 4/4, 74 BPM (~25.9s seamless loop) — warm soft acoustic guitar + thumb bass + pad + marimba + celesta
        const b = 60 / 74;
        const bars: {
          bass: string;
          guitar: string[];
          pad?: string[];
          mar: [string, number][];
          cel?: [string, number];
        }[] = [
          { bass: 'D2', guitar: ['D3', 'F#3', 'A3', 'C#4'], pad: ['D3', 'F#3', 'A3'], mar: [['F#5', 0.5], ['A5', 1.5], ['E5', 3.0]], cel: ['D6', 2.0] },
          { bass: 'B2', guitar: ['B2', 'F#3', 'A3', 'D4'], mar: [['D5', 1.0], ['F#5', 2.5]] },
          { bass: 'G2', guitar: ['G2', 'D3', 'G3', 'B3', 'F#4'], pad: ['G3', 'B3', 'D4'], mar: [['B4', 0.5], ['D5', 1.5], ['G5', 3.0]], cel: ['B5', 2.5] },
          { bass: 'A2', guitar: ['A2', 'E3', 'A3', 'C#4'], mar: [['E5', 1.0], ['C#5', 2.75]] },
          { bass: 'F#2', guitar: ['F#2', 'C#3', 'F#3', 'A3'], pad: ['F#3', 'A3', 'C#4'], mar: [['A4', 0.5], ['C#5', 2.0]], cel: ['F#5', 3.0] },
          { bass: 'B2', guitar: ['B2', 'F#3', 'A3', 'D4'], mar: [['D5', 1.0], ['E5', 2.5]] },
          { bass: 'G2', guitar: ['G2', 'D3', 'G3', 'B3'], pad: ['G3', 'B3', 'D4'], mar: [['B4', 0.5], ['D5', 1.5], ['F#5', 3.0]], cel: ['A5', 2.0] },
          { bass: 'A2', guitar: ['A2', 'E3', 'G3', 'D4'], mar: [['E5', 1.0], ['D5', 2.25], ['C#5', 3.25]] },
        ];
        const bar = bars[barIndex % bars.length];
        if (bar.pad) {
          this.playPad(bus, bar.pad, 0, b * 8.1, 0.022);
        }
        this.playBass(bus, bar.bass, 0, b * 1.9, 0.16);
        this.playBass(bus, bar.bass, 2.0 * b, b * 1.7, 0.11);
        // Single gentle rolled acoustic guitar chord per bar — warm and unobtrusive
        this.playGuitarChord(bus, bar.guitar, 0, b * 3.85, 0.078, 0.048, false);
        bar.mar.forEach(([note, beat]) => {
          this.playMarimba(bus, note, beat * b, 0.58, 0.145);
        });
        if (bar.cel) {
          this.playCelesta(bus, bar.cel[0], bar.cel[1] * b, 1.8, 0.08);
        }
        return;
      }

      case 'puzzle_ambient_sims_sunroom': {
        // 12 bars, 4/4, 72 BPM (40.0s seamless loop) — New Age solo piano in Eb major (Jerry Martin feel)
        const b = 60 / 72;
        const bars: {
          lh: string[];
          mel: [string, number, number, number?][];
          grace?: string[];
        }[] = [
          // Ebmaj9
          { lh: ['Eb2', 'Bb2', 'F3', 'G3', 'Bb3', 'D4', 'Bb3', 'G3'], mel: [['G5', 0.5, 1.8], ['F5', 2.25, 0.75], ['D5', 3.0, 1.5]] },
          // Cm9
          { lh: ['C2', 'G2', 'D3', 'Eb3', 'G3', 'Bb3', 'G3', 'Eb3'], mel: [['Eb5', 0.25, 1.75], ['D5', 2.0, 1.0], ['Bb4', 3.0, 1.4]] },
          // Abmaj9
          { lh: ['Ab2', 'Eb3', 'G3', 'Bb3', 'C4', 'Eb4', 'C4', 'Bb3'], mel: [['C5', 0.0, 1.4], ['Eb5', 1.5, 1.0], ['G5', 2.5, 1.9]] },
          // Bb6sus4
          { lh: ['Bb2', 'F3', 'G3', 'C4', 'Eb4', 'F4', 'Eb4', 'C4'], mel: [['F5', 0.0, 1.6], ['Eb5', 1.75, 0.9], ['D5', 2.75, 1.6]] },
          // Gm7
          { lh: ['G2', 'D3', 'F3', 'Bb3', 'D4', 'F4', 'D4', 'Bb3'], mel: [['Bb4', 0.5, 1.0], ['D5', 1.5, 1.0], ['G5', 2.5, 1.6, 0.16]], grace: ['D4', 'F4'] },
          // Cm9
          { lh: ['C3', 'G3', 'Bb3', 'D4', 'Eb4', 'G4', 'Eb4', 'D4'], mel: [['Ab5', 0.0, 1.2, 0.16], ['G5', 1.25, 1.25], ['F5', 2.5, 0.85], ['Eb5', 3.25, 1.2]] },
          // Fm9
          { lh: ['F2', 'C3', 'Eb3', 'G3', 'Ab3', 'C4', 'Ab3', 'G3'], mel: [['Eb5', 0.0, 1.5], ['C5', 1.5, 1.25], ['G5', 2.75, 1.4]] },
          // Ab/Bb
          { lh: ['Bb2', 'F3', 'Ab3', 'C4', 'Eb4', 'C4', 'Ab3', 'F3'], mel: [['F5', 0.25, 1.5], ['Eb5', 1.75, 1.0], ['C5', 2.75, 1.6]] },
          // Ebmaj7
          { lh: ['Eb2', 'Bb2', 'D3', 'G3', 'Bb3', 'D4', 'Eb4', 'Bb3'], mel: [['Bb5', 0.0, 1.6, 0.165], ['G5', 1.6, 1.1], ['F5', 2.75, 1.5]], grace: ['Bb3', 'D4'] },
          // Abmaj7(#11)
          { lh: ['Ab2', 'Eb3', 'G3', 'C4', 'D4', 'Eb4', 'C4', 'G3'], mel: [['G5', 0.25, 1.5], ['D5', 1.75, 1.2], ['Eb5', 3.0, 1.4]] },
          // Fm7
          { lh: ['F2', 'C3', 'Eb3', 'Ab3', 'C4', 'Eb4', 'C4', 'Ab3'], mel: [['C5', 0.0, 1.25], ['Eb5', 1.25, 1.1], ['F5', 2.5, 1.6]] },
          // Bb9sus4 (resolves softly back into Ebmaj9)
          { lh: ['Bb2', 'F3', 'Ab3', 'C4', 'Eb4', 'F4', 'Eb4', 'C4'], mel: [['F5', 0.0, 1.4], ['Eb5', 1.5, 0.9], ['D5', 2.5, 1.6]] },
        ];
        const bar = bars[barIndex % bars.length];
        const phraseSwell = barIndex === 4 || barIndex === 8 ? 1.04 : barIndex === 11 ? 0.92 : 1.0;
        bar.lh.forEach((note, step) => {
          const baseVel = step === 0 ? 0.22 : step === 4 ? 0.175 : step % 2 === 0 ? 0.15 : 0.135;
          const micro = (step % 4) * 0.008;
          this.playPiano(bus, note, step * 0.5 * b + micro, step === 0 ? b * 3.8 : b * 2.3, baseVel * phraseSwell, true);
        });
        if (bar.grace) {
          bar.grace.forEach((n, i) => {
            this.playPiano(bus, n, i * 0.026, b * 2.6, 0.095, true);
          });
        }
        bar.mel.forEach(([note, beat, durBeats, customVel]) => {
          this.playPiano(
            bus,
            note,
            beat * b + 0.012,
            durBeats * b + 0.5,
            (customVel ? customVel * 0.46 : 0.072) * phraseSwell,
            true
          );
        });
        return;
      }

      case 'puzzle_ambient_sims_attic': {
        // 16 bars, 3/4 waltz, 80 BPM (36.0s seamless loop) — bittersweet Am / C New Age piano + celesta echoes
        const b = 60 / 80;
        const bars: {
          lh: [string, string, string, string, string, string];
          mel: [string, number, number][];
          cel?: [string, number];
        }[] = [
          // Am9
          { lh: ['A2', 'E3', 'B3', 'C4', 'E4', 'B3'], mel: [['E5', 0.0, 2.2], ['D5', 2.0, 1.3]] },
          // Fmaj7
          { lh: ['F2', 'C3', 'E3', 'A3', 'C4', 'A3'], mel: [['C5', 0.0, 2.5]] },
          // Cmaj9
          { lh: ['C3', 'G3', 'B3', 'D4', 'E4', 'B3'], mel: [['G5', 0.0, 1.8], ['E5', 2.0, 1.2]], cel: ['B5', 0.5] },
          // G6
          { lh: ['G2', 'D3', 'E3', 'B3', 'D4', 'B3'], mel: [['D5', 0.0, 2.6]] },
          // Dm9
          { lh: ['D2', 'A2', 'C3', 'E3', 'F3', 'A3'], mel: [['F5', 0.0, 1.7], ['E5', 1.5, 0.9], ['D5', 2.25, 1.1]] },
          // Am7
          { lh: ['A2', 'E3', 'G3', 'C4', 'E4', 'C4'], mel: [['C5', 0.0, 1.6], ['B4', 1.75, 1.4]] },
          // E7sus4
          { lh: ['E2', 'B2', 'D3', 'A3', 'B3', 'A3'], mel: [['A4', 0.0, 2.6]] },
          // E7/G#
          { lh: ['G#2', 'D3', 'E3', 'B3', 'D4', 'E4'], mel: [['B4', 0.0, 1.8], ['G#4', 2.0, 1.2]], cel: ['E5', 2.0] },
          // Fmaj9
          { lh: ['F2', 'C3', 'E3', 'G3', 'A3', 'C4'], mel: [['A5', 0.0, 2.0], ['G5', 2.0, 1.2]], cel: ['C6', 0.0] },
          // Em7
          { lh: ['E2', 'B2', 'D3', 'G3', 'B3', 'G3'], mel: [['G5', 0.0, 1.8], ['F#5', 1.75, 1.3]] },
          // Dm9
          { lh: ['D2', 'A2', 'C3', 'E3', 'F3', 'A3'], mel: [['E5', 0.0, 2.0], ['D5', 2.0, 1.2]] },
          // C/E
          { lh: ['E2', 'C3', 'G3', 'B3', 'C4', 'G3'], mel: [['C5', 0.0, 2.5]], cel: ['G5', 1.0] },
          // Fmaj7
          { lh: ['F2', 'C3', 'E3', 'A3', 'C4', 'E4'], mel: [['A5', 0.0, 1.6], ['E5', 1.5, 1.5]] },
          // G6sus4
          { lh: ['G2', 'D3', 'E3', 'C4', 'D4', 'C4'], mel: [['D5', 0.0, 2.0], ['C5', 2.0, 1.2]] },
          // Dm9
          { lh: ['D2', 'A2', 'C3', 'E3', 'F3', 'A3'], mel: [['F5', 0.0, 1.6], ['E5', 1.5, 1.6]] },
          // E7sus4 -> loops smoothly to Am9
          { lh: ['E2', 'B2', 'D3', 'A3', 'B3', 'D4'], mel: [['B4', 0.0, 1.6], ['D5', 1.5, 1.8]], cel: ['E5', 2.0] },
        ];
        const bar = bars[barIndex % bars.length];
        bar.lh.forEach((note, step) => {
          const vel = step === 0 ? 0.21 : step === 3 ? 0.165 : 0.14;
          this.playPiano(bus, note, step * 0.5 * b + (step % 3) * 0.008, step === 0 ? b * 3.3 : b * 2.1, vel, true);
        });
        bar.mel.forEach(([note, beat, durBeats]) => {
          this.playPiano(bus, note, beat * b + 0.015, durBeats * b + 0.5, 0.068, true);
        });
        if (bar.cel) {
          this.playCelesta(bus, bar.cel[0], bar.cel[1] * b, 2.2, 0.022);
        }
        return;
      }

      case 'puzzle_ambient_sims_porch': {
        // 12 bars, 4/4, 78 BPM (36.9s seamless loop) — warm sunlit Ab major piano + soft pad breath
        const b = 60 / 78;
        const bars: {
          lh: string[];
          mel: [string, number, number][];
          pad?: string[];
        }[] = [
          // Abmaj9
          { lh: ['Ab2', 'Eb3', 'G3', 'Bb3', 'C4', 'Eb4', 'C4', 'Bb3'], mel: [['C5', 0.0, 1.25], ['Eb5', 1.25, 1.25], ['G5', 2.5, 1.75]], pad: ['Ab3', 'C4', 'G4'] },
          // Eb/G
          { lh: ['G2', 'Eb3', 'G3', 'Bb3', 'Eb4', 'Bb3', 'G3', 'Eb3'], mel: [['F5', 0.5, 1.25], ['Eb5', 1.75, 1.5], ['Bb4', 3.25, 1.0]] },
          // Fm9
          { lh: ['F2', 'C3', 'Eb3', 'G3', 'Ab3', 'C4', 'Ab3', 'G3'], mel: [['C5', 0.0, 1.6], ['Ab4', 1.75, 1.1], ['Eb5', 2.85, 1.5]] },
          // Dbadd9
          { lh: ['Db2', 'Ab2', 'Eb3', 'F3', 'Ab3', 'C4', 'Ab3', 'F3'], mel: [['F5', 0.0, 1.8], ['Eb5', 2.0, 0.9], ['C5', 3.0, 1.25]] },
          // Abmaj7/C
          { lh: ['C3', 'Eb3', 'G3', 'Ab3', 'C4', 'Eb4', 'C4', 'Ab3'], mel: [['G5', 0.25, 1.5], ['F5', 1.75, 1.1], ['Eb5', 2.9, 1.4]], pad: ['C4', 'Eb4', 'G4'] },
          // Dbmaj7
          { lh: ['Db2', 'Ab2', 'C3', 'F3', 'Ab3', 'C4', 'Ab3', 'F3'], mel: [['Ab5', 0.0, 1.4], ['F5', 1.5, 1.2], ['Eb5', 2.75, 1.5]] },
          // Bbm9
          { lh: ['Bb2', 'F3', 'Ab3', 'C4', 'Db4', 'F4', 'Db4', 'C4'], mel: [['Db5', 0.25, 1.6], ['C5', 1.9, 1.0], ['Ab4', 2.9, 1.4]] },
          // Eb9sus4
          { lh: ['Eb2', 'Bb2', 'Db3', 'F3', 'Ab3', 'Bb3', 'Ab3', 'F3'], mel: [['Bb4', 0.0, 1.8], ['C5', 2.0, 1.1], ['Db5', 3.1, 1.1]] },
          // Fm9
          { lh: ['F2', 'C3', 'Eb3', 'G3', 'Ab3', 'C4', 'Eb4', 'C4'], mel: [['Ab5', 0.0, 1.7], ['G5', 1.75, 1.0], ['F5', 2.75, 1.4]], pad: ['F3', 'Ab3', 'Eb4'] },
          // Dbmaj9
          { lh: ['Db2', 'Ab2', 'C3', 'Eb3', 'F3', 'Ab3', 'F3', 'Eb3'], mel: [['Eb5', 0.25, 1.6], ['F5', 1.9, 1.0], ['Ab5', 2.9, 1.4]] },
          // Bbm7
          { lh: ['Bb2', 'F3', 'Ab3', 'Db4', 'F4', 'Db4', 'Ab3', 'F3'], mel: [['F5', 0.0, 1.5], ['Eb5', 1.6, 1.0], ['Db5', 2.75, 1.5]] },
          // Eb11 -> loops softly back to Abmaj9
          { lh: ['Eb2', 'Bb2', 'Db3', 'F3', 'Ab3', 'C4', 'Ab3', 'F3'], mel: [['Eb5', 0.0, 1.5], ['C5', 1.6, 1.1], ['Bb4', 2.8, 1.6]] },
        ];
        const bar = bars[barIndex % bars.length];
        if (bar.pad) {
          this.playPad(bus, bar.pad, 0, b * 8.2, 0.03);
        }
        bar.lh.forEach((note, step) => {
          const vel = step === 0 ? 0.21 : step === 4 ? 0.168 : step % 2 === 0 ? 0.145 : 0.13;
          this.playPiano(bus, note, step * 0.5 * b + (step % 4) * 0.007, step === 0 ? b * 3.4 : b * 2.1, vel, true);
        });
        bar.mel.forEach(([note, beat, durBeats]) => {
          this.playPiano(bus, note, beat * b + 0.01, durBeats * b + 0.45, 0.068, true);
        });
        return;
      }

      case 'puzzle_ambient_sims_garden': {
        // 12 bars, 4/4, 66 BPM (43.6s seamless loop) — impressionistic E major piano + delicate harp harmonics
        const b = 60 / 66;
        const bars: {
          lh: string[];
          mel: [string, number, number][];
          harp: [string, number][];
        }[] = [
          // Emaj9
          { lh: ['E2', 'B2', 'F#3', 'G#3', 'B3', 'D#4', 'B3', 'G#3'], mel: [['G#5', 0.5, 2.0], ['F#5', 2.5, 1.6]], harp: [['B4', 1.0], ['D#5', 3.0]] },
          // C#m9
          { lh: ['C#2', 'G#2', 'D#3', 'E3', 'G#3', 'B3', 'G#3', 'E3'], mel: [['E5', 0.25, 1.8], ['D#5', 2.1, 1.0], ['B4', 3.1, 1.3]], harp: [['G#4', 1.5], ['B5', 3.25]] },
          // Amaj9
          { lh: ['A2', 'E3', 'G#3', 'B3', 'C#4', 'E4', 'C#4', 'B3'], mel: [['C#5', 0.0, 1.6], ['E5', 1.75, 1.2], ['G#5', 3.0, 1.5]], harp: [['E4', 0.5], ['B4', 2.5]] },
          // B6sus4
          { lh: ['B2', 'F#3', 'G#3', 'C#4', 'E4', 'F#4', 'E4', 'C#4'], mel: [['F#5', 0.25, 1.8], ['E5', 2.2, 1.0], ['D#5', 3.15, 1.4]], harp: [['B4', 1.5]] },
          // G#m7
          { lh: ['G#2', 'D#3', 'F#3', 'B3', 'D#4', 'F#4', 'D#4', 'B3'], mel: [['B4', 0.5, 1.25], ['D#5', 1.75, 1.25], ['G#5', 3.0, 1.5]], harp: [['F#4', 1.0], ['B5', 2.75]] },
          // C#m9
          { lh: ['C#3', 'G#3', 'B3', 'D#4', 'E4', 'G#4', 'E4', 'D#4'], mel: [['A5', 0.0, 1.4], ['G#5', 1.5, 1.4], ['F#5', 3.0, 1.2]], harp: [['B4', 0.5], ['E5', 2.25]] },
          // F#m9
          { lh: ['F#2', 'C#3', 'E3', 'G#3', 'A3', 'C#4', 'A3', 'G#3'], mel: [['E5', 0.25, 1.75], ['C#5', 2.0, 1.1], ['G#5', 3.1, 1.4]], harp: [['A4', 1.5]] },
          // B9sus4
          { lh: ['B2', 'F#3', 'A3', 'C#4', 'E4', 'C#4', 'A3', 'F#3'], mel: [['F#5', 0.0, 1.6], ['E5', 1.75, 1.2], ['C#5', 3.0, 1.4]], harp: [['D#5', 2.5]] },
          // Amaj9
          { lh: ['A2', 'E3', 'G#3', 'B3', 'C#4', 'E4', 'G#4', 'E4'], mel: [['B5', 0.0, 1.8], ['G#5', 1.9, 1.1], ['E5', 3.0, 1.4]], harp: [['C#5', 1.0], ['G#5', 3.0]] },
          // G#m7
          { lh: ['G#2', 'D#3', 'F#3', 'B3', 'D#4', 'B3', 'F#3', 'D#3'], mel: [['F#5', 0.25, 1.7], ['D#5', 2.0, 1.2], ['B4', 3.2, 1.2]], harp: [['B4', 1.5]] },
          // F#m9
          { lh: ['F#2', 'C#3', 'E3', 'G#3', 'A3', 'C#4', 'E4', 'C#4'], mel: [['C#5', 0.0, 1.5], ['E5', 1.6, 1.3], ['F#5', 3.0, 1.4]], harp: [['A4', 0.5], ['E5', 2.5]] },
          // B11 -> loops softly back to Emaj9
          { lh: ['B2', 'F#3', 'A3', 'C#4', 'E4', 'F#4', 'E4', 'C#4'], mel: [['E5', 0.0, 1.5], ['D#5', 1.6, 1.2], ['B4', 2.9, 1.6]], harp: [['F#4', 1.0], ['C#5', 2.75]] },
        ];
        const bar = bars[barIndex % bars.length];
        bar.lh.forEach((note, step) => {
          const vel = step === 0 ? 0.205 : step === 4 ? 0.162 : step % 2 === 0 ? 0.142 : 0.125;
          this.playPiano(bus, note, step * 0.5 * b + (step % 3) * 0.009, step === 0 ? b * 3.8 : b * 2.3, vel, true);
        });
        bar.mel.forEach(([note, beat, durBeats]) => {
          this.playPiano(bus, note, beat * b + 0.015, durBeats * b + 0.6, 0.065, true);
        });
        bar.harp.forEach(([note, beat]) => {
          this.playHarp(bus, note, beat * b, 2.1, 0.03);
        });
        return;
      }
    }
  }
}

export const musicPreviewEngine = new MusicPreviewEngine();
