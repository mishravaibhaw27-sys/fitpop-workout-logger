import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  ClipboardCopy,
  Download,
  FileSpreadsheet,
  Layers,
  Moon,
  RefreshCw,
  Scale,
  ShieldCheck,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  BackupPayload,
  BodyProfile,
  Exercise,
  SavedWorkoutGuide,
  ThemeMode,
  WeeklyRoutine,
  WorkoutLog,
  WorkoutSession,
} from '../types/workout';
import {
  buildBackupPayload,
  buildBackupPreview,
  encodeTransferCode,
  exportLogsToCSV,
  parseBackupInput,
  triggerFileDownload,
  type BackupPreview,
} from '../utils/backup';
import { daysSince, formatFriendlyDate, getTodayStr } from '../utils/date';
import type { PersistedState } from '../utils/storage';
import { AccessibleOverlay } from './AccessibleOverlay';
import { BodyProfilePanel } from './BodyProfilePanel';

interface BackupTabProps {
  state: PersistedState;
  workoutSessions: WorkoutSession[];
  savedWorkoutGuides: SavedWorkoutGuide[];
  weeklyRoutines?: WeeklyRoutine[];
  activeWeeklyRoutineId?: string | null;
  bodyProfile: BodyProfile;
  initialSubTab?: 'profile' | 'backup';
  allExercises: Exercise[];
  theme: ThemeMode;
  showReminder: boolean;
  userName: string | null;
  voiceLang: 'hi-IN' | 'en-IN';
  soundEnabled: boolean;
  onToggleTheme: () => void;
  onToggleVoiceLang: () => void;
  onToggleSound: () => void;
  onChangeName: (nextName: string) => void;
  onSaveBodyProfile: (next: BodyProfile) => void;
  onDismissReminder: () => void;
  onMarkBackupDone: () => void;
  onRestoreMerge: (payload: BackupPayload) => void;
  onRestoreReplace: (payload: BackupPayload) => void;
  onResetAll: () => void;
  onNotify: (title: string, subtitle: string, tone: 'success' | 'info' | 'warning' | 'error') => void;
}

