export const SOUND_ENABLED_KEY = 'grow_day_sound_enabled_v1';

let sharedCtx: AudioContext | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;
let unlockInstalled = false;

export function isSoundEnabled(): boolean {
  try {
    const raw = localStorage.getItem(SOUND_ENABLED_KEY);
    if (raw === null) return true;
    return raw !== 'false';
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(SOUND_ENABLED_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage errors
  }
}

function getAudioContextCtor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

function ensureContext(): AudioContext | null {
  try {
    if (sharedCtx) return sharedCtx;
    const Ctor = getAudioContextCtor();
    if (!Ctor) return null;
    sharedCtx = new Ctor();
    return sharedCtx;
  } catch {
    return null;
  }
}

function getSoftNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  try {
    const duration = 0.75;
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Gentle pink-tinted noise (warmer, less hissy than raw white noise)
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.14) * 0.55;
    }
    cachedNoiseBuffer = buffer;
    return buffer;
  } catch {
    return null;
  }
}

export function unlockAudio(): void {
  try {
    const ctx = ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {
        // Autoplay policy blocked resume until next gesture
      });
    }
  } catch {
    // Fail silently
  }
}

export function installAudioUnlock(): () => void {
  if (typeof window === 'undefined' || unlockInstalled) {
    return () => {};
  }
  unlockInstalled = true;

  const onGesture = () => {
    unlockAudio();
    if (sharedCtx && sharedCtx.state === 'running') {
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
      unlockInstalled = false;
    }
  };

  window.addEventListener('pointerdown', onGesture, { passive: true });
  window.addEventListener('keydown', onGesture, { passive: true });

  return () => {
    window.removeEventListener('pointerdown', onGesture);
    window.removeEventListener('keydown', onGesture);
    unlockInstalled = false;
  };
}

function getReadyContext(): AudioContext | null {
  if (!isSoundEnabled()) return null;
  const ctx = ensureContext();
  if (!ctx) return null;
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {
      // Blocked until user gesture
    });
    return null;
  }
  return ctx;
}

/**
 * 1. App Open — soft rising air-whoosh + warm harmonic fifth pad (~0.65s).
 * Never blocks launch animation if autoplay is suspended.
 */
export function playLaunchSound(): void {
  try {
    if (!isSoundEnabled()) return;
    const ctx = ensureContext();
    if (!ctx) return;

    const trigger = () => {
      try {
        if (!isSoundEnabled() || ctx.state !== 'running') return;
        const now = ctx.currentTime;

        // Soft rising bandpass-filtered noise whoosh
        const noiseBuf = getSoftNoiseBuffer(ctx);
        if (noiseBuf) {
          const src = ctx.createBufferSource();
          src.buffer = noiseBuf;
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.Q.setValueAtTime(1.35, now);
          filter.frequency.setValueAtTime(240, now);
          filter.frequency.exponentialRampToValueAtTime(1180, now + 0.56);

          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.055, now + 0.24);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);

          src.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          src.start(now);
          src.stop(now + 0.66);
        }

        // Warm low-pass filtered harmonic fifth chime (D4 + A4)
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1250, now);
        lp.connect(ctx.destination);

        const padNotes: Array<{ freq: number; type: OscillatorType; peak: number; delay: number }> = [
          { freq: 293.66, type: 'sine', peak: 0.085, delay: 0.04 }, // D4
          { freq: 440.0, type: 'triangle', peak: 0.045, delay: 0.14 }, // A4
        ];

        for (const n of padNotes) {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = n.type;
          osc.frequency.setValueAtTime(n.freq, now + n.delay);
          g.gain.setValueAtTime(0.0001, now + n.delay);
          g.gain.linearRampToValueAtTime(n.peak, now + n.delay + 0.09);
          g.gain.exponentialRampToValueAtTime(0.0001, now + n.delay + 0.54);
          osc.connect(g);
          g.connect(lp);
          osc.start(now + n.delay);
          osc.stop(now + n.delay + 0.58);
        }
      } catch {
        // Silent failure
      }
    };

    if (ctx.state === 'running') {
      trigger();
    } else if (ctx.state === 'suspended') {
      void ctx.resume().then(trigger).catch(() => {
        // Autoplay prevented; silently skip without blocking animation
      });
    }
  } catch {
    // Silent failure
  }
}

/**
 * 2. Tab Switch & Sheet Swipe — ultra-soft airy swish (~0.09s).
 */
export function playSwipeSound(): void {
  try {
    const ctx = getReadyContext();
    if (!ctx) return;
    const noiseBuf = getSoftNoiseBuffer(ctx);
    if (!noiseBuf) return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.2, now);
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(1120, now + 0.085);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.092);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.105);
  } catch {
    // Silent failure
  }
}

/**
 * 3. Set Logged / Session Done — soft rounded sine/marimba pop (~0.11s).
 */
export function playDoneSound(): void {
  try {
    const ctx = getReadyContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(510, now);
    osc.frequency.exponentialRampToValueAtTime(670, now + 0.065);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.115, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.115);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  } catch {
    // Silent failure
  }
}

/**
 * 4. New PR or Session Finished — warm 3-note ascending bell chime (~0.46s).
 */
export function playCelebrateSound(): void {
  try {
    const ctx = getReadyContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2200, now);
    lp.connect(ctx.destination);

    const notes = [
      { freq: 523.25, delay: 0.0, peak: 0.095, dur: 0.24 }, // C5
      { freq: 659.25, delay: 0.105, peak: 0.105, dur: 0.26 }, // E5
      { freq: 783.99, delay: 0.21, peak: 0.115, dur: 0.30 }, // G5
    ];

    for (const n of notes) {
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const g = ctx.createGain();
      const og = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.freq, now + n.delay);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(n.freq * 2, now + n.delay);

      g.gain.setValueAtTime(0.0001, now + n.delay);
      g.gain.linearRampToValueAtTime(n.peak, now + n.delay + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, now + n.delay + n.dur);

      og.gain.setValueAtTime(0.0001, now + n.delay);
      og.gain.linearRampToValueAtTime(n.peak * 0.22, now + n.delay + 0.01);
      og.gain.exponentialRampToValueAtTime(0.0001, now + n.delay + n.dur * 0.55);

      osc.connect(g);
      overtone.connect(og);
      g.connect(lp);
      og.connect(lp);

      osc.start(now + n.delay);
      overtone.start(now + n.delay);
      osc.stop(now + n.delay + n.dur + 0.02);
      overtone.stop(now + n.delay + n.dur * 0.6);
    }
  } catch {
    // Silent failure
  }
}
