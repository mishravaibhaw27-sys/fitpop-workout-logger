export const SOUND_ENABLED_KEY = 'grow_day_sound_enabled_v1';

/** Ultra-low whisper-soft master gain (~ -34 dB peak) even at 100% phone volume. */
export const MASTER_GAIN = 0.02;

let sharedCtx: AudioContext | null = null;
let sharedMasterGain: GainNode | null = null;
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

function ensureAudioBus(): { ctx: AudioContext; master: GainNode } | null {
  try {
    if (sharedCtx && sharedMasterGain) {
      return { ctx: sharedCtx, master: sharedMasterGain };
    }
    const Ctor = getAudioContextCtor();
    if (!Ctor) return null;
    const ctx = new Ctor();
    const master = ctx.createGain();
    master.gain.setValueAtTime(MASTER_GAIN, ctx.currentTime);
    master.connect(ctx.destination);
    sharedCtx = ctx;
    sharedMasterGain = master;
    return { ctx, master };
  } catch {
    return null;
  }
}

export function unlockAudio(): void {
  try {
    const bus = ensureAudioBus();
    if (!bus) return;
    if (bus.ctx.state === 'suspended') {
      void bus.ctx.resume().catch(() => {
        // Blocked until next gesture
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

function getReadyBus(): { ctx: AudioContext; master: GainNode } | null {
  if (!isSoundEnabled()) return null;
  const bus = ensureAudioBus();
  if (!bus) return null;
  if (bus.ctx.state === 'suspended') {
    void bus.ctx.resume().catch(() => {
      // Blocked until next gesture
    });
    return null;
  }
  return bus;
}

/**
 * 1. Set Logged (Manual/Voice) & Live Session Done ONLY:
 * Warm, dull single felt/wood tap (~55ms total, pure sine 260Hz -> 180Hz, lowpass 600Hz).
 */
export function playSoftTick(): void {
  try {
    const bus = getReadyBus();
    if (!bus) return;
    const { ctx, master } = bus;
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, now);
    filter.Q.setValueAtTime(0.7, now);
    filter.connect(master);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.045);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.9, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    osc.connect(gain);
    gain.connect(filter);
    osc.start(now);
    osc.stop(now + 0.065);
  } catch {
    // Silent failure
  }
}

/**
 * 2. New PR Hit or Live Workout Session Finished ONLY:
 * Very quiet muted two-drop hollow wood tap (~170ms total, lowpass 720Hz, no metallic ring).
 */
export function playSoftConfirm(): void {
  try {
    const bus = getReadyBus();
    if (!bus) return;
    const { ctx, master } = bus;
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(720, now);
    filter.Q.setValueAtTime(0.7, now);
    filter.connect(master);

    const drops = [
      { delay: 0, startFreq: 300, endFreq: 260, peak: 0.75, glideDur: 0.052, totalDur: 0.06 },
      { delay: 0.085, startFreq: 390, endFreq: 340, peak: 0.9, glideDur: 0.06, totalDur: 0.07 },
    ];

    for (const d of drops) {
      const t = now + d.delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(d.startFreq, t);
      osc.frequency.exponentialRampToValueAtTime(d.endFreq, t + d.glideDur);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(d.peak, t + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + d.totalDur);

      osc.connect(gain);
      gain.connect(filter);
      osc.start(t);
      osc.stop(t + d.totalDur + 0.01);
    }
  } catch {
    // Silent failure
  }
}
