import { memo } from 'react';
import type { GuideMuscle } from '../types/workout';

interface MuscleIconProps {
  muscle: GuideMuscle | 'Core' | 'Full Body';
  isDark?: boolean;
  active?: boolean;
  size?: number;
  className?: string;
}

/**
 * Lightweight minimalist inline SVG anatomy icon (100% offline, zero blur, zero filter).
 * Front silhouette: Chest, Shoulders, Biceps, Forearms, Abs, Legs, Full Body
 * Back silhouette: Back, Traps, Triceps, Glutes, Calves
 */
export const MuscleIcon = memo(function MuscleIcon({
  muscle,
  isDark = false,
  active = false,
  size = 28,
  className = '',
}: MuscleIconProps) {
  const isFullBody = muscle === 'Full Body';
  const m: GuideMuscle = muscle === 'Core' || isFullBody ? 'Abs' : muscle;
  const base = active ? 'rgba(255, 255, 255, 0.34)' : isDark ? '#334155' : '#CBD5E1';
  const hi = active ? '#FFFFFF' : '#E5484D';
  const hiSub = active ? '#FFE4E6' : '#E5484D';

  const isBackView =
    !isFullBody && (m === 'Back' || m === 'Traps' || m === 'Triceps' || m === 'Glutes' || m === 'Calves');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={`shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      {/* Head & neck */}
      <circle cx="16" cy="4.2" r="2.6" fill={base} />
      <rect x="14.6" y="6.6" width="2.8" height="2" rx="1" fill={base} />

      {/* Torso base */}
      <path
        d="M11 8.5 H21 L20.2 18.8 H11.8 Z"
        fill={base}
      />

      {/* Arms (upper + forearm) */}
      <path d="M10.8 8.8 L7.4 14.2 L5.9 19.6" stroke={base} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M21.2 8.8 L24.6 14.2 L26.1 19.6" stroke={base} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />

      {/* Pelvis & legs base */}
      <path d="M11.8 18.8 H20.2 L19.4 23.6 H16.6 L16 20.6 L15.4 23.6 H12.6 Z" fill={base} />
      <path d="M13.5 23.2 L13.1 29.6" stroke={base} strokeWidth="2.7" strokeLinecap="round" />
      <path d="M18.5 23.2 L18.9 29.6" stroke={base} strokeWidth="2.7" strokeLinecap="round" />

      {/* Exact target highlight (flat solid color, zero blur) */}
      {!isBackView && m === 'Chest' && (
        <>
          <rect x="11.4" y="9.4" width="4.2" height="3.8" rx="1.4" fill={hi} />
          <rect x="16.4" y="9.4" width="4.2" height="3.8" rx="1.4" fill={hi} />
        </>
      )}

      {!isBackView && m === 'Shoulders' && (
        <>
          <circle cx="10.2" cy="9.6" r="2.2" fill={hi} />
          <circle cx="21.8" cy="9.6" r="2.2" fill={hi} />
        </>
      )}

      {!isBackView && m === 'Biceps' && (
        <>
          <path d="M9.6 10.6 L7.8 13.8" stroke={hi} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M22.4 10.6 L24.2 13.8" stroke={hi} strokeWidth="2.8" strokeLinecap="round" />
        </>
      )}

      {!isBackView && m === 'Forearms' && (
        <>
          <path d="M7.3 14.8 L5.9 19.4" stroke={hi} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M24.7 14.8 L26.1 19.4" stroke={hi} strokeWidth="2.8" strokeLinecap="round" />
        </>
      )}

      {!isBackView && !isFullBody && m === 'Abs' && (
        <>
          <rect x="13.8" y="12.6" width="1.9" height="1.8" rx="0.6" fill={hi} />
          <rect x="16.3" y="12.6" width="1.9" height="1.8" rx="0.6" fill={hi} />
          <rect x="13.8" y="14.9" width="1.9" height="1.8" rx="0.6" fill={hi} />
          <rect x="16.3" y="14.9" width="1.9" height="1.8" rx="0.6" fill={hi} />
          <rect x="14.1" y="17.2" width="3.8" height="1.5" rx="0.7" fill={hiSub} />
        </>
      )}

      {!isBackView && isFullBody && (
        <>
          <rect x="11.6" y="9.4" width="8.8" height="8.6" rx="2.0" fill={hi} />
          <path d="M10.4 9.2 L7.6 14.2 L6.3 18.8" stroke={hi} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M21.6 9.2 L24.4 14.2 L25.7 18.8" stroke={hi} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13.5 19.6 L13.2 28.4" stroke={hi} strokeWidth="2.9" strokeLinecap="round" />
          <path d="M18.5 19.6 L18.8 28.4" stroke={hi} strokeWidth="2.9" strokeLinecap="round" />
        </>
      )}

      {!isBackView && !isFullBody && m === 'Legs' && (
        <>
          <path d="M13.6 19.8 L13.3 25.0" stroke={hi} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M18.4 19.8 L18.7 25.0" stroke={hi} strokeWidth="3.2" strokeLinecap="round" />
        </>
      )}

      {isBackView && m === 'Traps' && (
        <path d="M12.2 8.9 L16 6.9 L19.8 8.9 L18.0 12.1 L16 13.0 L14.0 12.1 Z" fill={hi} />
      )}

      {isBackView && m === 'Back' && (
        <>
          <path d="M11.6 9.8 L15.5 11.4 L15.5 17.6 L12.3 16.4 Z" fill={hi} />
          <path d="M20.4 9.8 L16.5 11.4 L16.5 17.6 L19.7 16.4 Z" fill={hi} />
        </>
      )}

      {isBackView && m === 'Triceps' && (
        <>
          <path d="M9.8 10.6 L7.8 14.0" stroke={hi} strokeWidth="2.9" strokeLinecap="round" />
          <path d="M22.2 10.6 L24.2 14.0" stroke={hi} strokeWidth="2.9" strokeLinecap="round" />
        </>
      )}

      {isBackView && m === 'Glutes' && (
        <>
          <circle cx="14.1" cy="20.4" r="2.2" fill={hi} />
          <circle cx="17.9" cy="20.4" r="2.2" fill={hi} />
        </>
      )}

      {isBackView && m === 'Calves' && (
        <>
          <path d="M13.3 25.0 L13.1 28.6" stroke={hi} strokeWidth="3.1" strokeLinecap="round" />
          <path d="M18.7 25.0 L18.9 28.6" stroke={hi} strokeWidth="3.1" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
});
