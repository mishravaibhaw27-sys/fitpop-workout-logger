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

const TABS: Array<{ id: AppTab; label: string; icon: typeof Dumbbell; color: string }> = [
  { id: 'workouts', label: 'Workouts', icon: Dumbbell, color: '#FF6B4A' },
  { id: 'session', label: 'Session', icon: PlayCircle, color: '#0EA5E9' },
  { id: 'progress', label: 'Progress', icon: TrendingUp, color: '#7C5CFF' },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays, color: '#2563EB' },
  { id: 'backup', label: 'Backup', icon: ShieldCheck, color: '#10B981' },
];

export const BottomNav = memo(function BottomNav({
  activeTab,
  onChange,
  showBackupReminder,
  hasActiveSession,
}: BottomNavProps) {
  const activeIndex = Math.max(0, TABS.findIndex((t) => t.id === activeTab));
  const activeColor = TABS[activeIndex]?.color ?? '#FF6B4A';

  return (
    <div className="bottom-nav-shell fixed bottom-0 inset-x-0 z-40 pb-safe px-2.5 pt-1 pointer-events-none">
      <nav
        aria-label="Primary navigation"
        className="glass-nav pointer-events-auto max-w-md mx-auto mb-2.5 rounded-[26px] p-1.5"
      >
        <div className="relative grid grid-cols-5 items-center">
          {/* Pure CSS GPU-only translateX sliding active pill */}
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-1/5 rounded-[20px] pointer-events-none"
            style={{
              backgroundColor: `${activeColor}18`,
              transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
              transition: 'transform 190ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease',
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
                className="relative flex flex-col items-center justify-center gap-0.5 min-h-[50px] rounded-[20px] select-none tap-bounce"
                style={{
                  color: active ? tab.color : 'var(--text-muted)',
                }}
              >
                <span className={`relative flex items-center justify-center ${active ? 'animate-nav-pop' : ''}`}>
                  <Icon className="w-[21px] h-[21px]" strokeWidth={active ? 2.5 : 2} />
                  {tab.id === 'backup' && showBackupReminder && (
                    <span
                      className="absolute -top-0.5 -right-1 w-2.5 h-2.5 rounded-full"
                      style={{
                        backgroundColor: '#F59E0B',
                        border: '2px solid var(--bg-surface)',
                      }}
                      aria-label="Backup recommended"
                    />
                  )}
                  {tab.id === 'session' && hasActiveSession && (
                    <span
                      className="absolute -top-0.5 -right-1 w-2.5 h-2.5 rounded-full animate-live-dot"
                      style={{
                        backgroundColor: '#10B981',
                        border: '2px solid var(--bg-surface)',
                      }}
                      aria-label="Live session running"
                    />
                  )}
                </span>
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
        </div>
      </nav>
    </div>
  );
});
