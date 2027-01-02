import {
  AudioSettings,
  DEFAULT_SPEECH_RATE,
  SpeechRate,
  loadAudioSettings,
  normalizeSpeechRate,
} from './audioSettings';
import { musicPreviewEngine } from './musicPreviewSynth';
import { getSharedSfxBuses } from './sharedAudioContext';
import { TtsAudioPart, TtsManifest, resolveTtsAudioParts } from './ttsManifest';

export const UK_LETTER_NAMES: Record<string, string> = {
  А: 'А',
  Б: 'Бе',
  В: 'Ве',
  Г: 'Ге',
  Ґ: 'Ґе',
  Д: 'Де',
  Е: 'Е',
  Є: 'Є',
  Ж: 'Же',
  З: 'Зе',
  И: 'И',
  І: 'І',
  Ї: 'Ї',
  Й: 'Йот',
  К: 'Ка',
  Л: 'Ел',
  М: 'Ем',
  Н: 'Ен',
  О: 'О',
  П: 'Пе',
  Р: 'Ер',
  С: 'Ес',
  Т: 'Те',
  У: 'У',
  Ф: 'Еф',
  Х: 'Ха',
  Ц: 'Це',
  Ч: 'Че',
  Ш: 'Ша',
  Щ: 'Ща',
  Ь: 'М’який знак',
  Ю: 'Ю',
  Я: 'Я',
};

export const UK_NUMBER_WORDS: Record<number, string> = {
  1: 'Один',
  2: 'Два',
  3: 'Три',
  4: 'Чотири',
  5: 'П’ять',
  6: 'Шість',
  7: 'Сім',
  8: 'Вісім',
  9: 'Дев’ять',
  10: 'Десять',
};

export function spokenLetterLabel(letter: string): string {
  return UK_LETTER_NAMES[letter.toUpperCase()] ?? letter;
}

export function spokenNumberLabel(n: number): string {
  return UK_NUMBER_WORDS[n] ?? String(n);
}

