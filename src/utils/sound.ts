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
  cleaned = cleaned.replace(/(ви)(шеньк[аиу]?)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(музи)(чн[аиеіоу]?)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(вітрячо)(к)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(віно)(ч[оеі]|чк)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(парасо)(льк[аиу]?)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(^|[^\u0301а-яіїєґА-ЯІЇЄҐ])(і)(граш[ок])/gi, '$1$2\u0301$3');
  cleaned = cleaned.replace(/(санча)(т[а]?)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(тюльпа)(н[и]?)/gi, '$1\u0301$2');
  cleaned = cleaned.replace(/(рукави)(чк[аиу]?)/gi, '$1\u0301$2');
  return cleaned;
}

class StorybookSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private speechTimer: ReturnType<typeof setTimeout> | null = null;
  private speechFallbackTimer: ReturnType<typeof setTimeout> | null = null;
  private speechToken = 0;
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private voicesListenerAttached = false;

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
    if (existing || this.getAvailableVoices().length > 0) {
      callback(existing);
      return;
    }
    // On Android Chrome / Samsung WebView, getVoices() is often empty until voiceschanged fires.
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener?.('voiceschanged', onVoices);
      clearTimeout(timer);
      callback(this.pickUkrainianVoice());
    };
    const onVoices = () => done();
    const timer = setTimeout(done, 220);
    try {
      window.speechSynthesis.addEventListener?.('voiceschanged', onVoices);
    } catch {
      clearTimeout(timer);
      callback(null);
    }
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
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
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  public setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
    if (nextMuted) {
      this.clearSpeechQueue();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    durationSec: number,
    options: {
      type?: OscillatorType;
      volume?: number;
      delaySec?: number;
      slideToFreq?: number;
    } = {}
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const { type = 'sine', volume = 0.16, delaySec = 0, slideToFreq } = options;
    const now = ctx.currentTime + delaySec;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + durationSec);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playPop(): void {
    this.playTone(440, 0.11, { type: 'triangle', volume: 0.14, slideToFreq: 587 });
  }

  public playPageFlip(): void {
    this.playTone(392, 0.14, { type: 'sine', volume: 0.12 });
    this.playTone(523.25, 0.18, { type: 'sine', volume: 0.14, delaySec: 0.07 });
  }

  public playCountNote(step: number): void {
    const pentatonic = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];
    const idx = Math.max(0, Math.min(pentatonic.length - 1, step - 1));
    this.playTone(pentatonic[idx], 0.22, { type: 'triangle', volume: 0.18 });
    this.playTone(pentatonic[idx] * 2, 0.14, { type: 'sine', volume: 0.05 });
  }

  public playSuccessChime(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.28, { type: 'triangle', volume: 0.15, delaySec: i * 0.075 });
    });
  }

  public playSoftHint(): void {
    this.playTone(246.94, 0.12, { type: 'sine', volume: 0.13, slideToFreq: 220 });
    this.playTone(220.0, 0.16, { type: 'sine', volume: 0.11, delaySec: 0.11 });
  }

  public playWoodKnock(step: number = 1): void {
    const base = 165 + Math.min(step, 10) * 8;
    this.playTone(base, 0.09, { type: 'triangle', volume: 0.24, slideToFreq: 95 });
    this.playTone(base * 1.9, 0.05, { type: 'sine', volume: 0.08 });
  }

  public playCelebration(): void {
    const melody = [
      { f: 523.25, d: 0.0 },
      { f: 659.25, d: 0.09 },
      { f: 783.99, d: 0.18 },
      { f: 1046.5, d: 0.28 },
      { f: 880.0, d: 0.42 },
      { f: 1046.5, d: 0.54 },
    ];
    melody.forEach((m) => {
      this.playTone(m.f, 0.34, { type: 'triangle', volume: 0.16, delaySec: m.d });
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
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      window.speechSynthesis.speak(utter);
    } catch {
      // handled by caller try/catch or fallback timer
    }
  }

  public speakUk(
    input: string | string[],
    pauseBetweenMs: number = 380,
    onDone?: () => void
  ): void {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onDone?.();
      return;
    }

    const rawChunks = (Array.isArray(input)
      ? input
      : input
          .split(/[.!?;·—]+/)
          .map((part) => part.trim())
          .filter(Boolean)
    )
      .map((part) => prepareSpeechText(part))
      .filter(Boolean);

    if (rawChunks.length === 0) {
      onDone?.();
      return;
    }

    this.clearSpeechQueue();
    const activeToken = this.speechToken;
    let completed = false;

    const finish = () => {
      if (completed || activeToken !== this.speechToken) return;
      completed = true;
      if (this.speechFallbackTimer !== null) {
        clearTimeout(this.speechFallbackTimer);
        this.speechFallbackTimer = null;
      }
      onDone?.();
    };

    if (onDone) {
      const totalChars = rawChunks.reduce((sum, chunk) => sum + chunk.length, 0);
      const maxWaitMs = Math.min(5500, Math.max(2200, totalChars * 130 + rawChunks.length * pauseBetweenMs));
      this.speechFallbackTimer = setTimeout(finish, maxWaitMs);
    }

    this.runWithVoices((ukVoice) => {
      if (this.muted || activeToken !== this.speechToken) {
        finish();
        return;
      }

      const speakNext = (index: number) => {
        if (this.muted || activeToken !== this.speechToken || index >= rawChunks.length) {
          finish();
          return;
        }
        try {
          const utter = this.createUkrainianUtterance(rawChunks[index], ukVoice, 0.72, 1.04);

          let advanced = false;
          const scheduleNext = () => {
            if (advanced || this.muted || activeToken !== this.speechToken) return;
            advanced = true;
            if (index + 1 < rawChunks.length) {
              this.speechTimer = setTimeout(() => {
                speakNext(index + 1);
              }, pauseBetweenMs);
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

      speakNext(0);
    });
  }

  public speakStoryParagraphs(
    paragraphs: string[],
    onParagraphChange?: (index: number | null) => void,
    onDone?: () => void
  ): void {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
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
      onParagraphChange?.(null);
      onDone?.();
    };

    this.runWithVoices((ukVoice) => {
      if (this.muted || activeToken !== this.speechToken) {
        finish();
        return;
      }

      const speakParagraph = (idx: number) => {
        if (this.muted || activeToken !== this.speechToken || idx >= cleanedParagraphs.length) {
          finish();
          return;
        }
        onParagraphChange?.(idx);
        try {
          const utter = this.createUkrainianUtterance(cleanedParagraphs[idx], ukVoice, 0.78, 1.03);

          let advanced = false;
          const scheduleNext = () => {
            if (advanced || this.muted || activeToken !== this.speechToken) return;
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
// Eagerly warm up speechSynthesis voices so the first tap on Android/Samsung already sees uk-UA.
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  try {
    window.speechSynthesis.getVoices?.();
  } catch {
    // ignore
  }
}
