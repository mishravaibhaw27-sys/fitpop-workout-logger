import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Droplets,
  Minus,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { getBodyTypeInfo } from '../data/bodyTypes';
import {
  DIET_FOODS,
  DIET_FOOD_MAP,
  SUGGESTED_MEALS,
  computeDietTargets,
  type DietFoodItem,
} from '../data/dietFoods';
import { useTranslation } from '../i18n';
import type {
  BodyProfile,
  DietActivityLevel,
  DietDayLog,
  DietGoalType,
  DietGoals,
  DietLogItem,
  DietLogsMap,
  DietMealSlot,
  DietPreference,
  ThemeMode,
} from '../types/workout';
import { createId, getTodayStr } from '../utils/date';
import { AccessibleOverlay } from './AccessibleOverlay';
import { BackButton } from './BackButton';

interface DietTrackerOverlayProps {
  isOpen: boolean;
  theme: ThemeMode;
  bodyProfile: BodyProfile;
  dietGoals: DietGoals;
  dietLogs: DietLogsMap;
  onChangeGoals: (next: DietGoals) => void;
  onChangeLogs: (next: DietLogsMap) => void;
  onOpenBodyType: () => void;
  onOpenBodyProfile: () => void;
  onClose: () => void;
}

const SLOTS: DietMealSlot[] = ['morning', 'afternoon', 'evening', 'night'];

