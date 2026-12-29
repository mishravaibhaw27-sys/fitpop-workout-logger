import { X } from 'lucide-react';
import type { BodyProfile, ThemeMode } from '../types/workout';
import { AccessibleOverlay } from './AccessibleOverlay';
import { BodyProfilePanel } from './BodyProfilePanel';

interface BodyProfileSheetProps {
  isOpen: boolean;
  profile: BodyProfile;
  theme: ThemeMode;
  onSave: (next: BodyProfile) => void;
  onClose: () => void;
}

/**
 * Nested modal bottom sheet for editing Body Profile directly on top of
 * WorkoutOverviewCurtain (or anywhere else), using AccessibleOverlay for
 * TalkBack inert isolation and Android Back-button History stack support.
 */
export function BodyProfileSheet({
  isOpen,
  profile,
  theme,
  onSave,
  onClose,
}: BodyProfileSheetProps) {
  return (
    <AccessibleOverlay
      isOpen={isOpen}
      onClose={onClose}
      id="body-profile-sheet"
      ariaLabelledBy="body-profile-sheet-title"
      className="fixed inset-0 z-[110] flex items-end justify-center"
      backdropStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
    >
      <div
        className="w-full max-w-lg rounded-t-[32px] p-5 pb-safe space-y-4 max-h-[90dvh] overflow-y-auto"
        style={{
          backgroundColor: 'var(--bg-app)',
          color: 'var(--text-primary)',
          overscrollBehavior: 'contain',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 id="body-profile-sheet-title" className="font-display text-[20px] font-bold leading-tight">
              Body Profile
            </h2>
            <p className="text-[12px] font-medium" style={{ color: 'var(--text-secondary)' }}>
              Updates your calorie estimate live
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full surface-soft flex items-center justify-center tap-bounce shrink-0"
            aria-label="Close body profile"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <BodyProfilePanel
          profile={profile}
          theme={theme}
          compact
          onSave={onSave}
          onSaved={onClose}
        />
      </div>
    </AccessibleOverlay>
  );
}
