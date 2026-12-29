import {
  useEffect,
  useId,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import {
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

  if (bare) {
    return createPortal(
      <div
        ref={wrapperRef}
        data-overlay-id={overlayId}
        className="fixed inset-0 z-[100]"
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
      className={`${className} outline-none`}
      role={role}
      aria-modal="true"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      tabIndex={-1}
      style={backdropStyle}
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
