import type { Exercise } from '../types/workout';

export function normalizeQuery(input: string): string {
  return input
    .toLowerCase()
    .replace(/[-_.,!?;:/()]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function fuzzyScoreText(query: string, target: string): number {
  const q = normalizeQuery(query);
  const t = normalizeQuery(target);
  if (!q || !t) return 0;
  if (t === q) return 100;
  if (t.startsWith(q)) return 92;
  if (t.includes(q)) return 80;

  // Token overlap score
  const qTokens = q.split(' ');
  const tTokens = t.split(' ');
  let matched = 0;
  for (const qt of qTokens) {
    if (!qt) continue;
    if (tTokens.some((tt) => tt === qt)) {
      matched += 1;
    } else if (tTokens.some((tt) => tt.startsWith(qt) || qt.startsWith(tt) || (qt.length >= 3 && tt.includes(qt)))) {
      matched += 0.78;
    } else if (qt.length >= 4 && editDistance(qt, t) <= 2) {
      matched += 0.65;
    }
  }
  if (matched > 0) {
    return Math.round((matched / qTokens.length) * 74);
  }

  // Subsequence match for quick typing like "bch" -> "bench"
  if (q.length >= 2 && isSubsequence(q.replace(/\s/g, ''), t.replace(/\s/g, ''))) {
    return 45;
  }

  // Small typo tolerance for single-word queries (avoid colliding short distinct words like पुल अप vs पुश अप)
  if (q.length >= 4 && t.length >= 4 && Math.abs(q.length - t.length) <= 2) {
    const dist = editDistance(q, t);
    const maxLen = Math.max(q.length, t.length);
    const ratio = 1 - dist / maxLen;
    const minRatio = q.includes(' ') || maxLen <= 6 ? 0.85 : 0.65;
    if (ratio >= minRatio) return Math.round(ratio * 70);
  }

  return 0;
}

function isSubsequence(sub: string, full: string): boolean {
  let i = 0;
  let j = 0;
  while (i < sub.length && j < full.length) {
    if (sub[i] === full[j]) i++;
    j++;
  }
  return i === sub.length;
}

function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export function scoreExerciseMatch(query: string, exercise: Exercise): number {
  const q = normalizeQuery(query);
  if (!q) return 0;

  let best = fuzzyScoreText(q, exercise.name);
  const mgScore = fuzzyScoreText(q, exercise.muscleGroup) * 0.72;
  if (mgScore > best) best = mgScore;

  for (const alias of exercise.aliases) {
    const s = fuzzyScoreText(q, alias);
    if (s > best) best = s;
    if (best === 100) break;
  }
  return best;
}

export function smartSortScore(exercise: Exercise): number {
  const count = exercise.usageCount ?? 0;
  if (count === 0) return 0;
  let recencyBoost = 0;
  if (exercise.lastLoggedAt) {
    const ageHours = Math.max(0, (Date.now() - new Date(exercise.lastLoggedAt).getTime()) / 3600000);
    // Decays smoothly over 30 days
    recencyBoost = Math.max(0, 12 * Math.exp(-ageHours / (24 * 10)));
  }
  return count * 10 + recencyBoost;
}
