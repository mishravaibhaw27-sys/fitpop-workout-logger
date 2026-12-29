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
        transition={{ duration: 0.36, ease: 'easeOut', delay: 0.08 }}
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
            initial={{ opacity: 0, y: -36, scale: 0.78 }}
            animate={{ opacity: 1, y: 10, scale: 1 }}
            exit={{ opacity: 0, y: -28, scale: 0.85 }}
            transition={{ type: 'spring', stiffness: 440, damping: 30 }}
            className="pointer-events-auto w-full max-w-md rounded-[28px] px-3.5 py-2.5 text-white shadow-2xl border border-white/15 overflow-hidden relative"
            style={{
              background: toast.isPR
                ? 'linear-gradient(135deg, #D97706 0%, #F59E0B 50%, #FF6B4A 100%)'
                : toast.tone === 'success'
                ? 'rgba(20, 22, 28, 0.94)'
                : toast.tone === 'error'
                ? 'rgba(220, 38, 38, 0.95)'
                : toast.tone === 'warning'
                ? 'rgba(217, 119, 6, 0.95)'
                : 'rgba(37, 99, 235, 0.95)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
            }}
          >
            {toast.isPR && (
              <motion.div
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: [0, 0.45, 0], scale: [0.8, 1.5, 1.8] }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
                className="absolute inset-0 bg-gradient-to-r from-yellow-200/40 via-white/40 to-transparent pointer-events-none"
              />
            )}

            <div className="relative flex items-center gap-2.5">
              <div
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
                  <Trophy className="w-4.5 h-4.5" strokeWidth={2.5} />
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
                  <motion.button
                    type="button"
                    id="toast-undo-btn"
                    whileTap={{ scale: 0.9 }}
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
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      triggerHaptic('tap');
                      onEdit(toast.logId!);
                    }}
                    className="w-8 h-8 rounded-full bg-white/90 text-slate-900 flex items-center justify-center"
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
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
