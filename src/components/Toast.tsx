import { memo } from 'react';
import { AlertTriangle, Info, Pencil, Trophy, Undo2, X } from 'lucide-react';
import type { ToastData } from '../types/workout';
import { triggerHaptic } from '../utils/haptics';

interface ToastProps {
  toast: ToastData | null;
  onUndo?: (logId: string) => void;
  onEdit?: (logId: string) => void;
  onDismiss: () => void;
}

function AnimatedCheck() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
      <path
        d="M5 13l4 4L19 7"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-check-draw"
      />
    </svg>
  );
}

export const Toast = memo(function Toast({ toast, onUndo, onEdit, onDismiss }: ToastProps) {
  if (!toast) return null;

  const isDarkDoc =
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark');

  const bg = toast.isPR
    ? '#B45309'
    : toast.tone === 'error'
    ? '#DC2626'
    : toast.tone === 'warning'
    ? '#B45309'
    : toast.tone === 'info'
    ? isDarkDoc
      ? '#1F2937'
      : '#111827'
    : isDarkDoc
    ? '#1F2937'
    : '#111827';

  return (
    <div
      aria-live="polite"
      className="fixed inset-x-0 z-[60] px-3 pointer-events-none flex justify-center"
      style={{ top: 'calc(env(safe-area-inset-top, 0px) + 10px)' }}
    >
      <div
        key={toast.id}
        role="status"
        className="pointer-events-auto max-w-[390px] w-fit min-w-[240px] rounded-full pl-2 pr-2.5 py-2 text-white overflow-hidden relative animate-modal-pop"
        style={{
          backgroundColor: bg,
          border: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 10px 28px rgba(0, 0, 0, 0.24)',
        }}
      >
        <div className="relative flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
            style={{
              backgroundColor: toast.isPR
                ? '#F59E0B'
                : toast.tone === 'success'
                ? '#10B981'
                : toast.tone === 'info'
                ? '#3B82F6'
                : 'rgba(255,255,255,0.2)',
            }}
          >
            {toast.isPR ? (
              <Trophy className="w-4 h-4 animate-trophy-swing" strokeWidth={2.5} />
            ) : toast.tone === 'success' ? (
              <AnimatedCheck />
            ) : toast.tone === 'info' ? (
              <Info className="w-4 h-4" />
            ) : (
              <AlertTriangle className="w-4 h-4" />
            )}
          </div>

          <div className="flex-1 min-w-0 pr-1">
            <p className="font-display text-[13.5px] font-semibold leading-tight truncate">
              {toast.isPR ? `NEW PR! ${toast.title}` : toast.title}
            </p>
            {toast.subtitle && (
              <p className="text-[11px] font-medium text-white/75 leading-tight truncate mt-0.5">
                {toast.subtitle}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {toast.canUndo && toast.logId && onUndo && (
              <button
                type="button"
                id="toast-undo-btn"
                onClick={() => {
                  triggerHaptic('tap');
                  onUndo(toast.logId!);
                }}
                className="inline-flex items-center gap-1 px-2.5 h-7 rounded-full bg-white/18 text-[11px] font-bold tap-bounce"
              >
                <Undo2 className="w-3 h-3" /> Undo
              </button>
            )}
            {toast.canEdit && toast.logId && onEdit && (
              <button
                type="button"
                id="toast-edit-btn"
                onClick={() => {
                  triggerHaptic('tap');
                  onEdit(toast.logId!);
                }}
                className="w-7 h-7 rounded-full bg-white text-slate-900 flex items-center justify-center tap-bounce"
                aria-label="Edit set"
              >
                <Pencil className="w-3 h-3" />
              </button>
            )}
            <button
              type="button"
              onClick={onDismiss}
              className="w-7 h-7 rounded-full flex items-center justify-center text-white/75 tap-bounce"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});
