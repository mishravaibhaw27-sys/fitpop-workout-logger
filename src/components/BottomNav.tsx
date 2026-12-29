import { CalendarDays, Dumbbell, ShieldCheck } from 'lucide-react';
import type { AppTab } from '../types/workout';

interface BottomNavProps {
  activeTab: AppTab;
  onChange: (tab: AppTab) => void;
  showBackupReminder: boolean;
}

const TABS: Array<{ id: AppTab; label: string; icon: typeof Dumbbell; color: string }> = [
  { id: 'workouts', label: 'Workouts', icon: Dumbbell, color: '#FF6B4A' },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays, color: '#2563EB' },
  { id: 'backup', label: 'Backup', icon: ShieldCheck, color: '#10B981' },
];

export function BottomNav({ activeTab, onChange, showBackupReminder }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 inset-x-0 z-40 pb-safe border-t backdrop-blur-xl"
      style={{
        backgroundColor: 'var(--bg-nav)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="max-w-lg mx-auto grid grid-cols-3 h-[72px] px-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`nav-tab-${tab.id}`}
              type="button"
              onClick={() => onChange(tab.id)}
              className="relative flex flex-col items-center justify-center gap-1 min-h-[52px] rounded-2xl tap-bounce"
              style={{
                color: active ? tab.color : 'var(--text-muted)',
              }}
            >
              <span
                className={`relative flex items-center justify-center w-14 h-9 rounded-full transition-all duration-300 ${
                  active ? 'animate-nav-pop' : ''
                }`}
                style={{
                  backgroundColor: active ? `${tab.color}20` : 'transparent',
                }}
              >
                <Icon className="w-[24px] h-[24px]" strokeWidth={active ? 2.6 : 2.1} />
                {tab.id === 'backup' && showBackupReminder && (
                  <span
                    className="absolute top-1 right-2.5 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-[#14192a] animate-badge-bounce"
                    style={{ backgroundColor: '#F59E0B' }}
                    aria-label="Backup recommended"
                  />
                )}
              </span>
              <span
                className={`text-[12.5px] leading-none font-bold tracking-tight transition-opacity ${
                  active ? 'opacity-100' : 'opacity-80'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
