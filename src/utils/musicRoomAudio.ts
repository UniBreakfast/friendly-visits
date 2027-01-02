import { MAX_STEPS, RoomComposition, RoomInstrumentId, noteToFreq } from '../game/musicRoom';
import { getSharedAudioContext, getSharedRoomImpulse } from './sharedAudioContext';

class MusicRoomAudioEngine {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private convolver: ConvolverNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private pluckCache = new Map<string, AudioBuffer>();

  private loopTimer: number | null = null;
  private visualTimers: number[] = [];
  private isPlaying = false;
  private currentStep = 0;
  private nextStepTime = 0;
  private getComposition: (() => RoomComposition) | null = null;
  private onStepChange: ((step: number) => void) | null = null;

  private ensureBuses(): AudioContext | null {
    const ctx = getSharedAudioContext();
    if (!ctx) return null;

    if (this.ctx !== ctx || !this.masterGain || !this.dryBus || !this.reverbSend) {
      this.ctx = ctx;
      this.pluckCache.clear();
      this.noiseBuffer = null;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-12, ctx.currentTime);
      compressor.knee.setValueAtTime(18, ctx.currentTime);
      compressor.ratio.setValueAtTime(2.6, ctx.currentTime);
      compressor.attack.setValueAtTime(0.015, ctx.currentTime);
      compressor.release.setValueAtTime(0.24, ctx.currentTime);

      const master = ctx.createGain();
      master.gain.value = 0.8;

      const dry = ctx.createGain();
      dry.gain.value = 0.9;

      const revSend = ctx.createGain();
      revSend.gain.value = 0.34;

      const convolver = ctx.createConvolver();
      convolver.normalize = true;
      convolver.buffer = getSharedRoomImpulse(ctx);

      dry.connect(compressor);
      revSend.connect(convolver);
      convolver.connect(compressor);
      compressor.connect(master);
      master.connect(ctx.destination);

      this.compressor = compressor;
      this.masterGain = master;
      this.dryBus = dry;
      this.reverbSend = revSend;
      this.convolver = convolver;
    }

    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    return ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 0.45);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    return buf;
  }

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
    const cappedDur = Math.min(durationSec, 1.5);
    const totalLen = Math.max(128, Math.floor(sr * cappedDur));
    const buf = ctx.createBuffer(1, totalLen, sr);
    const out = buf.getChannelData(0);

    const N = Math.max(8, Math.floor(sr / freq));
    const line = new Float32Array(N);
    let prevNoise = 0;
    let seed = (Math.round(freq * 17) + 12345) >>> 0;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return (seed / 0xffffffff) * 2 - 1;
    };
    for (let i = 0; i < N; i++) {
      const r = rand();
      prevNoise = prevNoise + (r - prevNoise) * brightness;
      line[i] = prevNoise;
    }
    let idx = 0;
    let prev = 0;
    for (let i = 0; i < totalLen; i++) {
      const cur = line[idx];
      out[i] = cur;
      const next = (cur + prev) * 0.5 * decay;
      prev = cur;
      line[idx] = next;
      idx = (idx + 1) % N;
    }
    if (this.pluckCache.size > 160) {
      const firstKey = this.pluckCache.keys().next().value;
      if (firstKey !== undefined) this.pluckCache.delete(firstKey);
    }
    this.pluckCache.set(key, buf);
    return buf;
  }

  private scheduleNotesAt(
    ctx: AudioContext,
    instrument: RoomInstrumentId,
    notes: readonly string[],
    startTime: number,
    volume: number,
    stepDurSec: number
  ): void {
    const dry = this.dryBus;
    const rev = this.reverbSend;
    if (!dry || !rev || notes.length === 0) return;
    const velScale = Math.max(0.05, Math.min(1, volume));

    if (instrument === 'shaker') {
      const isAccent = notes.some((n) => n.startsWith('G') || n.startsWith('A') || n.startsWith('E'));
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = isAccent ? 6100 : 4800;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime((isAccent ? 0.13 : 0.068) * velScale, startTime + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + (isAccent ? 0.09 : 0.068));
      src.connect(hp);
      hp.connect(env);
      env.connect(dry);
      src.start(startTime);
      src.stop(startTime + 0.11);
      return;
    }

    if (instrument === 'wooddrum') {
      const isHigh = notes.some((n) => n.startsWith('G') || n.startsWith('A') || n.startsWith('E'));
      if (isHigh) {
        // Warm wooden rim / knock tap
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(420, startTime);
        osc.frequency.exponentialRampToValueAtTime(210, startTime + 0.045);
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, startTime);
        env.gain.linearRampToValueAtTime(0.24 * velScale, startTime + 0.003);
        env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.07);
        osc.connect(env);
        env.connect(dry);
        osc.start(startTime);
        osc.stop(startTime + 0.085);
      } else {
        // Cozy hollow cajón kick
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(165, startTime);
        osc.frequency.exponentialRampToValueAtTime(68, startTime + 0.095);
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, startTime);
        env.gain.linearRampToValueAtTime(0.36 * velScale, startTime + 0.004);
        env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.16);
        osc.connect(env);
        env.connect(dry);
        osc.start(startTime);
        osc.stop(startTime + 0.18);
      }
      return;
    }

    if (instrument === 'pad') {
      const dur = Math.max(2.2, stepDurSec * (stepDurSec >= 0.34 ? 14 : 7.5));
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(880, startTime);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(0.062 * velScale, startTime + Math.min(0.65, dur * 0.25));
      env.gain.setValueAtTime(0.062 * velScale, startTime + dur * 0.62);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
      const revGain = ctx.createGain();
      revGain.gain.value = 0.85;
      lp.connect(env);
      env.connect(dry);
      env.connect(revGain);
      revGain.connect(rev);

      notes.forEach((n) => {
        const f = noteToFreq(n);
        [-5, 5].forEach((det) => {
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(f, startTime);
          osc.detune.setValueAtTime(det, startTime);
          osc.connect(lp);
          osc.start(startTime);
          osc.stop(startTime + dur + 0.05);
        });
      });
      return;
    }

    notes.forEach((note, i) => {
      const freq = noteToFreq(note);
      const strum = instrument === 'guitar' ? i * 0.02 : instrument === 'ukulele' ? i * 0.015 : i * 0.006;
      const t = startTime + strum;

      switch (instrument) {
        case 'guitar': {
          const dur = Math.max(0.75, stepDurSec * 2.8);
          const src = ctx.createBufferSource();
          src.buffer = this.getPluckBuffer(ctx, freq, dur, 0.9962, 0.56);
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(Math.min(4400, freq * 8), t);
          lp.frequency.exponentialRampToValueAtTime(Math.max(680, freq * 2.3), t + Math.min(dur, 1.2));
          const env = ctx.createGain();
          env.gain.setValueAtTime(0.24 * velScale, t);
          env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          src.connect(lp);
          lp.connect(env);
          env.connect(dry);
          env.connect(rev);
          src.start(t);
          src.stop(t + dur + 0.04);
          break;
        }
        case 'ukulele': {
          const dur = Math.max(0.55, stepDurSec * 1.9);
          const src = ctx.createBufferSource();
          src.buffer = this.getPluckBuffer(ctx, freq, dur, 0.9935, 0.72);
          const hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.value = 260;
          const env = ctx.createGain();
          env.gain.setValueAtTime(0.22 * velScale, t);
          env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          src.connect(hp);
          hp.connect(env);
          env.connect(dry);
          env.connect(rev);
          src.start(t);
          src.stop(t + dur + 0.04);
          break;
        }
        case 'harp': {
          const dur = Math.max(1.35, stepDurSec * 4.5);
          const src = ctx.createBufferSource();
          src.buffer = this.getPluckBuffer(ctx, freq, dur, 0.9974, 0.62);
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(Math.min(5000, freq * 9), t);
          lp.frequency.exponentialRampToValueAtTime(Math.max(850, freq * 2.2), t + dur);
          const env = ctx.createGain();
          env.gain.setValueAtTime(0.001, t);
          env.gain.linearRampToValueAtTime(0.23 * velScale, t + 0.005);
          env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          src.connect(lp);
          lp.connect(env);
          env.connect(dry);
          env.connect(rev);
          src.start(t);
          src.stop(t + dur + 0.05);
          break;
        }
        case 'marimba': {
          const dur = Math.max(0.42, stepDurSec * 1.5);
          const fund = ctx.createOscillator();
          fund.type = 'sine';
          fund.frequency.setValueAtTime(freq, t);
          const over = ctx.createOscillator();
          over.type = 'sine';
          over.frequency.setValueAtTime(freq * 4, t);
          const gFund = ctx.createGain();
          gFund.gain.setValueAtTime(0.0001, t);
          gFund.gain.linearRampToValueAtTime(0.28 * velScale, t + 0.004);
          gFund.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          const gOver = ctx.createGain();
          gOver.gain.setValueAtTime(0.0001, t);
          gOver.gain.linearRampToValueAtTime(0.075 * velScale, t + 0.002);
          gOver.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.12, dur * 0.35));
          fund.connect(gFund);
          over.connect(gOver);
          gFund.connect(dry);
          gOver.connect(dry);
          gFund.connect(rev);
          fund.start(t);
          over.start(t);
          fund.stop(t + dur + 0.04);
          over.stop(t + dur + 0.04);
          break;
        }
        case 'celesta': {
          const dur = Math.max(0.9, stepDurSec * 3.0);
          const o1 = ctx.createOscillator();
          o1.type = 'sine';
          o1.frequency.setValueAtTime(freq, t);
          const o2 = ctx.createOscillator();
          o2.type = 'sine';
          o2.frequency.setValueAtTime(freq * 2, t);
          const g1 = ctx.createGain();
          g1.gain.setValueAtTime(0.0001, t);
          g1.gain.linearRampToValueAtTime(0.17 * velScale, t + 0.004);
          g1.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          const g2 = ctx.createGain();
          g2.gain.setValueAtTime(0.0001, t);
          g2.gain.linearRampToValueAtTime(0.045 * velScale, t + 0.003);
          g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.55);
          o1.connect(g1);
          o2.connect(g2);
          g1.connect(dry);
          g2.connect(dry);
          g1.connect(rev);
          o1.start(t);
          o2.start(t);
          o1.stop(t + dur + 0.04);
          o2.stop(t + dur + 0.04);
          break;
        }
        case 'flute': {
          const dur = Math.max(0.42, stepDurSec * 1.9);
          const osc = ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq * 0.992, t);
          osc.frequency.exponentialRampToValueAtTime(freq, t + 0.035);
          const sine = ctx.createOscillator();
          sine.type = 'sine';
          sine.frequency.setValueAtTime(freq, t);
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(Math.min(2600, freq * 3.1), t);
          const env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, t);
          env.gain.linearRampToValueAtTime(0.18 * velScale, t + Math.min(0.055, dur * 0.25));
          env.gain.setValueAtTime(0.15 * velScale, Math.max(t + 0.06, t + dur - 0.12));
          env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          osc.connect(lp);
          sine.connect(lp);
          lp.connect(env);
          env.connect(dry);
          env.connect(rev);
          osc.start(t);
          sine.start(t);
          osc.stop(t + dur + 0.05);
          sine.stop(t + dur + 0.05);
          break;
        }
        case 'piano': {
          const isAmbient = stepDurSec >= 0.34;
          const dur = Math.max(0.95, stepDurSec * (isAmbient ? 5.2 : 2.8));
          const o1 = ctx.createOscillator();
          o1.type = 'triangle';
          o1.frequency.setValueAtTime(freq, t);
          const o2 = ctx.createOscillator();
          o2.type = 'sawtooth';
          o2.frequency.setValueAtTime(freq * 1.0018, t);
          const o2g = ctx.createGain();
          o2g.gain.value = isAmbient ? 0.06 : 0.08;
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(Math.min(isAmbient ? 2200 : 2600, freq * 5.0), t);
          lp.frequency.exponentialRampToValueAtTime(Math.max(360, freq * 1.35), t + Math.min(dur, 1.5));
          const env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, t);
          env.gain.linearRampToValueAtTime((isAmbient ? 0.17 : 0.2) * velScale, t + 0.018);
          env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          o1.connect(lp);
          o2.connect(o2g);
          o2g.connect(lp);
          lp.connect(env);
          env.connect(dry);
          env.connect(rev);
          o1.start(t);
          o2.start(t);
          o1.stop(t + dur + 0.05);
          o2.stop(t + dur + 0.05);
          break;
        }
        case 'bass': {
          const dur = Math.max(0.55, stepDurSec * (stepDurSec >= 0.34 ? 4.2 : 2.0));
          const osc = ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq * 1.01, t);
          osc.frequency.exponentialRampToValueAtTime(freq, t + 0.03);
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(420, t);
          lp.frequency.exponentialRampToValueAtTime(150, t + Math.min(dur, 0.7));
          const env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, t);
          env.gain.linearRampToValueAtTime(0.32 * velScale, t + 0.012);
          env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          osc.connect(lp);
          lp.connect(env);
          env.connect(dry);
          osc.start(t);
          osc.stop(t + dur + 0.04);
          break;
        }
      }
    });
  }

  public playPreview(instrument: RoomInstrumentId, notes: string | readonly string[], volume = 0.8): void {
    const ctx = this.ensureBuses();
    if (!ctx) return;
    const list = Array.isArray(notes) ? notes : [notes];
    this.scheduleNotesAt(ctx, instrument, list, ctx.currentTime + 0.01, volume, 0.28);
  }

  public startLoop(
    getComposition: () => RoomComposition,
    onStepChange: (step: number) => void
  ): void {
    this.stopLoop();
    const ctx = this.ensureBuses();
    if (!ctx) return;

    this.getComposition = getComposition;
    this.onStepChange = onStepChange;
    this.isPlaying = true;
    this.currentStep = 0;
    this.nextStepTime = ctx.currentTime + 0.06;

    const scheduleAheadSec = 0.14;
    const tick = () => {
      if (!this.isPlaying || !this.getComposition) return;
      const comp = this.getComposition();
      const rawStepCount = Number(comp.stepCount);
      const stepCount =
        Number.isFinite(rawStepCount) && rawStepCount >= 6
          ? Math.min(MAX_STEPS, Math.round(rawStepCount))
          : 16;
      const bpm = Math.max(60, Math.min(160, comp.bpm || 108));
      // Eighth-note steps (8 steps = 1 bar of 4/4, 6 steps = 1 bar of 3/4 waltz)
      const stepDurSec = 60 / bpm / 2;

      while (this.nextStepTime < ctx.currentTime + scheduleAheadSec) {
        const stepIdx = this.currentStep % stepCount;
        const when = this.nextStepTime;
        for (const track of comp.tracks) {
          if (track.muted) continue;
          const cell = track.steps[stepIdx];
          if (cell && cell.length > 0) {
            this.scheduleNotesAt(ctx, track.instrument, cell, when, track.volume, stepDurSec);
          }
        }

        const delayMs = Math.max(0, Math.round((when - ctx.currentTime) * 1000));
        const visualTimer = window.setTimeout(() => {
          if (this.isPlaying && this.onStepChange) {
            this.onStepChange(stepIdx);
          }
        }, delayMs);
        this.visualTimers.push(visualTimer);
        if (this.visualTimers.length > 24) {
          this.visualTimers.shift();
        }

        this.currentStep = (stepIdx + 1) % stepCount;
        this.nextStepTime += stepDurSec;
      }

      this.loopTimer = window.setTimeout(tick, 32);
    };

    tick();
  }

  public stopLoop(): void {
    this.isPlaying = false;
    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    for (const id of this.visualTimers) {
      window.clearTimeout(id);
    }
    this.visualTimers = [];
    this.onStepChange?.(-1);
    this.getComposition = null;
    this.onStepChange = null;
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

export const musicRoomAudio = new MusicRoomAudioEngine();
