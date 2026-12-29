import { motion } from 'framer-motion';
import {
  CalendarDays,
  Dumbbell,
  PlayCircle,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import type { AppTab } from '../types/workout';
import { triggerHaptic } from '../utils/haptics';

interface BottomNavProps {
  activeTab: AppTab;
  onChange: (tab: AppTab) => void;
  showBackupReminder: boolean;
  hasActiveSession: boolean;
}

const TABS: Array<{ id: AppTab; label: string; icon: typeof Dumbbell; color: string }> = [
  { id: 'workouts', label: 'Workouts', icon: Dumbbell, color: '#FF6B4A' },
  { id: 'session', label: 'Session', icon: PlayCircle, color: '#0EA5E9' },
  { id: 'progress', label: 'Progress', icon: TrendingUp, color: '#7C5CFF' },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays, color: '#2563EB' },
  { id: 'backup', label: 'Backup', icon: ShieldCheck, color: '#10B981' },
];

export function BottomNav({
  activeTab,
  onChange,
  showBackupReminder,
  hasActiveSession,
}: BottomNavProps) {
  return (
    <div className="fixed bottom-0 inset-x-0 z-40 pb-safe px-2.5 pt-1 pointer-events-none">
      <nav
        aria-label="Primary navigation"
        className="glass-nav pointer-events-auto max-w-md mx-auto mb-2.5 rounded-[28px] px-1.5 py-1.5 grid grid-cols-5 items-center"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`nav-tab-${tab.id}`}
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                onChange(tab.id);
              }}
              className="relative flex flex-col items-center justify-center gap-0.5 min-h-[50px] rounded-[22px] select-none"
              style={{
                color: active ? tab.color : 'var(--text-muted)',
              }}
            >
              {active && (
                <motion.span
                  layoutId="nav-active-pill"
                  transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                  className="absolute inset-0 rounded-[20px]"
                  style={{
                    backgroundColor: `${tab.color}18`,
                  }}
                />
              )}

              <motion.span
                animate={active ? { scale: 1.18, y: -3, rotate: [0, -8, 6, 0] } : { scale: 1, y: 0, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 520, damping: 20 }}
                className="relative flex items-center justify-center"
              >
                <Icon className="w-[21px] h-[21px]" strokeWidth={active ? 2.5 : 2} />
                {tab.id === 'backup' && showBackupReminder && (
                  <span
                    className="absolute -top-0.5 -right-1 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-[#181d2c]"
                    style={{ backgroundColor: '#F59E0B' }}
                    aria-label="Backup recommended"
                  />
                )}
                {tab.id === 'session' && hasActiveSession && (
                  <span
                    className="absolute -top-0.5 -right-1 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-[#181d2c] animate-pulse"
                    style={{ backgroundColor: '#10B981' }}
                    aria-label="Live session running"
                  />
                )}
              </motion.span>
              <span
                className={`relative text-[10.5px] leading-none tracking-tight ${
                  active ? 'font-extrabold' : 'font-semibold'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
