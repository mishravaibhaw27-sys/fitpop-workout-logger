import { memo } from 'react';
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

const TABS: Array<{ id: AppTab; label: string; icon: typeof Dumbbell }> = [
  { id: 'workouts', label: 'Workouts', icon: Dumbbell },
  { id: 'session', label: 'Session', icon: PlayCircle },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'backup', label: 'Backup', icon: ShieldCheck },
];

export const BottomNav = memo(function BottomNav({
  activeTab,
  onChange,
  showBackupReminder,
  hasActiveSession,
}: BottomNavProps) {
  return (
    <div
      className="bottom-nav-shell fixed bottom-0 inset-x-0 z-40 pb-safe"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderTop: '1px solid var(--border)',
      }}
    >
      <nav
        aria-label="Primary navigation"
        className="max-w-lg mx-auto grid grid-cols-5 items-center h-[60px] px-1"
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
              className="relative flex flex-col items-center justify-center gap-0.5 min-h-[48px] select-none tap-bounce"
              style={{
                color: active ? '#E5484D' : 'var(--text-secondary)',
              }}
            >
              <span className={`relative flex items-center justify-center ${active ? 'animate-nav-pop' : ''}`}>
                <Icon className="w-[21px] h-[21px]" strokeWidth={active ? 2.4 : 1.85} />
                {tab.id === 'backup' && showBackupReminder && (
                  <span
                    className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full"
                    style={{ backgroundColor: '#F59E0B' }}
                    aria-label="Backup recommended"
                  />
                )}
                {tab.id === 'session' && hasActiveSession && (
                  <span
                    className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full animate-live-dot"
                    style={{ backgroundColor: '#10B981' }}
                    aria-label="Live session running"
                  />
                )}
              </span>
              <span
                className={`text-[10.5px] leading-none tracking-tight ${
                  active ? 'font-semibold' : 'font-medium'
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
});