export function BackupTab({
  state,
  workoutSessions,
  savedWorkoutGuides,
  weeklyRoutines = [],
  activeWeeklyRoutineId = null,
  bodyProfile,
  initialSubTab = 'backup',
  allExercises,
  theme,
  showReminder,
  userName,
  voiceLang,
  soundEnabled,
  onToggleTheme,
  onToggleVoiceLang,
  onToggleSound,
  onChangeName,
  onSaveBodyProfile,
  onDismissReminder,
  onMarkBackupDone,
  onRestoreMerge,
  onRestoreReplace,
  onResetAll,
  onNotify,
}: BackupTabProps) {
  const isDark = theme === 'dark';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [subTab, setSubTab] = useState<'profile' | 'backup'>(initialSubTab);
  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [copiedFlag, setCopiedFlag] = useState(false);
  const [pasteInput, setPasteInput] = useState('');
  const [preview, setPreview] = useState<BackupPreview | null>(null);
  const [previewSource, setPreviewSource] = useState<'paste' | 'file' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(userName ?? '');

  const exMap = new Map(allExercises.map((e) => [e.id, e]));
  const lastBackupDays = daysSince(state.settings.lastBackupAt);
  const trackedExercises = new Set(state.logs.map((l: WorkoutLog) => l.exerciseId)).size;

  const allDates = [
    ...state.logs.map((l) => l.date),
    ...workoutSessions.map((s) => s.date),
  ]
    .filter(Boolean)
    .sort();
  const dataDateRange =
    allDates.length === 0
      ? 'No entries yet'
      : allDates.length === 1
      ? allDates[0]
      : `${allDates[0]} → ${allDates[allDates.length - 1]}`;

  const lastThreeEntries = [...state.logs]
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, 3);

  const handleCopyAll = async () => {
    setErrorMsg(null);
    const code = encodeTransferCode(
      state,
      workoutSessions,
      savedWorkoutGuides,
      weeklyRoutines,
      activeWeeklyRoutineId,
      bodyProfile
    );
    setGeneratedCode(code);
    try {
      await navigator.clipboard.writeText(code);
      setCopiedFlag(true);
      onMarkBackupDone();
      onNotify(
        `Copied ${state.logs.length} logs & ${workoutSessions.length} sessions`,
        'Paste in WhatsApp or Notes to move phones!',
        'success'
      );
      setTimeout(() => setCopiedFlag(false), 3000);
    } catch {
      onMarkBackupDone();
      onNotify('Transfer code ready below', 'Long-press the code box to copy.', 'info');
    }
  };

  const handlePreviewPaste = () => {
    setErrorMsg(null);
    const { payload, error } = parseBackupInput(pasteInput);
    if (error || !payload) {
      setPreview(null);
      setErrorMsg(error ?? 'Invalid backup code.');
      return;
    }
    setPreview(buildBackupPreview(payload, state.logs, workoutSessions));
    setPreviewSource('paste');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      const { payload, error } = parseBackupInput(content);
      if (error || !payload) {
        setPreview(null);
        setErrorMsg(error ?? 'Selected file is not a valid Grow Day By Day backup.');
        return;
      }
      setPreview(buildBackupPreview(payload, state.logs, workoutSessions));
      setPreviewSource('file');
    };
    reader.onerror = () => {
      setErrorMsg('Could not read the selected file. Please try again.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDownloadJson = () => {
    const payload = buildBackupPayload(
      state,
      workoutSessions,
      savedWorkoutGuides,
      weeklyRoutines,
      activeWeeklyRoutineId,
      bodyProfile
    );
    const filename = `grow-day-by-day-backup-${getTodayStr()}.json`;
    triggerFileDownload(filename, JSON.stringify(payload, null, 2), 'application/json');
    onMarkBackupDone();
    onNotify('Backup file downloaded', filename, 'success');
  };

  const handleDownloadCsv = () => {
    const csv = exportLogsToCSV(state.logs, allExercises);
    const filename = `grow-day-by-day-logs-${getTodayStr()}.csv`;
    triggerFileDownload(filename, csv, 'text/csv;charset=utf-8');
    onNotify('Spreadsheet exported', filename, 'success');
  };

  const confirmMerge = () => {
    if (!preview) return;
    onRestoreMerge(preview.payload);
    setPreview(null);
    setPreviewSource(null);
    setPasteInput('');
    onNotify(
      `Merged ${preview.newLogsCount} logs & ${preview.newSessionsCount} sessions`,
      preview.duplicateLogsCount + preview.duplicateSessionsCount > 0
        ? `Skipped ${preview.duplicateLogsCount + preview.duplicateSessionsCount} duplicates.`
        : 'All data merged cleanly!',
      'success'
    );
  };

  const confirmReplace = () => {
    if (!preview) return;
    onRestoreReplace(preview.payload);
    setPreview(null);
    setPreviewSource(null);
    setPasteInput('');
    onNotify(
      `Restored ${preview.logCount} logs & ${preview.sessionCount} sessions`,
      'Device data now matches your backup.',
      'success'
    );
  };

  return (
    <div className="pb-island-nav">
      {/* Solid Crisp Header */}
      <header className="sticky top-0 z-30 glass-header pt-safe px-4 pb-3">
        <div className="max-w-lg mx-auto pt-2.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="font-display text-[24px] font-bold leading-none flex items-center gap-2">
                {subTab === 'profile' ? (
                  <Scale className="w-6 h-6" style={{ color: '#E5484D' }} />
                ) : (
                  <ShieldCheck className="w-6 h-6 text-emerald-500" />
                )}
                {subTab === 'profile' ? 'Body Profile' : 'Backup & Transfer'}
              </h1>
              <p className="text-[12.5px] font-medium mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {subTab === 'profile'
                  ? 'Weight & height for realistic calorie burn estimates'
                  : 'Move all logs & sessions between phones in 1 minute'}
              </p>
            </div>
            <button
              type="button"
              id="backup-theme-toggle-btn"
              onClick={() => {
                onToggleTheme();
              }}
              className="h-10 px-3.5 rounded-full surface-soft flex items-center gap-1.5 text-xs font-bold shrink-0 tap-bounce"
              style={{ color: isDark ? '#F59E0B' : '#475569' }}
              aria-label={isDark ? 'Switch to Light mode' : 'Switch to Dark mode'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1 surface-soft p-1 rounded-full" role="tablist" aria-label="Settings sections">
            <button
              id="settings-subtab-profile"
              type="button"
              role="tab"
              aria-selected={subTab === 'profile'}
              onClick={() => setSubTab('profile')}
              className={`h-[34px] rounded-full text-[13px] font-semibold tap-bounce ${
                subTab === 'profile' ? 'shadow-sm' : ''
              }`}
              style={
                subTab === 'profile'
                  ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              Body Profile
            </button>
            <button
              id="settings-subtab-backup"
              type="button"
              role="tab"
              aria-selected={subTab === 'backup'}
              onClick={() => setSubTab('backup')}
              className={`h-[34px] rounded-full text-[13px] font-semibold tap-bounce ${
                subTab === 'backup' ? 'shadow-sm' : ''
              }`}
              style={
                subTab === 'backup'
                  ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              Backup
            </button>
          </div>
        </div>
      </header>

      <main className="px-4 pt-3.5 max-w-lg mx-auto space-y-4">
        {subTab === 'profile' ? (
          <BodyProfilePanel
            profile={bodyProfile}
            theme={theme}
            onSave={(next) => {
              onSaveBodyProfile(next);
              if (next.weightKg !== null) {
                onNotify('Body profile saved', 'Calorie estimates updated.', 'success');
              } else {
                onNotify('Body profile cleared', 'Using 70 kg average reference.', 'info');
              }
            }}
          />
        ) : (
        <>
        {/* Quiet Preferences: Change Name & Voice Language */}
        <section className="surface-card rounded-[26px] px-4 py-2 divide-y" style={{ borderColor: 'var(--border)' }}>
          <div className="py-2.5 flex items-center justify-between gap-3">
            {editingName ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const cleaned = nameDraft.trim();
                  if (!cleaned) return;
                  onChangeName(cleaned);
                  setEditingName(false);
                  onNotify('Name updated', `Hello, ${cleaned}`, 'success');
                }}
                className="flex items-center gap-2 flex-1"
              >
                <input
                  id="backup-name-input"
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  maxLength={40}
                  placeholder="Your name"
                  className="flex-1 h-9 rounded-xl surface-soft px-3 font-medium outline-none"
                  style={{ fontSize: '16px', color: 'var(--text-primary)' }}
                />
                <button
                  type="submit"
                  id="backup-name-save-btn"
                  className="px-3.5 h-9 rounded-full text-xs font-semibold text-white tap-bounce"
                  style={{ backgroundColor: '#E5484D' }}
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditingName(false)}
                  className="w-8 h-8 rounded-full surface-soft flex items-center justify-center tap-bounce"
                  aria-label="Cancel name edit"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold truncate">
                    {userName || 'No name set'}
                  </p>
                  <p className="text-[11.5px]" style={{ color: 'var(--text-secondary)' }}>
                    Shown on launch greeting
                  </p>
                </div>
                <button
                  type="button"
                  id="backup-change-name-btn"
                  onClick={() => {
                    setNameDraft(userName ?? '');
                    setEditingName(true);
                    window.requestAnimationFrame(() => {
                      document.getElementById('backup-name-input')?.focus();
                    });
                  }}
                  className="px-3 h-8 rounded-full surface-soft text-[12px] font-semibold shrink-0 tap-bounce"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Change Name
                </button>
              </>
            )}
          </div>

          <div className="py-2.5 flex items-center justify-between gap-3">
            <div>
              <p className="text-[13px] font-semibold">Voice Language</p>
              <p className="text-[11.5px]" style={{ color: 'var(--text-secondary)' }}>
                {voiceLang === 'hi-IN' ? 'Hindi / Hinglish (hi-IN)' : 'English (en-IN)'}
              </p>
            </div>
            <button
              type="button"
              id="backup-voice-lang-btn"
              onClick={() => {
                onToggleVoiceLang();
              }}
              className="px-3 h-8 rounded-full surface-soft text-[12px] font-semibold shrink-0 tap-bounce"
              style={{ color: '#E5484D' }}
            >
              {voiceLang === 'hi-IN' ? 'HI / EN' : 'EN / HI'}
            </button>
          </div>

          <div className="py-2.5 flex items-center justify-between gap-3">
            <div>
              <p className="text-[13px] font-semibold">Sound Effects</p>
              <p className="text-[11.5px]" style={{ color: 'var(--text-secondary)' }}>
                {soundEnabled ? 'Whisper-soft taps ON (done & PR)' : 'All sounds muted'}
              </p>
            </div>
            <button
              type="button"
              id="backup-sound-toggle-btn"
              role="switch"
              aria-checked={soundEnabled}
              onClick={onToggleSound}
              className="relative w-12 h-7 rounded-full shrink-0 tap-bounce"
              style={{
                backgroundColor: soundEnabled ? '#E5484D' : isDark ? '#262E3D' : '#D5DAE3',
                transition: 'background-color 180ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              aria-label={soundEnabled ? 'Turn sound effects off' : 'Turn sound effects on'}
            >
              <span
                className="absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow-sm"
                style={{
                  transform: soundEnabled ? 'translate3d(20px, 0, 0)' : 'translate3d(0, 0, 0)',
                  transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
            </button>
          </div>
        </section>

        {/* Reminder Banner */}
        {showReminder && (
          <div
            className="rounded-3xl p-3.5 flex items-start gap-3 border"
            style={{
              backgroundColor: isDark ? '#2E2511' : '#FFF8E5',
              borderColor: isDark ? '#785A1D' : '#FDE68A',
            }}
          >
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="font-display text-[15px] font-bold" style={{ color: isDark ? '#FDE047' : '#92400E' }}>
                Time for a quick backup!
              </p>
              <p className="text-xs font-semibold" style={{ color: isDark ? '#FDE68A' : '#B45309' }}>
                {lastBackupDays === null
                  ? `You have ${state.logs.length} quick logs and ${workoutSessions.length} sessions not backed up yet.`
                  : `It’s been ${lastBackupDays} days since your last backup.`}
              </p>
            </div>
            <button type="button" onClick={onDismissReminder} aria-label="Dismiss reminder">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* LIVE DATA SNAPSHOT */}
        <section className="surface-card rounded-[28px] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[17px] font-bold">Live Data Snapshot</h2>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300">
              {lastBackupDays === null ? 'Not backed up' : lastBackupDays === 0 ? 'Backed up today' : `Last: ${lastBackupDays}d ago`}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="surface-soft rounded-2xl p-2.5 text-center">
              <p className="font-display text-xl font-bold tabular-nums">{trackedExercises}</p>
              <p className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>Exercises</p>
            </div>
            <div className="surface-soft rounded-2xl p-2.5 text-center">
              <p className="font-display text-xl font-bold tabular-nums">{state.logs.length}</p>
              <p className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>Quick Logs</p>
            </div>
            <div className="surface-soft rounded-2xl p-2.5 text-center">
              <p className="font-display text-xl font-bold tabular-nums">{workoutSessions.length}</p>
              <p className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>Sessions</p>
            </div>
          </div>

          <p className="text-xs font-semibold tabular-nums" style={{ color: 'var(--text-secondary)' }}>
            Date range: <strong>{dataDateRange}</strong>
          </p>

          {lastThreeEntries.length > 0 && (
            <div className="space-y-1 pt-1">
              <p className="text-[10.5px] font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                Last 3 Saved Entries
              </p>
              {lastThreeEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between text-xs font-semibold surface-soft rounded-xl px-3 py-1.5"
                >
                  <span className="truncate font-bold">
                    {exMap.get(entry.exerciseId)?.name ?? 'Exercise'}
                  </span>
                  <span className="tabular-nums shrink-0 ml-2" style={{ color: 'var(--text-secondary)' }}>
                    {entry.isBodyweight || entry.weight === 0
                      ? `BW × ${entry.reps}`
                      : `${entry.weight} ${entry.unit} × ${entry.reps}`}{' '}
                    · {formatFriendlyDate(entry.date)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* PRIMARY: Copy / Paste Transfer Code */}
        <section className="surface-card rounded-[28px] p-4 space-y-3.5">
          <div>
            <span
              className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-white mb-1.5"
              style={{ background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)' }}
            >
              Fastest • Primary
            </span>
            <h2 className="font-display text-lg font-bold leading-snug">
              Copy / Paste Transfer Code
            </h2>
            <p className="text-xs font-medium mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Uses backward-compatible <code className="font-bold">WLK1:</code> format — includes all quick logs & live sessions.
            </p>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            id="copy-all-data-btn"
            onClick={handleCopyAll}
            className="w-full min-h-[52px] rounded-full text-white font-display text-[17px] font-bold flex items-center justify-center gap-2 shadow-lg"
            style={{
              background: copiedFlag
                ? 'linear-gradient(135deg, #047857 0%, #059669 100%)'
                : 'linear-gradient(135deg, #059669 0%, #34D399 100%)',
            }}
          >
            {copiedFlag ? (
              <>
                <Check className="w-5 h-5" strokeWidth={3} />
                Copied All Data!
              </>
            ) : (
              <>
                <ClipboardCopy className="w-5 h-5" />
                Copy All Data
              </>
            )}
          </motion.button>

          {generatedCode && (
            <div className="space-y-1.5">
              <textarea
                readOnly
                value={generatedCode}
                onFocus={(e) => e.currentTarget.select()}
                rows={2}
                className="w-full rounded-[20px] surface-soft px-3.5 py-2.5 text-[13px] font-mono break-all outline-none border"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                aria-label="Generated backup transfer code"
              />
              <p className="text-[11px] font-semibold text-center" style={{ color: 'var(--text-muted)' }}>
                Tip: Paste in WhatsApp / Notes to save or transfer to another phone.
              </p>
            </div>
          )}

          <div className="h-px my-1" style={{ backgroundColor: 'var(--border-subtle)' }} />

          <div className="space-y-2.5">
            <label htmlFor="paste-restore-input" className="font-display text-[15px] font-bold block">
              Paste & Restore Data
            </label>
            <textarea
              id="paste-restore-input"
              value={pasteInput}
              onChange={(e) => {
                setPasteInput(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Paste WLK1:... transfer code or JSON backup here"
              rows={3}
              className="w-full rounded-[20px] surface-soft px-3.5 py-2.5 font-mono outline-none border"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              id="preview-paste-btn"
              onClick={handlePreviewPaste}
              disabled={!pasteInput.trim()}
              className="w-full min-h-[46px] rounded-full font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-45"
              style={{
                backgroundColor: isDark ? '#122A22' : '#E7FAF2',
                color: isDark ? '#6EE7B7' : '#047857',
                border: `1px solid ${isDark ? '#1E5240' : '#A7F3D0'}`,
              }}
            >
              <Layers className="w-4 h-4" />
              Preview Backup Data
            </motion.button>
          </div>
        </section>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-[24px] p-4 flex items-start gap-2.5 border"
            style={{
              backgroundColor: isDark ? '#331A22' : '#FFF1F2',
              borderColor: isDark ? '#7F1D1D' : '#FECDD3',
              color: isDark ? '#FDA4AF' : '#BE123C',
            }}
          >
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="flex-1 text-sm font-bold">{errorMsg}</div>
            <button type="button" onClick={() => setErrorMsg(null)} aria-label="Dismiss error">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {preview && (
          <section
            id="backup-preview-card"
            className="surface-card rounded-[26px] p-4 space-y-3 border-2"
            style={{ borderColor: '#10B981' }}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  Backup Ready to Restore
                </h3>
                <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  Source: {previewSource === 'file' ? 'Uploaded File' : 'Pasted Transfer Code'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPreview(null);
                  setPreviewSource(null);
                }}
                className="w-8 h-8 rounded-full surface-soft flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="surface-soft rounded-[20px] p-3 text-sm font-semibold space-y-1 tabular-nums">
              <p>
                Found <strong>{preview.customExerciseCount}</strong> custom ex.,{' '}
                <strong>{preview.logCount}</strong> quick logs,{' '}
                <strong>{preview.sessionCount}</strong> sessions &amp;{' '}
                <strong>{preview.savedGuideCount}</strong> guides
              </p>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Date range: {preview.dateRange}
              </p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                New: {preview.newLogsCount} logs, {preview.newSessionsCount} sessions · Dupes skipped: {preview.duplicateLogsCount + preview.duplicateSessionsCount}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                id="restore-merge-btn"
                onClick={confirmMerge}
                className="min-h-[48px] rounded-full text-white font-bold text-sm flex items-center justify-center gap-1.5"
                style={{ background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)' }}
              >
                <Layers className="w-4 h-4" />
                Merge
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                id="restore-replace-btn"
                onClick={confirmReplace}
                className="min-h-[48px] rounded-full text-white font-bold text-sm flex items-center justify-center gap-1.5"
                style={{ background: 'linear-gradient(135deg, #EA580C 0%, #F59E0B 100%)' }}
              >
                <RefreshCw className="w-4 h-4" />
                Replace All
              </motion.button>
            </div>
          </section>
        )}

        {/* File Backup (.json) & CSV */}
        <section className="surface-card rounded-[26px] p-4 space-y-3">
          <h2 className="font-display text-lg font-bold">File Backup & Spreadsheet</h2>
          <div className="grid grid-cols-2 gap-2.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              id="download-json-btn"
              onClick={handleDownloadJson}
              className="min-h-[48px] rounded-full font-bold text-sm flex items-center justify-center gap-2 surface-soft"
            >
              <Download className="w-4 h-4 text-blue-500" />
              Download .json
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              id="upload-json-btn"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[48px] rounded-full font-bold text-sm flex items-center justify-center gap-2 surface-soft"
            >
              <Upload className="w-4 h-4 text-emerald-500" />
              Upload .json
            </motion.button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json,text/plain"
            className="hidden"
            onChange={handleFileChange}
          />
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            id="download-csv-btn"
            onClick={handleDownloadCsv}
            disabled={state.logs.length === 0}
            className="w-full min-h-[46px] rounded-full font-bold text-sm flex items-center justify-center gap-2 border disabled:opacity-45"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            <FileSpreadsheet className="w-4 h-4 text-amber-500" />
            Export Quick Logs as CSV
          </motion.button>
        </section>

        {/* Danger Zone */}
        <section className="surface-card rounded-[26px] p-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-rose-600 dark:text-rose-400">
              Reset All Data
            </h2>
            <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              Erases all quick logs, sessions & custom exercises.
            </p>
          </div>
          <button
            type="button"
            id="reset-all-open-btn"
            onClick={() => {
              setConfirmReset(true);
              setResetConfirmText('');
            }}
            className="px-4 min-h-[42px] rounded-full bg-rose-500/12 text-rose-600 dark:text-rose-400 font-bold text-xs shrink-0 flex items-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" />
            Reset
          </button>
        </section>
        </>
        )}
      </main>

      <AccessibleOverlay
        isOpen={confirmReset}
        onClose={() => setConfirmReset(false)}
        id="backup-reset-all-dialog"
        role="alertdialog"
        ariaLabelledBy="backup-reset-title"
        ariaDescribedBy="backup-reset-desc"
        className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
      >
        <div
          className="surface-solid rounded-[30px] p-5 w-full max-w-sm space-y-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-rose-500/15 text-rose-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h3 id="backup-reset-title" className="font-display text-lg font-bold">Erase everything?</h3>
              <p id="backup-reset-desc" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Type <strong>RESET</strong> below to confirm.
              </p>
            </div>
          </div>

          <input
            type="text"
            aria-label="Type RESET to confirm erasing all data"
            value={resetConfirmText}
            onChange={(e) => setResetConfirmText(e.target.value)}
            placeholder="Type RESET"
            className="w-full h-[46px] rounded-full surface-soft px-4 font-bold outline-none border"
            style={{ borderColor: 'var(--border-subtle)', fontSize: '16px' }}
          />

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="min-h-[46px] rounded-full surface-soft font-bold text-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              id="reset-all-confirm-btn"
              disabled={resetConfirmText.trim().toUpperCase() !== 'RESET'}
              onClick={() => {
                onResetAll();
                setConfirmReset(false);
                setGeneratedCode('');
                onNotify('All data cleared', 'Your app is fresh and ready.', 'info');
              }}
              className="min-h-[46px] rounded-full bg-rose-600 text-white font-bold text-sm disabled:opacity-40"
            >
              Delete All
            </button>
          </div>
        </div>
      </AccessibleOverlay>
    </div>
  );
}
