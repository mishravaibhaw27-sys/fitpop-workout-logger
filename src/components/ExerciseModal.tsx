import { useEffect, useState } from 'react';
import { Check, Trash2, X } from 'lucide-react';
import { ANIMATION_TEMPLATE_OPTIONS } from '../data/exercises';
import { MUSCLE_ORDER, getMuscleTheme } from '../data/muscleThemes';
import type { AnimationKey, Exercise, MuscleGroup, ThemeMode } from '../types/workout';
import { createId } from '../utils/date';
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
      setMuscleGroup(editingExercise.muscleGroup);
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

  if (!isOpen) return null;

  const mTheme = getMuscleTheme(muscleGroup);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center animate-backdrop-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={editingExercise ? 'Edit exercise' : 'Create custom exercise'}
    >
      <div
        className="w-full max-w-lg rounded-t-[32px] sm:rounded-[32px] p-5 pb-safe max-h-[90dvh] overflow-y-auto space-y-4 animate-modal-pop"
        style={{
          backgroundColor: 'var(--bg-surface)',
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
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full surface-soft flex items-center justify-center active:scale-90"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Animation / GIF Preview */}
        <div
          className="h-[132px] rounded-3xl p-2 flex items-center justify-center"
          style={{
            backgroundColor: isDark ? mTheme.softDark : mTheme.softLight,
            border: `1.5px solid ${isDark ? mTheme.borderDark : mTheme.borderLight}`,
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
                <label className="text-xs font-extrabold uppercase tracking-wide block mb-1" style={{ color: 'var(--text-muted)' }}>
                  Exercise Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Bulgarian Split Squat"
                  className="w-full h-[46px] rounded-2xl surface-soft px-3.5 font-bold outline-none border"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
              </div>

              <div>
                <label className="text-xs font-extrabold uppercase tracking-wide block mb-1" style={{ color: 'var(--text-muted)' }}>
                  Muscle Group & Theme
                </label>
                <div className="flex flex-wrap gap-2">
                  {MUSCLE_ORDER.map((mg) => {
                    const t = getMuscleTheme(mg);
                    const active = muscleGroup === mg;
                    return (
                      <button
                        key={mg}
                        type="button"
                        onClick={() => setMuscleGroup(mg)}
                        className="px-3.5 min-h-[38px] rounded-full text-xs font-extrabold transition-all"
                        style={
                          active
                            ? { background: t.gradient, color: '#FFFFFF' }
                            : { backgroundColor: 'var(--bg-surface-2)', color: 'var(--text-secondary)' }
                        }
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-extrabold uppercase tracking-wide block mb-1" style={{ color: 'var(--text-muted)' }}>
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
                <label className="text-xs font-extrabold uppercase tracking-wide block mb-1" style={{ color: 'var(--text-muted)' }}>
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
                <span className="text-sm font-bold">Bodyweight exercise (weight defaults to 0)</span>
              </label>
            </>
          )}

          <div>
            <label className="text-xs font-extrabold uppercase tracking-wide block mb-1" style={{ color: 'var(--text-muted)' }}>
              Optional GIF / Image URL (auto-falls back to cartoon SVG)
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
              <button
                type="button"
                onClick={() => {
                  onDeleteCustom(editingExercise.id);
                  onClose();
                }}
                className="w-12 h-12 rounded-2xl bg-rose-500/12 text-rose-600 flex items-center justify-center shrink-0 active:scale-90"
                aria-label="Delete custom exercise"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}
            <button
              type="submit"
              className="flex-1 min-h-[50px] rounded-2xl text-white font-display text-[17px] font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
              style={{ background: mTheme.gradient }}
            >
              <Check className="w-5 h-5" strokeWidth={3} />
              {isBuiltInEdit ? 'Save GIF / Preview' : editingExercise ? 'Save Changes' : 'Add Exercise'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
