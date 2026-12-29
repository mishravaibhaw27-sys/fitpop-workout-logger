import { useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ClipboardCopy,
  Download,
  FileSpreadsheet,
  Layers,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { BackupPayload, Exercise, ThemeMode, WorkoutLog } from '../types/workout';
import {
  buildBackupPayload,
  buildBackupPreview,
  encodeTransferCode,
  exportLogsToCSV,
  parseBackupInput,
  triggerFileDownload,
  type BackupPreview,
} from '../utils/backup';
import { daysSince, getTodayStr } from '../utils/date';
import type { PersistedState } from '../utils/storage';

interface BackupTabProps {
  state: PersistedState;
  allExercises: Exercise[];
  theme: ThemeMode;
  showReminder: boolean;
  onDismissReminder: () => void;
  onMarkBackupDone: () => void;
  onRestoreMerge: (payload: BackupPayload) => void;
  onRestoreReplace: (payload: BackupPayload) => void;
  onResetAll: () => void;
  onNotify: (title: string, subtitle: string, tone: 'success' | 'info' | 'warning' | 'error') => void;
}

export function BackupTab({
  state,
  allExercises,
  theme,
  showReminder,
  onDismissReminder,
  onMarkBackupDone,
  onRestoreMerge,
  onRestoreReplace,
  onResetAll,
  onNotify,
}: BackupTabProps) {
  const isDark = theme === 'dark';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [copiedFlag, setCopiedFlag] = useState(false);
  const [pasteInput, setPasteInput] = useState('');
  const [preview, setPreview] = useState<BackupPreview | null>(null);
  const [previewSource, setPreviewSource] = useState<'paste' | 'file' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState('');

  const lastBackupDays = daysSince(state.settings.lastBackupAt);
  const totalExercisesTracked = new Set(state.logs.map((l: WorkoutLog) => l.exerciseId)).size;

  const handleCopyAll = async () => {
    setErrorMsg(null);
    const code = encodeTransferCode(state);
    setGeneratedCode(code);
    try {
      await navigator.clipboard.writeText(code);
      setCopiedFlag(true);
      onMarkBackupDone();
      onNotify(
        `Copied ${allExercises.length} exercises, ${state.logs.length} sets`,
        'Paste in WhatsApp or Notes to save or send to another phone!',
        'success'
      );
      setTimeout(() => setCopiedFlag(false), 3000);
    } catch {
      // Fallback: leave code visible & ask user to tap & copy
      onMarkBackupDone();
      onNotify(
        'Transfer code ready below',
        'Long-press the code box to copy manually.',
        'info'
      );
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
    setPreview(buildBackupPreview(payload, state.logs));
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
        setErrorMsg(error ?? 'Selected file is not a valid FitPop backup.');
        return;
      }
      setPreview(buildBackupPreview(payload, state.logs));
      setPreviewSource('file');
    };
    reader.onerror = () => {
      setErrorMsg('Could not read the selected file. Please try again.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDownloadJson = () => {
    const payload = buildBackupPayload(state);
    const filename = `workout-backup-${getTodayStr()}.json`;
    triggerFileDownload(filename, JSON.stringify(payload, null, 2), 'application/json');
    onMarkBackupDone();
    onNotify('Backup file downloaded', filename, 'success');
  };

  const handleDownloadCsv = () => {
    const csv = exportLogsToCSV(state.logs, allExercises);
    const filename = `workout-logs-${getTodayStr()}.csv`;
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
      `Merged ${preview.newLogsCount} new set${preview.newLogsCount === 1 ? '' : 's'}`,
      preview.duplicateLogsCount > 0
        ? `Skipped ${preview.duplicateLogsCount} duplicate entries automatically.`
        : 'All custom exercises & history updated!',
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
      `Restored exact copy (${preview.logCount} sets)`,
      'Device data now matches your backup.',
      'success'
    );
  };

  return (
    <div className="pb-28">
      {/* Vibrant Emerald Header */}
      <header
        className="pt-safe px-4 pb-5 rounded-b-[32px] text-white"
        style={{
          background: isDark
            ? 'linear-gradient(135deg, #122A22 0%, #16253A 100%)'
            : 'linear-gradient(135deg, #059669 0%, #34D399 100%)',
        }}
      >
        <div className="max-w-lg mx-auto pt-3">
          <h1 className="font-display text-[26px] font-bold leading-none flex items-center gap-2">
            <ShieldCheck className="w-6 h-6" />
            Backup & Transfer
          </h1>
          <p className="text-[12.5px] font-semibold text-white/90 mt-1">
            Move all workouts between phones in under 1 minute — no login!
          </p>

          <div className="grid grid-cols-3 gap-2.5 mt-4">
            <div className="rounded-2xl bg-white/18 backdrop-blur-sm py-2.5 px-2 text-center">
              <p className="font-display text-xl font-bold leading-tight">{state.logs.length}</p>
              <p className="text-[11px] font-bold text-white/85">Sets Saved</p>
            </div>
            <div className="rounded-2xl bg-white/18 backdrop-blur-sm py-2.5 px-2 text-center">
              <p className="font-display text-xl font-bold leading-tight">{state.customExercises.length}</p>
              <p className="text-[11px] font-bold text-white/85">Custom Ex.</p>
            </div>
            <div className="rounded-2xl bg-white/18 backdrop-blur-sm py-2.5 px-2 text-center">
              <p className="font-display text-xl font-bold leading-tight">
                {lastBackupDays === null ? 'Never' : lastBackupDays === 0 ? 'Today' : `${lastBackupDays}d`}
              </p>
              <p className="text-[11px] font-bold text-white/85">Last Backup</p>
            </div>
          </div>
        </div>
      </header>

      <main className="px-4 -mt-3 max-w-lg mx-auto space-y-4">
        {/* 7+ day Backup Reminder Banner */}
        {showReminder && (
          <div
            className="rounded-3xl p-3.5 flex items-start gap-3 border-2 animate-pop-in"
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
                  ? `You have ${state.logs.length} sets across ${totalExercisesTracked} exercises not backed up yet.`
                  : `It’s been ${lastBackupDays} days since your last backup.`}
              </p>
            </div>
            <button
              type="button"
              onClick={onDismissReminder}
              className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 active:scale-90"
              aria-label="Dismiss backup reminder"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* PRIMARY: Copy / Paste Transfer Code */}
        <section className="surface-card rounded-[28px] p-4 space-y-3.5">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-white mb-1.5" style={{ background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)' }}>
              Fastest • Primary
            </span>
            <h2 className="font-display text-lg font-bold leading-snug">
              Copy / Paste Transfer Code
            </h2>
            <p className="text-xs font-medium mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Save your compact <code className="font-bold">WLK1:</code> code in WhatsApp, Notes, or send it straight to your other phone.
            </p>
          </div>

          <button
            type="button"
            id="copy-all-data-btn"
            onClick={handleCopyAll}
            className="w-full min-h-[52px] rounded-2xl text-white font-display text-[17px] font-bold flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-transform"
            style={{
              background: copiedFlag
                ? 'linear-gradient(135deg, #047857 0%, #059669 100%)'
                : 'linear-gradient(135deg, #059669 0%, #34D399 100%)',
            }}
          >
            {copiedFlag ? (
              <>
                <Check className="w-5 h-5" strokeWidth={3} />
                Copied {state.logs.length} Sets!
              </>
            ) : (
              <>
                <ClipboardCopy className="w-5 h-5" />
                Copy All Data
              </>
            )}
          </button>

          {generatedCode && (
            <div className="space-y-1.5">
              <textarea
                readOnly
                value={generatedCode}
                onFocus={(e) => e.currentTarget.select()}
                rows={2}
                className="w-full rounded-2xl surface-soft px-3 py-2 text-[13px] font-mono break-all outline-none border"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                aria-label="Generated backup transfer code"
              />
              <p className="text-[11px] font-bold text-center" style={{ color: 'var(--text-muted)' }}>
                Tip: Paste in WhatsApp / Notes to save or transfer to another phone!
              </p>
            </div>
          )}

          <div className="h-px my-1" style={{ backgroundColor: 'var(--border-subtle)' }} />

          {/* Paste & Restore */}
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
              className="w-full rounded-2xl surface-soft px-3.5 py-2.5 font-mono outline-none border focus:ring-2"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
                ['--tw-ring-color' as string]: '#10B981',
              }}
            />
            <button
              type="button"
              id="preview-paste-btn"
              onClick={handlePreviewPaste}
              disabled={!pasteInput.trim()}
              className="w-full min-h-[46px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-45"
              style={{
                backgroundColor: isDark ? '#122A22' : '#E7FAF2',
                color: isDark ? '#6EE7B7' : '#047857',
                border: `1.5px solid ${isDark ? '#1E5240' : '#A7F3D0'}`,
              }}
            >
              <Layers className="w-4 h-4" />
              Preview Backup Data
            </button>
          </div>
        </section>

        {/* Error Box */}
        {errorMsg && (
          <div
            role="alert"
            className="rounded-3xl p-4 flex items-start gap-2.5 border-2 animate-pop-in"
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

        {/* Live Restore Preview Card */}
        {preview && (
          <section
            id="backup-preview-card"
            className="surface-card rounded-[28px] p-4 space-y-3 border-2 animate-pop-in"
            style={{ borderColor: '#10B981' }}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  Backup Ready to Restore
                </h3>
                <p className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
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
                aria-label="Cancel preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="surface-soft rounded-2xl p-3 text-sm font-semibold space-y-1">
              <p>
                Found <strong>{preview.customExerciseCount}</strong> custom exercise
                {preview.customExerciseCount === 1 ? '' : 's'} &{' '}
                <strong>{preview.logCount}</strong> workout set
                {preview.logCount === 1 ? '' : 's'}
              </p>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Date range: {preview.dateRange}
              </p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                New sets: {preview.newLogsCount} • Already on device (deduped): {preview.duplicateLogsCount}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                id="restore-merge-btn"
                onClick={confirmMerge}
                className="min-h-[48px] rounded-2xl text-white font-extrabold text-sm flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
                style={{ background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)' }}
              >
                <Layers className="w-4 h-4" />
                Merge
              </button>
              <button
                type="button"
                id="restore-replace-btn"
                onClick={confirmReplace}
                className="min-h-[48px] rounded-2xl text-white font-extrabold text-sm flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
                style={{ background: 'linear-gradient(135deg, #EA580C 0%, #F59E0B 100%)' }}
              >
                <RefreshCw className="w-4 h-4" />
                Replace All
              </button>
            </div>
            <p className="text-[11px] font-medium text-center" style={{ color: 'var(--text-muted)' }}>
              <strong>Merge</strong> keeps existing data & adds new sets only. <strong>Replace All</strong> makes an exact copy.
            </p>
          </section>
        )}

        {/* File Backup (.json) & CSV Export */}
        <section className="surface-card rounded-[28px] p-4 space-y-3">
          <h2 className="font-display text-lg font-bold">File Backup & Spreadsheet</h2>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              id="download-json-btn"
              onClick={handleDownloadJson}
              className="min-h-[52px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 surface-soft active:scale-95 transition-transform"
              style={{ color: 'var(--text-primary)' }}
            >
              <Download className="w-4 h-4 text-blue-500" />
              Download .json
            </button>
            <button
              type="button"
              id="upload-json-btn"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[52px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 surface-soft active:scale-95 transition-transform"
              style={{ color: 'var(--text-primary)' }}
            >
              <Upload className="w-4 h-4 text-emerald-500" />
              Upload .json
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json,text/plain"
            className="hidden"
            onChange={handleFileChange}
          />

          <button
            type="button"
            id="download-csv-btn"
            onClick={handleDownloadCsv}
            disabled={state.logs.length === 0}
            className="w-full min-h-[46px] rounded-2xl font-bold text-sm flex items-center justify-center gap-2 border active:scale-[0.98] transition-transform disabled:opacity-45"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <FileSpreadsheet className="w-4 h-4 text-amber-500" />
            Export Logs as Spreadsheet (.csv)
          </button>
        </section>

        {/* Danger Zone: Reset All Data */}
        <section className="surface-card rounded-[28px] p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-rose-600 dark:text-rose-400">
                Reset All Data
              </h2>
              <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                Deletes all workout logs and custom exercises from this device.
              </p>
            </div>
            <button
              type="button"
              id="reset-all-open-btn"
              onClick={() => {
                setConfirmReset(true);
                setResetConfirmText('');
              }}
              className="px-4 min-h-[44px] rounded-2xl bg-rose-500/12 text-rose-600 dark:text-rose-400 font-extrabold text-xs shrink-0 flex items-center gap-1.5 active:scale-95 transition-transform"
            >
              <Trash2 className="w-4 h-4" />
              Reset
            </button>
          </div>
        </section>
      </main>

      {/* Guarded Reset Confirmation Modal */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setConfirmReset(false)}
        >
          <div
            className="surface-card rounded-[28px] p-5 w-full max-w-sm space-y-4 animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-rose-500/15 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold">Erase everything?</h3>
                <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  Type <strong>RESET</strong> below to confirm.
                </p>
              </div>
            </div>

            <input
              type="text"
              value={resetConfirmText}
              onChange={(e) => setResetConfirmText(e.target.value)}
              placeholder="Type RESET"
              className="w-full h-[46px] rounded-2xl surface-soft px-3.5 font-extrabold outline-none border"
              style={{ borderColor: 'var(--border-subtle)' }}
            />

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[46px] rounded-2xl surface-soft font-extrabold text-sm"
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
                className="min-h-[46px] rounded-2xl bg-rose-600 text-white font-extrabold text-sm disabled:opacity-40"
              >
                Delete All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