function shiftDateStr(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

export function DietTrackerOverlay({
  isOpen,
  theme,
  bodyProfile,
  dietGoals,
  dietLogs,
  onChangeGoals,
  onChangeLogs,
  onOpenBodyType,
  onOpenBodyProfile,
  onClose,
}: DietTrackerOverlayProps) {
  const isDark = theme === 'dark';
  const { t, locale, formatShortDate } = useTranslation();
  const todayStr = getTodayStr();
  const [dateStr, setDateStr] = useState(todayStr);

  // Collapsible setup once user has configured goal or custom target
  const [setupOpen, setSetupOpen] = useState<boolean>(
    () => bodyProfile.bodyType == null && dietGoals.customTargetKcal == null
  );
  const [showActDiet, setShowActDiet] = useState(false);
  const [editingCustomKcal, setEditingCustomKcal] = useState(false);
  const [customKcalDraft, setCustomKcalDraft] = useState('');
  const [showSuggested, setShowSuggested] = useState(false);

  // Food Picker sub-overlay
  const [pickerSlot, setPickerSlot] = useState<DietMealSlot | null>(null);
  const [foodQuery, setFoodQuery] = useState('');
  const [foodFilter, setFoodFilter] = useState<'all' | 'veg' | 'egg' | 'non_veg'>('all');
  const [customMode, setCustomMode] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customServing, setCustomServing] = useState('');
  const [customKcal, setCustomKcal] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCarbs, setCustomCarbs] = useState('');
  const [customFat, setCustomFat] = useState('');

  const targets = useMemo(
    () => computeDietTargets(bodyProfile, dietGoals),
    [bodyProfile, dietGoals]
  );

  const dayLog: DietDayLog = dietLogs[dateStr] ?? { items: [], waterGlasses: 0 };

  const totals = useMemo(() => {
    let kcal = 0;
    let protein = 0;
    let carbs = 0;
    let fat = 0;
    const bySlot: Record<DietMealSlot, number> = {
      morning: 0,
      afternoon: 0,
      evening: 0,
      night: 0,
    };
    for (const it of dayLog.items) {
      const k = it.kcal * it.qty;
      kcal += k;
      protein += it.protein * it.qty;
      carbs += it.carbs * it.qty;
      fat += it.fat * it.qty;
      const s: DietMealSlot = it.mealSlot || 'morning';
      bySlot[s] = (bySlot[s] ?? 0) + k;
    }
    return {
      kcal: Math.round(kcal),
      protein: Math.round(protein),
      carbs: Math.round(carbs),
      fat: Math.round(fat),
      bySlot: {
        morning: Math.round(bySlot.morning),
        afternoon: Math.round(bySlot.afternoon),
        evening: Math.round(bySlot.evening),
        night: Math.round(bySlot.night),
      },
    };
  }, [dayLog.items]);

  const pct = targets.targetKcal > 0 ? totals.kcal / targets.targetKcal : 0;
  const barScale = Math.max(0, Math.min(1, pct));
  const barColor =
    pct > 1.05 ? '#E5484D' : pct >= 0.9 ? '#10B981' : '#F59E0B';

  const diff = targets.targetKcal - totals.kcal;
  const statusLine =
    pct > 1.05
      ? `~${Math.abs(diff)} kcal ${t('dietOverTarget')}`
      : pct >= 0.9
      ? diff > 0
        ? `~${diff} kcal ${t('dietKcalLeft')} · ${t('dietCloseToTarget')}`
        : t('dietOnTarget')
      : `~${Math.max(0, diff)} kcal ${t('dietKcalLeft')}`;

  const statusColor =
    pct > 1.05 ? '#E5484D' : pct >= 0.9 ? '#059669' : 'var(--text-secondary)';

  const slotLabel = (slot: DietMealSlot) => {
    if (slot === 'morning') return t('dietSlotMorning');
    if (slot === 'afternoon') return t('dietSlotAfternoon');
    if (slot === 'evening') return t('dietSlotEvening');
    return t('dietSlotNight');
  };

  const slotSub = (slot: DietMealSlot) => {
    if (slot === 'morning') return t('dietSlotMorningSub');
    if (slot === 'afternoon') return t('dietSlotAfternoonSub');
    if (slot === 'evening') return t('dietSlotEveningSub');
    return t('dietSlotNightSub');
  };

  const updateDayLog = (updater: (prev: DietDayLog) => DietDayLog) => {
    const prevDay = dietLogs[dateStr] ?? { items: [], waterGlasses: 0 };
    const nextDay = updater(prevDay);
    onChangeLogs({
      ...dietLogs,
      [dateStr]: nextDay,
    });
  };

  const addCatalogFood = (food: DietFoodItem, slot: DietMealSlot, qty = 1) => {
    updateDayLog((prev) => {
      const existing = prev.items.find((i) => i.foodId === food.id && i.mealSlot === slot);
      if (existing) {
        return {
          ...prev,
          items: prev.items.map((i) =>
            i.id === existing.id ? { ...i, qty: Math.round((i.qty + qty) * 2) / 2 } : i
          ),
        };
      }
      const nextItem: DietLogItem = {
        id: createId(),
        foodId: food.id,
        mealSlot: slot,
        name: food.names[locale] ?? food.names['en-US'],
        servingLabel: food.servingLabel,
        qty,
        kcal: food.kcal,
        protein: food.protein,
        carbs: food.carbs,
        fat: food.fat,
      };
      return { ...prev, items: [...prev.items, nextItem] };
    });
  };

  const handleAddCustomFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pickerSlot) return;
    const name = customName.trim();
    const kcalVal = Number(customKcal);
    if (!name || !Number.isFinite(kcalVal) || kcalVal < 0) return;
    const pVal = Number(customProtein) || 0;
    const cVal = Number(customCarbs) || 0;
    const fVal = Number(customFat) || 0;
    const newItem: DietLogItem = {
      id: createId(),
      mealSlot: pickerSlot,
      name,
      servingLabel: customServing.trim() || '1 serving',
      qty: 1,
      kcal: Math.round(kcalVal),
      protein: Math.round(pVal * 10) / 10,
      carbs: Math.round(cVal * 10) / 10,
      fat: Math.round(fVal * 10) / 10,
      isCustom: true,
    };
    updateDayLog((prev) => ({ ...prev, items: [...prev.items, newItem] }));
    setCustomName('');
    setCustomServing('');
    setCustomKcal('');
    setCustomProtein('');
    setCustomCarbs('');
    setCustomFat('');
    setCustomMode(false);
    setPickerSlot(null);
  };

  const changeItemQty = (itemId: string, delta: number) => {
    updateDayLog((prev) => ({
      ...prev,
      items: prev.items
        .map((i) => (i.id === itemId ? { ...i, qty: Math.round((i.qty + delta) * 2) / 2 } : i))
        .filter((i) => i.qty > 0),
    }));
  };

  const removeItem = (itemId: string) => {
    updateDayLog((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.id !== itemId),
    }));
  };

  const changeWater = (delta: number) => {
    updateDayLog((prev) => ({
      ...prev,
      waterGlasses: Math.max(0, Math.min(30, prev.waterGlasses + delta)),
    }));
  };

  const filteredFoods = useMemo(() => {
    const q = foodQuery.trim().toLowerCase();
    return DIET_FOODS.filter((f) => {
      if (foodFilter !== 'all' && f.dietType !== foodFilter) return false;
      if (!q) return true;
      const inNames = Object.values(f.names).some((n) => n.toLowerCase().includes(q));
      const inAliases = (f.aliases ?? []).some((a) => a.toLowerCase().includes(q));
      return inNames || inAliases;
    });
  }, [foodQuery, foodFilter]);

  const filteredSuggestions = useMemo(() => {
    return SUGGESTED_MEALS.filter((m) => {
      const prefOk =
        dietGoals.dietPref === 'non_veg'
          ? true
          : dietGoals.dietPref === 'eggetarian'
          ? m.dietType !== 'non_veg'
          : m.dietType === 'veg';
      const goalOk = m.goal === 'any' || m.goal === dietGoals.goal;
      return prefOk && goalOk;
    });
  }, [dietGoals.dietPref, dietGoals.goal]);

  const handleSaveCustomKcal = () => {
    const n = Math.round(Number(customKcalDraft));
    if (Number.isFinite(n) && n >= 1200 && n <= 6000) {
      onChangeGoals({ ...dietGoals, customTargetKcal: n });
    }
    setEditingCustomKcal(false);
    setCustomKcalDraft('');
  };

  const btInfo = getBodyTypeInfo(bodyProfile.bodyType);
  const btLang = locale === 'hi-Latn' || locale === 'hi' ? 'hi' : 'en';
  const dateDisplay =
    dateStr === todayStr
      ? t('today')
      : dateStr === shiftDateStr(todayStr, -1)
      ? t('yesterday')
      : formatShortDate(dateStr);

  const goalLabel = (g: DietGoalType) =>
    g === 'fat_loss'
      ? t('dietGoalFatLoss')
      : g === 'muscle_gain'
      ? t('dietGoalMuscleGain')
      : t('dietGoalMaintain');

  return (
    <>
      <AccessibleOverlay
        isOpen={isOpen}
        onClose={onClose}
        id="diet-tracker-overlay"
        ariaLabelledBy="diet-tracker-title"
        closeOnBack
        bare
        className="fixed inset-0 z-[70] flex flex-col"
      >
        <div
          className="w-full h-[100dvh] flex flex-col overflow-hidden"
          style={{ backgroundColor: 'var(--bg-app)', color: 'var(--text-primary)' }}
        >
          {/* Header + Compact Date Switcher */}
          <header
            className="px-3.5 pb-2.5 border-b shrink-0 space-y-2"
            style={{
              paddingTop: 'calc(env(safe-area-inset-top) + 10px)',
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border)',
            }}
          >
            <div className="flex items-center justify-between gap-2 max-w-lg mx-auto">
              <div className="flex items-center gap-1 min-w-0">
                <BackButton onClick={onClose} ariaLabel={t('back')} />
                <h1 id="diet-tracker-title" className="font-display text-[18px] font-bold truncate">
                  {t('dietTitle')}
                </h1>
              </div>

              <div
                className="inline-flex items-center gap-0.5 rounded-full px-1 py-0.5 shrink-0"
                style={{ backgroundColor: 'var(--bg-subtle)' }}
              >
                <button
                  type="button"
                  onClick={() => setDateStr((d) => shiftDateStr(d, -1))}
                  className="w-8 h-8 rounded-full flex items-center justify-center tap-bounce"
                  aria-label="Previous day"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-1.5 text-[12px] font-bold tabular-nums min-w-[46px] text-center">
                  {dateDisplay}
                </span>
                <button
                  type="button"
                  disabled={dateStr >= todayStr}
                  onClick={() => setDateStr((d) => shiftDateStr(d, 1))}
                  className="w-8 h-8 rounded-full flex items-center justify-center tap-bounce disabled:opacity-30"
                  aria-label="Next day"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </header>

          {/* Main Scroll Area */}
          <div
            className="flex-1 overflow-y-auto overscroll-contain px-4 py-3.5 space-y-3.5 max-w-lg w-full mx-auto"
            style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 28px)' }}
          >
            {/* HERO LIVE CALORIE PROGRESS BAR CARD (Always visible at top!) */}
            <section
              id="diet-hero-card"
              className="surface-card rounded-[24px] p-4 space-y-3"
            >
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-1.5 tabular-nums">
                  <span
                    id="diet-logged-kcal"
                    className="font-display text-[28px] font-bold leading-none"
                  >
                    {totals.kcal.toLocaleString()}
                  </span>
                  <span className="text-[14px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    / {targets.targetKcal.toLocaleString()} kcal
                  </span>
                </div>
                <span
                  id="diet-pct-pill"
                  className="text-[11.5px] font-bold px-2.5 py-0.5 rounded-full tabular-nums"
                  style={{
                    backgroundColor:
                      pct > 1.05
                        ? isDark
                          ? '#331A22'
                          : '#FEE2E2'
                        : pct >= 0.9
                        ? isDark
                          ? '#142B22'
                          : '#ECFDF5'
                        : isDark
                        ? '#2B2216'
                        : '#FEF3C7',
                    color:
                      pct > 1.05
                        ? isDark
                          ? '#FDA4AF'
                          : '#B91C1C'
                        : pct >= 0.9
                        ? isDark
                          ? '#6EE7B7'
                          : '#047857'
                        : isDark
                        ? '#FCD34D'
                        : '#B45309',
                  }}
                >
                  {Math.round(pct * 100)}%
                </span>
              </div>

              {/* Flat GPU-only scaleX Calorie Bar (Zero blur, zero layout thrash) */}
              <div
                className="w-full h-[12px] rounded-full overflow-hidden"
                style={{ backgroundColor: 'var(--bg-subtle)' }}
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={targets.targetKcal}
                aria-valuenow={totals.kcal}
              >
                <div
                  id="diet-calorie-bar-fill"
                  className="h-full w-full origin-left rounded-full"
                  style={{
                    backgroundColor: barColor,
                    transform: `scaleX(${barScale})`,
                    transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease-out',
                  }}
                />
              </div>

              <p
                id="diet-status-line"
                className="text-[13px] font-semibold tabular-nums"
                style={{ color: statusColor }}
              >
                {statusLine}
              </p>

              {/* Compact 4-Slot Pace Strip */}
              <p
                className="text-[11.5px] font-medium tabular-nums leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t('dietSlotMorning')}: <strong>{totals.bySlot.morning}</strong> ·{' '}
                {t('dietSlotAfternoon')}: <strong>{totals.bySlot.afternoon}</strong> ·{' '}
                {t('dietSlotEvening')}: <strong>{totals.bySlot.evening}</strong> ·{' '}
                {t('dietSlotNight')}: <strong>{totals.bySlot.night}</strong>
              </p>

              {/* 3-Column Mini Macro Bars */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                {(
                  [
                    { label: t('dietProtein'), val: totals.protein, target: targets.proteinG, color: '#2563EB' },
                    { label: t('dietCarbs'), val: totals.carbs, target: targets.carbsG, color: '#F59E0B' },
                    { label: t('dietFat'), val: totals.fat, target: targets.fatG, color: '#EC4899' },
                  ] as const
                ).map((m) => {
                  const s = m.target > 0 ? Math.min(1, m.val / m.target) : 0;
                  return (
                    <div key={m.label} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold tabular-nums">
                        <span style={{ color: 'var(--text-secondary)' }}>{m.label}</span>
                        <span>
                          {m.val}/{m.target}g
                        </span>
                      </div>
                      <div className="h-[6px] w-full rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                        <div
                          className="h-full w-full origin-left rounded-full"
                          style={{
                            backgroundColor: m.color,
                            transform: `scaleX(${s})`,
                            transition: 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Slim Water Tracker Row */}
              <div
                className="pt-2 border-t flex items-center justify-between gap-2"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Droplets className="w-4 h-4 shrink-0" style={{ color: '#0284C7' }} aria-hidden="true" />
                  <span className="text-[12.5px] font-semibold tabular-nums truncate">
                    {t('dietWater')}: {dayLog.waterGlasses}/{targets.waterGlasses} {t('dietGlasses')}
                    <span className="ml-1.5 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      ({((dayLog.waterGlasses * 250) / 1000).toFixed(2)} {t('dietLitersUnit')})
                    </span>
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label="Remove water glass"
                    onClick={() => changeWater(-1)}
                    className="w-8 h-8 rounded-full surface-soft flex items-center justify-center tap-bounce"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    id="diet-water-add-btn"
                    type="button"
                    onClick={() => changeWater(1)}
                    className="h-8 px-2.5 rounded-full text-[11.5px] font-bold text-white tap-bounce"
                    style={{ backgroundColor: '#0284C7' }}
                  >
                    + 250 ml
                  </button>
                </div>
              </div>
            </section>

            {/* COLLAPSIBLE STEP-BY-STEP SETUP CARD (Body Type -> Goal -> Calculated Readout) */}
            <section className="surface-card rounded-[22px] overflow-hidden">
              <button
                id="diet-setup-toggle"
                type="button"
                aria-expanded={setupOpen}
                onClick={() => setSetupOpen((v) => !v)}
                className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left tap-bounce"
              >
                <div className="min-w-0">
                  <p className="text-[13.5px] font-bold leading-tight truncate">
                    {t('dietSetupSummary')}: {goalLabel(dietGoals.goal)}
                  </p>
                  <p className="text-[11.5px] font-medium tabular-nums truncate mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {t('dietMaintenance')}: ~{targets.maintenanceKcal} · {t('dietDailyTarget')}: ~{targets.targetKcal} {t('dietKcalPerDay')}
                  </p>
                </div>
                {setupOpen ? (
                  <ChevronUp className="w-4 h-4 shrink-0" style={{ color: 'var(--text-secondary)' }} />
                ) : (
                  <ChevronDown className="w-4 h-4 shrink-0" style={{ color: 'var(--text-secondary)' }} />
                )}
              </button>

              {setupOpen && (
                <div
                  className="px-4 pb-4 pt-3 border-t space-y-3.5"
                  style={{ borderColor: 'var(--border)' }}
                >
                  {/* Step 1: Body Type */}
                  <div className="space-y-1.5">
                    <p className="text-[11.5px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                      {t('dietStep1BodyType')}
                    </p>
                    <button
                      type="button"
                      onClick={onOpenBodyType}
                      className="w-full rounded-[16px] surface-soft px-3.5 py-2.5 flex items-center justify-between gap-2 text-left tap-bounce"
                    >
                      <span className="text-[13px] font-semibold truncate">
                        {btInfo ? btInfo[btLang].label : t('bodyTypeNotSet')}
                      </span>
                      <span className="text-[12px] font-bold shrink-0" style={{ color: '#E5484D' }}>
                        {t('bodyTypeMatchCta')}
                      </span>
                    </button>
                  </div>

                  {/* Step 2: Goal */}
                  <div className="space-y-1.5">
                    <p className="text-[11.5px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                      {t('dietStep2Goal')}
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['fat_loss', 'maintain', 'muscle_gain'] as DietGoalType[]).map((g) => {
                        const active = dietGoals.goal === g;
                        return (
                          <button
                            key={g}
                            id={`diet-goal-${g}`}
                            type="button"
                            onClick={() => onChangeGoals({ ...dietGoals, goal: g })}
                            className="min-h-[38px] px-2 rounded-full text-[11.5px] font-semibold leading-tight tap-bounce"
                            style={
                              active
                                ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                                : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }
                            }
                          >
                            {goalLabel(g)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Collapsed Activity & Diet */}
                  <div>
                    <button
                      type="button"
                      aria-expanded={showActDiet}
                      onClick={() => setShowActDiet((v) => !v)}
                      className="w-full flex items-center justify-between py-1 text-[12px] font-semibold"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <span>{t('dietActivityDiet')}</span>
                      {showActDiet ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    {showActDiet && (
                      <div className="space-y-2.5 pt-2">
                        <div className="grid grid-cols-4 gap-1">
                          {(
                            [
                              ['low', t('dietActivityLow')],
                              ['moderate', t('dietActivityModerate')],
                              ['active', t('dietActivityActive')],
                              ['very_active', t('dietActivityVeryActive')],
                            ] as Array<[DietActivityLevel, string]>
                          ).map(([id, label]) => (
                            <button
                              key={id}
                              type="button"
                              onClick={() => onChangeGoals({ ...dietGoals, activity: id })}
                              className="min-h-[34px] px-1.5 rounded-full text-[11px] font-semibold"
                              style={
                                dietGoals.activity === id
                                  ? { backgroundColor: isDark ? '#F3F4F6' : '#14171F', color: isDark ? '#14171F' : '#FFFFFF' }
                                  : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }
                              }
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {(
                            [
                              ['veg', t('dietPrefVeg')],
                              ['eggetarian', t('dietPrefEgg')],
                              ['non_veg', t('dietPrefNonVeg')],
                            ] as Array<[DietPreference, string]>
                          ).map(([id, label]) => (
                            <button
                              key={id}
                              type="button"
                              onClick={() => onChangeGoals({ ...dietGoals, dietPref: id })}
                              className="min-h-[34px] px-2 rounded-full text-[11.5px] font-semibold"
                              style={
                                dietGoals.dietPref === id
                                  ? { backgroundColor: '#059669', color: '#FFFFFF' }
                                  : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }
                              }
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Step 3: Calculated Calories Readout + Custom Override */}
                  <div
                    className="rounded-[18px] p-3 space-y-2"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div className="flex items-center justify-between text-[12.5px] tabular-nums">
                      <span style={{ color: 'var(--text-secondary)' }}>{t('dietMaintenance')}</span>
                      <strong>~{targets.maintenanceKcal} {t('dietKcalPerDay')}</strong>
                    </div>
                    <div className="flex items-center justify-between text-[13px] tabular-nums">
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {t('dietDailyTarget')} {targets.isCustomTarget ? '(Custom)' : ''}
                      </span>
                      <div className="flex items-center gap-2">
                        <strong style={{ color: '#E5484D' }}>
                          ~{targets.targetKcal} {t('dietKcalPerDay')}
                        </strong>
                        <button
                          id="diet-edit-target-btn"
                          type="button"
                          onClick={() => {
                            setCustomKcalDraft(String(targets.targetKcal));
                            setEditingCustomKcal((v) => !v);
                          }}
                          className="text-[11.5px] font-bold inline-flex items-center gap-1"
                          style={{ color: '#2563EB' }}
                        >
                          <Pencil className="w-3 h-3" />
                          {t('dietCustomTarget')}
                        </button>
                      </div>
                    </div>

                    {editingCustomKcal && (
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          id="diet-custom-kcal-input"
                          type="number"
                          inputMode="numeric"
                          min={1200}
                          max={6000}
                          value={customKcalDraft}
                          onChange={(e) => setCustomKcalDraft(e.target.value)}
                          placeholder="e.g. 1600"
                          className="flex-1 h-10 rounded-[12px] px-3 font-bold tabular-nums outline-none"
                          style={{
                            fontSize: '16px',
                            backgroundColor: 'var(--bg-surface)',
                            color: 'var(--text-primary)',
                            border: '1px solid var(--border)',
                          }}
                        />
                        <button
                          id="diet-save-custom-kcal-btn"
                          type="button"
                          onClick={handleSaveCustomKcal}
                          className="h-10 px-3.5 rounded-full text-white text-[12px] font-bold"
                          style={{ backgroundColor: '#E5484D' }}
                        >
                          {t('save')}
                        </button>
                        {targets.isCustomTarget && (
                          <button
                            type="button"
                            onClick={() => {
                              onChangeGoals({ ...dietGoals, customTargetKcal: null });
                              setEditingCustomKcal(false);
                            }}
                            className="h-10 px-3 rounded-full text-[11.5px] font-semibold"
                            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }}
                          >
                            {t('dietResetAuto')}
                          </button>
                        )}
                      </div>
                    )}

                    {targets.isUsingDefaultProfile && (
                      <button
                        type="button"
                        onClick={onOpenBodyProfile}
                        className="text-[11.5px] font-semibold inline-flex items-center gap-1 pt-0.5"
                        style={{ color: '#D97706' }}
                      >
                        <span>{t('dietUsingDefaultWeight')}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </section>

            {/* 4 MEAL SLOTS (Morning / Afternoon / Evening / Night) */}
            <div className="space-y-3">
              {SLOTS.map((slot) => {
                const slotItems = dayLog.items.filter((i) => (i.mealSlot || 'morning') === slot);
                const slotKcal = totals.bySlot[slot];
                const countLabel =
                  slotItems.length === 1 ? t('dietItemSingular') : t('dietItemPlural');
                return (
                  <section
                    key={slot}
                    id={`diet-slot-${slot}`}
                    className="surface-card rounded-[22px] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="font-display text-[15.5px] font-bold leading-tight truncate">
                          {slotLabel(slot)}{' '}
                          <span className="text-[12px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                            · {slotSub(slot)}
                          </span>
                        </h2>
                        <p className="text-[11.5px] font-medium tabular-nums mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                          {slotItems.length} {countLabel} · ~{slotKcal} kcal
                        </p>
                      </div>
                      <button
                        id={`diet-add-${slot}-btn`}
                        type="button"
                        onClick={() => {
                          setFoodQuery('');
                          setCustomMode(false);
                          setPickerSlot(slot);
                        }}
                        className="h-9 px-3 rounded-full text-[12px] font-bold inline-flex items-center gap-1 shrink-0 tap-bounce"
                        style={{
                          backgroundColor: isDark ? '#2A181C' : '#FCEAEA',
                          color: '#E5484D',
                        }}
                      >
                        <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                        {t('dietAddFood')}
                      </button>
                    </div>

                    {slotItems.length === 0 ? (
                      <p className="text-[12px] py-1" style={{ color: 'var(--text-secondary)' }}>
                        {t('dietEmptySlot')}
                      </p>
                    ) : (
                      <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
                        {slotItems.map((it) => {
                          const displayName = it.foodId
                            ? DIET_FOOD_MAP.get(it.foodId)?.names[locale] ?? it.name
                            : it.name;
                          return (
                            <div
                              key={it.id}
                              className="py-2 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0 flex-1">
                                <p className="text-[13.5px] font-semibold truncate">
                                  {it.qty}× {displayName}
                                </p>
                                <p className="text-[11.5px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                                  {Math.round(it.kcal * it.qty)} kcal · P {Math.round(it.protein * it.qty)}g · {it.servingLabel}
                                </p>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  aria-label={`Decrease ${displayName}`}
                                  onClick={() => changeItemQty(it.id, -1)}
                                  className="w-7 h-7 rounded-full surface-soft flex items-center justify-center tap-bounce"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Increase ${displayName}`}
                                  onClick={() => changeItemQty(it.id, 1)}
                                  className="w-7 h-7 rounded-full surface-soft flex items-center justify-center tap-bounce"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Remove ${displayName}`}
                                  onClick={() => removeItem(it.id)}
                                  className="w-7 h-7 rounded-full flex items-center justify-center tap-bounce"
                                  style={{ color: '#E5484D' }}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>

            {/* Optional Collapsible Suggested Meals */}
            {filteredSuggestions.length > 0 && (
              <section className="surface-card rounded-[22px] overflow-hidden">
                <button
                  type="button"
                  aria-expanded={showSuggested}
                  onClick={() => setShowSuggested((v) => !v)}
                  className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left tap-bounce"
                >
                  <span className="flex items-center gap-2 text-[13px] font-bold">
                    <Sparkles className="w-4 h-4" style={{ color: '#059669' }} />
                    {t('dietSuggestedMeals')}
                  </span>
                  {showSuggested ? (
                    <ChevronUp className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
                  ) : (
                    <ChevronDown className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
                  )}
                </button>
                {showSuggested && (
                  <div className="px-4 pb-3 pt-1 border-t space-y-2" style={{ borderColor: 'var(--border)' }}>
                    {filteredSuggestions.map((tpl) => {
                      const mealKcal = tpl.items.reduce((sum, ref) => {
                        const f = DIET_FOOD_MAP.get(ref.foodId);
                        return sum + (f ? f.kcal * ref.qty : 0);
                      }, 0);
                      return (
                        <div
                          key={tpl.id}
                          className="rounded-[16px] surface-soft px-3 py-2 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold truncate">{tpl.title}</p>
                            <p className="text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                              {slotLabel(tpl.slot)} · ~{Math.round(mealKcal)} kcal
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              for (const ref of tpl.items) {
                                const f = DIET_FOOD_MAP.get(ref.foodId);
                                if (f) addCatalogFood(f, tpl.slot, ref.qty);
                              }
                            }}
                            className="h-8 px-3 rounded-full text-[11.5px] font-bold text-white shrink-0 tap-bounce"
                            style={{ backgroundColor: '#059669' }}
                          >
                            + {t('dietLogBtn')}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            <p className="text-[11.5px] leading-snug text-center px-2" style={{ color: 'var(--text-secondary)' }}>
              {t('dietDisclaimer')}
            </p>
          </div>
        </div>
      </AccessibleOverlay>

      {/* Desi Food Quick-Add Picker */}
      <AccessibleOverlay
        isOpen={Boolean(pickerSlot)}
        onClose={() => setPickerSlot(null)}
        id="diet-food-picker-overlay"
        ariaLabelledBy="diet-picker-title"
        closeOnBack
        className="fixed inset-0 z-[75] flex items-end justify-center p-2"
        backdropStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
      >
        <div
          className="w-full max-w-lg max-h-[84dvh] rounded-[28px] flex flex-col overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-4 pt-3.5 pb-2.5 border-b space-y-2.5" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 min-w-0">
                <BackButton onClick={() => setPickerSlot(null)} ariaLabel={t('close')} />
                <h3 id="diet-picker-title" className="font-display text-[17px] font-bold truncate">
                  {t('dietAddFood')} · {pickerSlot ? slotLabel(pickerSlot) : ''}
                </h3>
              </div>
              <button
                id="diet-custom-food-toggle"
                type="button"
                onClick={() => setCustomMode((v) => !v)}
                className="h-8 px-3 rounded-full text-[12px] font-bold shrink-0 tap-bounce"
                style={
                  customMode
                    ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                    : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }
                }
              >
                {customMode ? t('cancel') : `+ ${t('dietCustomFood')}`}
              </button>
            </div>

            {!customMode && (
              <>
                <div className="rounded-full surface-soft h-10 px-3 flex items-center gap-2">
                  <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-secondary)' }} />
                  <input
                    id="diet-food-search"
                    type="search"
                    value={foodQuery}
                    onChange={(e) => setFoodQuery(e.target.value)}
                    placeholder={t('dietFoodSearchPlaceholder')}
                    className="flex-1 bg-transparent outline-none"
                    style={{ fontSize: '16px', color: 'var(--text-primary)' }}
                  />
                  {foodQuery && (
                    <button type="button" onClick={() => setFoodQuery('')} aria-label="Clear">
                      <X className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
                    </button>
                  )}
                </div>

                <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                  {(
                    [
                      ['all', t('dietFilterAll')],
                      ['veg', t('dietFilterVeg')],
                      ['egg', t('dietFilterEgg')],
                      ['non_veg', t('dietFilterNonVeg')],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setFoodFilter(id)}
                      className="shrink-0 h-8 px-3 rounded-full text-[12px] font-semibold"
                      style={
                        foodFilter === id
                          ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                          : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }
                      }
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {customMode ? (
            <form onSubmit={handleAddCustomFood} className="p-4 space-y-3 overflow-y-auto">
              <input
                required
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder={t('dietCustomNamePlaceholder')}
                className="w-full h-11 rounded-[14px] surface-soft px-3.5 outline-none font-medium"
                style={{ fontSize: '16px', color: 'var(--text-primary)' }}
              />
              <input
                value={customServing}
                onChange={(e) => setCustomServing(e.target.value)}
                placeholder={t('dietCustomServingPlaceholder')}
                className="w-full h-11 rounded-[14px] surface-soft px-3.5 outline-none font-medium"
                style={{ fontSize: '16px', color: 'var(--text-primary)' }}
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  type="number"
                  inputMode="numeric"
                  value={customKcal}
                  onChange={(e) => setCustomKcal(e.target.value)}
                  placeholder="kcal *"
                  className="w-full h-11 rounded-[14px] surface-soft px-3.5 outline-none font-bold tabular-nums"
                  style={{ fontSize: '16px', color: 'var(--text-primary)' }}
                />
                <input
                  type="number"
                  inputMode="decimal"
                  value={customProtein}
                  onChange={(e) => setCustomProtein(e.target.value)}
                  placeholder={`${t('dietProtein')} (g)`}
                  className="w-full h-11 rounded-[14px] surface-soft px-3.5 outline-none font-bold tabular-nums"
                  style={{ fontSize: '16px', color: 'var(--text-primary)' }}
                />
                <input
                  type="number"
                  inputMode="decimal"
                  value={customCarbs}
                  onChange={(e) => setCustomCarbs(e.target.value)}
                  placeholder={`${t('dietCarbs')} (g)`}
                  className="w-full h-11 rounded-[14px] surface-soft px-3.5 outline-none font-medium tabular-nums"
                  style={{ fontSize: '16px', color: 'var(--text-primary)' }}
                />
                <input
                  type="number"
                  inputMode="decimal"
                  value={customFat}
                  onChange={(e) => setCustomFat(e.target.value)}
                  placeholder={`${t('dietFat')} (g)`}
                  className="w-full h-11 rounded-[14px] surface-soft px-3.5 outline-none font-medium tabular-nums"
                  style={{ fontSize: '16px', color: 'var(--text-primary)' }}
                />
              </div>
              <button
                type="submit"
                className="w-full h-12 rounded-full text-white font-display text-[15px] font-bold tap-bounce"
                style={{ backgroundColor: '#E5484D' }}
              >
                {t('dietCustomAddBtn')}
              </button>
            </form>
          ) : (
            <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-2 divide-y" style={{ borderColor: 'var(--border)' }}>
              {filteredFoods.map((food) => {
                const name = food.names[locale] ?? food.names['en-US'];
                return (
                  <button
                    key={food.id}
                    id={`diet-food-${food.id}`}
                    type="button"
                    onClick={() => {
                      if (pickerSlot) addCatalogFood(food, pickerSlot, 1);
                    }}
                    className="w-full py-2.5 px-1.5 flex items-center justify-between gap-2 text-left tap-bounce"
                  >
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold truncate">{name}</p>
                      <p className="text-[11.5px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                        {food.servingLabel} · ~{food.kcal} kcal · P {food.protein}g
                      </p>
                    </div>
                    <span
                      className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white"
                      style={{ backgroundColor: '#E5484D' }}
                      aria-hidden="true"
                    >
                      <Plus className="w-4 h-4" strokeWidth={2.6} />
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </AccessibleOverlay>
    </>
  );
}
