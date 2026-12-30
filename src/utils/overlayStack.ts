/**
 * Global OverlayStack + Android Hardware Back Button (History API) manager.
 *
 * - Tracks every open modal, sheet, picker, dialog, and full-screen overlay in order.
 * - Automatically locks `#app-shell` (inert + aria-hidden) whenever any overlay is open,
 *   and unlocks it cleanly when the stack empties.
 * - Synchronizes `window.history` without mutating the URL so Android Back button /
 *   edge-swipe closes ONLY the topmost overlay (supporting nested sheets safely).
 */

export interface OverlayRegistration {
  id: string;
  onClose: () => void;
  onBack?: () => boolean; // Return true if handled internally (e.g. Step 2 -> Step 1)
  dismissible: boolean;
  closeOnBack: boolean;
}

interface BackEntry {
  id: string;
  entryId: string;
  onClose: () => void;
  onBack?: () => boolean;
  dismissible: boolean;
  closedViaPop: boolean;
}

type Listener = () => void;

const PORTAL_ID = 'overlay-portal-root';

let initialized = false;
let seq = 0;
let stack: OverlayRegistration[] = [];
let backStack: BackEntry[] = [];
let trackedDepth = 0;
let ignoreNextPop = 0;
let reconcileScheduled = false;
let savedBodyOverflow: string | null = null;
const listeners = new Set<Listener>();

function emit(): void {
  syncAppShellLock();
  for (const fn of listeners) fn();
}

export function getOverlayPortalRoot(): HTMLElement {
  let root = document.getElementById(PORTAL_ID);
  if (!root) {
    root = document.createElement('div');
    root.id = PORTAL_ID;
    document.body.appendChild(root);
  }
  return root;
}

function setElementInert(el: HTMLElement | null, inert: boolean): void {
  if (!el) return;
  (el as HTMLElement & { inert?: boolean }).inert = inert;
  if (inert) {
    el.setAttribute('inert', '');
    el.setAttribute('aria-hidden', 'true');
  } else {
    el.removeAttribute('inert');
    el.removeAttribute('aria-hidden');
  }
}

