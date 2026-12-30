import { useEffect, useRef, useState } from 'react';

const MAX_LIVE_THUMBNAILS = 4;

interface ObservedEntry {
  cb: (live: boolean) => void;
  ratio: number;
  lastLive: boolean;
}

let sharedObserver: IntersectionObserver | null = null;
const observedMap = new Map<Element, ObservedEntry>();

function reconcileLiveSet(): void {
  // Select up to MAX_LIVE_THUMBNAILS visible elements with highest intersectionRatio
  const candidates: Array<[Element, ObservedEntry]> = [];
  for (const [el, meta] of observedMap.entries()) {
    if (meta.ratio >= 0.35) {
      candidates.push([el, meta]);
    }
  }
  candidates.sort((a, b) => b[1].ratio - a[1].ratio);

  const allowed = new Set<Element>();
  for (let i = 0; i < Math.min(MAX_LIVE_THUMBNAILS, candidates.length); i++) {
    allowed.add(candidates[i][0]);
  }

  for (const [el, meta] of observedMap.entries()) {
    const nextLive = allowed.has(el);
    if (nextLive !== meta.lastLive) {
      meta.lastLive = nextLive;
      meta.cb(nextLive);
    }
  }
}

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    return null;
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const meta = observedMap.get(entry.target);
          if (!meta) continue;
          meta.ratio = entry.isIntersecting ? entry.intersectionRatio : 0;
        }
        reconcileLiveSet();
      },
      { rootMargin: '0px', threshold: [0, 0.35, 0.75] }
    );
  }
  return sharedObserver;
}

export function useInViewRef<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  // Start paused so initial mount of 167 cards doesn't burst all rigs simultaneously
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = getSharedObserver();
    if (!obs) {
      setInView(true);
      return;
    }

    observedMap.set(el, { cb: setInView, ratio: 0, lastLive: false });
    obs.observe(el);
    return () => {
      obs.unobserve(el);
      observedMap.delete(el);
      reconcileLiveSet();
    };
  }, []);

  return { ref, inView };
}
