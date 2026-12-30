import { useEffect, useRef, useState } from 'react';

export type PresenceStage = 'entering' | 'entered' | 'exiting' | 'unmounted';

/**
 * Keeps exiting overlays/toasts mounted through their smooth exit animation.
 * Returns a clean 4-stage lifecycle: 'entering' | 'entered' | 'exiting' | 'unmounted'.
 */
export function useAnimatedPresence(isOpen: boolean, exitMs = 250): {
  mounted: boolean;
  stage: PresenceStage;
} {
  const [stage, setStage] = useState<PresenceStage>(isOpen ? 'entered' : 'unmounted');
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const clearPending = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    clearPending();

    if (isOpen) {
      setStage((prev) => (prev === 'entered' ? 'entered' : 'entering'));
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        setStage('entered');
      });
    } else {
      setStage((prev) => {
        if (prev === 'unmounted') return 'unmounted';
        return 'exiting';
      });
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const delay = prefersReduced ? 0 : exitMs;
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        setStage('unmounted');
      }, delay);
    }

    return clearPending;
  }, [isOpen, exitMs]);

  return {
    mounted: stage !== 'unmounted',
    stage,
  };
}
