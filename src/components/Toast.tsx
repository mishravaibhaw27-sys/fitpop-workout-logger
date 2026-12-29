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
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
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

  const bg = toast.isPR
    ? '#D97706'
    : toast.tone === 'success'
    ? '#111827'
    : toast.tone === 'error'
    ? '#DC2626'
    : toast.tone === 'warning'
    ? '#D97706'
    : '#2563EB';

  return (
    <div
      aria-live="polite"
      className="fixed top-0 inset-x-0 z-[60] pt-safe px-3 pointer-events-none flex justify-center"
    >
      <div
        key={toast.id}
        role="status"
        className="pointer-events-auto w-full max-w-md rounded-[22px] px-3.5 pt-2.5 pb-3 text-white shadow-lg border border-white/10 overflow-hidden relative animate-modal-pop mt-2.5"
        style={{ backgroundColor: bg }}
      >
        <div className="relative flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
            style={{
              backgroundColor: toast.isPR
                ? '#F59E0B'
                : toast.tone === 'success'
                ? '#10B981'
                : 'rgba(255,255,255,0.18)',
            }}
          >
            {toast.isPR ? (
              <Trophy className="w-4.5 h-4.5 animate-trophy-swing" strokeWidth={2.5} />
            ) : toast.tone === 'success' ? (
              <AnimatedCheck />
            ) : toast.tone === 'info' ? (
              <Info className="w-4.5 h-4.5" />
            ) : (
              <AlertTriangle className="w-4.5 h-4.5" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <p className="font-display text-[14.5px] font-bold leading-snug truncate">
              {toast.isPR ? `NEW PR! ${toast.title}` : toast.title}
            </p>
            {toast.subtitle && (
              <p className="text-[12px] font-medium text-white/80 leading-snug truncate">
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
                className="inline-flex items-center gap-1 px-2.5 h-8 rounded-full bg-white/20 text-[11.5px] font-bold tap-bounce"
              >
                <Undo2 className="w-3.5 h-3.5" /> Undo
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
                className="w-8 h-8 rounded-full bg-white text-slate-900 flex items-center justify-center tap-bounce"
                aria-label="Edit set"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onDismiss}
              className="w-7 h-7 rounded-full flex items-center justify-center tap-bounce"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="absolute bottom-0 inset-x-0 h-[3px] bg-white/15 overflow-hidden">
          <div className="h-full bg-white/80 animate-progress-drain" />
        </div>
      </div>
    </div>
  );
});
