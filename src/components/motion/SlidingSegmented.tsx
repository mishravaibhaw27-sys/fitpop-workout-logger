export interface SlidingOption<T extends string> {
  id: T;
  label: string;
  domId?: string;
  showDot?: boolean;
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
 * Zero-JS equal-width pure CSS segmented toggle (NO ResizeObserver, NO layout measuring).
 * Glides smoothly via GPU-only `translate3d` over 180ms ease-out.
 */
export function SlidingSegmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className = '',
  heightClassName = 'h-[34px]',
  textClassName = 'text-[13px]',
}: SlidingSegmentedProps<T>) {
  const activeIndex = Math.max(0, options.findIndex((o) => o.id === value));
  const count = Math.max(1, options.length);

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`relative surface-soft p-1 rounded-full select-none ${className}`}
    >
      <div
        className="relative grid w-full"
        style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
      >
        {/* Pure CSS equal-width sliding capsule pill (zero JS measurement!) */}
        <span
          aria-hidden="true"
          className="absolute top-0 bottom-0 left-0 rounded-full shadow-sm pointer-events-none"
          style={{
            width: `${100 / count}%`,
            backgroundColor: 'var(--bg-surface)',
            transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
            transition: 'transform 180ms ease-out',
          }}
        />

        {options.map((opt) => {
          const active = value === opt.id;
          return (
            <button
              key={opt.id}
              id={opt.domId}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(opt.id)}
              className={`relative z-10 ${heightClassName} rounded-full ${textClassName} font-semibold truncate px-2 inline-flex items-center justify-center gap-1.5`}
              style={{
                color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                transition: 'color 140ms ease-out',
              }}
            >
              <span>{opt.label}</span>
              {opt.showDot && (
                <span
                  aria-hidden="true"
                  className="shrink-0 rounded-full"
                  style={{
                    width: '7px',
                    height: '7px',
                    backgroundColor: '#FF3B30',
                  }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
