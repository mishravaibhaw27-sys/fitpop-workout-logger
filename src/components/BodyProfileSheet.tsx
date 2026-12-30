import type { BodyProfile, ThemeMode } from '../types/workout';
import { AccessibleOverlay } from './AccessibleOverlay';
import { BackButton } from './BackButton';
import { BodyProfilePanel } from './BodyProfilePanel';

interface BodyProfileSheetProps {
  isOpen: boolean;
  profile: BodyProfile;
  theme: ThemeMode;
  onSave: (next: BodyProfile) => void;
  onOpenBodyTypeGuide?: () => void;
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
  onOpenBodyTypeGuide,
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
          <BackButton onClick={onClose} ariaLabel="Back from body profile" />
          <div className="text-center flex-1 min-w-0">
            <h2 id="body-profile-sheet-title" className="font-display text-[19px] font-bold leading-tight truncate">
              Body Profile
            </h2>
            <p className="text-[11px] font-medium truncate" style={{ color: 'var(--text-secondary)' }}>
              Updates your calorie estimate live
            </p>
          </div>
          <div className="min-w-[44px]" aria-hidden="true" />
        </div>

        <BodyProfilePanel
          profile={profile}
          theme={theme}
          compact
          onSave={onSave}
          onSaved={onClose}
          onOpenBodyTypeGuide={onOpenBodyTypeGuide}
        />
      </div>
    </AccessibleOverlay>
  );
}
