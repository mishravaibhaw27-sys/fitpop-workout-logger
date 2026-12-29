import { AnimatePresence, motion } from 'framer-motion';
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
      <motion.path
        d="M5 13l4 4L19 7"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.34, ease: 'easeOut', delay: 0.06 }}
      />
    </svg>
  );
}

export function Toast({ toast, onUndo, onEdit, onDismiss }: ToastProps) {
  return (
    <div
      aria-live="polite"
      className="fixed top-0 inset-x-0 z-[60] pt-safe px-3 pointer-events-none flex justify-center"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={{ opacity: 0, y: -42, scale: 0.72 }}
            animate={{ opacity: 1, y: 10, scale: 1 }}
            exit={{ opacity: 0, y: -32, scale: 0.82 }}
            transition={{ type: 'spring', stiffness: 480, damping: 26 }}
            className="pointer-events-auto w-full max-w-md rounded-[28px] px-3.5 pt-2.5 pb-3 text-white shadow-2xl border border-white/15 overflow-hidden relative"
            style={{
              background: toast.isPR
                ? 'linear-gradient(135deg, #D97706 0%, #F59E0B 50%, #FF6B4A 100%)'
                : toast.tone === 'success'
                ? '#181A20'
                : toast.tone === 'error'
                ? '#DC2626'
                : toast.tone === 'warning'
                ? '#D97706'
                : '#2563EB',
            }}
          >
            {toast.isPR && (
              <div className="absolute inset-y-0 w-16 bg-white/30 pointer-events-none animate-pr-ribbon" />
            )}

            <div className="relative flex items-center gap-2.5">
              <motion.div
                initial={{ scale: 0.5, rotate: -25 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 520, damping: 20 }}
                className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: toast.isPR
                    ? 'rgba(255,255,255,0.24)'
                    : toast.tone === 'success'
                    ? '#10B981'
                    : 'rgba(255,255,255,0.2)',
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
              </motion.div>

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
                  <motion.button
                    type="button"
                    id="toast-undo-btn"
                    whileTap={{ scale: 0.88 }}
                    onClick={() => {
                      triggerHaptic('tap');
                      onUndo(toast.logId!);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 h-8 rounded-full bg-white/18 hover:bg-white/28 text-[11.5px] font-bold"
                  >
                    <Undo2 className="w-3.5 h-3.5" /> Undo
                  </motion.button>
                )}
                {toast.canEdit && toast.logId && onEdit && (
                  <motion.button
                    type="button"
                    id="toast-edit-btn"
                    whileTap={{ scale: 0.88 }}
                    onClick={() => {
                      triggerHaptic('tap');
                      onEdit(toast.logId!);
                    }}
                    className="w-8 h-8 rounded-full bg-white text-slate-900 flex items-center justify-center"
                    aria-label="Edit set"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </motion.button>
                )}
                <button
                  type="button"
                  onClick={onDismiss}
                  className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center"
                  aria-label="Dismiss notification"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Smooth GPU-only draining timer bar */}
            <div className="absolute bottom-0 inset-x-0 h-[3px] bg-white/15 overflow-hidden">
              <div className="h-full bg-white/75 animate-progress-drain" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