export function prepareSpeechText(text: string): string {
  // Strip trailing periods so Ukrainian TTS never expands letters/words as abbreviations (e.g. "О." -> "острів", "Мед." -> "медичний").
  let cleaned = text.trim().replace(/\.+$/g, '');
  cleaned = cleaned.replace(
    /(^|[\s,])([АЕЄИІЇОУЮЯ])(?=$|[!,?])/g,
    (_, prefix: string, ch: string) => `${prefix}${ch.toLowerCase()}`
  );
  if (/(^|[\s,])[аеєиіїоуюя]$/.test(cleaned)) {
    cleaned = `${cleaned}!`;
  }
  cleaned = cleaned.replace(/(листі)(воч)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(мали)(нк[аиу]?|нок)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(запам['’]ята)(й)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(цуке)(рк[аиу]?|рок)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(оленя)(тк|ти|ті)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(грибо)(ч[оеі]|чк)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(совеня)(?=$|ти|ті|[^\u0301а-яіїєґА-ЯІЇЄҐ])/gi, '$1\u0301');
  cleaned = cleaned.replace(/(ескімо)(?=$|[^\u0301а-яіїєґА-ЯІЇЄҐ])/gi, '$1\u0301');
  cleaned = cleaned.replace(/(інди)(к)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(капу)(стк[аиу]?|сток)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(пиріжо)(к)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(пеньо)(к)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(узва)(р)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(авто)(бус)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(борсучо)(к)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(борсучк[ау])(?=$|[^\u0301а-яіїєґА-ЯІЇЄҐ])/gi, '$1\u0301');
  cleaned = cleaned.replace(/(горі)(шок)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(ґринджо)(л)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(єхи)(дн)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(ігуа)(н)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(їжаченя)(?=$|[^\u0301а-яіїєґА-ЯІЇЄҐ])/gi, '$1\u0301');
  cleaned = cleaned.replace(/(кака)(о)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(лимо)(н)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(нарци)(с)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(^|[\s,])(у)(сміш)/gi, '$1$2\u0301$3');
  cleaned = cleaned.replace(/(фіа)(лк)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(чобіто)(к)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(тюле)(н)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(
    /(^|[^\u0301а-яіїєґА-ЯІЇЄҐ])(зали)(ш)(?=$|[^\u0301а-яіїєґА-ЯІЇЄҐ])/gi,
    '$1$2\u0301$3'
  );
  cleaned = cleaned.replace(
    /(літер[аиу]\s+)([БВГҐДЖЗЙКЛМНПРСТФХЦЧШЩ])(?=$|[\s.,!?—])/gi,
    (_, prefix: string, ch: string) => `${prefix}${spokenLetterLabel(ch)}`
  );
  cleaned = cleaned.replace(/(шука)(ємо|ймо|єш|є|ть|ти)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(
    /(^|[^\u0301а-яіїєґА-ЯІЇЄҐ])(прибери)(?=$|[^\u0301а-яіїєґА-ЯІЇЄҐ])/gi,
    '$1$2\u0301'
  );
  cleaned = cleaned.replace(
    /(^|[^\u0301а-яіїєґА-ЯІЇЄҐ])(склади)(?=$|[^\u0301а-яіїєґА-ЯІЇЄҐ])/gi,
    '$1$2\u0301'
  );
  cleaned = cleaned.replace(/(ви)(шеньк[аиу]?)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(музи)(чн[аиеіоу]?)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(вітрячо)(к)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(віно)(ч[оеі]|чк)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(парасо)(льк[аиу]?)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(^|[^\u0301а-яіїєґА-ЯІЇЄҐ])(і)(граш[ок])/gi, '$1$2\u0301$3');
  cleaned = cleaned.replace(/(санча)(т[а]?)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(тюльпа)(н[и]?)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(рукави)(чк[аиу]?)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(топти)(жк)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(
    /(завіта)(ємо|ймо|єш|ють|є|ти|й)(?=$|[^\u0301а-яіїєґА-ЯІЇЄҐ])/gi,
    '$1\u0301$2'
  );
  cleaned = cleaned.replace(
    /(мо)(хов(?:а|ої|ій|у|ий|е|і|их|им|ими|ого|ому))(?=$|[^\u0301а-яіїєґА-ЯІЇЄҐ])/gi,
    '$1\u0301$2'
  );
  cleaned = cleaned.replace(
    /(між\s+числами\s+)(\d+)(\s+і\s+)(\d+)/gi,
    (_, prefix: string, first: string, sep: string, second: string) =>
      `${prefix}${spokenNumberLabel(Number(first)).toLowerCase()}${sep}${spokenNumberLabel(Number(second)).toLowerCase()}`
  );
  cleaned = cleaned.replace(/(сиро)(к)(?=$|[^\u0301а-яіїєґА-ЯІЇЄҐ])/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(драко)(нчик)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(реди)(ск[аиуою]?|сц[і]?|сок)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(
    /(срібля)(ст(?:а|ий|е|і|ої|ій|у|ою|ого|ому|их|им|ими|іш[аиеіоу]?))(?=$|[^\u0301а-яіїєґА-ЯІЇЄҐ])/gi,
    '$1\u0301$2'
  );
  cleaned = cleaned.replace(
    /(сестри)(чк(?:а|и|у|ою|ам|ами|ах)|чці|чок)(?=$|[^\u0301а-яіїєґА-ЯІЇЄҐ])/gi,
    '$1\u0301$2'
  );
  cleaned = cleaned.replace(
    /(пухна)(стк(?:а|и|у|ою|ам|ами|ах)|стці|сток)(?=$|[^\u0301а-яіїєґА-ЯІЇЄҐ])/gi,
    '$1\u0301$2'
  );
  cleaned = cleaned.replace(
    /(сокови)(т(?:а|ий|е|і|ої|ій|у|ою|ого|ому|им|ими|их|о|іш[аиеіоу]?))(?=$|[^\u0301а-яіїєґА-ЯІЇЄҐ])/gi,
    '$1\u0301$2'
  );
  return cleaned;
}

class StorybookSoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private dryBus: GainNode | null = null;
  private reverbBus: GainNode | null = null;
  private settings: AudioSettings = loadAudioSettings();
  private speechTimer: ReturnType<typeof setTimeout> | null = null;
  private speechFallbackTimer: ReturnType<typeof setTimeout> | null = null;
  private speechToken = 0;
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private voicesListenerAttached = false;
  private voicesWaitAttempted = false;
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private activeAudio: HTMLAudioElement | null = null;
  private activeBufferSources: AudioBufferSourceNode[] = [];
  private audioBufferCache = new Map<string, Promise<AudioBuffer | null>>();
  private ttsManifest: TtsManifest | null = null;
  private ttsManifestPromise: Promise<TtsManifest | null> | null = null;

  constructor() {
    musicPreviewEngine.setMusicEnabled(this.settings.musicEnabled);
  }

  public preloadTtsManifest(): Promise<TtsManifest | null> {
    if (this.ttsManifest) return Promise.resolve(this.ttsManifest);
    if (this.ttsManifestPromise) return this.ttsManifestPromise;
    if (typeof window === 'undefined' || typeof fetch !== 'function') {
      return Promise.resolve(null);
    }
    this.ttsManifestPromise = fetch('/assets/audio/tts/manifest.json')
      .then((res) => (res.ok ? (res.json() as Promise<TtsManifest>) : null))
      .then((data) => {
        if (data && data.entries && typeof data.entries === 'object') {
          this.ttsManifest = data;
          return data;
        }
        return null;
      })
      .catch(() => null);
    return this.ttsManifestPromise;
  }

  private async getTtsManifestBriefly(): Promise<TtsManifest | null> {
    if (this.ttsManifest) return this.ttsManifest;
    const promise = this.preloadTtsManifest();
    let timer: ReturnType<typeof setTimeout> | null = null;
    try {
      return await Promise.race([
        promise,
        new Promise<null>((resolve) => {
          timer = setTimeout(() => resolve(null), 500);
        }),
      ]);
    } finally {
      if (timer !== null) clearTimeout(timer);
    }
  }

  private ensureVoicesListener(): void {
    if (this.voicesListenerAttached || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    this.voicesListenerAttached = true;
    const refresh = () => {
      try {
        const list = window.speechSynthesis.getVoices?.() ?? [];
        if (list.length > 0) {
          this.cachedVoices = list;
        }
      } catch {
        // ignore
      }
    };
    refresh();
    try {
      window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
    } catch {
      // ignore older engines without EventTarget support on speechSynthesis
    }
  }

  private getAvailableVoices(): SpeechSynthesisVoice[] {
    this.ensureVoicesListener();
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    try {
      const live = window.speechSynthesis.getVoices?.() ?? [];
      if (live.length > 0) {
        this.cachedVoices = live;
        return live;
      }
    } catch {
      // ignore
    }
    return this.cachedVoices;
  }

  private runWithVoices(callback: (ukVoice: SpeechSynthesisVoice | null) => void): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      callback(null);
      return;
    }
    const existing = this.pickUkrainianVoice();
    if (existing || this.voicesWaitAttempted) {
      callback(existing);
      return;
    }
    // On Chrome Desktop / Android WebView, remote/Google voices can arrive after local OS voices
    // via voiceschanged. Wait once briefly if no Ukrainian voice is visible yet.
    this.voicesWaitAttempted = true;
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener?.('voiceschanged', onVoices);
      clearTimeout(timer);
      callback(this.pickUkrainianVoice());
    };
    const onVoices = () => {
      if (this.pickUkrainianVoice()) {
        done();
      }
    };
    const timer = setTimeout(done, 450);
    try {
      window.speechSynthesis.addEventListener?.('voiceschanged', onVoices);
    } catch {
      clearTimeout(timer);
      callback(null);
    }
  }

  private getContext(): AudioContext | null {
    if (!this.settings.sfxEnabled || typeof window === 'undefined') return null;
    const buses = getSharedSfxBuses();
    if (!buses) return null;
    this.ctx = buses.ctx;
    this.dryBus = buses.dry;
    this.reverbBus = buses.reverb;
    return buses.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 0.65);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    // Slightly warm pink-ish filtered noise for soft paper/mallet/knock transients
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.18) * 1.9));
    }
    this.noiseBuffer = buf;
    return buf;
  }

  private connectVoice(node: AudioNode, ctx: AudioContext, reverbAmount: number): void {
    if (!this.dryBus || !this.reverbBus) return;
    node.connect(this.dryBus);
    if (reverbAmount > 0.01) {
      const send = ctx.createGain();
      send.gain.value = reverbAmount;
      node.connect(send);
      send.connect(this.reverbBus);
    }
  }

  public clearSpeechQueue(): void {
    this.speechToken += 1;
    if (this.speechTimer !== null) {
      clearTimeout(this.speechTimer);
      this.speechTimer = null;
    }
    if (this.speechFallbackTimer !== null) {
      clearTimeout(this.speechFallbackTimer);
      this.speechFallbackTimer = null;
    }
    this.activeUtterance = null;
    if (this.activeBufferSources.length > 0) {
      const sources = this.activeBufferSources;
      this.activeBufferSources = [];
      for (const src of sources) {
        src.onended = null;
        try {
          src.stop();
          src.disconnect();
        } catch {
          // already stopped
        }
      }
    }
    if (this.activeAudio) {
      const audio = this.activeAudio;
      this.activeAudio = null;
      audio.onended = null;
      audio.onerror = null;
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {
        // ignore
      }
    }
    musicPreviewEngine.setDucked(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        // Avoid calling cancel() when idle (Chromium can silently drop the very next speak())
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // ignore
      }
    }
  }

  public applySettings(next: AudioSettings): void {
    const normalized: AudioSettings = {
      musicEnabled: next.musicEnabled,
      sfxEnabled: next.sfxEnabled,
      speechEnabled: next.speechEnabled,
      speechRate: normalizeSpeechRate(next.speechRate),
    };
    this.settings = normalized;
    musicPreviewEngine.setMusicEnabled(normalized.musicEnabled);
    if (!normalized.speechEnabled) {
      this.clearSpeechQueue();
    }
  }

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  public getSpeechRate(): SpeechRate {
    return this.settings.speechRate ?? DEFAULT_SPEECH_RATE;
  }

  public setMuted(nextMuted: boolean): void {
    this.applySettings({
      ...this.settings,
      musicEnabled: !nextMuted,
      sfxEnabled: !nextMuted,
      speechEnabled: !nextMuted,
    });
  }

  public isMuted(): boolean {
    return !this.settings.musicEnabled && !this.settings.sfxEnabled && !this.settings.speechEnabled;
  }

  /** Soft wooden marimba bar with gentle 4x harmonic and tiny felt mallet tap */
  private playMarimbaBar(
    freq: number,
    durationSec: number,
    volume: number,
    delaySec = 0,
    reverbAmt = 0.28
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const t = ctx.currentTime + delaySec;

    const fund = ctx.createOscillator();
    fund.type = 'sine';
    fund.frequency.setValueAtTime(freq, t);

    const overtone = ctx.createOscillator();
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 3.98, t);

    const gFund = ctx.createGain();
    gFund.gain.setValueAtTime(0.0001, t);
    gFund.gain.linearRampToValueAtTime(volume, t + 0.005);
    gFund.gain.exponentialRampToValueAtTime(0.0001, t + durationSec);

    const gOver = ctx.createGain();
    gOver.gain.setValueAtTime(0.0001, t);
    gOver.gain.linearRampToValueAtTime(volume * 0.2, t + 0.002);
    gOver.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.09, durationSec * 0.35));

    const tap = ctx.createBufferSource();
    tap.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(Math.min(2600, Math.max(700, freq * 2.2)), t);
    bp.Q.value = 2.6;
    const gTap = ctx.createGain();
    gTap.gain.setValueAtTime(0.0001, t);
    gTap.gain.linearRampToValueAtTime(volume * 0.2, t + 0.002);
    gTap.gain.exponentialRampToValueAtTime(0.0001, t + 0.022);

    fund.connect(gFund);
    overtone.connect(gOver);
    tap.connect(bp);
    bp.connect(gTap);

    this.connectVoice(gFund, ctx, reverbAmt);
    this.connectVoice(gOver, ctx, reverbAmt * 0.6);
    this.connectVoice(gTap, ctx, 0.08);

    fund.start(t);
    overtone.start(t);
    tap.start(t);
    fund.stop(t + durationSec + 0.04);
    overtone.stop(t + durationSec + 0.04);
    tap.stop(t + 0.035);
  }

  /** Warm crystalline celesta/harp bell note */
  private playWarmBell(
    freq: number,
    durationSec: number,
    volume: number,
    delaySec = 0,
    reverbAmt = 0.48
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const t = ctx.currentTime + delaySec;

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, t);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, t);

    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 3.004, t);

    const g1 = ctx.createGain();
    g1.gain.setValueAtTime(0.0001, t);
    g1.gain.linearRampToValueAtTime(volume, t + 0.006);
    g1.gain.exponentialRampToValueAtTime(0.0001, t + durationSec);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.0001, t);
    g2.gain.linearRampToValueAtTime(volume * 0.22, t + 0.003);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + durationSec * 0.52);

    const g3 = ctx.createGain();
    g3.gain.setValueAtTime(0.0001, t);
    g3.gain.linearRampToValueAtTime(volume * 0.08, t + 0.002);
    g3.gain.exponentialRampToValueAtTime(0.0001, t + durationSec * 0.28);

    osc1.connect(g1);
    osc2.connect(g2);
    osc3.connect(g3);

    this.connectVoice(g1, ctx, reverbAmt);
    this.connectVoice(g2, ctx, reverbAmt * 0.7);
    this.connectVoice(g3, ctx, reverbAmt * 0.4);

    osc1.start(t);
    osc2.start(t);
    osc3.start(t);
    osc1.stop(t + durationSec + 0.05);
    osc2.stop(t + durationSec + 0.05);
    osc3.stop(t + durationSec + 0.05);
  }

  /** Soft wooden bubble/tap for button clicks and gentle UI touches */
  public playPop(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const base = 360 + Math.random() * 28;
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.exponentialRampToValueAtTime(base * 1.48, t + 0.045);
    osc.frequency.exponentialRampToValueAtTime(base * 1.25, t + 0.09);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.14, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);

    // Subtle soft wooden tap transient
    const tap = ctx.createBufferSource();
    tap.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1150, t);
    bp.Q.value = 1.8;
    const gTap = ctx.createGain();
    gTap.gain.setValueAtTime(0.0001, t);
    gTap.gain.linearRampToValueAtTime(0.07, t + 0.003);
    gTap.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);

    osc.connect(gain);
    tap.connect(bp);
    bp.connect(gTap);
    this.connectVoice(gain, ctx, 0.2);
    this.connectVoice(gTap, ctx, 0.06);

    osc.start(t);
    tap.start(t);
    osc.stop(t + 0.13);
    tap.stop(t + 0.04);
  }

  /** Realistic soft storybook page turn */
  public playPageFlip(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(900, t);
    bp.frequency.exponentialRampToValueAtTime(2200, t + 0.09);
    bp.frequency.exponentialRampToValueAtTime(1200, t + 0.22);
    bp.Q.value = 1.1;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(3400, t);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.18, t + 0.055);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);

    src.connect(bp);
    bp.connect(lp);
    lp.connect(gain);
    this.connectVoice(gain, ctx, 0.18);

    src.start(t);
    src.stop(t + 0.28);

    // Subtle soft paper-settle marimba note
    this.playMarimbaBar(392, 0.18, 0.075, 0.06, 0.24);
  }

  /** Warm rosewood marimba pentatonic note for counting & picking */
  public playCountNote(step: number): void {
    const pentatonic = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];
    const idx = Math.max(0, Math.min(pentatonic.length - 1, step - 1));
    this.playMarimbaBar(pentatonic[idx], 0.34, 0.22, 0, 0.28);
  }

  /** Warm harp + celesta major-9th success chime */
  public playSuccessChime(): void {
    const notes: [number, number][] = [
      [523.25, 0],
      [659.25, 0.065],
      [783.99, 0.13],
      [987.77, 0.2],
      [1046.5, 0.27],
    ];
    notes.forEach(([freq, delay], i) => {
      if (i < 3) {
        this.playMarimbaBar(freq, 0.42, 0.14, delay, 0.34);
      }
      this.playWarmBell(freq, 0.65 + i * 0.08, i === notes.length - 1 ? 0.13 : 0.09, delay, 0.48);
    });
  }

  /** Gentle cozy wooden double-tap nudge (never harsh or buzzing) */
  public playSoftHint(): void {
    this.playMarimbaBar(293.66, 0.18, 0.13, 0, 0.22);
    this.playMarimbaBar(246.94, 0.24, 0.11, 0.12, 0.24);
  }

  /** Realistic warm hollow cottage-door knock */
  public playWoodKnock(step: number = 1): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const vary = Math.min(step, 10) * 4.5 + (Math.random() * 8 - 4);

    // Hollow woody cavity resonance
    const body = ctx.createOscillator();
    body.type = 'sine';
    body.frequency.setValueAtTime(215 + vary, t);
    body.frequency.exponentialRampToValueAtTime(112 + vary * 0.4, t + 0.065);

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.0001, t);
    bodyGain.gain.linearRampToValueAtTime(0.32, t + 0.003);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.105);

    // Second higher wood plank overtone
    const plank = ctx.createOscillator();
    plank.type = 'triangle';
    plank.frequency.setValueAtTime(420 + vary * 1.4, t);
    plank.frequency.exponentialRampToValueAtTime(250 + vary, t + 0.032);
    const plankLp = ctx.createBiquadFilter();
    plankLp.type = 'lowpass';
    plankLp.frequency.value = 1100;
    const plankGain = ctx.createGain();
    plankGain.gain.setValueAtTime(0.0001, t);
    plankGain.gain.linearRampToValueAtTime(0.11, t + 0.002);
    plankGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);

    // Crisp knuckle transient burst
    const knuckle = ctx.createBufferSource();
    knuckle.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(860 + vary * 4, t);
    bp.Q.value = 2.1;
    const gKnuckle = ctx.createGain();
    gKnuckle.gain.setValueAtTime(0.0001, t);
    gKnuckle.gain.linearRampToValueAtTime(0.24, t + 0.002);
    gKnuckle.gain.exponentialRampToValueAtTime(0.0001, t + 0.026);

    body.connect(bodyGain);
    plank.connect(plankLp);
    plankLp.connect(plankGain);
    knuckle.connect(bp);
    bp.connect(gKnuckle);

    this.connectVoice(bodyGain, ctx, 0.2);
    this.connectVoice(plankGain, ctx, 0.16);
    this.connectVoice(gKnuckle, ctx, 0.1);

    body.start(t);
    plank.start(t);
    knuckle.start(t);
    body.stop(t + 0.13);
    plank.stop(t + 0.06);
    knuckle.stop(t + 0.04);
  }

  /** Cozy wooden snap click followed by a gentle golden light-weld shimmer chime */
  public playPuzzleSnapGlow(step: number = 1, seamCount: number = 1): void {
    this.playWoodKnock(step);
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const baseFreq = notes[Math.max(0, step - 1) % notes.length];
    this.playWarmBell(baseFreq, 0.58, 0.068, 0.025, 0.44);
    if (seamCount >= 2) {
      // Gentle airy harmonic sparkle when several seams seal at once
      this.playWarmBell(baseFreq * 1.5, 0.72, 0.042, 0.085, 0.52);
    } else {
      this.playWarmBell(baseFreq * 2, 0.46, 0.026, 0.075, 0.48);
    }
  }

  /** Warm joyful marimba + celesta celebration flourish */
  public playCelebration(): void {
    const melody: { f: number; d: number; dur: number }[] = [
      { f: 523.25, d: 0.0, dur: 0.35 },
      { f: 659.25, d: 0.08, dur: 0.35 },
      { f: 783.99, d: 0.16, dur: 0.38 },
      { f: 1046.5, d: 0.26, dur: 0.6 },
      { f: 880.0, d: 0.39, dur: 0.4 },
      { f: 1046.5, d: 0.51, dur: 0.9 },
    ];
    melody.forEach((m, i) => {
      this.playMarimbaBar(m.f, m.dur, 0.17, m.d, 0.34);
      if (i >= 2) {
        this.playWarmBell(m.f, m.dur + 0.35, i === melody.length - 1 ? 0.13 : 0.085, m.d, 0.5);
      }
    });
  }

  /** Light sparkling ascending chime when tapping a reward star */
  public playStarCollect(starCount: number = 1): void {
    const notes: [number, number][] =
      starCount >= 2
        ? [
            [783.99, 0],
            [987.77, 0.045],
            [1174.66, 0.09],
            [1567.98, 0.145],
            [2093.0, 0.21],
          ]
        : [
            [659.25, 0],
            [880.0, 0.055],
            [1174.66, 0.11],
            [1567.98, 0.175],
          ];
    notes.forEach(([freq, delay], i) => {
      this.playWarmBell(
        freq,
        0.58 + i * 0.07,
        i === notes.length - 1 ? 0.14 : 0.095,
        delay,
        0.56
      );
    });
  }

  private pickUkrainianVoice(): SpeechSynthesisVoice | null {
    const voices = this.getAvailableVoices();
    const normalizeLang = (lang: string) => lang.toLowerCase().replace('_', '-');
    const ukVoices = voices.filter((v) => {
      const norm = normalizeLang(v.lang);
      return norm === 'uk' || norm.startsWith('uk-');
    });
    if (ukVoices.length === 0) return null;

    const scoreVoice = (v: SpeechSynthesisVoice): number => {
      const norm = normalizeLang(v.lang);
      const name = v.name.toLowerCase();
      let score = 0;
      if (norm === 'uk-ua') score += 40;
      if (v.localService) score += 15;
      if (name.includes('google')) score += 20;
      if (name.includes('natural')) score += 18;
      if (name.includes('ukrain') || name.includes('україн')) score += 10;
      return score;
    };

    return [...ukVoices].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0];
  }

  private createUkrainianUtterance(
    text: string,
    ukVoice: SpeechSynthesisVoice | null,
    rate: number,
    pitch: number
  ): SpeechSynthesisUtterance {
    const utter = new SpeechSynthesisUtterance(text);
    const voiceLang = ukVoice?.lang ? ukVoice.lang.replace('_', '-') : 'uk-UA';
    utter.lang = voiceLang;
    utter.rate = rate;
    utter.pitch = pitch;
    if (ukVoice) {
      utter.voice = ukVoice;
    }
    return utter;
  }

  private speakUtterance(utter: SpeechSynthesisUtterance): void {
    try {
      // Keep a live reference so desktop Chrome GC cannot drop onend or cut speech mid-sentence
      this.activeUtterance = utter;
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      window.speechSynthesis.speak(utter);
    } catch {
      // handled by caller try/catch or fallback timer
    }
  }

  private playMp3Chunk(
    url: string,
    rate: number,
    activeToken: number,
    onSuccess: () => void,
    onFallback: () => void,
    onDurationKnown?: (durationMs: number) => void
  ): void {
    if (typeof Audio === 'undefined') {
      onFallback();
      return;
    }
    let settled = false;
    const finishSuccess = () => {
      if (settled) return;
      settled = true;
      if (this.activeAudio === audio) this.activeAudio = null;
      if (activeToken === this.speechToken && this.settings.speechEnabled) {
        onSuccess();
      }
    };
    const triggerFallback = () => {
      if (settled) return;
      settled = true;
      if (this.activeAudio === audio) this.activeAudio = null;
      audio.onended = null;
      audio.onerror = null;
      if (activeToken === this.speechToken && this.settings.speechEnabled) {
        onFallback();
      }
    };

    let audio: HTMLAudioElement;
    try {
      audio = new Audio(url);
      audio.preload = 'auto';
      audio.playbackRate = rate;
      this.activeAudio = audio;
      audio.onloadedmetadata = () => {
        if (settled || activeToken !== this.speechToken) return;
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          onDurationKnown?.((audio.duration / Math.max(0.5, rate)) * 1000);
        }
      };
      audio.onended = finishSuccess;
      audio.onerror = triggerFallback;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(triggerFallback);
      }
    } catch {
      onFallback();
    }
  }

  private getSpeechAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const buses = getSharedSfxBuses();
    return buses?.ctx ?? null;
  }

  private loadAudioBuffer(ctx: AudioContext, url: string): Promise<AudioBuffer | null> {
    const existing = this.audioBufferCache.get(url);
    if (existing) return existing;
    if (typeof fetch !== 'function') return Promise.resolve(null);
    const promise = fetch(url)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((arr) => (arr ? ctx.decodeAudioData(arr.slice(0)) : null))
      .catch(() => {
        this.audioBufferCache.delete(url);
        return null;
      });
    this.audioBufferCache.set(url, promise);
    return promise;
  }

  /**
   * Preloads all parts in parallel and plays them gaplessly back-to-back via
   * Web Audio API so stitched Ostap phrases have zero mid-sentence download pause.
   */
  public playTtsParts(
    parts: readonly TtsAudioPart[],
    rate: number,
    onSuccess: () => void,
    onFallback: () => void,
    onDurationKnown?: (totalDurationMs: number) => void
  ): () => void {
    let cancelled = false;
    const localSources: AudioBufferSourceNode[] = [];
    let fallbackAudio: HTMLAudioElement | null = null;
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;

    const cancel = () => {
      cancelled = true;
      if (fallbackTimer !== null) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      if (fallbackAudio) {
        fallbackAudio.onended = null;
        fallbackAudio.onerror = null;
        try {
          fallbackAudio.pause();
          fallbackAudio.currentTime = 0;
        } catch {
          // ignore
        }
        fallbackAudio = null;
      }
      for (const src of localSources) {
        src.onended = null;
        try {
          src.stop();
          src.disconnect();
        } catch {
          // ignore
        }
      }
      localSources.length = 0;
    };

    if (parts.length === 0) {
      onFallback();
      return cancel;
    }

    const ctx = this.getSpeechAudioContext();
    if (!ctx || typeof fetch !== 'function') {
      // Fallback: sequentially preload & play via HTMLAudioElement
      const playAt = (idx: number) => {
        if (cancelled) return;
        if (idx >= parts.length) {
          onSuccess();
          return;
        }
        try {
          const audio = new Audio(parts[idx].url);
          audio.preload = 'auto';
          audio.playbackRate = rate;
          fallbackAudio = audio;
          audio.onended = () => {
            if (cancelled) return;
            fallbackAudio = null;
            const gap = parts[idx].gapMs;
            if (idx + 1 < parts.length && gap > 0) {
              fallbackTimer = setTimeout(() => playAt(idx + 1), gap);
            } else {
              playAt(idx + 1);
            }
          };
          audio.onerror = () => {
            if (cancelled) return;
            fallbackAudio = null;
            onFallback();
          };
          const p = audio.play();
          if (p && typeof p.catch === 'function') {
            p.catch(() => {
              if (!cancelled) onFallback();
            });
          }
        } catch {
          onFallback();
        }
      };
      playAt(0);
      return cancel;
    }

    const resumePromise = ctx.state === 'suspended' ? ctx.resume().catch(() => {}) : Promise.resolve();
    Promise.all([
      resumePromise,
      Promise.all(parts.map((part) => this.loadAudioBuffer(ctx, part.url))),
    ])
      .then(([, buffers]) => {
        if (cancelled) return;
        if (buffers.some((b) => !b)) {
          onFallback();
          return;
        }
        let cursor = ctx.currentTime + 0.012;
        const safeRate = Math.max(0.5, Math.min(2.0, rate));
        for (let i = 0; i < buffers.length; i++) {
          const buf = buffers[i]!;
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.playbackRate.value = safeRate;
          src.connect(ctx.destination);
          src.start(cursor);
          localSources.push(src);
          this.activeBufferSources.push(src);
          const isLast = i === buffers.length - 1;
          src.onended = () => {
            const idxInActive = this.activeBufferSources.indexOf(src);
            if (idxInActive >= 0) this.activeBufferSources.splice(idxInActive, 1);
            try {
              src.disconnect();
            } catch {
              // ignore
            }
            if (isLast && !cancelled) {
              onSuccess();
            }
          };
          cursor += buf.duration / safeRate + (isLast ? 0 : Math.max(0, parts[i].gapMs) / 1000);
        }
        onDurationKnown?.(Math.max(0, (cursor - ctx.currentTime) * 1000));
      })
      .catch(() => {
        if (!cancelled) onFallback();
      });

    return cancel;
  }

  private playMp3Sequence(
    parts: readonly TtsAudioPart[],
    rate: number,
    activeToken: number,
    onSuccess: () => void,
    onFallback: () => void,
    onDurationKnown?: (totalDurationMs: number) => void
  ): void {
    if (parts.length === 1) {
      this.playMp3Chunk(parts[0].url, rate, activeToken, onSuccess, onFallback, onDurationKnown);
      return;
    }
    this.playTtsParts(
      parts,
      rate,
      () => {
        if (activeToken === this.speechToken && this.settings.speechEnabled) {
          onSuccess();
        }
      },
      () => {
        if (activeToken === this.speechToken && this.settings.speechEnabled) {
          onFallback();
        }
      },
      onDurationKnown
    );
  }

  public speakUk(
    input: string | string[],
    pauseBetweenMs: number = 380,
    onDone?: () => void
  ): void {
    if (!this.settings.speechEnabled || typeof window === 'undefined') {
      onDone?.();
      return;
    }

    const sourceChunks = (Array.isArray(input)
      ? input
      : input
          .split(/[.!?;·—]+/)
          .map((part) => part.trim())
          .filter(Boolean)
    )
      .map((part) => part.trim())
      .filter(Boolean);

    if (sourceChunks.length === 0) {
      onDone?.();
      return;
    }

    this.clearSpeechQueue();
    const activeToken = this.speechToken;
    let completed = false;
    musicPreviewEngine.setDucked(true);

    const finish = () => {
      if (completed || activeToken !== this.speechToken) return;
      completed = true;
      musicPreviewEngine.setDucked(false);
      if (this.speechFallbackTimer !== null) {
        clearTimeout(this.speechFallbackTimer);
        this.speechFallbackTimer = null;
      }
      onDone?.();
    };

    const scheduleSafetyTimer = (waitMs: number) => {
      if (!onDone || completed || activeToken !== this.speechToken) return;
      if (this.speechFallbackTimer !== null) {
        clearTimeout(this.speechFallbackTimer);
      }
      const clamped = Math.min(24000, Math.max(2600, Math.ceil(waitMs)));
      this.speechFallbackTimer = setTimeout(finish, clamped);
    };

    const speedFactor = 0.8 / Math.max(0.6, this.getSpeechRate());
    if (onDone) {
      const totalChars = sourceChunks.reduce((sum, chunk) => sum + chunk.length, 0);
      scheduleSafetyTimer(
        (totalChars * 155 + sourceChunks.length * Math.max(220, pauseBetweenMs)) * speedFactor + 1800
      );
    }

    const hasSpeechSynthesis = 'speechSynthesis' in window;

    const speakWithBrowserSynthesis = (
      sourceChunk: string,
      ukVoice: SpeechSynthesisVoice | null,
      onChunkDone: () => void,
      onSynthesisError?: () => void
    ) => {
      if (!hasSpeechSynthesis) {
        if (onSynthesisError) onSynthesisError();
        else onChunkDone();
        return;
      }
      const prepared = prepareSpeechText(sourceChunk);
      if (!prepared) {
        onChunkDone();
        return;
      }
      if (!this.settings.speechEnabled || activeToken !== this.speechToken) {
        finish();
        return;
      }
      try {
        const utter = this.createUkrainianUtterance(
          prepared,
          ukVoice,
          this.getSpeechRate(),
          1.04
        );
        let settled = false;
        const once = (failed: boolean) => {
          if (settled || !this.settings.speechEnabled || activeToken !== this.speechToken) return;
          settled = true;
          if (failed && onSynthesisError) {
            onSynthesisError();
          } else {
            onChunkDone();
          }
        };
        utter.onend = () => once(false);
        utter.onerror = () => once(true);
        this.speakUtterance(utter);
      } catch {
        if (onSynthesisError) onSynthesisError();
        else onChunkDone();
      }
    };

    const playMp3WithManifest = (
      manifest: TtsManifest | null,
      chunk: string,
      onSuccess: () => void,
      onMissingOrError: () => void,
      onDurationKnown?: (durationMs: number) => void
    ) => {
      const parts = resolveTtsAudioParts(manifest, chunk);
      if (parts && parts.length > 0) {
        this.playMp3Sequence(
          parts,
          this.getSpeechRate(),
          activeToken,
          onSuccess,
          onMissingOrError,
          onDurationKnown
        );
      } else {
        onMissingOrError();
      }
    };

    const startPlayback = (ukVoice: SpeechSynthesisVoice | null, manifest: TtsManifest | null) => {
      if (!this.settings.speechEnabled || activeToken !== this.speechToken) {
        finish();
        return;
      }

      const speakNext = (index: number) => {
        if (
          !this.settings.speechEnabled ||
          activeToken !== this.speechToken ||
          index >= sourceChunks.length
        ) {
          finish();
          return;
        }

        const chunk = sourceChunks[index];
        const advance = () => {
          if (!this.settings.speechEnabled || activeToken !== this.speechToken) return;
          if (index + 1 < sourceChunks.length) {
            this.speechTimer = setTimeout(() => {
              speakNext(index + 1);
            }, pauseBetweenMs);
          } else {
            finish();
          }
        };

        const remainingChunksWait = (fromIndex: number, currentChunkMs: number) => {
          const tailChars = sourceChunks
            .slice(fromIndex + 1)
            .reduce((sum, c) => sum + c.length, 0);
          const tailGaps =
            Math.max(0, sourceChunks.length - 1 - fromIndex) * Math.max(220, pauseBetweenMs);
          return currentChunkMs + (tailChars * 155 + tailGaps) * speedFactor + 1800;
        };

        if (onDone) {
          scheduleSafetyTimer(
            remainingChunksWait(index, Math.max(2800, chunk.length * 165 * speedFactor + 1200))
          );
        }

        if (ukVoice) {
          // Priority 1: system Ukrainian synthesized voice; fallback to MP3 only on error.
          speakWithBrowserSynthesis(chunk, ukVoice, advance, () => {
            if (!this.settings.speechEnabled || activeToken !== this.speechToken) return;
            const handleMp3Duration = (durMs: number) => {
              if (onDone) scheduleSafetyTimer(remainingChunksWait(index, durMs));
            };
            if (this.ttsManifest || manifest) {
              playMp3WithManifest(
                this.ttsManifest ?? manifest,
                chunk,
                advance,
                advance,
                handleMp3Duration
              );
            } else {
              this.getTtsManifestBriefly().then((loaded) => {
                if (!this.settings.speechEnabled || activeToken !== this.speechToken) return;
                playMp3WithManifest(loaded, chunk, advance, advance, handleMp3Duration);
              });
            }
          });
        } else {
          // No Ukrainian system voice available: use pre-recorded Ostap MP3s first, then browser fallback.
          playMp3WithManifest(
            manifest,
            chunk,
            advance,
            () => {
              speakWithBrowserSynthesis(chunk, null, advance);
            },
            (durMs) => {
              if (onDone) scheduleSafetyTimer(remainingChunksWait(index, durMs));
            }
          );
        }
      };

      speakNext(0);
    };

    if (hasSpeechSynthesis) {
      this.runWithVoices((ukVoice) => {
        if (!this.settings.speechEnabled || activeToken !== this.speechToken) {
          finish();
          return;
        }
        if (ukVoice) {
          startPlayback(ukVoice, this.ttsManifest);
        } else if (this.ttsManifest) {
          startPlayback(null, this.ttsManifest);
        } else {
          this.getTtsManifestBriefly().then((manifest) => startPlayback(null, manifest));
        }
      });
    } else if (this.ttsManifest) {
      startPlayback(null, this.ttsManifest);
    } else {
      this.getTtsManifestBriefly().then((manifest) => startPlayback(null, manifest));
    }
  }

  public speakStoryParagraphs(
    paragraphs: string[],
    onParagraphChange?: (index: number | null) => void,
    onDone?: () => void
  ): void {
    if (!this.settings.speechEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onParagraphChange?.(null);
      onDone?.();
      return;
    }

    const cleanedParagraphs = paragraphs.map((p) => prepareSpeechText(p)).filter(Boolean);
    if (cleanedParagraphs.length === 0) {
      onParagraphChange?.(null);
      onDone?.();
      return;
    }

    this.clearSpeechQueue();
    const activeToken = this.speechToken;
    let completed = false;

    const finish = () => {
      if (completed || activeToken !== this.speechToken) return;
      completed = true;
      musicPreviewEngine.setDucked(false);
      onParagraphChange?.(null);
      onDone?.();
    };

    musicPreviewEngine.setDucked(true);
    this.runWithVoices((ukVoice) => {
      if (!this.settings.speechEnabled || activeToken !== this.speechToken) {
        finish();
        return;
      }

      const speakParagraph = (idx: number) => {
        if (!this.settings.speechEnabled || activeToken !== this.speechToken || idx >= cleanedParagraphs.length) {
          finish();
          return;
        }
        onParagraphChange?.(idx);
        try {
          const utter = this.createUkrainianUtterance(
            cleanedParagraphs[idx],
            ukVoice,
            this.getSpeechRate(),
            1.03
          );

          let advanced = false;
          const scheduleNext = () => {
            if (advanced || !this.settings.speechEnabled || activeToken !== this.speechToken) return;
            advanced = true;
            if (idx + 1 < cleanedParagraphs.length) {
              this.speechTimer = setTimeout(() => {
                speakParagraph(idx + 1);
              }, 420);
            } else {
              finish();
            }
          };

          utter.onend = scheduleNext;
          utter.onerror = scheduleNext;
          this.speakUtterance(utter);
        } catch {
          finish();
        }
      };

      speakParagraph(0);
    });
  }
}

export const soundEngine = new StorybookSoundEngine();
// Eagerly warm up Ostap TTS manifest and speechSynthesis fallback voices on startup.
if (typeof window !== 'undefined') {
  void soundEngine.preloadTtsManifest();
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.getVoices?.();
    } catch {
      // ignore
    }
  }
}
