import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, ChevronUp, PersonStanding, Ruler, Scale, Check, Trash2 } from 'lucide-react';
import { getBodyTypeInfo } from '../data/bodyTypes';
import type { BodyProfile, HeightUnit, ThemeMode, WeightUnit } from '../types/workout';
import {
  DEFAULT_BODY_PROFILE,
  getMissingCoreProfileFields,
  normalizeBodyProfile,
} from '../utils/storage';
import { computeBmi, computeRmrDetails } from '../utils/workoutSummary';

interface BodyProfilePanelProps {
  profile: BodyProfile;
  theme: ThemeMode;
  onSave: (next: BodyProfile) => void;
  onSaved?: () => void;
  onOpenBodyTypeGuide?: () => void;
  compact?: boolean;
}

const KG_TO_LB = 2.20462;
const LB_TO_KG = 1 / KG_TO_LB;
const CM_TO_IN = 1 / 2.54;

function kgToDisplay(kg: number | null, unit: WeightUnit): string {
  if (kg === null) return '';
  if (unit === 'lbs') return String(Math.round(kg * KG_TO_LB * 10) / 10);
  return String(Number.isInteger(kg) ? kg : Math.round(kg * 10) / 10);
}

function cmToFtIn(cm: number | null): { ft: string; inches: string } {
  if (cm === null) return { ft: '', inches: '' };
  const totalIn = Math.round(cm * CM_TO_IN);
  const ft = Math.floor(totalIn / 12);
  const inches = totalIn % 12;
  return { ft: String(ft), inches: String(inches) };
}

