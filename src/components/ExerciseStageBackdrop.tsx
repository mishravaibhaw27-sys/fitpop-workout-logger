import { memo, type ReactNode } from 'react';
import { getMuscleTheme } from '../data/muscleThemes';
import { useInViewRef } from '../hooks/useInView';
import type { AnimationKey, MuscleGroup } from '../types/workout';
import { ExerciseCartoon } from './ExerciseCartoon';

interface ExerciseStageBackdropProps {
  animationKey: AnimationKey;
  muscleGroup: MuscleGroup;
  isDark: boolean;
  variant?: 'card' | 'detail' | 'thumb';
  gifUrl?: string;
  alt?: string;
  paused?: boolean;
  speed?: 0.5 | 1;
  className?: string;
  cartoonClassName?: string;
  children?: ReactNode;
}

const FLOOR_KEYS = new Set<AnimationKey>(['pushup', 'plank', 'crunches']);
const HANGING_KEYS = new Set<AnimationKey>([
  'pullup',
  'lat_pulldown',
  'cable_fly',
  'tricep_pushdown',
  'hanging_leg_raise',
]);

const ThumbStage = memo(function ThumbStage({
  animationKey,
  muscleGroup,
  isDark,
  gifUrl,
  alt,
  paused,
  speed,
  className,
  cartoonClassName,
}: {
  animationKey: AnimationKey;
  muscleGroup: MuscleGroup;
  isDark: boolean;
  gifUrl?: string;
  alt: string;
  paused: boolean;
  speed: 0.5 | 1;
  className: string;
  cartoonClassName: string;
}) {
  const ref = useInViewRef<HTMLDivElement>('row');
  const mTheme = getMuscleTheme(muscleGroup);
  const stage = isDark ? mTheme.stageDark : mTheme.stageLight;
  const ringBorder = isDark
    ? '1px solid rgba(255, 255, 255, 0.06)'
    : '1px solid rgba(16, 24, 40, 0.05)';

  return (
    <div
      ref={ref}
      data-anim="running"
      className={`relative overflow-hidden flex items-center justify-center observe-anim in-view ${className}`}
      style={{
        backgroundColor: stage.bottom,
        border: ringBorder,
        contain: 'layout style paint',
        isolation: 'isolate',
      }}
    >
      <ExerciseCartoon
        animationKey={animationKey}
        muscleGroup={muscleGroup}
        gifUrl={gifUrl}
        alt={alt}
        paused={paused}
        speed={speed}
        isHero={false}
        className={`relative z-10 ${cartoonClassName}`}
      />
    </div>
  );
});

export const ExerciseStageBackdrop = memo(function ExerciseStageBackdrop({
  animationKey,
  muscleGroup,
  isDark,
  variant = 'card',
  gifUrl,
  alt = 'Exercise animation',
  paused = false,
  speed = 1,
  className = '',
  cartoonClassName = '',
  children,
}: ExerciseStageBackdropProps) {
  const mTheme = getMuscleTheme(muscleGroup);
  const stage = isDark ? mTheme.stageDark : mTheme.stageLight;

  const isFloor = FLOOR_KEYS.has(animationKey);
  const isHanging = HANGING_KEYS.has(animationKey);

  const ringBorder = isDark
    ? '1px solid rgba(255, 255, 255, 0.06)'
    : '1px solid rgba(16, 24, 40, 0.05)';

  if (variant === 'thumb') {
    return (
      <ThumbStage
        animationKey={animationKey}
        muscleGroup={muscleGroup}
        isDark={isDark}
        gifUrl={gifUrl}
        alt={alt}
        paused={paused}
        speed={speed}
        className={className}
        cartoonClassName={cartoonClassName}
      />
    );
  }

  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center ${className}`}
      style={{
        backgroundColor: stage.top,
        border: ringBorder,
        contain: 'layout style paint',
        isolation: 'isolate',
      }}
    >
      {/* Static Flat Vector Gym Studio Scene (ZERO animation overhead, ZERO blur/filter) */}
      <svg
        viewBox="0 0 160 118"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none select-none"
        aria-hidden="true"
      >
        {/* Minimal Context Cues (~9% opacity) */}
        {isHanging ? (
          <>
            <line
              x1="0"
              y1="9"
              x2="160"
              y2="9"
              stroke={stage.detailColor}
              strokeWidth="1.5"
              opacity={isDark ? 0.14 : 0.10}
            />
            <line
              x1="28"
              y1="0"
              x2="28"
              y2="9"
              stroke={stage.detailColor}
              strokeWidth="1.2"
              opacity={isDark ? 0.12 : 0.09}
            />
            <line
              x1="132"
              y1="0"
              x2="132"
              y2="9"
              stroke={stage.detailColor}
              strokeWidth="1.2"
              opacity={isDark ? 0.12 : 0.09}
            />
          </>
        ) : !isFloor ? (
          <>
            {/* Minimal studio mirror / rack vertical hairlines */}
            <line
              x1="22"
              y1="14"
              x2="22"
              y2="94"
              stroke={stage.detailColor}
              strokeWidth="1"
              opacity={isDark ? 0.11 : 0.08}
            />
            <line
              x1="138"
              y1="14"
              x2="138"
              y2="94"
              stroke={stage.detailColor}
              strokeWidth="1"
              opacity={isDark ? 0.11 : 0.08}
            />
          </>
        ) : null}

        {/* Soft Center Arch / Studio Spotlight Disc */}
        <path
          d={
            variant === 'detail'
              ? 'M 32 95 A 48 48 0 0 1 128 95 Z'
              : 'M 36 95 A 44 44 0 0 1 124 95 Z'
          }
          fill={stage.arch}
          opacity={stage.archOpacity}
        />

        {/* Grounded Floor Horizon Strip (~20% height) */}
        <rect x="0" y="94" width="160" height="24" fill={stage.floor} />
        <line x1="0" y1="94" x2="160" y2="94" stroke={stage.horizon} strokeWidth="1" />

        {/* Subtle Horizontal Rubber Mat Strip for floor exercises */}
        {isFloor && (
          <rect
            x="22"
            y="99"
            width="116"
            height="4"
            rx="2"
            fill={stage.detailColor}
            opacity={isDark ? 0.16 : 0.11}
          />
        )}
      </svg>

      {/* Animated Cartoon Character */}
      <ExerciseCartoon
        animationKey={animationKey}
        muscleGroup={muscleGroup}
        gifUrl={gifUrl}
        alt={alt}
        paused={paused}
        speed={speed}
        isHero={variant === 'detail'}
        className={`relative z-10 ${cartoonClassName}`}
      />

      {children}
    </div>
  );
});
