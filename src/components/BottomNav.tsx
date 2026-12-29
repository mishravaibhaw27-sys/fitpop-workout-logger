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
  const activeIndex = Math.max(
    0,
    TABS.findIndex((t) => t.id === activeTab)
  );

  return (
    <div className="bottom-nav-shell">
      <nav
        aria-label="Primary navigation"
        className="island-nav relative h-[64px] px-2 flex items-center"
      >
        <div className="relative w-full h-[48px] grid grid-cols-5 items-center">
          {/* Smooth GPU-only sliding active capsule pill */}
          <div
            aria-hidden="true"
            className="island-nav-active-pill absolute top-0 bottom-0 left-0 w-1/5 rounded-full pointer-events-none"
            style={{
              transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
              transition: 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />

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
                className="relative z-10 flex flex-col items-center justify-center gap-0.5 h-[48px] rounded-full select-none tap-bounce"
                style={{
                  color: active ? '#E5484D' : 'var(--text-secondary)',
                }}
                aria-current={active ? 'page' : undefined}
              >
                <span
                  className={`relative flex items-center justify-center ${
                    active ? 'animate-nav-pop' : ''
                  }`}
                >
                  <Icon className="w-[20px] h-[20px]" strokeWidth={active ? 2.4 : 1.9} />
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
                  className={`text-[10px] leading-none tracking-tight ${
                    active ? 'font-bold' : 'font-medium'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
});