export function BodyProfilePanel({
  profile,
  theme,
  onSave,
  onSaved,
  onOpenBodyTypeGuide,
  compact = false,
}: BodyProfilePanelProps) {
  const isDark = theme === 'dark';

  const [weightUnit, setWeightUnit] = useState<WeightUnit>(profile.weightUnit);
  const [weightInput, setWeightInput] = useState<string>(() =>
    kgToDisplay(profile.weightKg, profile.weightUnit)
  );

  const [heightUnit, setHeightUnit] = useState<HeightUnit>(profile.heightUnit);
  const [cmInput, setCmInput] = useState<string>(() =>
    profile.heightCm !== null ? String(Math.round(profile.heightCm)) : ''
  );
  const initialFtIn = cmToFtIn(profile.heightCm);
  const [ftInput, setFtInput] = useState<string>(initialFtIn.ft);
  const [inInput, setInInput] = useState<string>(initialFtIn.inches);

  const [ageInput, setAgeInput] = useState<string>(
    profile.age != null ? String(profile.age) : ''
  );
  const [sex, setSex] = useState<'male' | 'female' | null>(profile.sex ?? null);
  const [showBodyFat, setShowBodyFat] = useState<boolean>(profile.bodyFatPct != null);
  const [bodyFatInput, setBodyFatInput] = useState<string>(
    profile.bodyFatPct != null ? String(profile.bodyFatPct) : ''
  );
  const [error, setError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  // Sync draft when profile changes externally (e.g. backup restore or onboarding)
  useEffect(() => {
    setWeightUnit(profile.weightUnit);
    setWeightInput(kgToDisplay(profile.weightKg, profile.weightUnit));
    setHeightUnit(profile.heightUnit);
    setCmInput(profile.heightCm !== null ? String(Math.round(profile.heightCm)) : '');
    const fi = cmToFtIn(profile.heightCm);
    setFtInput(fi.ft);
    setInInput(fi.inches);
    setAgeInput(profile.age != null ? String(profile.age) : '');
    setSex(profile.sex ?? null);
    setBodyFatInput(profile.bodyFatPct != null ? String(profile.bodyFatPct) : '');
    if (profile.bodyFatPct != null) setShowBodyFat(true);
  }, [profile]);

  const missingFields = useMemo(() => getMissingCoreProfileFields(profile), [profile]);

  const parsedWeightKg = useMemo((): number | null => {
    const trimmed = weightInput.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    if (!Number.isFinite(n) || n <= 0) return NaN;
    return weightUnit === 'lbs' ? n * LB_TO_KG : n;
  }, [weightInput, weightUnit]);

  const parsedHeightCm = useMemo((): number | null => {
    if (heightUnit === 'cm') {
      const trimmed = cmInput.trim();
      if (!trimmed) return null;
      const n = Number(trimmed);
      if (!Number.isFinite(n) || n <= 0) return NaN;
      return n;
    }
    const ftTrim = ftInput.trim();
    const inTrim = inInput.trim();
    if (!ftTrim && !inTrim) return null;
    const ft = ftTrim ? Number(ftTrim) : 0;
    const inc = inTrim ? Number(inTrim) : 0;
    if (!Number.isFinite(ft) || !Number.isFinite(inc) || ft < 0 || inc < 0 || inc >= 12) return NaN;
    return (ft * 12 + inc) * 2.54;
  }, [heightUnit, cmInput, ftInput, inInput]);

  const parsedAge = useMemo((): number | null => {
    const trimmed = ageInput.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    if (!Number.isFinite(n) || n <= 0) return NaN;
    return Math.round(n);
  }, [ageInput]);

  const parsedBodyFat = useMemo((): number | null => {
    const trimmed = bodyFatInput.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    if (!Number.isFinite(n) || n <= 0) return NaN;
    return Math.round(n * 10) / 10;
  }, [bodyFatInput]);

  const previewProfile = useMemo<BodyProfile>(() => {
    const validW =
      parsedWeightKg !== null && !Number.isNaN(parsedWeightKg) && parsedWeightKg >= 25 && parsedWeightKg <= 250
        ? Math.round(parsedWeightKg * 10) / 10
        : null;
    const validH =
      parsedHeightCm !== null && !Number.isNaN(parsedHeightCm) && parsedHeightCm >= 100 && parsedHeightCm <= 240
        ? Math.round(parsedHeightCm * 10) / 10
        : null;
    const validA =
      parsedAge !== null && !Number.isNaN(parsedAge) && parsedAge >= 10 && parsedAge <= 110
        ? parsedAge
        : null;
    const validBf =
      parsedBodyFat !== null && !Number.isNaN(parsedBodyFat) && parsedBodyFat >= 5 && parsedBodyFat <= 55
        ? parsedBodyFat
        : null;
    return {
      weightKg: validW,
      weightUnit,
      heightCm: validH,
      heightUnit,
      age: validA,
      sex,
      bodyFatPct: validBf,
    };
  }, [parsedWeightKg, parsedHeightCm, parsedAge, parsedBodyFat, weightUnit, heightUnit, sex]);

  const bmi = useMemo(() => computeBmi(previewProfile), [previewProfile]);
  const rmr = useMemo(() => computeRmrDetails(previewProfile), [previewProfile]);

  const switchWeightUnit = (nextUnit: WeightUnit) => {
    if (nextUnit === weightUnit) return;
    if (parsedWeightKg !== null && !Number.isNaN(parsedWeightKg)) {
      setWeightInput(kgToDisplay(parsedWeightKg, nextUnit));
    }
    setWeightUnit(nextUnit);
    setError(null);
  };

  const switchHeightUnit = (nextUnit: HeightUnit) => {
    if (nextUnit === heightUnit) return;
    if (parsedHeightCm !== null && !Number.isNaN(parsedHeightCm)) {
      if (nextUnit === 'cm') {
        setCmInput(String(Math.round(parsedHeightCm)));
      } else {
        const fi = cmToFtIn(parsedHeightCm);
        setFtInput(fi.ft);
        setInInput(fi.inches);
      }
    }
    setHeightUnit(nextUnit);
    setError(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (parsedWeightKg !== null && (Number.isNaN(parsedWeightKg) || parsedWeightKg < 25 || parsedWeightKg > 250)) {
      setError(
        weightUnit === 'lbs'
          ? 'Please enter a valid weight between 55 and 551 lb.'
          : 'Please enter a valid weight between 25 and 250 kg.'
      );
      return;
    }

    if (parsedHeightCm !== null && (Number.isNaN(parsedHeightCm) || parsedHeightCm < 100 || parsedHeightCm > 240)) {
      setError(
        heightUnit === 'ft_in'
          ? "Please enter a valid height between 3'3\" and 7'10\" (inches 0–11)."
          : 'Please enter a valid height between 100 and 240 cm.'
      );
      return;
    }

    if (parsedAge !== null && (Number.isNaN(parsedAge) || parsedAge < 10 || parsedAge > 110)) {
      setError('Please enter a valid age between 10 and 110.');
      return;
    }

    if (parsedBodyFat !== null && (Number.isNaN(parsedBodyFat) || parsedBodyFat < 5 || parsedBodyFat > 55)) {
      setError('Please enter a valid body fat % between 5 and 55.');
      return;
    }

    const normalized = normalizeBodyProfile({
      weightKg: parsedWeightKg,
      weightUnit,
      heightCm: parsedHeightCm,
      heightUnit,
      age: parsedAge,
      sex,
      bodyFatPct: parsedBodyFat,
      bodyType: profile.bodyType ?? null,
    });
    onSave(normalized);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1800);
    onSaved?.();
  };

  const handleClear = () => {
    setError(null);
    setWeightInput('');
    setCmInput('');
    setFtInput('');
    setInInput('');
    setAgeInput('');
    setSex(null);
    setBodyFatInput('');
    onSave({ ...DEFAULT_BODY_PROFILE, weightUnit, heightUnit });
  };

  const hasAnySaved =
    profile.weightKg !== null ||
    profile.heightCm !== null ||
    profile.age != null ||
    profile.sex != null ||
    profile.bodyFatPct != null ||
    profile.bodyType != null;

  const savedBodyTypeInfo = getBodyTypeInfo(profile.bodyType);

  return (
    <form onSubmit={handleSave} className={compact ? 'space-y-3.5' : 'space-y-4'}>
      {missingFields.length > 0 && (
        <div
          className="rounded-[18px] px-3.5 py-2.5 flex items-center gap-2 text-[12px] font-semibold"
          style={{
            backgroundColor: isDark ? '#2B161A' : '#FFF1F2',
            color: isDark ? '#FDA4AF' : '#BE123C',
            border: `1px solid ${isDark ? '#4F222A' : '#FECDD3'}`,
          }}
        >
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: '#FF3B30' }}
          />
          <span>Missing: {missingFields.join(', ')} — add for personalized calories</span>
        </div>
      )}

      <section className="surface-card rounded-[26px] p-4 space-y-4">
        {/* Body Weight */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="body-weight-input"
              className="text-[13px] font-semibold flex items-center gap-1.5"
              style={{ color: 'var(--text-primary)' }}
            >
              <Scale className="w-4 h-4" style={{ color: '#E5484D' }} aria-hidden="true" />
              Body Weight
            </label>
            <div className="inline-flex p-0.5 rounded-full surface-soft" role="group" aria-label="Weight unit">
              {(['kg', 'lbs'] as WeightUnit[]).map((u) => {
                const active = weightUnit === u;
                return (
                  <button
                    key={u}
                    type="button"
                    id={`body-weight-unit-${u}`}
                    onClick={() => switchWeightUnit(u)}
                    className="h-7 px-3 rounded-full text-[11.5px] font-semibold tap-bounce"
                    style={
                      active
                        ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }
                        : { color: 'var(--text-secondary)' }
                    }
                  >
                    {u === 'lbs' ? 'lb' : 'kg'}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative">
            <input
              id="body-weight-input"
              type="number"
              inputMode="decimal"
              step="any"
              aria-label={`Body weight in ${weightUnit === 'lbs' ? 'pounds' : 'kilograms'}`}
              value={weightInput}
              onChange={(e) => {
                setWeightInput(e.target.value);
                if (error) setError(null);
              }}
              placeholder={weightUnit === 'lbs' ? 'e.g. 154' : 'e.g. 70'}
              className="w-full h-[46px] rounded-[18px] surface-soft px-4 pr-12 font-semibold tabular-nums outline-none"
              style={{ fontSize: '16px', color: 'var(--text-primary)' }}
            />
            <span
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[12.5px] font-semibold pointer-events-none"
              style={{ color: 'var(--text-secondary)' }}
            >
              {weightUnit === 'lbs' ? 'lb' : 'kg'}
            </span>
          </div>
        </div>

        <div className="h-px" style={{ backgroundColor: 'var(--border)' }} />

        {/* Height */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={heightUnit === 'cm' ? 'body-height-cm-input' : 'body-height-ft-input'}
              className="text-[13px] font-semibold flex items-center gap-1.5"
              style={{ color: 'var(--text-primary)' }}
            >
              <Ruler className="w-4 h-4" style={{ color: '#2563EB' }} aria-hidden="true" />
              Height
            </label>
            <div className="inline-flex p-0.5 rounded-full surface-soft" role="group" aria-label="Height unit">
              {(
                [
                  { id: 'cm', label: 'cm' },
                  { id: 'ft_in', label: 'ft & in' },
                ] as Array<{ id: HeightUnit; label: string }>
              ).map((u) => {
                const active = heightUnit === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    id={`body-height-unit-${u.id}`}
                    onClick={() => switchHeightUnit(u.id)}
                    className="h-7 px-3 rounded-full text-[11.5px] font-semibold tap-bounce"
                    style={
                      active
                        ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }
                        : { color: 'var(--text-secondary)' }
                    }
                  >
                    {u.label}
                  </button>
                );
              })}
            </div>
          </div>

          {heightUnit === 'cm' ? (
            <div className="relative">
              <input
                id="body-height-cm-input"
                type="number"
                inputMode="numeric"
                aria-label="Height in centimeters"
                value={cmInput}
                onChange={(e) => {
                  setCmInput(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="e.g. 172"
                className="w-full h-[46px] rounded-[18px] surface-soft px-4 pr-12 font-semibold tabular-nums outline-none"
                style={{ fontSize: '16px', color: 'var(--text-primary)' }}
              />
              <span
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[12.5px] font-semibold pointer-events-none"
                style={{ color: 'var(--text-secondary)' }}
              >
                cm
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              <div className="relative">
                <input
                  id="body-height-ft-input"
                  type="number"
                  inputMode="numeric"
                  aria-label="Height feet"
                  value={ftInput}
                  onChange={(e) => {
                    setFtInput(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="5"
                  className="w-full h-[46px] rounded-[18px] surface-soft px-4 pr-10 font-semibold tabular-nums outline-none"
                  style={{ fontSize: '16px', color: 'var(--text-primary)' }}
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[12.5px] font-semibold pointer-events-none" style={{ color: 'var(--text-secondary)' }}>
                  ft
                </span>
              </div>
              <div className="relative">
                <input
                  id="body-height-in-input"
                  type="number"
                  inputMode="numeric"
                  aria-label="Height inches"
                  value={inInput}
                  onChange={(e) => {
                    setInInput(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="8"
                  className="w-full h-[46px] rounded-[18px] surface-soft px-4 pr-10 font-semibold tabular-nums outline-none"
                  style={{ fontSize: '16px', color: 'var(--text-primary)' }}
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[12.5px] font-semibold pointer-events-none" style={{ color: 'var(--text-secondary)' }}>
                  in
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="h-px" style={{ backgroundColor: 'var(--border)' }} />

        {/* Age & Sex (always directly accessible for core profile completion) */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="body-age-input" className="text-[12.5px] font-semibold" style={{ color: 'var(--text-primary)' }}>
              Age
            </label>
            <input
              id="body-age-input"
              type="number"
              inputMode="numeric"
              aria-label="Age in years"
              value={ageInput}
              onChange={(e) => {
                setAgeInput(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. 22"
              className="w-full h-[44px] rounded-[18px] surface-soft px-4 font-semibold tabular-nums outline-none"
              style={{ fontSize: '16px', color: 'var(--text-primary)' }}
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-[12.5px] font-semibold block" style={{ color: 'var(--text-primary)' }}>
              Sex (optional)
            </span>
            <div className="grid grid-cols-3 gap-0.5 p-1 h-[44px] rounded-[18px] surface-soft" role="group" aria-label="Sex">
              {(
                [
                  { id: 'male', label: 'M' },
                  { id: 'female', label: 'F' },
                  { id: null, label: 'Skip' },
                ] as Array<{ id: 'male' | 'female' | null; label: string }>
              ).map((opt) => {
                const active = sex === opt.id;
                return (
                  <button
                    key={String(opt.id)}
                    type="button"
                    onClick={() => setSex(opt.id)}
                    aria-label={opt.id === 'male' ? 'Male' : opt.id === 'female' ? 'Female' : 'Skip sex'}
                    className="rounded-[13px] text-[11.5px] font-bold tap-bounce"
                    style={
                      active
                        ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }
                        : { color: 'var(--text-secondary)' }
                    }
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="h-px" style={{ backgroundColor: 'var(--border)' }} />

        {/* Optional Body Fat % (Katch-McArdle) */}
        <div className="space-y-2">
          <button
            type="button"
            id="body-optional-toggle"
            aria-expanded={showBodyFat}
            onClick={() => setShowBodyFat((v) => !v)}
            className="w-full flex items-center justify-between text-[13px] font-semibold py-0.5 tap-bounce"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span>More accuracy · Body Fat % (optional)</span>
            {showBodyFat ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showBodyFat && (
            <div className="space-y-1">
              <div className="relative">
                <input
                  id="body-fat-input"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  aria-label="Body fat percentage"
                  value={bodyFatInput}
                  onChange={(e) => {
                    setBodyFatInput(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="e.g. 16"
                  className="w-full h-[44px] rounded-[18px] surface-soft px-4 pr-10 font-semibold tabular-nums outline-none"
                  style={{ fontSize: '16px', color: 'var(--text-primary)' }}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[12.5px] font-semibold pointer-events-none" style={{ color: 'var(--text-secondary)' }}>
                  %
                </span>
              </div>
              <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                Switches to Katch-McArdle athletic formula (±12%).
              </p>
            </div>
          )}
        </div>

        <div className="h-px" style={{ backgroundColor: 'var(--border)' }} />

        {/* Optional Body Type */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[13px] font-semibold flex items-center gap-1.5" style={{ color: 'var(--text-primary)' }}>
              <PersonStanding className="w-4 h-4 shrink-0" style={{ color: '#4F46E5' }} aria-hidden="true" />
              Body Type
            </p>
            <p className="text-[12px] font-medium mt-0.5 truncate" style={{ color: 'var(--text-secondary)' }}>
              {savedBodyTypeInfo ? `${savedBodyTypeInfo.en.label} (${savedBodyTypeInfo.en.shortTag})` : 'Not set'}
            </p>
          </div>
          {onOpenBodyTypeGuide && (
            <button
              id="body-profile-bodytype-btn"
              type="button"
              onClick={onOpenBodyTypeGuide}
              className="shrink-0 h-9 px-3 rounded-full surface-soft text-[12px] font-bold inline-flex items-center gap-1 tap-bounce"
              style={{ color: '#E5484D' }}
            >
              <span>View all 6 &amp; match</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </section>

      {/* Live Flat Preview Card */}
      <section
        className="rounded-[24px] p-4 space-y-2.5"
        style={{
          backgroundColor: isDark ? '#141821' : '#FFFFFF',
          border: '1px solid var(--border)',
        }}
      >
        <div className={`grid gap-3 ${bmi ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {bmi && (
            <div className="rounded-[18px] surface-soft px-3.5 py-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                BMI
              </p>
              <p className="font-display text-[22px] font-bold tabular-nums leading-tight mt-0.5">
                {bmi.value.toFixed(1)}
              </p>
              <p className="text-[11px] font-medium mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {bmi.label}
              </p>
            </div>
          )}
          <div className="rounded-[18px] surface-soft px-3.5 py-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
              Resting RMR
            </p>
            <p className="font-display text-[20px] font-bold tabular-nums leading-tight mt-0.5">
              ~{rmr.rmrDay} <span className="text-[12px] font-semibold">kcal/day</span>
            </p>
            <p className="text-[11px] font-medium mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {rmr.confidenceLabel}
            </p>
          </div>
        </div>
        <p className="text-[11.5px] leading-snug" style={{ color: 'var(--text-secondary)' }}>
          Without a heart-rate wearable, calories remain a calibrated estimate (~±12–22%).
        </p>
      </section>

      {error && (
        <p
          role="alert"
          className="text-[12.5px] font-semibold px-3.5 py-2.5 rounded-[16px]"
          style={{
            backgroundColor: isDark ? '#331A22' : '#FFF1F2',
            color: isDark ? '#FDA4AF' : '#BE123C',
          }}
        >
          {error}
        </p>
      )}

      <div className="flex items-center gap-2.5">
        <button
          id="body-profile-save-btn"
          type="submit"
          className="flex-1 h-[48px] rounded-full text-white font-display text-[15px] font-semibold flex items-center justify-center gap-2 tap-bounce"
          style={{ backgroundColor: justSaved ? '#059669' : '#E5484D' }}
        >
          {justSaved ? (
            <>
              <Check className="w-4 h-4" strokeWidth={2.8} />
              Saved!
            </>
          ) : (
            'Save Details'
          )}
        </button>

        {hasAnySaved && (
          <button
            id="body-profile-clear-btn"
            type="button"
            onClick={handleClear}
            className="h-[48px] px-4 rounded-full surface-soft text-[13px] font-semibold flex items-center gap-1.5 tap-bounce"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="Clear body profile details"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            Clear
          </button>
        )}
      </div>
    </form>
  );
}
