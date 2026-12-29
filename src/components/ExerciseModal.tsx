import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Trash2, X } from 'lucide-react';
import { ANIMATION_TEMPLATE_OPTIONS } from '../data/exercises';
import { MUSCLE_ORDER, getDisplayMuscleGroup, getMuscleTheme } from '../data/muscleThemes';
import type { AnimationKey, Exercise, MuscleGroup, ThemeMode } from '../types/workout';
import { createId } from '../utils/date';
import { triggerHaptic } from '../utils/haptics';
import { ExerciseCartoon } from './ExerciseCartoon';

interface ExerciseModalProps {
  isOpen: boolean;
  editingExercise: Exercise | null;
  theme: ThemeMode;
  onClose: () => void;
  onSaveCustom: (exercise: Exercise) => void;
  onSaveBuiltInOverride: (exerciseId: string, gifUrl: string) => void;
  onDeleteCustom: (exerciseId: string) => void;
}

export function ExerciseModal({
  isOpen,
  editingExercise,
  theme,
  onClose,
  onSaveCustom,
  onSaveBuiltInOverride,
  onDeleteCustom,
}: ExerciseModalProps) {
  const isDark = theme === 'dark';
  const isBuiltInEdit = Boolean(editingExercise && !editingExercise.isCustom);

  const [name, setName] = useState('');
  const [aliasesText, setAliasesText] = useState('');
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup>('Chest');
  const [animationKey, setAnimationKey] = useState<AnimationKey>('bench_press');
  const [gifUrl, setGifUrl] = useState('');
  const [isBodyweight, setIsBodyweight] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingExercise) {
      setName(editingExercise.name);
      setAliasesText(editingExercise.aliases.join(', '));
      const displayGroup = getDisplayMuscleGroup(editingExercise);
      setMuscleGroup(displayGroup === 'Arms' ? 'Biceps' : displayGroup);
      setAnimationKey(editingExercise.animationKey);
      setGifUrl(editingExercise.gifUrl ?? '');
      setIsBodyweight(Boolean(editingExercise.isBodyweight));
    } else {
      setName('');
      setAliasesText('');
      setMuscleGroup('Chest');
      setAnimationKey('bench_press');
      setGifUrl('');
      setIsBodyweight(false);
    }
  }, [isOpen, editingExercise]);

  const mTheme = getMuscleTheme(muscleGroup);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic('done');
    if (isBuiltInEdit && editingExercise) {
      onSaveBuiltInOverride(editingExercise.id, gifUrl.trim());
      onClose();
      return;
    }

    const cleanName = name.trim();
    if (!cleanName) return;
    const aliases = aliasesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const ex: Exercise = {
      id: editingExercise?.id ?? `custom-${createId().slice(0, 8)}`,
      name: cleanName,
      muscleGroup,
      animationKey,
      aliases: aliases.length > 0 ? aliases : [cleanName.toLowerCase()],
      isBodyweight,
      defaultUnit: 'kg',
      gifUrl: gifUrl.trim() || undefined,
      isCustom: true,
    };
    onSaveCustom(ex);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={editingExercise ? 'Edit exercise' : 'Create custom exercise'}
        >
          <motion.div
            initial={{ y: '100%', scale: 0.96 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: '100%', scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="w-full max-w-lg rounded-t-[32px] sm:rounded-[32px] p-5 pb-safe max-h-[90dvh] overflow-y-auto space-y-4 surface-solid"
            style={{
              backgroundColor: 'var(--bg-surface-solid)',
              color: 'var(--text-primary)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">
                {isBuiltInEdit
                  ? `Customize ${editingExercise?.name}`
                  : editingExercise
                  ? 'Edit Custom Exercise'
                  : 'New Custom Exercise'}
              </h2>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="w-10 h-10 rounded-full surface-soft flex items-center justify-center"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            <div
              className="h-[136px] rounded-3xl p-2 flex items-center justify-center"
              style={{
                backgroundColor: isDark ? mTheme.softDark : mTheme.softLight,
                border: `1px solid ${isDark ? mTheme.borderDark : mTheme.borderLight}`,
              }}
            >
              <ExerciseCartoon
                animationKey={animationKey}
                muscleGroup={muscleGroup}
                gifUrl={gifUrl.trim() || undefined}
                alt="Preview"
                className="max-h-full max-w-[200px]"
              />
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {!isBuiltInEdit && (
                <>
                  <div>
                    <label
                      className="text-xs font-bold uppercase tracking-wide block mb-1"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Exercise Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Bulgarian Split Squat"
                      className="w-full h-[46px] rounded-2xl surface-soft px-3.5 font-semibold outline-none border"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    />
                  </div>

                  <div>
                    <label
                      className="text-xs font-bold uppercase tracking-wide block mb-1"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Muscle Group & Theme
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {MUSCLE_ORDER.map((mg) => {
                        const t = getMuscleTheme(mg);
                        const active = muscleGroup === mg;
                        return (
                          <motion.button
                            key={mg}
                            type="button"
                            whileTap={{ scale: 0.94 }}
                            onClick={() => setMuscleGroup(mg)}
                            className="px-3.5 min-h-[38px] rounded-full text-xs font-bold transition-colors"
                            style={
                              active
                                ? { background: t.gradient, color: '#FFFFFF' }
                                : { backgroundColor: 'var(--bg-surface-2)', color: 'var(--text-secondary)' }
                            }
                          >
                            {t.label}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      className="text-xs font-bold uppercase tracking-wide block mb-1"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Hindi / Hinglish Aliases (comma separated)
                    </label>
                    <input
                      type="text"
                      value={aliasesText}
                      onChange={(e) => setAliasesText(e.target.value)}
                      placeholder="e.g. split squat, स्प्लिट स्क्वाट, single leg"
                      className="w-full h-[46px] rounded-2xl surface-soft px-3.5 font-semibold outline-none border"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    />
                  </div>

                  <div>
                    <label
                      className="text-xs font-bold uppercase tracking-wide block mb-1"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Cartoon Animation Template
                    </label>
                    <select
                      value={animationKey}
                      onChange={(e) => setAnimationKey(e.target.value as AnimationKey)}
                      className="w-full h-[46px] rounded-2xl surface-soft px-3.5 font-bold outline-none border"
                      style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                    >
                      {ANIMATION_TEMPLATE_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <label className="flex items-center gap-2.5 cursor-pointer py-1">
                    <input
                      type="checkbox"
                      checked={isBodyweight}
                      onChange={(e) => setIsBodyweight(e.target.checked)}
                      className="w-5 h-5 accent-orange-500 rounded"
                    />
                    <span className="text-sm font-semibold">Bodyweight exercise (weight defaults to 0)</span>
                  </label>
                </>
              )}

              <div>
                <label
                  className="text-xs font-bold uppercase tracking-wide block mb-1"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Optional GIF / Image URL (falls back to cartoon SVG)
                </label>
                <input
                  type="url"
                  value={gifUrl}
                  onChange={(e) => setGifUrl(e.target.value)}
                  placeholder="https://example.com/exercise.gif"
                  className="w-full h-[46px] rounded-2xl surface-soft px-3.5 font-semibold outline-none border"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                {editingExercise?.isCustom && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={() => {
                      onDeleteCustom(editingExercise.id);
                      onClose();
                    }}
                    className="w-12 h-12 rounded-2xl bg-rose-500/12 text-rose-600 flex items-center justify-center shrink-0"
                    aria-label="Delete custom exercise"
                  >
                    <Trash2 className="w-5 h-5" />
                  </motion.button>
                )}
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.96 }}
                  className="flex-1 min-h-[50px] rounded-2xl text-white font-display text-[17px] font-bold flex items-center justify-center gap-2 shadow-md"
                  style={{ background: mTheme.gradient }}
                >
                  <Check className="w-5 h-5" strokeWidth={3} />
                  {isBuiltInEdit ? 'Save GIF / Preview' : editingExercise ? 'Save Changes' : 'Add Exercise'}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
