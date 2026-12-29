import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Ruler, Scale, Check, Trash2 } from 'lucide-react';
import type { BodyProfile, HeightUnit, ThemeMode, WeightUnit } from '../types/workout';
import { DEFAULT_BODY_PROFILE, normalizeBodyProfile } from '../utils/storage';
import { computeBmi, computeBmr } from '../utils/workoutSummary';

interface BodyProfilePanelProps {
  profile: BodyProfile;
  theme: ThemeMode;
  onSave: (next: BodyProfile) => void;
  onSaved?: () => void;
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

  const [showOptional, setShowOptional] = useState<boolean>(
    Boolean(profile.age != null || profile.sex)
  );
  const [ageInput, setAgeInput] = useState<string>(
    profile.age != null ? String(profile.age) : ''
  );
  const [sex, setSex] = useState<'male' | 'female' | null>(profile.sex ?? null);
  const [error, setError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  // Sync draft when profile changes externally (e.g. backup restore)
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
  }, [profile]);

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
    return {
      weightKg: validW,
      weightUnit,
      heightCm: validH,
      heightUnit,
      age: validA,
      sex,
    };
  }, [parsedWeightKg, parsedHeightCm, parsedAge, weightUnit, heightUnit, sex]);

  const bmi = useMemo(() => computeBmi(previewProfile), [previewProfile]);
  const bmr = useMemo(() => computeBmr(previewProfile), [previewProfile]);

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

    const normalized = normalizeBodyProfile({
      weightKg: parsedWeightKg,
      weightUnit,
      heightCm: parsedHeightCm,
      heightUnit,
      age: parsedAge,
      sex,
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
    onSave({ ...DEFAULT_BODY_PROFILE, weightUnit, heightUnit });
  };

  const hasAnySaved =
    profile.weightKg !== null ||
    profile.heightCm !== null ||
    profile.age != null ||
    profile.sex != null;

  return (
    <form onSubmit={handleSave} className={compact ? 'space-y-3.5' : 'space-y-4'}>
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
          {profile.weightKg === null && (
            <p className="text-[11.5px]" style={{ color: 'var(--text-secondary)' }}>
              Until saved, estimates use a labeled 70 kg average reference.
            </p>
          )}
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
                placeholder="e.g. 175"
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
                <span
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[12.5px] font-semibold pointer-events-none"
                  style={{ color: 'var(--text-secondary)' }}
                >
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
                  placeholder="9"
                  className="w-full h-[46px] rounded-[18px] surface-soft px-4 pr-10 font-semibold tabular-nums outline-none"
                  style={{ fontSize: '16px', color: 'var(--text-primary)' }}
                />
                <span
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[12.5px] font-semibold pointer-events-none"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  in
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="h-px" style={{ backgroundColor: 'var(--border)' }} />

        {/* Collapsed Optional Section: Age & Sex */}
        <div className="space-y-3">
          <button
            type="button"
            id="body-optional-toggle"
            aria-expanded={showOptional}
            onClick={() => setShowOptional((v) => !v)}
            className="w-full flex items-center justify-between text-[13px] font-semibold py-0.5 tap-bounce"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span>More accuracy — optional</span>
            {showOptional ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showOptional && (
            <div className="grid grid-cols-1 gap-3 pt-1">
              <div className="space-y-1.5">
                <label
                  htmlFor="body-age-input"
                  className="text-[12px] font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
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
                  placeholder="e.g. 24"
                  className="w-full h-[44px] rounded-[18px] surface-soft px-4 font-semibold tabular-nums outline-none"
                  style={{ fontSize: '16px', color: 'var(--text-primary)' }}
                />
              </div>

              <div className="space-y-1.5">
                <span className="text-[12px] font-semibold block" style={{ color: 'var(--text-secondary)' }}>
                  Sex (for resting BMR)
                </span>
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-full surface-soft" role="group" aria-label="Sex">
                  {(
                    [
                      { id: null, label: 'Not set' },
                      { id: 'male', label: 'Male' },
                      { id: 'female', label: 'Female' },
                    ] as Array<{ id: 'male' | 'female' | null; label: string }>
                  ).map((opt) => {
                    const active = sex === opt.id;
                    return (
                      <button
                        key={String(opt.id)}
                        type="button"
                        onClick={() => setSex(opt.id)}
                        className="h-8 rounded-full text-[12px] font-semibold tap-bounce"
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
          )}
        </div>
      </section>

      {/* Live Flat Preview Card */}
      {(bmi || bmr) && (
        <section
          className="rounded-[24px] p-4 space-y-2.5"
          style={{
            backgroundColor: isDark ? '#141821' : '#FFFFFF',
            border: '1px solid var(--border)',
          }}
        >
          <div className={`grid gap-3 ${bmr ? 'grid-cols-2' : 'grid-cols-1'}`}>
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
            {bmr && (
              <div className="rounded-[18px] surface-soft px-3.5 py-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                  Baseline BMR
                </p>
                <p className="font-display text-[20px] font-bold tabular-nums leading-tight mt-0.5">
                  ~{bmr} <span className="text-[12px] font-semibold">kcal/day</span>
                </p>
                <p className="text-[11px] font-medium mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  at rest
                </p>
              </div>
            )}
          </div>
          <p className="text-[11.5px] leading-snug" style={{ color: 'var(--text-secondary)' }}>
            Calorie burn depends mainly on your body weight, workout duration, and intensity. Height adds body/BMR context.
          </p>
        </section>
      )}

      {!bmi && !bmr && (
        <p className="text-[11.5px] leading-snug px-1" style={{ color: 'var(--text-secondary)' }}>
          Calorie burn depends mainly on your body weight, workout duration, and intensity. Height adds body/BMR context.
        </p>
      )}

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
