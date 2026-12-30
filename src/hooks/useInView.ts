import { useEffect, useRef } from 'react';

export type InViewPreset = 'grid' | 'row';

// Two tiny shared singleton observers (zero per-card observers, zero max cap, zero React setState!).
// - 'grid': ~2 extra rows (3–4 cards) above & below viewport
// - 'row':  ~2–3 compact rows above & below viewport
const PRESET_MARGINS: Record<InViewPreset, string> = {
  grid: '420px 0px 420px 0px',
  row: '260px 0px 260px 0px',
};

const observers: Partial<Record<InViewPreset, IntersectionObserver>> = {};

function applyPlaybackState(el: Element, active: boolean): void {
  el.classList.toggle('in-view', active);
  el.setAttribute('data-anim', active ? 'running' : 'paused');
}

function getSharedObserver(preset: InViewPreset): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    return null;
  }
  const existing = observers[preset];
  if (existing) return existing;

  const obs = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        applyPlaybackState(entry.target, entry.isIntersecting);
      }
    },
    {
      rootMargin: PRESET_MARGINS[preset],
      threshold: 0.01,
    }
  );
  observers[preset] = obs;
  return obs;
}

/**
 * Attaches an element to the shared singleton IntersectionObserver for `preset` ('grid' | 'row').
 * Toggles `.in-view` and `data-anim="running" | "paused"` directly on the DOM node —
 * ZERO React setState re-renders while scrolling, and NO simultaneous live cap.
 */
export function useInViewRef<T extends HTMLElement>(preset: InViewPreset = 'grid') {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = getSharedObserver(preset);
    if (!obs) {
      applyPlaybackState(el, true);
      return;
    }

    obs.observe(el);
    return () => {
      obs.unobserve(el);
    };
  }, [preset]);

  return ref;
}
