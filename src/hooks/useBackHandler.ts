import { useEffect, useId, useRef } from 'react';
import {
  registerBackHandler,
  unregisterBackHandler,
} from '../utils/overlayStack';

/**
 * Registers an in-tab sub-view (e.g. Guide result / Saved detail) with the SAME
 * single OverlayStack History API stack — never adding a competing popstate listener.
 */
export function useBackHandler(
  isActive: boolean,
  onBack: () => void,
  id?: string
): void {
  const reactId = useId();
  const handlerId = id ?? `back_${reactId}`;
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;

  useEffect(() => {
    if (!isActive) return;
    registerBackHandler(handlerId, () => onBackRef.current());
    return () => {
      unregisterBackHandler(handlerId);
    };
  }, [isActive, handlerId]);
}