function syncAppShellLock(): void {
  if (typeof document === 'undefined') return;
  const appShell = document.getElementById('app-shell');
  const shouldLock = stack.length > 0;
  setElementInert(appShell, shouldLock);
  document.documentElement.classList.toggle('overlay-is-open', shouldLock);

  if (shouldLock) {
    if (savedBodyOverflow === null) {
      savedBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
  } else if (savedBodyOverflow !== null) {
    document.body.style.overflow = savedBodyOverflow;
    savedBodyOverflow = null;
  }
}

function readCurrentHistoryDepth(): number {
  const s = window.history.state as { __overlayDepth?: unknown } | null;
  const n = Number(s?.__overlayDepth ?? 0);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function pushHistoryForEntry(entryId: string, depth: number): void {
  const baseState =
    window.history.state && typeof window.history.state === 'object'
      ? window.history.state
      : {};
  // Omit URL so GitHub Pages subpath & SW navigation are never altered.
  window.history.pushState(
    { ...baseState, __overlayDepth: depth, __overlayId: entryId },
    ''
  );
}

function scheduleHistoryReconcile(): void {
  if (reconcileScheduled) return;
  reconcileScheduled = true;
  queueMicrotask(() => {
    reconcileScheduled = false;
    const delta = trackedDepth - backStack.length;
    if (delta > 0) {
      trackedDepth -= delta;
      // history.go(-delta) fires a single popstate event regardless of delta
      ignoreNextPop += 1;
      try {
        window.history.go(-delta);
      } catch {
        ignoreNextPop = Math.max(0, ignoreNextPop - 1);
      }
    }
  });
}

function handlePopState(event: PopStateEvent): void {
  if (ignoreNextPop > 0) {
    ignoreNextPop -= 1;
    return;
  }

  const state = event.state as { __overlayDepth?: unknown } | null;
  const targetDepthRaw = Number(state?.__overlayDepth ?? 0);
  const targetDepth = Number.isFinite(targetDepthRaw) && targetDepthRaw >= 0 ? targetDepthRaw : 0;
  trackedDepth = targetDepth;

  while (backStack.length > targetDepth) {
    const top = backStack[backStack.length - 1];
    if (!top.dismissible) {
      // Non-dismissible overlay mid-action: keep open safely
      trackedDepth = backStack.length;
      pushHistoryForEntry(top.entryId, trackedDepth);
      break;
    }

    if (top.onBack && top.onBack()) {
      // Handled internally (e.g., Step 2 -> Step 1 in multi-step dialog)
      trackedDepth = backStack.length;
      pushHistoryForEntry(top.entryId, trackedDepth);
      break;
    }

    backStack.pop();
    top.closedViaPop = true;
    top.onClose();
  }
}

function handleGlobalKeyDown(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || stack.length === 0) return;
  const top = stack[stack.length - 1];
  if (!top.dismissible) return;
  if (top.onBack && top.onBack()) {
    event.stopPropagation();
    return;
  }
  event.stopPropagation();
  top.onClose();
}

export function initOverlayStack(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  getOverlayPortalRoot();

  // Normalize any stale __overlayDepth left behind on cold page reload
  if (readCurrentHistoryDepth() > 0 && stack.length === 0) {
    const baseState =
      window.history.state && typeof window.history.state === 'object'
        ? window.history.state
        : {};
    window.history.replaceState(
      { ...baseState, __overlayDepth: 0, __overlayId: undefined },
      ''
    );
  }
  trackedDepth = 0;

  window.addEventListener('popstate', handlePopState);
  window.addEventListener('keydown', handleGlobalKeyDown);
}

export function subscribeOverlayStack(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getOverlayTopId(): string | null {
  return stack.length > 0 ? stack[stack.length - 1].id : null;
}

export function getOverlayStackLength(): number {
  return stack.length;
}

export function getOverlayDepth(id: string): number {
  const idx = stack.findIndex((item) => item.id === id);
  return idx >= 0 ? idx : stack.length;
}

export function registerOverlay(reg: OverlayRegistration): void {
  initOverlayStack();
  const existingIdx = stack.findIndex((item) => item.id === reg.id);
  if (existingIdx >= 0) {
    // Update callbacks in-place without re-pushing history
    stack = stack.map((item) => (item.id === reg.id ? reg : item));
    const backItem = backStack.find((b) => b.id === reg.id);
    if (backItem) {
      backItem.onClose = reg.onClose;
      backItem.onBack = reg.onBack;
      backItem.dismissible = reg.dismissible;
    }
    emit();
    return;
  }

  stack = [...stack, reg];

  if (reg.closeOnBack) {
    const entryId = `ov_${++seq}`;
    backStack.push({
      id: reg.id,
      entryId,
      onClose: reg.onClose,
      onBack: reg.onBack,
      dismissible: reg.dismissible,
      closedViaPop: false,
    });
    const nextDepth = backStack.length;
    if (nextDepth > trackedDepth) {
      trackedDepth = nextDepth;
      pushHistoryForEntry(entryId, nextDepth);
    }
  }

  emit();
}

export function updateOverlayCallbacks(
  id: string,
  onClose: () => void,
  dismissible: boolean,
  onBack?: () => boolean
): void {
  const existing = stack.find((item) => item.id === id);
  if (!existing) return;
  existing.onClose = onClose;
  existing.dismissible = dismissible;
  existing.onBack = onBack;

  const backItem = backStack.find((b) => b.id === id);
  if (backItem) {
    backItem.onClose = onClose;
    backItem.dismissible = dismissible;
    backItem.onBack = onBack;
  }
}

export function unregisterOverlay(id: string): void {
  const existed = stack.some((item) => item.id === id);
  if (!existed) return;

  stack = stack.filter((item) => item.id !== id);

  const bIdx = backStack.findIndex((b) => b.id === id);
  if (bIdx >= 0) {
    const [removed] = backStack.splice(bIdx, 1);
    if (!removed.closedViaPop) {
      scheduleHistoryReconcile();
    }
  }

  emit();
}

/**
 * Registers a non-overlay in-tab sub-view (e.g. Guide result / Saved detail) on the SAME
 * History API `backStack` so hardware Back & OS edge-swipe step back cleanly without closing the app.
 */
export function registerBackHandler(id: string, onBack: () => void): void {
  initOverlayStack();
  const existing = backStack.find((b) => b.id === id);
  if (existing) {
    existing.onClose = onBack;
    return;
  }

  const entryId = `bk_${++seq}`;
  backStack.push({
    id,
    entryId,
    onClose: onBack,
    dismissible: true,
    closedViaPop: false,
  });
  const nextDepth = backStack.length;
  if (nextDepth > trackedDepth) {
    trackedDepth = nextDepth;
    pushHistoryForEntry(entryId, nextDepth);
  }
}

export function unregisterBackHandler(id: string): void {
  const bIdx = backStack.findIndex((b) => b.id === id);
  if (bIdx < 0) return;
  const [removed] = backStack.splice(bIdx, 1);
  if (!removed.closedViaPop) {
    scheduleHistoryReconcile();
  }
}
