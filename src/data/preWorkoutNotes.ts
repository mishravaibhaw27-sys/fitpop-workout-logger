/**
 * 35 distinct, short pre-workout notes shown at the bottom of the Pre-Workout Summary Curtain.
 * Strictly separate from LAUNCH_QUOTES (zero overlap).
 * Shuffled non-repeating deck persisted locally under `preWorkoutNoteDeck_v1`.
 */
export const PRE_WORKOUT_NOTES: string[] = [
  "Warm up your joints well before touching your top weight.",
  "Own the lowering phase; controlled reps grow more muscle.",
  "Leave your phone distractions aside once the first set starts.",
  "Breathe out smoothly on the effort and reset before each rep.",
  "Match the plan today, then add one clean rep next week.",
  "Quality range of motion always beats chasing rushed numbers.",
  "Rest long enough to keep your next working set sharp.",
  "Brace your core lightly on every press, pull, and hinge.",
  "Start lighter than you think on warm-up sets to find your groove.",
  "If a joint pinches, adjust the angle or lighten the load.",
  "Log your honest reps so future you has a clear target.",
  "Keep your shoulders packed and steady on heavy pulls.",
  "Squeeze the target muscle at the top for a crisp pause.",
  "Drink a sip of water between exercises to stay fresh.",
  "One focused working set outperforms three sloppy ones.",
  "Let your breath settle before stepping under the bar.",
  "Treat the first light set as a form check for the whole session.",
  "Consistency beats intensity when building a lifelong habit.",
  "Focus only on the exercise in front of you right now.",
  "Slow down the tempo whenever a movement feels too easy.",
  "Keep your feet planted firmly for stronger, safer presses.",
  "Track progress over weeks, not from a single tired day.",
  "Clean lockouts and full stretches build balanced strength.",
  "Listen to fatigue cues; stop a set when form starts breaking.",
  "Move with purpose during sets and truly relax during rest.",
  "A calm setup leads to a much stronger working set.",
  "Every session is a small vote for the strength you want.",
  "Take two steady deep breaths before lifting your heaviest set.",
  "Respect recovery days as much as heavy training days.",
  "Stay patient on isolation moves and keep tension constant.",
  "Good posture outside the gym starts with strict reps inside.",
  "Write down today's win, even if it is just finishing the plan.",
  "Steady rhythm keeps your energy high through the final exercise.",
  "Check your grip and stance before starting each working set.",
  "Train hard today while leaving room to come back stronger.",
];

const DECK_STORAGE_KEY = 'preWorkoutNoteDeck_v1';

interface DeckState {
  remaining: number[];
  lastIndex: number | null;
}

function buildShuffledIndices(count: number, avoidFirst: number | null): number[] {
  const arr = Array.from({ length: count }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  if (avoidFirst !== null && count > 1 && arr[0] === avoidFirst) {
    const swapIdx = 1 + Math.floor(Math.random() * (count - 1));
    const tmp = arr[0];
    arr[0] = arr[swapIdx];
    arr[swapIdx] = tmp;
  }
  return arr;
}

function readDeck(): DeckState | null {
  try {
    const raw = window.localStorage.getItem(DECK_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DeckState>;
    if (!Array.isArray(parsed.remaining)) return null;
    const validRemaining = parsed.remaining.filter(
      (n): n is number =>
        typeof n === 'number' &&
        Number.isInteger(n) &&
        n >= 0 &&
        n < PRE_WORKOUT_NOTES.length
    );
    const lastIndex =
      typeof parsed.lastIndex === 'number' &&
      Number.isInteger(parsed.lastIndex) &&
      parsed.lastIndex >= 0 &&
      parsed.lastIndex < PRE_WORKOUT_NOTES.length
        ? parsed.lastIndex
        : null;
    return { remaining: validRemaining, lastIndex };
  } catch {
    return null;
  }
}

function writeDeck(state: DeckState): void {
  try {
    window.localStorage.setItem(DECK_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function drawNextPreWorkoutNote(): string {
  const count = PRE_WORKOUT_NOTES.length;
  if (count === 0) return '';

  const current = readDeck();
  const lastIndex = current?.lastIndex ?? null;
  let remaining = current?.remaining ?? [];

  if (remaining.length === 0) {
    remaining = buildShuffledIndices(count, lastIndex);
  }

  const nextIndex = remaining[0];
  const rest = remaining.slice(1);
  writeDeck({ remaining: rest, lastIndex: nextIndex });

  return PRE_WORKOUT_NOTES[nextIndex];
}
