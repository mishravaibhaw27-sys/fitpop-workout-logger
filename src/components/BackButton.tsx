import { ChevronLeft } from 'lucide-react';
import { useTranslation } from '../i18n';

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
  label,
  ariaLabel,
  className = '',
  id,
  color,
  showLabel = true,
}: BackButtonProps) {
  const { t } = useTranslation();
  const displayLabel = label ?? t('back');
  const resolvedAria = ariaLabel ?? displayLabel;
  return (
    <button
      id={id}
      type="button"
      onClick={onClick}
      aria-label={resolvedAria}
      className={`inline-flex items-center justify-start gap-0.5 min-w-[44px] min-h-[44px] -ml-1.5 px-1.5 rounded-full text-[15px] font-semibold shrink-0 select-none transition-transform duration-100 active:opacity-55 active:scale-95 ${className}`}
      style={{
        color: color ?? '#E5484D',
        touchAction: 'manipulation',
      }}
    >
      <ChevronLeft className="w-[22px] h-[22px] shrink-0" strokeWidth={2.4} aria-hidden="true" />
      {showLabel && <span className="leading-none pr-1">{displayLabel}</span>}
    </button>
  );
}
