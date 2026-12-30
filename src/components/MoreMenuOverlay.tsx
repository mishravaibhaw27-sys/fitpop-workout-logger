import {
  BookOpen,
  ChevronRight,
  Globe,
  HelpCircle,
  PersonStanding,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Utensils,
} from 'lucide-react';
import { useTranslation } from '../i18n';
import { getBodyTypeInfo } from '../data/bodyTypes';
import type { BodyTypeId, ThemeMode } from '../types/workout';
import { AccessibleOverlay } from './AccessibleOverlay';
import { BackButton } from './BackButton';

interface MoreMenuOverlayProps {
  isOpen: boolean;
  theme: ThemeMode;
  bodyType: BodyTypeId | null | undefined;
  needsBodyProfileBadge: boolean;
  todayDietKcal: number;
  todayDietTargetKcal: number;
  hasDietItemsToday: boolean;
  onClose: () => void;
  onOpenAppGuide: () => void;
  onOpenDiet: () => void;
  onOpenBodyType: () => void;
  onOpenLaws: () => void;
  onOpenSafety: () => void;
  onOpenLanguage: () => void;
  onOpenProfileBackup: () => void;
  onOpenAddCustomExercise?: () => void;
}

export function MoreMenuOverlay({
  isOpen,
  theme,
  bodyType,
  needsBodyProfileBadge,
  todayDietKcal,
  todayDietTargetKcal,
  hasDietItemsToday,
  onClose,
  onOpenAppGuide,
  onOpenDiet,
  onOpenBodyType,
  onOpenLaws,
  onOpenSafety,
  onOpenLanguage,
  onOpenProfileBackup,
  onOpenAddCustomExercise,
}: MoreMenuOverlayProps) {
  const isDark = theme === 'dark';
  const { t, locale, activeLocaleLabel } = useTranslation();
  const btInfo = getBodyTypeInfo(bodyType);
  const btLabel = btInfo ? btInfo[locale === 'hi-Latn' || locale === 'hi' ? 'hi' : 'en'].label : null;

  return (
    <AccessibleOverlay
      isOpen={isOpen}
      onClose={onClose}
      id="header-more-menu-overlay"
      ariaLabelledBy="more-menu-title"
      closeOnBack
      className="fixed inset-0 flex items-start justify-end p-3"
      backdropStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.42)' }}
    >
      <div
        className="w-full max-w-[336px] max-h-[calc(100dvh-env(safe-area-inset-top)-68px)] overflow-y-auto rounded-[16px] mt-[calc(env(safe-area-inset-top)+44px)]"
        style={{
          backgroundColor: 'var(--bg-surface)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border)',
          boxShadow: isDark
            ? '0 10px 28px rgba(0, 0, 0, 0.55)'
            : '0 10px 28px rgba(16, 24, 40, 0.14)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-2.5 py-2 border-b flex items-center gap-1 sticky top-0 z-10"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <BackButton onClick={onClose} ariaLabel={t('close')} />
          <h2 id="more-menu-title" className="font-display text-[15.5px] font-bold">
            {t('menuTitle')}
          </h2>
        </div>

        <div className="p-2 space-y-1">
          {/* 1. App Guide */}
          <button
            id="menu-item-app-guide"
            type="button"
            onClick={() => {
              onClose();
              onOpenAppGuide();
            }}
            className="w-full min-h-[52px] px-3 py-2 rounded-[12px] flex items-center gap-3 text-left tap-bounce"
          >
            <span
              className="relative w-9 h-9 rounded-full flex items-center justify-center shrink-0"
              style={{
                backgroundColor: isDark ? '#192434' : '#EFF6FF',
                color: isDark ? '#7DD3FC' : '#0284C7',
              }}
            >
              <HelpCircle className="w-[18px] h-[18px]" strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className="flex-1 min-w-0">
              <span className="flex items-center gap-2">
                <span className="text-[14px] font-semibold leading-tight truncate">
                  {t('menuAppGuide')}
                </span>
                <span
                  className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10.5px] font-bold leading-none shrink-0"
                  style={{
                    backgroundColor: isDark ? '#1E293B' : '#E0F2FE',
                    color: isDark ? '#7DD3FC' : '#0369A1',
                  }}
                >
                  Tour
                </span>
              </span>
              <span
                className="block text-[11.5px] font-medium leading-tight mt-0.5 truncate"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t('menuAppGuideSub')}
              </span>
            </span>
            <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--text-secondary)' }} aria-hidden="true" />
          </button>

          {/* 2. Diet & Calorie Tracker */}
          <button
            id="menu-item-diet"
            type="button"
            onClick={() => {
              onClose();
              onOpenDiet();
            }}
            className="w-full min-h-[52px] px-3 py-2 rounded-[12px] flex items-center gap-3 text-left tap-bounce"
          >
            <span
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
              style={{
                backgroundColor: isDark ? '#192A22' : '#ECFDF5',
                color: isDark ? '#6EE7B7' : '#059669',
              }}
            >
              <Utensils className="w-[18px] h-[18px]" strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-[14px] font-semibold leading-tight truncate">
                {t('menuDiet')}
              </span>
              <span
                className="block text-[11.5px] font-medium leading-tight mt-0.5 truncate"
                style={{ color: 'var(--text-secondary)' }}
              >
                {hasDietItemsToday
                  ? `${todayDietKcal.toLocaleString()} / ${todayDietTargetKcal.toLocaleString()} kcal`
                  : t('menuDietSub')}
              </span>
            </span>
            <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--text-secondary)' }} aria-hidden="true" />
          </button>

          {/* 3. Body Type Guide */}
          <button
            id="menu-item-bodytype"
            type="button"
            onClick={() => {
              onClose();
              onOpenBodyType();
            }}
            className="w-full min-h-[52px] px-3 py-2 rounded-[12px] flex items-center gap-3 text-left tap-bounce"
          >
            <span
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
              style={{
                backgroundColor: isDark ? '#1E2438' : '#EEF2FF',
                color: isDark ? '#A5B4FC' : '#4F46E5',
              }}
            >
              <PersonStanding className="w-[19px] h-[19px]" strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-[14px] font-semibold leading-tight truncate">
                {t('menuBodyType')}
              </span>
              <span
                className="block text-[11.5px] font-medium leading-tight mt-0.5 truncate"
                style={{ color: 'var(--text-secondary)' }}
              >
                {btLabel ?? t('menuBodyTypeSub')}
              </span>
            </span>
            <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--text-secondary)' }} aria-hidden="true" />
          </button>

          {/* 4. 15 Basic Laws */}
          <button
            id="menu-item-laws"
            type="button"
            onClick={() => {
              onClose();
              onOpenLaws();
            }}
            className="w-full min-h-[52px] px-3 py-2 rounded-[12px] flex items-center gap-3 text-left tap-bounce"
          >
            <span
              className="relative w-9 h-9 rounded-full flex items-center justify-center shrink-0"
              style={{
                backgroundColor: isDark ? '#2A181C' : '#FCEAEA',
                color: '#E5484D',
              }}
            >
              <BookOpen className="w-[17px] h-[17px]" strokeWidth={2.2} aria-hidden="true" />
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 h-[15px] min-w-[17px] px-0.5 rounded-full flex items-center justify-center text-[10px] font-extrabold leading-none text-white tabular-nums"
                style={{ backgroundColor: '#E5484D' }}
              >
                15
              </span>
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-[14px] font-semibold leading-tight truncate">
                {t('menuLaws')}
              </span>
              <span
                className="block text-[11.5px] font-medium leading-tight mt-0.5 truncate"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t('menuLawsSub')}
              </span>
            </span>
            <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--text-secondary)' }} aria-hidden="true" />
          </button>

          {/* 5. Safety Guidance · 10 Laws */}
          <button
            id="menu-item-safety"
            type="button"
            onClick={() => {
              onClose();
              onOpenSafety();
            }}
            className="w-full min-h-[52px] px-3 py-2 rounded-[12px] flex items-center gap-3 text-left tap-bounce"
          >
            <span
              className="relative w-9 h-9 rounded-full flex items-center justify-center shrink-0"
              style={{
                backgroundColor: isDark ? '#2A2112' : '#FFFBEB',
                color: isDark ? '#FBBF24' : '#D97706',
              }}
            >
              <ShieldAlert className="w-[17px] h-[17px]" strokeWidth={2.2} aria-hidden="true" />
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 h-[15px] min-w-[17px] px-0.5 rounded-full flex items-center justify-center text-[10px] font-extrabold leading-none tabular-nums"
                style={{ backgroundColor: '#F59E0B', color: '#0B0D12' }}
              >
                10
              </span>
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-[14px] font-semibold leading-tight truncate">
                {t('menuSafety')}
              </span>
              <span
                className="block text-[11.5px] font-medium leading-tight mt-0.5 truncate"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t('menuSafetySub')}
              </span>
            </span>
            <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--text-secondary)' }} aria-hidden="true" />
          </button>

          {/* 6. Language */}
          <button
            id="menu-item-language"
            type="button"
            onClick={() => {
              onClose();
              onOpenLanguage();
            }}
            className="w-full min-h-[52px] px-3 py-2 rounded-[12px] flex items-center gap-3 text-left tap-bounce"
          >
            <span
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
              style={{
                backgroundColor: isDark ? '#1B2533' : '#EFF6FF',
                color: isDark ? '#93C5FD' : '#2563EB',
              }}
            >
              <Globe className="w-[18px] h-[18px]" strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-[14px] font-semibold leading-tight truncate">
                {t('menuLanguage')}
              </span>
              <span
                className="block text-[11.5px] font-medium leading-tight mt-0.5 truncate"
                style={{ color: 'var(--text-secondary)' }}
              >
                {activeLocaleLabel}
              </span>
            </span>
            <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--text-secondary)' }} aria-hidden="true" />
          </button>

          {/* 7. Body Profile & Backup (red dot strictly tied to age/weight/height) */}
          <button
            id="menu-item-profile-backup"
            type="button"
            onClick={() => {
              onClose();
              onOpenProfileBackup();
            }}
            className="w-full min-h-[52px] px-3 py-2 rounded-[12px] flex items-center gap-3 text-left tap-bounce"
          >
            <span
              className="relative w-9 h-9 rounded-full flex items-center justify-center shrink-0"
              style={{
                backgroundColor: isDark ? '#2B2216' : '#FFFBEB',
                color: isDark ? '#FCD34D' : '#D97706',
              }}
            >
              <ShieldCheck className="w-[18px] h-[18px]" strokeWidth={2.2} aria-hidden="true" />
              {needsBodyProfileBadge && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 right-0 rounded-full"
                  style={{
                    width: '9px',
                    height: '9px',
                    backgroundColor: '#FF3B30',
                    border: `2px solid ${isDark ? '#141821' : '#FFFFFF'}`,
                  }}
                />
              )}
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-[14px] font-semibold leading-tight truncate">
                {t('menuProfileBackup')}
              </span>
              <span
                className="block text-[11.5px] font-medium leading-tight mt-0.5 truncate"
                style={{ color: 'var(--text-secondary)' }}
              >
                {needsBodyProfileBadge
                  ? 'Add age, weight & height'
                  : t('menuProfileBackupSub')}
              </span>
            </span>
            <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--text-secondary)' }} aria-hidden="true" />
          </button>

          {onOpenAddCustomExercise && (
            <>
              <div className="h-px mx-2 my-1" style={{ backgroundColor: 'var(--border)' }} />
              <button
                id="menu-item-add-custom"
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAddCustomExercise();
                }}
                className="w-full min-h-[44px] px-3 py-2 rounded-[12px] flex items-center gap-3 text-left tap-bounce"
              >
                <span
                  className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 surface-soft"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <Plus className="w-[18px] h-[18px]" strokeWidth={2.3} aria-hidden="true" />
                </span>
                <span className="flex-1 text-[13.5px] font-semibold truncate">
                  {t('menuAddCustomExercise')}
                </span>
              </button>
            </>
          )}
        </div>
      </div>
    </AccessibleOverlay>
  );
}
