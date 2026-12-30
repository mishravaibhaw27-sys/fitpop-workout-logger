import {
  useEffect,
  useId,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import {
  getOverlayDepth,
  getOverlayPortalRoot,
  getOverlayTopId,
  registerOverlay,
  subscribeOverlayStack,
  unregisterOverlay,
  updateOverlayCallbacks,
} from '../utils/overlayStack';

export interface AccessibleOverlayProps {
  /** Whether the overlay is currently rendered/active */
  isOpen: boolean;
  /** Called when closed via backdrop tap, Escape, or Android Back button */
  onClose: () => void;
  /** Optional hook returning true if Back/Escape was handled internally (e.g. multi-step dialog) */
  onBack?: () => boolean;
  /** Dialog ARIA role — use 'alertdialog' for destructive/reset confirmations */
  role?: 'dialog' | 'alertdialog';
  /** Accessible name (use ariaLabelledBy when a visible heading exists inside) */
  ariaLabel?: string;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
  /** Whether backdrop tap, Escape, and Android Back can close this overlay */
  dismissible?: boolean;
  /** Push a History API entry so Android Back closes only this overlay (false ONLY for LaunchIntro) */
  closeOnBack?: boolean;
  /** Move focus into the dialog container on open (false if child handles initial focus, e.g. Name Setup) */
  manageFocus?: boolean;
  /** Optional Tailwind z-index & flex alignment classes on the portal container */
  className?: string;
  /** Optional inline style on the backdrop scrim (e.g. solid rgba scrim, zero blur) */
  backdropStyle?: React.CSSProperties;
  /** Render children directly without adding a scrim (used for full-screen LaunchIntro) */
  bare?: boolean;
  /** Optional stable overlay id */
  id?: string;
  children: ReactNode;
}

/**
 * AccessibleOverlay — unified portal wrapper for ALL modals, bottom sheets, pickers, and dialogs.
 *
 * Wrapping any future sheet or modal with `<AccessibleOverlay>` automatically provides:
 * 1. Portal rendering outside `#app-shell` onto `document.body` (`#overlay-portal-root`).
 * 2. Complete Android TalkBack isolation (`inert` + `aria-hidden="true"` on `#app-shell` and lower overlays).
 * 3. Android hardware Back button & edge-swipe dismissal via the shared History API stack.
 * 4. Escape key dismissal and clean focus save/restore without unexpectedly popping the keyboard.
 */
export function AccessibleOverlay({
  isOpen,
  onClose,
  onBack,
  role = 'dialog',
  ariaLabel,
  ariaLabelledBy,
  ariaDescribedBy,
  dismissible = true,
  closeOnBack = true,
  manageFocus = true,
  className = 'fixed inset-0 z-50 flex items-end justify-center',
  backdropStyle,
  bare = false,
  id: providedId,
  children,
}: AccessibleOverlayProps) {
  const reactId = useId();
  const overlayId = providedId ?? `overlay_${reactId}`;

  const wrapperRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const onBackRef = useRef(onBack);
  const dismissibleRef = useRef(dismissible);

  onCloseRef.current = onClose;
  onBackRef.current = onBack;
  dismissibleRef.current = dismissible;

  const topId = useSyncExternalStore(
    subscribeOverlayStack,
    getOverlayTopId,
    () => null
  );

  // Register/unregister in global stack when isOpen toggles
  useEffect(() => {
    if (!isOpen) return;

    if (manageFocus && typeof document !== 'undefined') {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }

    registerOverlay({
      id: overlayId,
      onClose: () => onCloseRef.current(),
      onBack: onBackRef.current ? () => onBackRef.current?.() ?? false : undefined,
      dismissible: dismissibleRef.current,
      closeOnBack,
    });

    return () => {
      unregisterOverlay(overlayId);
      if (manageFocus) {
        const prev = previousFocusRef.current;
        previousFocusRef.current = null;
        if (prev && typeof prev.focus === 'function') {
          window.requestAnimationFrame(() => {
            try {
              if (document.body.contains(prev)) prev.focus();
            } catch {
              // Safe fallback
            }
          });
        }
      }
    };
  }, [isOpen, overlayId, closeOnBack, manageFocus]);

  // Keep latest callback references synced inside the active stack entry
  useEffect(() => {
    if (!isOpen) return;
    updateOverlayCallbacks(
      overlayId,
      () => onCloseRef.current(),
      dismissible,
      onBack ? () => onBackRef.current?.() ?? false : undefined
    );
  }, [isOpen, overlayId, onClose, dismissible, onBack]);

  const isTopmost = isOpen && (topId === null || topId === overlayId);

  // Lightweight iOS-style left-edge swipe-back (activates strictly inside left 24px edge)
  const edgePointerIdRef = useRef<number | null>(null);
  const edgeCapturedRef = useRef(false);
  const edgeStartXRef = useRef(0);
  const edgeStartYRef = useRef(0);
  const edgeLastXRef = useRef(0);
  const edgeLastTimeRef = useRef(0);
  const edgeVelXRef = useRef(0);

  const getSwipeTarget = (): HTMLElement | null => {
    const root = wrapperRef.current;
    if (!root) return null;
    if (bare) {
      return root.firstElementChild instanceof HTMLElement ? root.firstElementChild : root;
    }
    return root.firstElementChild instanceof HTMLElement ? root.firstElementChild : root;
  };

  const resetEdgeTarget = (el: HTMLElement | null) => {
    if (!el) return;
    el.style.transition = 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = 'translate3d(0, 0, 0)';
    window.setTimeout(() => {
      if (el.style.transform === 'translate3d(0px, 0px, 0px)' || el.style.transform === 'translate3d(0, 0, 0)') {
        el.style.transform = '';
        el.style.transition = '';
      }
    }, 220);
  };

  const handleEdgePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isTopmost || !dismissible || !closeOnBack || bare) return;
    if (e.clientX > 24 || edgePointerIdRef.current !== null) return;
    const t = e.target as HTMLElement | null;
    if (
      t &&
      t.closest(
        'input[type="range"], input, textarea, select, [data-no-edge-swipe-back="true"]'
      )
    ) {
      return;
    }
    edgePointerIdRef.current = e.pointerId;
    edgeCapturedRef.current = false;
    edgeStartXRef.current = e.clientX;
    edgeStartYRef.current = e.clientY;
    edgeLastXRef.current = e.clientX;
    edgeLastTimeRef.current = e.timeStamp;
    edgeVelXRef.current = 0;
  };

  const handleEdgePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (edgePointerIdRef.current !== e.pointerId) return;
    const dx = e.clientX - edgeStartXRef.current;
    const dy = e.clientY - edgeStartYRef.current;
    const dt = e.timeStamp - edgeLastTimeRef.current;
    if (dt > 0) {
      edgeVelXRef.current = (e.clientX - edgeLastXRef.current) / dt;
      edgeLastXRef.current = e.clientX;
      edgeLastTimeRef.current = e.timeStamp;
    }

    if (!edgeCapturedRef.current) {
      if (dx > 12 && dx > Math.abs(dy) * 1.4) {
        edgeCapturedRef.current = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Safe fallback
        }
        const el = getSwipeTarget();
        if (el) el.style.transition = 'none';
      } else if (Math.abs(dy) > 14 && Math.abs(dy) >= dx) {
        edgePointerIdRef.current = null;
        return;
      } else {
        return;
      }
    }

    const clamped = Math.max(0, dx);
    const el = getSwipeTarget();
    if (el) {
      el.style.transform = `translate3d(${clamped}px, 0, 0)`;
    }
  };

  const handleEdgePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (edgePointerIdRef.current !== e.pointerId) return;
    edgePointerIdRef.current = null;
    const wasCaptured = edgeCapturedRef.current;
    edgeCapturedRef.current = false;

    if (wasCaptured) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Safe fallback
      }
    } else {
      return;
    }

    const dx = e.clientX - edgeStartXRef.current;
    const shouldBack = dx >= 65 || (dx >= 32 && edgeVelXRef.current > 0.45);
    const el = getSwipeTarget();

    if (shouldBack) {
      if (el) {
        el.style.transform = '';
        el.style.transition = '';
      }
      if (onBackRef.current && onBackRef.current()) {
        return;
      }
      onCloseRef.current();
      return;
    }

    resetEdgeTarget(el);
  };

  // Apply inert + aria-hidden to lower stacked overlays so TalkBack reads ONLY the topmost
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || !isOpen) return;
    const locked = !isTopmost;
    (el as HTMLElement & { inert?: boolean }).inert = locked;
    if (locked) {
      el.setAttribute('inert', '');
      el.setAttribute('aria-hidden', 'true');
    } else {
      el.removeAttribute('inert');
      el.removeAttribute('aria-hidden');
    }
  }, [isOpen, isTopmost]);

  // Move TalkBack/keyboard focus cleanly to dialog heading or container (NOT text inputs) when topmost
  useEffect(() => {
    if (!isOpen || !isTopmost || !manageFocus) return;
    const raf = window.requestAnimationFrame(() => {
      const container = wrapperRef.current;
      if (!container) return;
      const focusTarget =
        container.querySelector<HTMLElement>('[data-overlay-focus="true"]') ??
        (ariaLabelledBy ? document.getElementById(ariaLabelledBy) : null) ??
        container.querySelector<HTMLElement>(`[role="${role}"]`) ??
        container;
      if (focusTarget) {
        if (!focusTarget.hasAttribute('tabindex')) {
          focusTarget.setAttribute('tabindex', '-1');
        }
        focusTarget.style.outline = 'none';
        try {
          focusTarget.focus({ preventScroll: true });
        } catch {
          focusTarget.focus();
        }
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isOpen, isTopmost, manageFocus, ariaLabelledBy, role]);

  if (!isOpen || typeof document === 'undefined') return null;

  const portalRoot = getOverlayPortalRoot();
  const overlayDepth = getOverlayDepth(overlayId);
  const stackZIndex = 1000 + overlayDepth * 20;

  if (bare) {
    return createPortal(
      <div
        ref={wrapperRef}
        data-overlay-id={overlayId}
        data-overlay-depth={overlayDepth}
        className="fixed inset-0"
        style={{ zIndex: stackZIndex, opacity: 1 }}
      >
        {children}
      </div>,
      portalRoot
    );
  }

  return createPortal(
    <div
      ref={wrapperRef}
      data-overlay-id={overlayId}
      data-overlay-depth={overlayDepth}
      className={`${className} outline-none`}
      role={role}
      aria-modal="true"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      tabIndex={-1}
      style={{ ...backdropStyle, zIndex: stackZIndex, opacity: 1 }}
      onPointerDown={handleEdgePointerDown}
      onPointerMove={handleEdgePointerMove}
      onPointerUp={handleEdgePointerEnd}
      onPointerCancel={handleEdgePointerEnd}
      onClick={(e) => {
        if (dismissible && e.target === e.currentTarget) {
          onCloseRef.current();
        }
      }}
    >
      {children}
    </div>,
    portalRoot
  );
}
