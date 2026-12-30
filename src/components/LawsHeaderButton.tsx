import { BookOpen } from 'lucide-react';

interface LawsHeaderButtonProps {
  onClick: () => void;
  isDark: boolean;
  id?: string;
}

/**
 * High-visibility circular Open-Book button placed cleanly in every tab header.
 * Zero blur, matte border, crisp coral "15" pill badge, min 40x40px touch target.
 */
export function LawsHeaderButton({ onClick, isDark, id }: LawsHeaderButtonProps) {
  return (
    <button
      id={id}
      type="button"
      onClick={onClick}
      className="relative w-10 h-10 min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center shrink-0 tap-bounce"
      style={{
        backgroundColor: isDark ? '#141923' : '#FFFFFF',
        border: `1px solid ${isDark ? '#2A3346' : '#DCE1EB'}`,
        color: isDark ? '#F8FAFC' : '#14171F',
      }}
      title="15 Basic Laws to Improve Your Body"
      aria-label="15 Basic Laws to Improve Your Body"
    >
      <BookOpen className="w-[18px] h-[18px]" strokeWidth={2.2} aria-hidden="true" />
      <span
        aria-hidden="true"
        className="absolute -top-1 -right-1 h-[17px] min-w-[19px] px-1 rounded-full flex items-center justify-center text-[10px] font-extrabold leading-none tabular-nums text-white"
        style={{
          backgroundColor: '#E5484D',
          border: `1.5px solid ${isDark ? '#0B0D12' : '#F5F6F8'}`,
        }}
      >
        15
      </span>
    </button>
  );
}
