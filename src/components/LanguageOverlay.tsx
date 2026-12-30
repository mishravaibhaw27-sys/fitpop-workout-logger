import { Check } from 'lucide-react';
import { LOCALE_OPTIONS, useTranslation } from '../i18n';
import type { AppLocale } from '../types/workout';
import { AccessibleOverlay } from './AccessibleOverlay';
import { BackButton } from './BackButton';

interface LanguageOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LanguageOverlay({ isOpen, onClose }: LanguageOverlayProps) {
  const { locale, setLocale, t } = useTranslation();

  const handleSelect = (id: AppLocale) => {
    setLocale(id);
    onClose();
  };

  return (
    <AccessibleOverlay
      isOpen={isOpen}
      onClose={onClose}
      id="language-selector-overlay"
      ariaLabelledBy="language-sheet-title"
      closeOnBack
      className="fixed inset-0 z-[74] flex items-end justify-center p-2"
      backdropStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.45)' }}
    >
      <div
        className="w-full max-w-lg rounded-[26px] overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-3 pt-3 pb-2.5 border-b flex items-center gap-2"
          style={{ borderColor: 'var(--border)' }}
        >
          <BackButton onClick={onClose} ariaLabel={t('back')} />
          <div className="min-w-0 flex-1">
            <h2 id="language-sheet-title" className="font-display text-[17px] font-bold leading-tight truncate">
              {t('languageTitle')}
            </h2>
            <p className="text-[11.5px] font-medium truncate" style={{ color: 'var(--text-secondary)' }}>
              {t('languageSub')}
            </p>
          </div>
        </div>

        <div
          className="p-3 space-y-1.5"
          style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 14px)' }}
        >
          {LOCALE_OPTIONS.map((opt) => {
            const active = locale === opt.id;
            return (
              <button
                key={opt.id}
                id={`lang-option-${opt.id}`}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelect(opt.id)}
                className="w-full min-h-[50px] px-3.5 py-2.5 rounded-[16px] flex items-center justify-between gap-3 text-left tap-bounce"
                style={{
                  backgroundColor: active ? 'var(--bg-subtle)' : 'transparent',
                  border: active ? '1.5px solid #E5484D' : '1px solid var(--border)',
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[11.5px] font-extrabold shrink-0"
                    style={{
                      backgroundColor: active ? '#E5484D' : 'var(--bg-subtle)',
                      color: active ? '#FFFFFF' : 'var(--text-secondary)',
                    }}
                  >
                    {opt.shortCode}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-[15px] font-bold leading-tight truncate">
                      {opt.nativeName}
                    </p>
                    <p className="text-[11.5px] font-medium truncate" style={{ color: 'var(--text-secondary)' }}>
                      {opt.sub}
                    </p>
                  </div>
                </div>
                {active && (
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: '#E5484D' }}
                    aria-label={t('languageActive')}
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </AccessibleOverlay>
  );
}
