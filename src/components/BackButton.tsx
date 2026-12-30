import { ChevronLeft } from 'lucide-react';

interface BackButtonProps {
  onClick: () => void;
  label?: string;
  ariaLabel?: string;
  className?: string;
  id?: string;
  color?: string;
  showLabel?: boolean;
}

/**
 * Consistent Apple-style top-left Back button (min 44x44px hit target, zero blur).
 * Wired directly to the same onBack/onClose callback registered in OverlayStack.
 */
export function BackButton({
  onClick,
  label = 'Back',
  ariaLabel = 'Go back',
  className = '',
  id,
  color,
  showLabel = true,
}: BackButtonProps) {
  return (
    <button
      id={id}
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`inline-flex items-center justify-start gap-0.5 min-w-[44px] min-h-[44px] -ml-1.5 px-1.5 rounded-full text-[15px] font-semibold shrink-0 select-none transition-transform duration-100 active:opacity-55 active:scale-95 ${className}`}
      style={{
        color: color ?? '#E5484D',
        touchAction: 'manipulation',
      }}
    >
      <ChevronLeft className="w-[22px] h-[22px] shrink-0" strokeWidth={2.4} aria-hidden="true" />
      {showLabel && <span className="leading-none pr-1">{label}</span>}
    </button>
  );
}
