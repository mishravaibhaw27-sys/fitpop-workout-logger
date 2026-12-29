import { useEffect, useRef, useState } from 'react';

let sharedObserver: IntersectionObserver | null = null;
const listenerMap = new WeakMap<Element, (inView: boolean) => void>();

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    return null;
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const cb = listenerMap.get(entry.target);
          if (cb) cb(entry.isIntersecting);
        }
      },
      { rootMargin: '120px 0px', threshold: 0.01 }
    );
  }
  return sharedObserver;
}

export function useInViewRef<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = getSharedObserver();
    if (!obs) return;

    listenerMap.set(el, setInView);
    obs.observe(el);
    return () => {
      obs.unobserve(el);
      listenerMap.delete(el);
    };
  }, []);

  return { ref, inView };
}
