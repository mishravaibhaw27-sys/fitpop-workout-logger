import type { Exercise } from '../types/workout';

/**
 * Plain-English display helpers strictly for Guide workout results.
 * Never changes sets, reps, rest intervals, or calorie calculations.
 */
export function formatRirPlain(rir?: string): string | null {
  if (!rir) return null;
  const s = rir.trim();
  if (s === '0–1 RIR' || s === '0-1 RIR') return 'Stop ~1 rep short';
  if (s === '0–2 RIR' || s === '0-2 RIR') return 'Stop 1–2 reps short';
  if (s === '1–2 RIR' || s === '1-2 RIR') return 'Stop 1–2 reps short';
  if (s === '2–3 RIR' || s === '2-3 RIR') return 'Keep 2–3 reps in the tank';
  if (s === '3–4 RIR' || s === '3-4 RIR') return 'Keep 3–4 easy reps left';
  if (s === '2 RIR') return 'Keep ~2 reps in the tank';
  if (s === '3 RIR') return 'Keep ~3 reps in the tank';
  if (s === '1–2 / 2–3 RIR' || s === '1-2 / 2-3 RIR') {
    return 'Main: stop 1–2 short · Follow-up: 2–3 left';
  }
  if (s === '1–2 / 2 RIR' || s === '1-2 / 2 RIR') {
    return 'Main: stop 1–2 short · Follow-up: ~2 left';
  }
  return formatPlainGuideText(s);
}

export function formatSetBreakdownPlain(breakdown?: string): string | undefined {
  if (!breakdown) return undefined;
  return breakdown
    .replace(/\bTop\b/g, 'Main heavy set')
    .replace(/\bBack-off\b/gi, 'Lighter follow-up')
    .replace(/\bBack-Off\b/g, 'Lighter follow-up');
}

export function formatPlainGuideText(text: string): string {
  return text
    .replace(/\bAMRAP\b/gi, 'As many clean reps as possible')
    .replace(/\bFull ROM\b/gi, 'Full stretch & squeeze')
    .replace(/\bROM\b/g, 'full controlled range')
    .replace(/\beccentric\b/gi, 'lowering slowly')
    .replace(/\bconcentric\b/gi, 'lifting smoothly')
    .replace(/\b0–1 RIR\b/gi, 'stop ~1 rep short')
    .replace(/\b1–2 RIR\b/gi, 'stop 1–2 reps short')
    .replace(/\b2–3 RIR\b/gi, 'keep 2–3 reps in the tank')
    .replace(/\b3–4 RIR\b/gi, 'keep 3–4 easy reps left')
    .replace(/\bRIR\b/g, 'reps left in the tank')
    .replace(/\bretract shoulder blades\b/gi, 'pinch shoulder blades together')
    .replace(/\bbrachialis\b/gi, 'outer arm muscle')
    .replace(/\bsoleus\b/gi, 'lower calf')
    .replace(/\bgastrocnemius\b/gi, 'upper calf')
    .replace(/\bhypertrophy\b/gi, 'muscle building')
    .replace(/\bisometric\b/gi, 'steady hold');
}

export function getPlainHowToDo(ex: Exercise): string {
  const raw = (ex.formCue ?? ex.tip ?? '').trim();
  if (!raw) {
    return 'Move slowly with clean posture, breathe steadily, and control both directions.';
  }
  return formatPlainGuideText(raw);
}
