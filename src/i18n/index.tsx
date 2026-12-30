import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AppLocale } from '../types/workout';
import { loadAppLanguageSync, saveAppLanguageSync } from '../utils/storage';
import { LOCALE_OPTIONS, translateKey, type TranslationKey } from './translations';

interface I18nContextValue {
  locale: AppLocale;
  setLocale: (next: AppLocale) => void;
  t: (key: TranslationKey) => string;
  formatShortDate: (dateStr: string) => string;
  activeLocaleLabel: string;
}

const I18nContext = createContext<I18nContextValue>({
  locale: 'en-US',
  setLocale: () => {},
  t: (key) => translateKey('en-US', key),
  formatShortDate: (d) => d,
  activeLocaleLabel: 'English (US)',
});

function formatShortDateForLocale(dateStr: string, locale: AppLocale): string {
  const m = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return dateStr;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  if (locale === 'en-US') return `${mm}/${dd}`;
  if (locale === 'en-GB' || locale === 'hi' || locale === 'hi-Latn') return `${dd}/${mm}`;
  if (locale === 'zh-CN' || locale === 'ja') return `${month}月${day}日`;
  const d = new Date(year, month - 1, day);
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

export function I18nProvider({
  children,
  externalLocale,
  onLocaleChange,
}: {
  children: ReactNode;
  externalLocale?: AppLocale;
  onLocaleChange?: (next: AppLocale) => void;
}) {
  const [internalLocale, setInternalLocale] = useState<AppLocale>(() =>
    externalLocale ?? loadAppLanguageSync()
  );

  const locale = externalLocale ?? internalLocale;

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const setLocale = useCallback(
    (next: AppLocale) => {
      setInternalLocale(next);
      saveAppLanguageSync(next);
      onLocaleChange?.(next);
    },
    [onLocaleChange]
  );

  const t = useCallback((key: TranslationKey) => translateKey(locale, key), [locale]);
  const formatShortDate = useCallback(
    (dateStr: string) => formatShortDateForLocale(dateStr, locale),
    [locale]
  );

  const activeLocaleLabel = useMemo(
    () => LOCALE_OPTIONS.find((o) => o.id === locale)?.nativeName ?? 'English (US)',
    [locale]
  );

  const value = useMemo<I18nContextValue>(
    () => ({ locale, setLocale, t, formatShortDate, activeLocaleLabel }),
    [locale, setLocale, t, formatShortDate, activeLocaleLabel]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useTranslation() {
  return useContext(I18nContext);
}

export { LOCALE_OPTIONS };
export type { TranslationKey };
