import { ArrowUpRight, ArrowDownRight, Sparkles, Trophy, X, Flame } from 'lucide-react';
import { getMuscleTheme } from '../data/muscleThemes';
import type { ThemeMode } from '../types/workout';
import type { MonthlyRecapData } from '../utils/monthlyRecap';
import { AccessibleOverlay } from './AccessibleOverlay';

interface MonthlyRewardModalProps {
  isOpen: boolean;
  recap: MonthlyRecapData;
  theme: ThemeMode;
  onClose: () => void;
}

const CONFETTI = [
  { left: '10%', color: '#FF6B4A', delay: '0s', size: 10 },
  { left: '24%', color: '#FACC15', delay: '0.25s', size: 8 },
  { left: '40%', color: '#34D399', delay: '0.1s', size: 9 },
  { left: '58%', color: '#38BDF8', delay: '0.35s', size: 10 },
  { left: '74%', color: '#EC4899', delay: '0.18s', size: 8 },
  { left: '88%', color: '#A78BFA', delay: '0.42s', size: 11 },
];

export function MonthlyRewardModal({
  isOpen,
  recap,
  theme,
  onClose,
}: MonthlyRewardModalProps) {
  if (!isOpen) return null;
  const isDark = theme === 'dark';
  const { prevMonth, currMonth, tier, comparisons } = recap;

  const formatStat = (stat: typeof prevMonth.exercises[number] | null) => {
    if (!stat) return '—';
    return stat.isBodyweight || stat.bestWeight === 0
      ? `BW × ${stat.bestReps} (${stat.sets}s)`
      : `${stat.bestWeight} ${stat.unit} × ${stat.bestReps}`;
  };

  return (
    <AccessibleOverlay
      isOpen={isOpen}
      onClose={onClose}
      id="monthly-reward-modal"
      ariaLabelledBy="monthly-reward-title"
      className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-2.5 sm:p-4 animate-backdrop-in"
    >
      <div
        className="w-full max-w-lg rounded-[30px] max-h-[90dvh] flex flex-col overflow-hidden animate-modal-pop relative"
        style={{
          backgroundColor: 'var(--bg-surface)',
          color: 'var(--text-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Celebratory Hero Banner */}
        <div
          className="relative px-5 pt-5 pb-6 text-white text-center overflow-hidden shrink-0"
          style={{ background: tier.gradient }}
        >
          {/* Floating Confetti Dots */}
          {CONFETTI.map((c, idx) => (
            <span
              key={idx}
              className="absolute -top-3 rounded-sm pointer-events-none"
              style={{
                left: c.left,
                width: c.size,
                height: c.size,
                backgroundColor: c.color,
                animation: `confettiFloat 2.8s ease-in ${c.delay} infinite`,
                opacity: 0.9,
              }}
            />
          ))}

          <button
            type="button"
            onClick={onClose}
            className="absolute top-3.5 right-3.5 w-10 h-10 rounded-full bg-white/25 hover:bg-white/35 flex items-center justify-center tap-bounce"
            aria-label="Close reward recap"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-18 h-18 mx-auto rounded-3xl bg-white/25 flex items-center justify-center shadow-lg animate-badge-bounce mb-2.5">
            <span className="text-[38px] leading-none" aria-hidden="true">
              {tier.emoji}
            </span>
          </div>

          <p className="text-xs font-extrabold uppercase tracking-wider text-white/90 inline-flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            Monthly Reward Recap
          </p>
          <h2 id="monthly-reward-title" className="font-display text-[26px] font-bold leading-tight mt-0.5">
            {tier.title}
          </h2>
          <p className="text-[13.5px] font-semibold text-white/92 mt-1 max-w-xs mx-auto">
            {tier.subtitle}
          </p>
        </div>

        {/* Scrollable Comparison Details */}
        <div className="overflow-y-auto px-4 py-4 space-y-4">
          {/* Last Month vs This Month Totals */}
          <div className="grid grid-cols-2 gap-3">
            <div className="surface-soft rounded-3xl p-3.5 space-y-1.5">
              <p className="text-xs font-extrabold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                Last Month ({prevMonth.shortLabel})
              </p>
              <p className="font-display text-2xl font-bold leading-none">
                {prevMonth.days} <span className="text-sm font-sans font-bold" style={{ color: 'var(--text-secondary)' }}>days</span>
              </p>
              <p className="text-[13px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                {prevMonth.sets} sets • {prevMonth.volume.toLocaleString()} vol
              </p>
            </div>

            <div
              className="rounded-3xl p-3.5 space-y-1.5 border-2"
              style={{
                backgroundColor: isDark ? '#1A2B26' : '#ECFDF5',
                borderColor: isDark ? '#1F6F54' : '#6EE7B7',
              }}
            >
              <p className="text-xs font-extrabold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                This Month ({currMonth.shortLabel})
              </p>
              <p className="font-display text-2xl font-bold leading-none text-emerald-700 dark:text-emerald-200">
                {currMonth.days} <span className="text-sm font-sans font-bold opacity-80">days</span>
              </p>
              <p className="text-[13px] font-bold text-emerald-700/90 dark:text-emerald-300">
                {currMonth.sets} sets • {currMonth.volume.toLocaleString()} vol
              </p>
            </div>
          </div>

          {/* Exercise-by-Exercise List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <h3 className="font-display text-[17px] font-bold flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-500" />
                Exercise List Comparison
              </h3>
              <span className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
                {comparisons.length} move{comparisons.length === 1 ? '' : 's'}
              </span>
            </div>

            {comparisons.length === 0 ? (
              <div className="surface-soft rounded-3xl p-6 text-center space-y-1.5">
                <Flame className="w-7 h-7 mx-auto text-orange-500" />
                <p className="font-display text-base font-bold">No workouts logged yet!</p>
                <p className="text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                  Log sets this month — when the month ends, your reward trophy and full lift comparison will appear here!
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {comparisons.map((row) => {
                  const mTheme = getMuscleTheme(row.muscleGroup);
                  return (
                    <div
                      key={row.exerciseId}
                      className="surface-soft rounded-2xl p-3 flex items-center justify-between gap-2.5 animate-pop-in"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: mTheme.dot }}
                          />
                          <p className="font-display text-[15.5px] font-bold truncate">
                            {row.name}
                          </p>
                        </div>
                        <div className="mt-1 flex items-center gap-2 flex-wrap text-[12.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                          <span>{prevMonth.shortLabel}: <strong>{formatStat(row.prev)}</strong></span>
                          <span className="opacity-50">→</span>
                          <span style={{ color: 'var(--text-primary)' }}>
                            {currMonth.shortLabel}: <strong>{formatStat(row.curr)}</strong>
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {row.status === 'up' && (
                          <span className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-full bg-emerald-500 text-white text-xs font-extrabold">
                            <ArrowUpRight className="w-3.5 h-3.5" />
                            {row.deltaWeight !== null ? `+${row.deltaWeight}` : 'Up'}
                          </span>
                        )}
                        {row.status === 'new' && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-indigo-500 text-white text-xs font-extrabold">
                            NEW
                          </span>
                        )}
                        {row.status === 'same' && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-extrabold">
                            Steady
                          </span>
                        )}
                        {row.status === 'down' && (
                          <span className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 text-xs font-extrabold">
                            <ArrowDownRight className="w-3.5 h-3.5" />
                            {row.deltaWeight !== null ? `${row.deltaWeight}` : 'Less'}
                          </span>
                        )}
                        {row.status === 'prev_only' && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-orange-500/18 text-orange-700 dark:text-orange-300 text-xs font-extrabold">
                            Last mo.
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            id="monthly-reward-close-btn"
            onClick={onClose}
            className="w-full min-h-[52px] rounded-2xl text-white font-display text-[17px] font-bold shadow-lg tap-bounce pb-safe"
            style={{ background: tier.gradient }}
          >
            Awesome, Let’s Keep Lifting!
          </button>
        </div>
      </div>
    </AccessibleOverlay>
  );
}
