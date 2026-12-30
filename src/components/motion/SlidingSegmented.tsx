import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface SlidingOption<T extends string> {
  id: T;
  label: string;
  domId?: string;
}

interface SlidingSegmentedProps<T extends string> {
  options: Array<SlidingOption<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  className?: string;
  heightClassName?: string;
  textClassName?: string;
}

/**
 * Measures the active option's offsetLeft/offsetWidth via ResizeObserver and
 * glides a single flat capsule pill via GPU-only `translate3d(...) scaleX(...)`.
 */
function useSlidingIndicator<T extends string>(activeId: T, optionCount: number) {
  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Map<T, HTMLButtonElement>>(new Map());
  const [indicator, setIndicator] = useState<{
    x: number;
    scaleX: number;
    ready: boolean;
  }>({ x: 0, scaleX: 1, ready: false });

  const registerItem = useCallback((id: T, el: HTMLButtonElement | null) => {
    if (el) itemRefs.current.set(id, el);
    else itemRefs.current.delete(id);
  }, []);

  const measure = useCallback(() => {
    const track = trackRef.current;
    const activeEl = itemRefs.current.get(activeId);
    if (!track || !activeEl) return;

    const trackWidth = track.clientWidth;
    if (trackWidth <= 0) return;

    const x = activeEl.offsetLeft;
    const w = activeEl.offsetWidth;
    if (w <= 0) return;

    setIndicator({
      x,
      scaleX: w / 100, // indicator base width is 100px, scaled on GPU!
      ready: true,
    });
  }, [activeId]);

  useLayoutEffect(() => {
    measure();
  }, [measure, optionCount]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(track);
    return () => ro.disconnect();
  }, [measure]);

  return { trackRef, registerItem, indicator };
}

export function SlidingSegmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className = '',
  heightClassName = 'h-[34px]',
  textClassName = 'text-[13px]',
}: SlidingSegmentedProps<T>) {
  const { trackRef, registerItem, indicator } = useSlidingIndicator(value, options.length);

  return (
    <div
      ref={trackRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`relative grid surface-soft p-1 rounded-full select-none ${className}`}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {/* Single GPU-gliding flat capsule indicator (zero blur, transform-only) */}
      <span
        aria-hidden="true"
        className="absolute top-1 bottom-1 left-0 rounded-full shadow-sm pointer-events-none"
        style={{
          width: '100px',
          backgroundColor: 'var(--bg-surface)',
          transformOrigin: '0 50%',
          opacity: indicator.ready ? 1 : 0,
          transform: `translate3d(${indicator.x}px, 0, 0) scaleX(${indicator.scaleX})`,
          transition: indicator.ready
            ? 'transform var(--dur-switch) var(--ease-spring), opacity 140ms ease'
            : 'none',
        }}
      />

      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            id={opt.domId}
            ref={(el) => registerItem(opt.id, el)}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`relative z-10 ${heightClassName} rounded-full ${textClassName} font-semibold truncate px-2 tap-bounce`}
            style={{
              color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
              transition: 'color 180ms ease',
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
