import { useEffect } from 'react';

const BARS_HIDDEN_CLASS = 'scrolling-bars-hidden';
const IS_SCROLLING_CLASS = 'is-scrolling';
const TOP_THRESHOLD_PX = 24;
const STOP_DELAY_MS = 250;
const SCROLL_PAUSE_MS = 140;

function isFormControlFocused(): boolean {
  const el = document.activeElement;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

export function useAutoHideBars(forceVisible: boolean): void {
  useEffect(() => {
    const root = document.documentElement;

    let rafId: number | null = null;
    let barStopTimer: number | null = null;
    let animStopTimer: number | null = null;
    let hidden = false;
    let scrolling = false;

    const setHidden = (next: boolean) => {
      if (hidden === next) return;
      hidden = next;
      root.classList.toggle(BARS_HIDDEN_CLASS, next);
    };

    const setScrolling = (next: boolean) => {
      if (scrolling === next) return;
      scrolling = next;
      root.classList.toggle(IS_SCROLLING_CLASS, next);
    };

    const clearTimers = () => {
      if (barStopTimer !== null) {
        window.clearTimeout(barStopTimer);
        barStopTimer = null;
      }
      if (animStopTimer !== null) {
        window.clearTimeout(animStopTimer);
        animStopTimer = null;
      }
    };

    if (forceVisible) {
      root.classList.remove(BARS_HIDDEN_CLASS);
      root.classList.remove(IS_SCROLLING_CLASS);
      return;
    }

    const evaluate = () => {
      rafId = null;

      // Always pause thumbnail animations during active touch-scrolling (resumes 140ms after settle)
      setScrolling(true);
      if (animStopTimer !== null) window.clearTimeout(animStopTimer);
      animStopTimer = window.setTimeout(() => {
        animStopTimer = null;
        setScrolling(false);
      }, SCROLL_PAUSE_MS);

      const y = window.scrollY || document.documentElement.scrollTop || 0;
      if (y <= TOP_THRESHOLD_PX || isFormControlFocused()) {
        if (barStopTimer !== null) {
          window.clearTimeout(barStopTimer);
          barStopTimer = null;
        }
        setHidden(false);
        return;
      }

      setHidden(true);
      if (barStopTimer !== null) window.clearTimeout(barStopTimer);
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
        if (barStopTimer !== null) {
          window.clearTimeout(barStopTimer);
          barStopTimer = null;
        }
        setHidden(false);
      }
    };

    setHidden(false);
    setScrolling(false);

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('focusin', onFocusIn, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('focusin', onFocusIn);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      clearTimers();
      root.classList.remove(BARS_HIDDEN_CLASS);
      root.classList.remove(IS_SCROLLING_CLASS);
    };
  }, [forceVisible]);
}
