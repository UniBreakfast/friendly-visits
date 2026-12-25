/**
 * Single shared Web Audio context configured with `latencyHint: 'playback'`
 * so tablets and mobile browsers allocate a comfortable, glitch-free buffer
 * instead of competing across multiple AudioContexts with tiny interactive buffers.
 */
let sharedCtx: AudioContext | null = null;
let sharedReverbBuffer: AudioBuffer | null = null;
let sharedDryBus: GainNode | null = null;
let sharedReverbSend: GainNode | null = null;

export function getSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!sharedCtx || sharedCtx.state === 'closed') {
      try {
        sharedCtx = new AudioCtx({ latencyHint: 'playback' });
      } catch {
        sharedCtx = new AudioCtx();
      }
      sharedDryBus = null;
      sharedReverbSend = null;
      sharedReverbBuffer = null;
    }

    if (sharedCtx.state === 'suspended') {
      void sharedCtx.resume();
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

/**
 * Lightweight 0.85s mono wooden-room impulse response:
 * sounds warm and natural while using < 1/3 the CPU of a 1.55s stereo convolver on tablets.
 */
export function getSharedRoomImpulse(ctx: AudioContext): AudioBuffer {
  if (sharedReverbBuffer && sharedReverbBuffer.sampleRate === ctx.sampleRate) {
    return sharedReverbBuffer;
  }
  const seconds = 0.85;
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const t = i / len;
    const env = Math.pow(1 - t, 3.0) * (1 - Math.exp(-i / (ctx.sampleRate * 0.008)));
    const raw = (Math.random() * 2 - 1) * env;
    lp = lp + (raw - lp) * (0.3 - 0.16 * t);
    data[i] = lp * 0.68;
  }
  sharedReverbBuffer = buf;
  return buf;
}

export interface SharedAudioBuses {
  ctx: AudioContext;
  dry: GainNode;
  reverb: GainNode;
}

/**
 * One persistent compressor + room-reverb bus shared across all sound effects
 * so we never spawn duplicate ConvolverNodes on mobile/tablet CPUs.
 */
export function getSharedSfxBuses(): SharedAudioBuses | null {
  const ctx = getSharedAudioContext();
  if (!ctx) return null;

  if (!sharedDryBus || !sharedReverbSend) {
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-12, ctx.currentTime);
    compressor.knee.setValueAtTime(18, ctx.currentTime);
    compressor.ratio.setValueAtTime(2.6, ctx.currentTime);
    compressor.attack.setValueAtTime(0.015, ctx.currentTime);
    compressor.release.setValueAtTime(0.22, ctx.currentTime);

    const master = ctx.createGain();
    master.gain.value = 0.78;

    const dry = ctx.createGain();
    dry.gain.value = 0.9;

    const reverbSend = ctx.createGain();
    reverbSend.gain.value = 0.22;

    const convolver = ctx.createConvolver();
    convolver.normalize = true;
    convolver.buffer = getSharedRoomImpulse(ctx);

    dry.connect(compressor);
    reverbSend.connect(convolver);
    convolver.connect(compressor);
    compressor.connect(master);
    master.connect(ctx.destination);

    sharedDryBus = dry;
    sharedReverbSend = reverbSend;
  }

  return { ctx, dry: sharedDryBus, reverb: sharedReverbSend };
}
