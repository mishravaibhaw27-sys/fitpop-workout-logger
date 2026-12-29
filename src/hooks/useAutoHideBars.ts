import { useEffect } from 'react';

const CLASS_NAME = 'scrolling-bars-hidden';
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
      root.classList.remove(CLASS_NAME);
      return;
    }

    let rafId: number | null = null;
    let stopTimer: number | null = null;
    let hidden = false;

    const setHidden = (next: boolean) => {
      if (hidden === next) return;
      hidden = next;
      root.classList.toggle(CLASS_NAME, next);
    };

    const clearStopTimer = () => {
      if (stopTimer !== null) {
        window.clearTimeout(stopTimer);
        stopTimer = null;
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

      // Actively scrolling past 24px: hide both bars immediately
      setHidden(true);

      // Reset 250ms stop debounce timer on every scroll tick
      clearStopTimer();
      stopTimer = window.setTimeout(() => {
        stopTimer = null;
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

    // Always ensure bars start visible on mount/tab switch
    setHidden(false);

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('focusin', onFocusIn, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('focusin', onFocusIn);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      clearStopTimer();
      root.classList.remove(CLASS_NAME);
    };
  }, [forceVisible]);
}
