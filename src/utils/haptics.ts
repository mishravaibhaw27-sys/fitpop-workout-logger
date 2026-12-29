export function triggerHaptic(pattern: 'tap' | 'done' | 'pr' | 'error' = 'tap'): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }
  try {
    switch (pattern) {
      case 'tap':
        navigator.vibrate(10);
        break;
      case 'done':
        navigator.vibrate(12);
        break;
      case 'pr':
        navigator.vibrate([14, 42, 24]);
        break;
      case 'error':
        navigator.vibrate([22, 30, 22]);
        break;
    }
  } catch {
    // Ignore devices or browsers blocking vibrate
  }
}

export function formatTimeDisplay(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).toUpperCase();
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDurationShort(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  if (s < 60) return `${s}s`;
  const mins = Math.round(s / 60);
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function computeSessionSummary(
  exercises: Array<{ sets: Array<{ completed: boolean; reps: number | null; weight: number | null }> }>
) {
  let completedSets = 0;
  let totalReps = 0;
  let totalVolume = 0;
  let activeExercises = 0;

  for (const ex of exercises) {
    const doneSets = ex.sets.filter((st) => st.completed);
    if (doneSets.length > 0) activeExercises += 1;
    for (const st of doneSets) {
      completedSets += 1;
      const r = st.reps ?? 0;
      totalReps += r;
      if (st.weight !== null && st.weight > 0) {
        totalVolume += st.weight * r;
      }
    }
  }

  return {
    totalExercises: activeExercises,
    completedSets,
    totalReps,
    totalVolume: Math.round(totalVolume * 10) / 10,
  };
}
