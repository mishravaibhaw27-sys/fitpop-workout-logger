import { Moon, MoreVertical, Sun } from 'lucide-react';
import { useTranslation } from '../i18n';

interface HeaderMoreControlsProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenMoreMenu: () => void;
  showRedDot?: boolean;
  moreBtnId?: string;
}

/**
 * Clean minimal top-header right cluster: Sun/Moon Theme toggle + ⋮ More Menu button.
 * Fits effortlessly on 360px phones alongside any tab title. Zero blur/glow.
 */
export function HeaderMoreControls({
  isDark,
  onToggleTheme,
  onOpenMoreMenu,
  showRedDot = false,
  moreBtnId,
}: HeaderMoreControlsProps) {
  const { t } = useTranslation();

  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={onToggleTheme}
        className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full surface-soft flex items-center justify-center tap-bounce"
        style={{ color: isDark ? '#F59E0B' : 'var(--text-primary)' }}
        title={isDark ? t('switchToLight') : t('switchToDark')}
        aria-label={isDark ? t('switchToLight') : t('switchToDark')}
      >
        {isDark ? <Sun className="w-[19px] h-[19px]" /> : <Moon className="w-[19px] h-[19px]" />}
      </button>

      <button
        id={moreBtnId}
        type="button"
        onClick={onOpenMoreMenu}
        className="relative w-10 h-10 min-w-[40px] min-h-[40px] rounded-full surface-soft flex items-center justify-center tap-bounce"
        style={{ color: 'var(--text-primary)' }}
        title={t('moreOptions')}
        aria-label={
          showRedDot
            ? `${t('moreOptions')} — ${t('menuProfileBackup')}`
            : t('moreOptions')
        }
      >
        <MoreVertical className="w-[19px] h-[19px]" strokeWidth={2.2} aria-hidden="true" />
        {showRedDot && (
          <span
            aria-hidden="true"
            className="absolute top-1 right-1 rounded-full"
            style={{
              width: '9px',
              height: '9px',
              backgroundColor: '#FF3B30',
              border: `2px solid ${isDark ? '#0B0D12' : '#F4F6F9'}`,
            }}
          />
        )}
      </button>
    </div>
  );
}
