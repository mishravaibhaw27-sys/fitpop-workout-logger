export const LAUNCH_QUOTES: string[] = [
  "On normal days, discipline matters more than motivation.",
  "Real strength is built quietly when no one is watching.",
  "Don't run from hard work; comfort never makes you strong.",
  "Small, honest efforts every day add up to real power.",
  "Control your laziness, or it will control your day.",
  "Daily consistency takes you further than one day of excitement.",
  "Face a little discomfort today to break your limits tomorrow.",
  "Progress takes patience, courage, and honesty with yourself.",
  "Raise your standards and stop making excuses.",
  "A calm, focused mind speaks louder than big dreams.",
  "Every honest rep builds both your body and your mind.",
  "Build your habit first; perfection can come later.",
  "Don't settle for average, especially when you feel tired.",
  "Showing up on tired days always beats giving up.",
  "Real confidence comes from keeping your promises every day.",
  "Steady effort turns big goals into your normal routine.",
  "Beat your doubts with real action, not just words.",
  "Real growth isn't loud; it comes from doing the work daily.",
  "Protect your focus; distractions quietly waste your energy.",
  "Adjust your pace when tired, but don't give up on your plan.",
  "Staying calm under heavy weight shows real strength.",
  "Keep doing the work, even when you can't see results yet.",
  "Hard choices today make tomorrow feel much lighter.",
  "Stop thinking too much and get it done, one set at a time.",
  "Don't compare yourself to others; beat who you were yesterday.",
];

const DECK_STORAGE_KEY = 'grow_day_quote_deck_v1';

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
      (n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < LAUNCH_QUOTES.length
    );
    const lastIndex =
      typeof parsed.lastIndex === 'number' &&
      Number.isInteger(parsed.lastIndex) &&
      parsed.lastIndex >= 0 &&
      parsed.lastIndex < LAUNCH_QUOTES.length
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
    // Ignore storage errors (private mode / quota)
  }
}

/**
 * Draws the next English launch quote from a shuffled non-repeating deck.
 * Every quote appears once before the deck reshuffles, and back-to-back repeats
 * across cycle boundaries are prevented.
 */
export function drawNextLaunchQuote(): string {
  const count = LAUNCH_QUOTES.length;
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

  return LAUNCH_QUOTES[nextIndex];
}
