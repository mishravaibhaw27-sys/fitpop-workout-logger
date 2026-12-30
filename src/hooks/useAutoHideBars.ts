import { useEffect } from 'react';

const BARS_HIDDEN_CLASS = 'scrolling-bars-hidden';
const TOP_THRESHOLD_PX = 24;
const STOP_DELAY_MS = 250;

function isFormControlFocused(): boolean {
  const el = document.activeElement;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

export function useAutoHideBars(forceVisible: boolean): void {
  useEffect(() => {
    const root = document.documentElement;
    if (forceVisible) {
      root.classList.remove(BARS_HIDDEN_CLASS);
      return;
    }

    let rafId: number | null = null;
    let barStopTimer: number | null = null;
    let hidden = false;

    const setHidden = (next: boolean) => {
      if (hidden === next) return;
      hidden = next;
      root.classList.toggle(BARS_HIDDEN_CLASS, next);
    };

    const clearStopTimer = () => {
      if (barStopTimer !== null) {
        window.clearTimeout(barStopTimer);
        barStopTimer = null;
      }
    };

    const evaluate = () => {
      rafId = null;
      const y = window.scrollY || document.documentElement.scrollTop || 0;

      if (y <= TOP_THRESHOLD_PX || isFormControlFocused()) {
        clearStopTimer();
        setHidden(false);
        return;
      }

      setHidden(true);
      clearStopTimer();
      barStopTimer = window.setTimeout(() => {
        barStopTimer = null;
        setHidden(false);
      }, STOP_DELAY_MS);
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(evaluate);
    };

    const onFocusIn = () => {
      if (isFormControlFocused()) {
        clearStopTimer();
        setHidden(false);
      }
    };

    setHidden(false);

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('focusin', onFocusIn, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('focusin', onFocusIn);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      clearStopTimer();
      root.classList.remove(BARS_HIDDEN_CLASS);
    };
  }, [forceVisible]);
}
