import { CheckCircle2, Pencil, Trophy, Undo2, AlertTriangle, Info, X } from 'lucide-react';
import type { ToastData } from '../types/workout';

interface ToastProps {
  toast: ToastData | null;
  onUndo?: (logId: string) => void;
  onEdit?: (logId: string) => void;
  onDismiss: () => void;
}

export function Toast({ toast, onUndo, onEdit, onDismiss }: ToastProps) {
  if (!toast) return null;

  const palette = {
    success: {
      bg: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
      Icon: CheckCircle2,
    },
    info: {
      bg: 'linear-gradient(135deg, #2563EB 0%, #38BDF8 100%)',
      Icon: Info,
    },
    warning: {
      bg: 'linear-gradient(135deg, #D97706 0%, #F59E0B 100%)',
      Icon: AlertTriangle,
    },
    error: {
      bg: 'linear-gradient(135deg, #DC2626 0%, #F43F5E 100%)',
      Icon: AlertTriangle,
    },
  }[toast.tone];

  const Icon = toast.isPR ? Trophy : palette.Icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-1/2 z-50 w-[calc(100%-24px)] max-w-md animate-toast-in"
      style={{
        bottom: 'calc(84px + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <div
        className="rounded-3xl p-3.5 text-white shadow-2xl flex flex-col gap-2.5"
        style={{ background: toast.isPR ? 'linear-gradient(135deg, #EA580C 0%, #F59E0B 100%)' : palette.bg }}
      >
        <div className="flex items-start gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-white/20 flex items-center justify-center shrink-0 mt-0.5">
            <Icon className="w-5 h-5" strokeWidth={2.5} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display text-[15px] font-bold leading-snug">
              {toast.isPR ? `NEW PR! ${toast.title}` : toast.title}
            </p>
            {toast.subtitle && (
              <p className="text-[13px] font-medium text-white/90 leading-snug">
                {toast.subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onDismiss}
            className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center shrink-0 active:scale-90 transition-transform"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {(toast.canUndo || toast.canEdit) && toast.logId && (
          <div className="flex items-center gap-2 pl-11">
            {toast.canUndo && onUndo && (
              <button
                type="button"
                id="toast-undo-btn"
                onClick={() => onUndo(toast.logId!)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] rounded-full bg-white/25 hover:bg-white/35 text-xs font-extrabold tracking-wide active:scale-95 transition-transform"
              >
                <Undo2 className="w-3.5 h-3.5" /> Undo
              </button>
            )}
            {toast.canEdit && onEdit && (
              <button
                type="button"
                id="toast-edit-btn"
                onClick={() => onEdit(toast.logId!)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] rounded-full bg-white text-slate-900 text-xs font-extrabold tracking-wide active:scale-95 transition-transform"
              >
                <Pencil className="w-3.5 h-3.5" /> Edit
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
