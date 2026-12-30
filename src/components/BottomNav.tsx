import { memo } from 'react';
import {
  BookOpen,
  CalendarDays,
  Dumbbell,
  ListChecks,
  PlayCircle,
  TrendingUp,
} from 'lucide-react';
import type { AppTab } from '../types/workout';
import { useTranslation, type TranslationKey } from '../i18n';

interface BottomNavProps {
  activeTab: AppTab;
  onChange: (tab: AppTab) => void;
  showBackupReminder?: boolean;
  hasActiveSession: boolean;
}

const TABS: Array<{ id: AppTab; labelKey: TranslationKey; icon: typeof Dumbbell }> = [
  { id: 'workouts', labelKey: 'navWorkouts', icon: Dumbbell },
  { id: 'session', labelKey: 'navSession', icon: PlayCircle },
  { id: 'plan', labelKey: 'navPlan', icon: ListChecks },
  { id: 'guide', labelKey: 'navGuide', icon: BookOpen },
  { id: 'progress', labelKey: 'navProgress', icon: TrendingUp },
  { id: 'calendar', labelKey: 'navCalendar', icon: CalendarDays },
];

export const BottomNav = memo(function BottomNav({
  activeTab,
  onChange,
  hasActiveSession,
}: BottomNavProps) {
  const { t } = useTranslation();
  const activeIndex = TABS.findIndex((tItem) => tItem.id === activeTab);
  const showActivePill = activeIndex >= 0;

  return (
    <div className="bottom-nav-shell">
      <nav
        aria-label="Primary navigation"
        className="island-nav relative h-[64px] px-1 flex items-center"
      >
        <div className="relative w-full h-[48px] grid grid-cols-6 items-center">
          {/* Smooth GPU-only sliding active capsule pill (6 slots) */}
          <div
            aria-hidden="true"
            className="island-nav-active-pill absolute top-0 bottom-0 left-0 rounded-full pointer-events-none"
            style={{
              width: `${100 / TABS.length}%`,
              opacity: showActivePill ? 1 : 0,
              transform: `translate3d(${Math.max(0, activeIndex) * 100}%, 0, 0)`,
              transition: 'transform 180ms ease-out, opacity 140ms ease-out',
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
                onClick={() => onChange(tab.id)}
                className="relative z-10 flex flex-col items-center justify-center gap-0.5 h-[48px] min-w-[48px] rounded-full select-none"
                style={{
                  color: active ? '#E5484D' : 'var(--text-secondary)',
                }}
                aria-current={active ? 'page' : undefined}
              >
                <span className="relative flex items-center justify-center">
                  <Icon className="w-[18.5px] h-[18.5px]" strokeWidth={active ? 2.4 : 1.85} />
                  {tab.id === 'session' && hasActiveSession && (
                    <span
                      className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full animate-live-dot"
                      style={{ backgroundColor: '#10B981' }}
                      aria-label="Live session running"
                    />
                  )}
                </span>
                <span
                  className={`text-[10.5px] whitespace-nowrap leading-none tracking-tight ${
                    active ? 'font-bold' : 'font-medium'
                  }`}
                >
                  {t(tab.labelKey)}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
});
