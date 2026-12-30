import { memo, useCallback, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Droplets,
  Minus,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  DIET_FOODS,
  DIET_FOOD_MAP,
  computeDietTargets,
  computeFoodMacros,
  resolveLoggedItemMacros,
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
  FoodStateLabel,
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
  onOpenBodyProfile: () => void;
  onClose: () => void;
}

const ACTIVITY_LEVELS: Array<{
  id: DietActivityLevel;
  labelKey:
    | 'dietActSedentary'
    | 'dietActLight'
    | 'dietActModerate'
    | 'dietActActive'
    | 'dietActVeryActive';
  hintKey:
    | 'dietActSedentaryHint'
    | 'dietActLightHint'
    | 'dietActModerateHint'
    | 'dietActActiveHint'
    | 'dietActVeryActiveHint';
}> = [
  { id: 'sedentary', labelKey: 'dietActSedentary', hintKey: 'dietActSedentaryHint' },
  { id: 'light', labelKey: 'dietActLight', hintKey: 'dietActLightHint' },
  { id: 'moderate', labelKey: 'dietActModerate', hintKey: 'dietActModerateHint' },
  { id: 'active', labelKey: 'dietActActive', hintKey: 'dietActActiveHint' },
  { id: 'very_active', labelKey: 'dietActVeryActive', hintKey: 'dietActVeryActiveHint' },
];

function shiftDateStr(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

function getStateBadgeColors(state: FoodStateLabel, isDark: boolean) {
  if (state === 'raw') {
    return {
      bg: isDark ? '#2B2214' : '#FEF3C7',
      fg: isDark ? '#FCD34D' : '#B45309',
    };
  }
  if (state === 'cooked') {
    return {
      bg: isDark ? '#162820' : '#ECFDF5',
      fg: isDark ? '#6EE7B7' : '#047857',
    };
  }
  return {
    bg: isDark ? '#1F2633' : '#EEF2F6',
    fg: isDark ? '#CBD5E1' : '#475569',
  };
}

function fmtNum(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10);
}

/* =========================================================
   Memoized Spacious Logged Food Row (44x44px safe controls)
   ========================================================= */
interface LoggedFoodRowProps {
  item: DietLogItem;
  displayName: string;
  stateText: string | null;
  stateLabel?: FoodStateLabel;
  isDark: boolean;
  onEdit: (item: DietLogItem) => void;
  onStepQty: (itemId: string, delta: number) => void;
  onDelete: (itemId: string) => void;
}

const LoggedFoodRow = memo(function LoggedFoodRow({
  item,
  displayName,
  stateText,
  stateLabel,
  isDark,
  onEdit,
  onStepQty,
  onDelete,
}: LoggedFoodRowProps) {
  const m = resolveLoggedItemMacros(item);
  const unit = item.unitLabel ?? '';
  const gramInfo =
    m.effectiveGrams != null
      ? m.isExactWeight
        ? `${fmtNum(m.effectiveGrams)} g`
        : `~${fmtNum(m.effectiveGrams)} g`
      : null;
  const badgeColors = stateLabel ? getStateBadgeColors(stateLabel, isDark) : null;

  return (
    <div
      className="py-3 px-1 flex flex-col gap-2"
      style={{ contain: 'layout style paint' }}
    >
      {/* Tappable Info Area (opens inline Qty + optional Weight editor) */}
      <button
        type="button"
        onClick={() => onEdit(item)}
        className="w-full text-left flex items-start justify-between gap-3 rounded-[12px] py-0.5 active:opacity-80 active:scale-[0.99]"
        style={{ touchAction: 'manipulation', transition: 'transform 95ms ease-out, opacity 95ms ease-out' }}
      >
        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
            <span className="text-[15px] font-semibold leading-tight truncate">
              {displayName}
            </span>
            {stateText && badgeColors && (
              <span
                className="text-[10.5px] font-bold px-1.5 py-0.5 rounded-full leading-none shrink-0"
                style={{ backgroundColor: badgeColors.bg, color: badgeColors.fg }}
              >
                {stateText}
              </span>
            )}
          </div>
          <p className="text-[12.5px] tabular-nums leading-snug" style={{ color: 'var(--text-secondary)' }}>
            <span>
              {fmtNum(item.qty)}
              {unit ? ` ${unit}` : '×'}
            </span>
            {gramInfo && (
              <span
                className={m.isExactWeight ? 'font-bold' : ''}
                style={m.isExactWeight ? { color: isDark ? '#93C5FD' : '#1D4ED8' } : undefined}
              >
                {' '}
                ({gramInfo})
              </span>
            )}
            <span> · {fmtNum(m.protein)}g P</span>
          </p>
        </div>

        <span className="text-[15px] font-bold tabular-nums shrink-0 leading-tight pt-0.5">
          ~{m.kcal} kcal
        </span>
      </button>

      {/* Spacious Controls: 44x44px − · qty · +   [14px gap]   44x44px soft-red Trash */}
      <div className="flex items-center justify-end gap-2.5">
        <button
          type="button"
          aria-label={`Decrease ${displayName}`}
          onClick={() => onStepQty(item.id, item.qty <= 1 ? -0.5 : -1)}
          className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full surface-soft flex items-center justify-center active:scale-95 active:opacity-80"
          style={{ touchAction: 'manipulation', transition: 'transform 95ms ease-out, opacity 95ms ease-out' }}
        >
          <Minus className="w-4.5 h-4.5" strokeWidth={2.3} />
        </button>

        <span className="min-w-[28px] text-center text-[14.5px] font-bold tabular-nums">
          {fmtNum(item.qty)}
        </span>

        <button
          type="button"
          aria-label={`Increase ${displayName}`}
          onClick={() => onStepQty(item.id, 1)}
          className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full surface-soft flex items-center justify-center active:scale-95 active:opacity-80"
          style={{ touchAction: 'manipulation', transition: 'transform 95ms ease-out, opacity 95ms ease-out' }}
        >
          <Plus className="w-4.5 h-4.5" strokeWidth={2.3} />
        </button>

        <button
          type="button"
          aria-label={`Delete ${displayName}`}
          onClick={() => onDelete(item.id)}
          className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center active:scale-95 active:opacity-80"
          style={{
            marginLeft: '14px',
            backgroundColor: isDark ? '#2A1416' : '#FDECEC',
            color: '#E5484D',
            touchAction: 'manipulation',
            transition: 'transform 95ms ease-out, opacity 95ms ease-out',
          }}
        >
          <Trash2 className="w-4.5 h-4.5" strokeWidth={2.2} />
        </button>
      </div>
    </div>
  );
});

/* =========================================================
   Main Simplified Diet Tracker Overlay + Sibling Food Picker
   ========================================================= */
export const DietTrackerOverlay = memo(function DietTrackerOverlay({
  isOpen,
  theme,
  bodyProfile,
  dietGoals,
  dietLogs,
  onChangeGoals,
  onChangeLogs,
  onOpenBodyProfile,
  onClose,
}: DietTrackerOverlayProps) {
  const isDark = theme === 'dark';
  const { t, locale, formatShortDate } = useTranslation();
  const todayStr = getTodayStr();
  const [dateStr, setDateStr] = useState(todayStr);

  // Custom calorie target editor
  const [editingCustomKcal, setEditingCustomKcal] = useState(false);
  const [customKcalDraft, setCustomKcalDraft] = useState('');

  // Sibling Food Picker & inline Add/Edit modal state
  const [pickerOpen, setPickerOpen] = useState(false);
  const [foodQuery, setFoodQuery] = useState('');
  const [foodFilter, setFoodFilter] = useState<'all' | 'veg' | 'egg' | 'non_veg'>('all');
  const [customMode, setCustomMode] = useState(false);

  // Draft item selected inside Food Picker (or editing an already-logged item)
  const [draftFood, setDraftFood] = useState<DietFoodItem | null>(null);
  const [editingItem, setEditingItem] = useState<DietLogItem | null>(null);
  const [draftQty, setDraftQty] = useState<string>('1');
  const [draftWeightG, setDraftWeightG] = useState<string>('');

  // Custom food form fields
  const [customName, setCustomName] = useState('');
  const [customWeightG, setCustomWeightG] = useState('');
  const [customKcal, setCustomKcal] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCarbs, setCustomCarbs] = useState('');
  const [customFat, setCustomFat] = useState('');

  const stateLabelText = useCallback(
    (st?: FoodStateLabel): string | null => {
      if (st === 'cooked') return t('dietCooked');
      if (st === 'raw') return t('dietRaw');
      if (st === 'ready') return t('dietReady');
      return null;
    },
    [t]
  );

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
    for (const it of dayLog.items) {
      const m = resolveLoggedItemMacros(it);
      kcal += m.kcal;
      protein += m.protein;
      carbs += m.carbs;
      fat += m.fat;
    }
    return {
      kcal: Math.round(kcal),
      protein: Math.round(protein),
      carbs: Math.round(carbs),
      fat: Math.round(fat),
    };
  }, [dayLog.items]);

  const pct = targets.targetKcal > 0 ? totals.kcal / targets.targetKcal : 0;
  const barScale = Math.max(0, Math.min(1, pct));
  const barColor = pct > 1.05 ? '#E5484D' : pct >= 0.9 ? '#10B981' : '#F59E0B';
  const diff = targets.targetKcal - totals.kcal;
  const statusLine =
    pct > 1.05
      ? `~${Math.abs(diff)} ${t('dietOverTarget')}`
      : pct >= 0.9
      ? diff > 0
        ? `~${diff} ${t('dietKcalLeft')} · ${t('dietCloseToTarget')}`
        : t('dietOnTarget')
      : `~${Math.max(0, diff)} ${t('dietKcalLeft')}`;
  const statusColor =
    pct > 1.05 ? '#E5484D' : pct >= 0.9 ? '#059669' : 'var(--text-secondary)';

  const targetTitle =
    dietGoals.goal === 'fat_loss'
      ? t('dietCutTarget')
      : dietGoals.goal === 'muscle_gain'
      ? t('dietGainTarget')
      : t('dietMaintainTarget');

  const updateDayLog = useCallback(
    (updater: (prev: DietDayLog) => DietDayLog) => {
      const prevDay = dietLogs[dateStr] ?? { items: [], waterGlasses: 0 };
      const nextDay = updater(prevDay);
      onChangeLogs({
        ...dietLogs,
        [dateStr]: nextDay,
      });
    },
    [dietLogs, dateStr, onChangeLogs]
  );

  const handleStepQty = useCallback(
    (itemId: string, delta: number) => {
      updateDayLog((prev) => ({
        ...prev,
        items: prev.items
          .map((it) => {
            if (it.id !== itemId) return it;
            const nextQty = Math.round(Math.max(0, it.qty + delta) * 2) / 2;
            // Clear custom fixed weight when stepping qty so kcal scales intuitively with qty
            return { ...it, qty: nextQty, weightGrams: null };
          })
          .filter((it) => it.qty > 0),
      }));
    },
    [updateDayLog]
  );

  const handleDeleteItem = useCallback(
    (itemId: string) => {
      updateDayLog((prev) => ({
        ...prev,
        items: prev.items.filter((it) => it.id !== itemId),
      }));
    },
    [updateDayLog]
  );

  const handleChangeWater = useCallback(
    (delta: number) => {
      updateDayLog((prev) => ({
        ...prev,
        waterGlasses: Math.max(0, Math.min(30, prev.waterGlasses + delta)),
      }));
    },
    [updateDayLog]
  );

  const openFoodPickerFresh = useCallback(() => {
    setFoodQuery('');
    setCustomMode(false);
    setDraftFood(null);
    setEditingItem(null);
    setDraftQty('1');
    setDraftWeightG('');
    setPickerOpen(true);
  }, []);

  const openEditExistingItem = useCallback((item: DietLogItem) => {
    const matched = item.foodId ? DIET_FOOD_MAP.get(item.foodId) ?? null : null;
    setCustomMode(false);
    setDraftFood(matched);
    setEditingItem(item);
    setDraftQty(String(item.qty));
    setDraftWeightG(item.weightGrams != null && item.weightGrams > 0 ? String(item.weightGrams) : '');
    setPickerOpen(true);
  }, []);

  const handleSelectCatalogFood = useCallback((food: DietFoodItem) => {
    setEditingItem(null);
    setDraftFood(food);
    setDraftQty('1');
    setDraftWeightG('');
  }, []);

  const closeDraftPanel = useCallback(() => {
    setDraftFood(null);
    setEditingItem(null);
  }, []);

  // Live preview inside the Add/Edit inline panel
  const parsedDraftQty = useMemo(() => {
    const n = Number(draftQty);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }, [draftQty]);

  const parsedDraftWeightG = useMemo(() => {
    const trimmed = draftWeightG.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    return Number.isFinite(n) && n > 0 ? n : null;
  }, [draftWeightG]);

  const activeDraftPreview = useMemo(() => {
    if (draftFood) {
      const estG = Math.round((parsedDraftQty || 1) * draftFood.defaultGramsPerUnit);
      const macros = computeFoodMacros({
        qty: parsedDraftQty || 1,
        weightGrams: parsedDraftWeightG,
        defaultGramsPerUnit: draftFood.defaultGramsPerUnit,
        per100g: draftFood.per100g,
      });
      return {
        title: draftFood.names[locale] ?? draftFood.names['en-US'],
        unitLabel: draftFood.unitLabel,
        stateLabel: draftFood.stateLabel,
        defaultGramsPerUnit: draftFood.defaultGramsPerUnit,
        estG,
        macros,
      };
    }
    if (editingItem) {
      const gPerUnit = editingItem.defaultGramsPerUnit ?? 100;
      const estG = editingItem.per100g ? Math.round((parsedDraftQty || 1) * gPerUnit) : null;
      const macros = computeFoodMacros({
        qty: parsedDraftQty || 1,
        weightGrams: parsedDraftWeightG,
        defaultGramsPerUnit: editingItem.defaultGramsPerUnit,
        per100g: editingItem.per100g,
        kcal: editingItem.kcal,
        protein: editingItem.protein,
        carbs: editingItem.carbs,
        fat: editingItem.fat,
      });
      return {
        title: editingItem.name,
        unitLabel: editingItem.unitLabel ?? 'serving',
        stateLabel: editingItem.stateLabel,
        defaultGramsPerUnit: editingItem.defaultGramsPerUnit,
        estG,
        macros,
      };
    }
    return null;
  }, [draftFood, editingItem, parsedDraftQty, parsedDraftWeightG, locale]);

  const handleConfirmAddOrEdit = useCallback(() => {
    const qtyVal = parsedDraftQty;
    if (qtyVal <= 0) return;

    if (editingItem) {
      updateDayLog((prev) => ({
        ...prev,
        items: prev.items.map((it) => {
          if (it.id !== editingItem.id) return it;
          return {
            ...it,
            qty: Math.round(qtyVal * 10) / 10,
            weightGrams: parsedDraftWeightG,
          };
        }),
      }));
      setEditingItem(null);
      setDraftFood(null);
      setPickerOpen(false);
      return;
    }

    if (draftFood) {
      const macros = computeFoodMacros({
        qty: 1,
        defaultGramsPerUnit: draftFood.defaultGramsPerUnit,
        per100g: draftFood.per100g,
      });
      const newItem: DietLogItem = {
        id: createId(),
        foodId: draftFood.id,
        name: draftFood.names[locale] ?? draftFood.names['en-US'],
        servingLabel: `1 ${draftFood.unitLabel} ≈ ${draftFood.defaultGramsPerUnit} g`,
        qty: Math.round(qtyVal * 10) / 10,
        weightGrams: parsedDraftWeightG,
        unitLabel: draftFood.unitLabel,
        stateLabel: draftFood.stateLabel,
        defaultGramsPerUnit: draftFood.defaultGramsPerUnit,
        per100g: draftFood.per100g,
        kcal: macros.kcal,
        protein: macros.protein,
        carbs: macros.carbs,
        fat: macros.fat,
      };
      updateDayLog((prev) => ({ ...prev, items: [...prev.items, newItem] }));
      setDraftFood(null);
      setDraftQty('1');
      setDraftWeightG('');
    }
  }, [parsedDraftQty, parsedDraftWeightG, editingItem, draftFood, locale, updateDayLog]);

  const handleAddCustomFood = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const name = customName.trim();
      const kcalVal = Number(customKcal);
      if (!name || !Number.isFinite(kcalVal) || kcalVal < 0) return;
      const wVal = customWeightG.trim() ? Number(customWeightG) : null;
      const validW = wVal != null && Number.isFinite(wVal) && wVal > 0 ? wVal : null;
      const pVal = Number(customProtein) || 0;
      const cVal = Number(customCarbs) || 0;
      const fVal = Number(customFat) || 0;

      const newItem: DietLogItem = {
        id: createId(),
        name,
        servingLabel: validW ? `${validW} g` : '1 serving',
        qty: 1,
        weightGrams: validW,
        unitLabel: 'serving',
        defaultGramsPerUnit: validW ?? undefined,
        kcal: Math.round(kcalVal),
        protein: Math.round(pVal * 10) / 10,
        carbs: Math.round(cVal * 10) / 10,
        fat: Math.round(fVal * 10) / 10,
        isCustom: true,
      };
      updateDayLog((prev) => ({ ...prev, items: [...prev.items, newItem] }));
      setCustomName('');
      setCustomWeightG('');
      setCustomKcal('');
      setCustomProtein('');
      setCustomCarbs('');
      setCustomFat('');
      setCustomMode(false);
    },
    [customName, customKcal, customWeightG, customProtein, customCarbs, customFat, updateDayLog]
  );

  const filteredFoods = useMemo(() => {
    const q = foodQuery.trim().toLowerCase();
    return DIET_FOODS.filter((f) => {
      if (foodFilter !== 'all' && f.foodType !== foodFilter) return false;
      if (!q) return true;
      const inNames = Object.values(f.names).some((n) => n.toLowerCase().includes(q));
      const inAliases = (f.aliases ?? []).some((a) => a.toLowerCase().includes(q));
      return inNames || inAliases;
    });
  }, [foodQuery, foodFilter]);

  const handleSaveCustomKcal = () => {
    const n = Math.round(Number(customKcalDraft));
    if (Number.isFinite(n) && n >= 1200 && n <= 6000) {
      onChangeGoals({ ...dietGoals, customTargetKcal: n });
    }
    setEditingCustomKcal(false);
    setCustomKcalDraft('');
  };

  const dateDisplay =
    dateStr === todayStr
      ? t('today')
      : dateStr === shiftDateStr(todayStr, -1)
      ? t('yesterday')
      : formatShortDate(dateStr);

  const countLabel = dayLog.items.length === 1 ? t('dietItemSingular') : t('dietItemPlural');

  return (
    <>
      {/* Main Diet Tracker Full-Screen Overlay (dynamic stack z-index) */}
      <AccessibleOverlay
        isOpen={isOpen}
        onClose={onClose}
        id="diet-tracker-overlay"
        ariaLabelledBy="diet-tracker-title"
        closeOnBack
        bare
        className="fixed inset-0 flex flex-col"
      >
        <div
          className="w-full h-[100dvh] flex flex-col overflow-hidden"
          style={{ backgroundColor: 'var(--bg-app)', color: 'var(--text-primary)' }}
        >
          {/* Short Clean Header: < Back | Diet | ‹ Today › */}
          <header
            className="px-3.5 pb-2.5 border-b shrink-0"
            style={{
              paddingTop: 'calc(env(safe-area-inset-top) + 10px)',
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border)',
            }}
          >
            <div className="flex items-center justify-between gap-2 max-w-lg mx-auto">
              <div className="flex items-center gap-0.5 min-w-0">
                <BackButton onClick={onClose} ariaLabel={t('back')} />
                <h1
                  id="diet-tracker-title"
                  className="font-display text-[20px] font-bold leading-none"
                >
                  {t('dietShortTitle')}
                </h1>
              </div>

              <div
                className="inline-flex items-center gap-0.5 rounded-full px-1 py-0.5 shrink-0"
                style={{ backgroundColor: 'var(--bg-subtle)' }}
              >
                <button
                  type="button"
                  onClick={() => setDateStr((d) => shiftDateStr(d, -1))}
                  className="w-9 h-9 rounded-full flex items-center justify-center active:scale-95"
                  style={{ touchAction: 'manipulation' }}
                  aria-label="Previous day"
                >
                  <ChevronLeft className="w-4.5 h-4.5" />
                </button>
                <span className="px-1.5 text-[12.5px] font-bold tabular-nums min-w-[48px] text-center">
                  {dateDisplay}
                </span>
                <button
                  type="button"
                  disabled={dateStr >= todayStr}
                  onClick={() => setDateStr((d) => shiftDateStr(d, 1))}
                  className="w-9 h-9 rounded-full flex items-center justify-center active:scale-95 disabled:opacity-30"
                  style={{ touchAction: 'manipulation' }}
                  aria-label="Next day"
                >
                  <ChevronRight className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>
          </header>

          {/* Main Single Scroll Area */}
          <div
            className="flex-1 overflow-y-auto overscroll-contain px-4 py-3.5 space-y-3.5 max-w-lg w-full mx-auto"
            style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 28px)' }}
          >
            {/* 1. COMPACT HERO CALORIE BAR CARD */}
            <section
              id="diet-hero-card"
              className="surface-card rounded-[24px] p-4 space-y-3"
              style={{ contain: 'layout style paint' }}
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
                  id="diet-status-line"
                  className="text-[12px] font-bold tabular-nums text-right"
                  style={{ color: statusColor }}
                >
                  {statusLine}
                </span>
              </div>

              {/* Flat GPU-only scaleX Calorie Bar */}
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

              {/* 3 Mini Macro Bars */}
              <div className="grid grid-cols-3 gap-2.5 pt-0.5">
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

              {/* Slim Water Row (44x44px safe buttons) */}
              <div
                className="pt-2.5 border-t flex items-center justify-between gap-2"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Droplets className="w-4 h-4 shrink-0" style={{ color: '#0284C7' }} aria-hidden="true" />
                  <span className="text-[13px] font-semibold tabular-nums truncate">
                    {t('dietWater')}: {dayLog.waterGlasses}/{targets.waterGlasses} {t('dietGlasses')}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label="Remove water glass"
                    onClick={() => handleChangeWater(-1)}
                    className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full surface-soft flex items-center justify-center active:scale-95"
                    style={{ touchAction: 'manipulation' }}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    id="diet-water-add-btn"
                    type="button"
                    onClick={() => handleChangeWater(1)}
                    className="min-w-[44px] h-11 px-3.5 rounded-full text-[13px] font-bold text-white active:scale-95"
                    style={{ backgroundColor: '#0284C7', touchAction: 'manipulation' }}
                  >
                    + 1
                  </button>
                </div>
              </div>
            </section>

            {/* 2. SIMPLE DIRECT GOAL & DAILY BURN CARD (No buried dropdowns, no duplicate numbers) */}
            <section
              id="diet-goal-burn-card"
              className="surface-card rounded-[24px] p-4 space-y-3"
              style={{ contain: 'layout style paint' }}
            >
              {/* Row 1: 3 crisp 1-line Goal pills */}
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    ['fat_loss', t('dietGoalCutShort')],
                    ['maintain', t('dietGoalMaintainShort')],
                    ['muscle_gain', t('dietGoalGainShort')],
                  ] as Array<[DietGoalType, string]>
                ).map(([id, label]) => {
                  const active = dietGoals.goal === id;
                  return (
                    <button
                      key={id}
                      id={`diet-goal-${id}`}
                      type="button"
                      onClick={() => onChangeGoals({ ...dietGoals, goal: id })}
                      className="min-h-[44px] px-2 rounded-full text-[12.5px] font-bold whitespace-nowrap active:scale-95"
                      style={{
                        backgroundColor: active ? '#E5484D' : 'var(--bg-subtle)',
                        color: active ? '#FFFFFF' : 'var(--text-primary)',
                        touchAction: 'manipulation',
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Row 2: 5 Plain Activity Level Options */}
              <div className="space-y-1.5">
                <p className="text-[12px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  {t('dietActivityQuestion')}
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {ACTIVITY_LEVELS.map((act) => {
                    const active = dietGoals.activity === act.id;
                    return (
                      <button
                        key={act.id}
                        id={`diet-activity-${act.id}`}
                        type="button"
                        onClick={() => onChangeGoals({ ...dietGoals, activity: act.id })}
                        className="w-full min-h-[42px] px-3 py-1.5 rounded-[14px] flex items-center justify-between gap-2 text-left active:scale-[0.99]"
                        style={{
                          backgroundColor: active
                            ? isDark
                              ? '#2A181C'
                              : '#FCEAEA'
                            : 'var(--bg-subtle)',
                          border: active
                            ? '1.5px solid #E5484D'
                            : '1px solid transparent',
                          color: 'var(--text-primary)',
                          touchAction: 'manipulation',
                        }}
                      >
                        <span className="text-[13px] font-bold leading-tight truncate">
                          {t(act.labelKey)}
                        </span>
                        <span
                          className="text-[11.5px] font-medium leading-tight shrink-0"
                          style={{
                            color: active
                              ? isDark
                                ? '#FF9A9E'
                                : '#C9373D'
                              : 'var(--text-secondary)',
                          }}
                        >
                          {t(act.hintKey)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Single Clean Readout Line + Custom Override */}
              <div
                className="pt-2.5 border-t space-y-2"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <p className="text-[12.5px] font-semibold tabular-nums leading-snug">
                    <span style={{ color: 'var(--text-secondary)' }}>{t('dietEstDailyBurn')}:</span>{' '}
                    <strong>~{targets.maintenanceKcal}</strong>
                    <span className="mx-1.5" style={{ color: 'var(--text-secondary)' }}>·</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{targetTitle}:</span>{' '}
                    <strong style={{ color: '#E5484D' }}>~{targets.targetKcal} kcal</strong>
                    {targets.isCustomTarget && (
                      <span className="ml-1 text-[11px] font-bold" style={{ color: '#2563EB' }}>
                        ({t('dietCustomWord')})
                      </span>
                    )}
                  </p>
                  <button
                    id="diet-edit-target-btn"
                    type="button"
                    onClick={() => {
                      setCustomKcalDraft(String(targets.targetKcal));
                      setEditingCustomKcal((v) => !v);
                    }}
                    className="h-8 px-2.5 rounded-full text-[11.5px] font-bold inline-flex items-center gap-1 shrink-0 active:scale-95"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      color: '#2563EB',
                      touchAction: 'manipulation',
                    }}
                  >
                    <Pencil className="w-3 h-3" />
                    {t('dietCustomWord')}
                  </button>
                </div>

                {editingCustomKcal && (
                  <div className="flex items-center gap-2 pt-0.5">
                    <input
                      id="diet-custom-kcal-input"
                      type="number"
                      inputMode="numeric"
                      min={1200}
                      max={6000}
                      value={customKcalDraft}
                      onChange={(e) => setCustomKcalDraft(e.target.value)}
                      placeholder="1600"
                      className="flex-1 h-11 rounded-[12px] px-3 font-bold tabular-nums outline-none"
                      style={{
                        fontSize: '16px',
                        backgroundColor: 'var(--bg-subtle)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border)',
                      }}
                    />
                    <button
                      id="diet-save-custom-kcal-btn"
                      type="button"
                      onClick={handleSaveCustomKcal}
                      className="h-11 px-4 rounded-full text-white text-[13px] font-bold active:scale-95"
                      style={{ backgroundColor: '#E5484D', touchAction: 'manipulation' }}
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
                        className="h-11 px-3 rounded-full text-[12px] font-semibold active:scale-95"
                        style={{
                          backgroundColor: 'var(--bg-subtle)',
                          color: 'var(--text-secondary)',
                          touchAction: 'manipulation',
                        }}
                      >
                        {t('dietAutoWord')}
                      </button>
                    )}
                  </div>
                )}

                {targets.isUsingDefaultProfile && (
                  <button
                    type="button"
                    onClick={onOpenBodyProfile}
                    className="text-[12px] font-semibold inline-flex items-center gap-1"
                    style={{ color: '#D97706', touchAction: 'manipulation' }}
                  >
                    <span>{t('dietUsingDefaultWeight')}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </section>

            {/* 3. ONE DIRECT "Today's Food" LIST + BIG "+ Add Food" BUTTON */}
            <section
              id="diet-todays-food-card"
              className="surface-card rounded-[24px] p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-[17px] font-bold leading-tight">
                  {t('dietTodaysFood')}
                </h2>
                <span className="text-[12px] font-semibold tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                  {dayLog.items.length} {countLabel}
                </span>
              </div>

              <button
                id="diet-add-food-primary-btn"
                type="button"
                onClick={openFoodPickerFresh}
                className="w-full min-h-[48px] rounded-full text-white font-display text-[15.5px] font-bold flex items-center justify-center gap-2 active:scale-[0.98]"
                style={{
                  backgroundColor: '#E5484D',
                  touchAction: 'manipulation',
                  transition: 'transform 95ms ease-out',
                }}
              >
                <Plus className="w-5 h-5" strokeWidth={2.6} />
                {t('dietAddFood')}
              </button>

              {dayLog.items.length === 0 ? (
                <p
                  className="text-[13px] text-center py-4 leading-snug"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {t('dietEmptyList')}
                </p>
              ) : (
                <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
                  {dayLog.items.map((it) => {
                    const catalog = it.foodId ? DIET_FOOD_MAP.get(it.foodId) : undefined;
                    const displayName = catalog
                      ? catalog.names[locale] ?? catalog.names['en-US']
                      : it.name;
                    const st = it.stateLabel ?? catalog?.stateLabel;
                    return (
                      <LoggedFoodRow
                        key={it.id}
                        item={it}
                        displayName={displayName}
                        stateLabel={st}
                        stateText={stateLabelText(st)}
                        isDark={isDark}
                        onEdit={openEditExistingItem}
                        onStepQty={handleStepQty}
                        onDelete={handleDeleteItem}
                      />
                    );
                  })}
                </div>
              )}
            </section>

            <p className="text-[11.5px] leading-snug text-center px-2" style={{ color: 'var(--text-secondary)' }}>
              {t('dietDisclaimer')}
            </p>
          </div>
        </div>
      </AccessibleOverlay>

      {/* =========================================================
          TOP-LEVEL SIBLING FOOD PICKER PORTAL
          Dynamic stack z-index = 1000 + depth * 20 (ALWAYS above Diet!)
          Strictly opacity: 1 — zero invisible tap-stealing bug!
          ========================================================= */}
      <AccessibleOverlay
        isOpen={pickerOpen}
        onClose={() => {
          setPickerOpen(false);
          closeDraftPanel();
        }}
        onBack={() => {
          if (draftFood || editingItem) {
            closeDraftPanel();
            return true;
          }
          if (customMode) {
            setCustomMode(false);
            return true;
          }
          return false;
        }}
        id="diet-food-picker-overlay"
        ariaLabelledBy="diet-picker-title"
        closeOnBack
        bare
        className="fixed inset-0 flex flex-col"
      >
        <div
          className="w-full h-[100dvh] flex flex-col overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-app)',
            color: 'var(--text-primary)',
            opacity: 1,
          }}
        >
          {/* Picker Top Bar: < Back | Add Food | Done ✓ */}
          <header
            className="px-3.5 pb-2.5 border-b shrink-0 space-y-2.5"
            style={{
              paddingTop: 'calc(env(safe-area-inset-top) + 10px)',
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border)',
            }}
          >
            <div className="flex items-center justify-between gap-2 max-w-lg mx-auto">
              <BackButton
                onClick={() => {
                  if (draftFood || editingItem) {
                    closeDraftPanel();
                  } else if (customMode) {
                    setCustomMode(false);
                  } else {
                    setPickerOpen(false);
                  }
                }}
                ariaLabel={t('back')}
              />
              <h2
                id="diet-picker-title"
                className="font-display text-[17.5px] font-bold truncate flex-1 text-center"
              >
                {editingItem ? t('edit') : t('dietAddFood')}
              </h2>
              <button
                id="diet-picker-done-btn"
                type="button"
                onClick={() => {
                  setPickerOpen(false);
                  closeDraftPanel();
                }}
                className="min-w-[44px] min-h-[44px] px-3 rounded-full text-[13.5px] font-bold inline-flex items-center justify-center gap-1 shrink-0 active:scale-95"
                style={{ color: '#059669', touchAction: 'manipulation' }}
              >
                <span>{t('done')}</span>
                <Check className="w-4 h-4" strokeWidth={2.6} />
              </button>
            </div>

            {!customMode && !editingItem && (
              <div className="max-w-lg mx-auto space-y-2">
                {/* Search */}
                <div className="rounded-full surface-soft h-11 px-3.5 flex items-center gap-2">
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
                    <button
                      type="button"
                      onClick={() => setFoodQuery('')}
                      className="w-8 h-8 rounded-full flex items-center justify-center"
                      aria-label={t('clear')}
                    >
                      <X className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
                    </button>
                  )}
                </div>

                {/* Veg / Egg / Non-Veg + Custom */}
                <div className="flex items-center justify-between gap-2">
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
                        className="shrink-0 h-9 px-3 rounded-full text-[12px] font-semibold active:scale-95"
                        style={{
                          backgroundColor: foodFilter === id ? '#E5484D' : 'var(--bg-subtle)',
                          color: foodFilter === id ? '#FFFFFF' : 'var(--text-secondary)',
                          touchAction: 'manipulation',
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <button
                    id="diet-custom-food-toggle"
                    type="button"
                    onClick={() => {
                      closeDraftPanel();
                      setCustomMode(true);
                    }}
                    className="shrink-0 h-9 px-3 rounded-full text-[12px] font-bold active:scale-95"
                    style={{
                      backgroundColor: isDark ? '#1E2438' : '#EEF2FF',
                      color: isDark ? '#A5B4FC' : '#4F46E5',
                      touchAction: 'manipulation',
                    }}
                  >
                    + {t('dietCustomWord')}
                  </button>
                </div>

                {/* 1-line Scale Guide Strip */}
                <p
                  className="text-[11px] font-medium px-2.5 py-1.5 rounded-[10px] leading-snug text-center tabular-nums"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {t('dietScaleGuide')}
                </p>
              </div>
            )}
          </header>

          {/* Picker Body: Custom Form OR Food List */}
          {customMode ? (
            <form
              onSubmit={handleAddCustomFood}
              className="flex-1 overflow-y-auto px-4 py-4 space-y-3 max-w-lg w-full mx-auto"
              style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 24px)' }}
            >
              <input
                required
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder={t('dietCustomNamePlaceholder')}
                className="w-full h-12 rounded-[14px] surface-soft px-3.5 outline-none font-medium"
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
                  className="w-full h-12 rounded-[14px] surface-soft px-3.5 outline-none font-bold tabular-nums"
                  style={{ fontSize: '16px', color: 'var(--text-primary)' }}
                />
                <input
                  type="number"
                  inputMode="decimal"
                  value={customWeightG}
                  onChange={(e) => setCustomWeightG(e.target.value)}
                  placeholder={t('dietWeightOpt')}
                  className="w-full h-12 rounded-[14px] surface-soft px-3.5 outline-none font-medium tabular-nums"
                  style={{ fontSize: '16px', color: 'var(--text-primary)' }}
                />
                <input
                  type="number"
                  inputMode="decimal"
                  value={customProtein}
                  onChange={(e) => setCustomProtein(e.target.value)}
                  placeholder={`${t('dietProtein')} (g)`}
                  className="w-full h-12 rounded-[14px] surface-soft px-3.5 outline-none font-bold tabular-nums"
                  style={{ fontSize: '16px', color: 'var(--text-primary)' }}
                />
                <input
                  type="number"
                  inputMode="decimal"
                  value={customCarbs}
                  onChange={(e) => setCustomCarbs(e.target.value)}
                  placeholder={`${t('dietCarbs')} (g)`}
                  className="w-full h-12 rounded-[14px] surface-soft px-3.5 outline-none font-medium tabular-nums"
                  style={{ fontSize: '16px', color: 'var(--text-primary)' }}
                />
              </div>
              <input
                type="number"
                inputMode="decimal"
                value={customFat}
                onChange={(e) => setCustomFat(e.target.value)}
                placeholder={`${t('dietFat')} (g)`}
                className="w-full h-12 rounded-[14px] surface-soft px-3.5 outline-none font-medium tabular-nums"
                style={{ fontSize: '16px', color: 'var(--text-primary)' }}
              />
              <button
                type="submit"
                className="w-full min-h-[48px] rounded-full text-white font-display text-[15.5px] font-bold active:scale-[0.98]"
                style={{ backgroundColor: '#E5484D', touchAction: 'manipulation' }}
              >
                {t('dietAddToToday')}
              </button>
            </form>
          ) : (
            <div className="flex-1 overflow-y-auto overscroll-contain px-3.5 py-2 max-w-lg w-full mx-auto">
              {!editingItem && (
                <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
                  {filteredFoods.map((food) => {
                    const name = food.names[locale] ?? food.names['en-US'];
                    const selected = draftFood?.id === food.id;
                    const unitKcal = Math.round(
                      (food.per100g.kcal * food.defaultGramsPerUnit) / 100
                    );
                    const bc = getStateBadgeColors(food.stateLabel, isDark);
                    return (
                      <button
                        key={food.id}
                        id={`diet-food-${food.id}`}
                        type="button"
                        onClick={() => handleSelectCatalogFood(food)}
                        className="w-full py-3 px-2 rounded-[12px] flex items-center justify-between gap-2 text-left active:scale-[0.99]"
                        style={{
                          backgroundColor: selected
                            ? isDark
                              ? '#2A181C'
                              : '#FCEAEA'
                            : 'transparent',
                          contain: 'layout style paint',
                          touchAction: 'manipulation',
                        }}
                      >
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-[14.5px] font-semibold truncate">{name}</span>
                            <span
                              className="text-[10.5px] font-bold px-1.5 py-0.5 rounded-full leading-none shrink-0"
                              style={{ backgroundColor: bc.bg, color: bc.fg }}
                            >
                              {stateLabelText(food.stateLabel)}
                            </span>
                          </div>
                          <p className="text-[12px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                            1 {food.unitLabel} ≈ {food.defaultGramsPerUnit} g · ~{unitKcal} kcal
                          </p>
                        </div>
                        <span
                          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: selected ? '#E5484D' : 'var(--bg-subtle)',
                            color: selected ? '#FFFFFF' : 'var(--text-primary)',
                          }}
                          aria-hidden="true"
                        >
                          <Plus className="w-4.5 h-4.5" strokeWidth={2.4} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* INLINE QUANTITY (REQUIRED) + OPTIONAL WEIGHT (g) CONFIRMATION PANEL */}
          {activeDraftPreview && (
            <div
              id="diet-inline-confirm-panel"
              className="border-t px-4 pt-3.5 shrink-0 space-y-3"
              style={{
                paddingBottom: 'calc(env(safe-area-inset-bottom) + 14px)',
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="max-w-lg mx-auto space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <h3 className="font-display text-[16px] font-bold truncate">
                        {activeDraftPreview.title}
                      </h3>
                      {activeDraftPreview.stateLabel && (
                        <span
                          className="text-[10.5px] font-bold px-1.5 py-0.5 rounded-full leading-none shrink-0"
                          style={{
                            backgroundColor: getStateBadgeColors(activeDraftPreview.stateLabel, isDark).bg,
                            color: getStateBadgeColors(activeDraftPreview.stateLabel, isDark).fg,
                          }}
                        >
                          {stateLabelText(activeDraftPreview.stateLabel)}
                        </span>
                      )}
                    </div>
                    {activeDraftPreview.defaultGramsPerUnit && (
                      <p className="text-[11.5px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                        1 {activeDraftPreview.unitLabel} ≈ {activeDraftPreview.defaultGramsPerUnit} g
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label={t('close')}
                    onClick={closeDraftPanel}
                    className="w-9 h-9 rounded-full surface-soft flex items-center justify-center shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Two Side-by-Side 16px Inputs: Quantity (required) + Weight (g) optional */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="diet-draft-qty"
                      className="block text-[11.5px] font-bold truncate"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {t('dietQuantity')} ({activeDraftPreview.unitLabel})
                    </label>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() =>
                          setDraftQty(String(Math.max(0.5, Math.round(((parsedDraftQty || 1) - (parsedDraftQty <= 1 ? 0.5 : 1)) * 10) / 10)))
                        }
                        className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[12px] surface-soft flex items-center justify-center shrink-0 active:scale-95"
                        style={{ touchAction: 'manipulation' }}
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        id="diet-draft-qty"
                        type="number"
                        inputMode="decimal"
                        step="0.5"
                        min="0.5"
                        value={draftQty}
                        onChange={(e) => setDraftQty(e.target.value)}
                        className="w-full min-w-0 h-11 rounded-[12px] surface-soft px-2 text-center font-bold tabular-nums outline-none"
                        style={{ fontSize: '16px', color: 'var(--text-primary)' }}
                      />
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() =>
                          setDraftQty(String(Math.round(((parsedDraftQty || 0) + 1) * 10) / 10))
                        }
                        className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[12px] surface-soft flex items-center justify-center shrink-0 active:scale-95"
                        style={{ touchAction: 'manipulation' }}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="diet-draft-weight-g"
                      className="block text-[11.5px] font-bold truncate"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {t('dietWeightOpt')}
                    </label>
                    <input
                      id="diet-draft-weight-g"
                      type="number"
                      inputMode="numeric"
                      min="1"
                      value={draftWeightG}
                      onChange={(e) => setDraftWeightG(e.target.value)}
                      placeholder={
                        activeDraftPreview.estG != null
                          ? `~${activeDraftPreview.estG} g`
                          : 'g'
                      }
                      className="w-full h-11 rounded-[12px] surface-soft px-3 font-bold tabular-nums outline-none"
                      style={{ fontSize: '16px', color: 'var(--text-primary)' }}
                    />
                  </div>
                </div>

                {/* Live Preview Line */}
                <div
                  className="rounded-[12px] px-3 py-2 text-center space-y-0.5"
                  style={{ backgroundColor: 'var(--bg-subtle)' }}
                >
                  <p id="diet-draft-preview-line" className="text-[14px] font-bold tabular-nums">
                    ~{activeDraftPreview.macros.kcal} kcal · {fmtNum(activeDraftPreview.macros.protein)}g P ·{' '}
                    {fmtNum(activeDraftPreview.macros.carbs)}g C · {fmtNum(activeDraftPreview.macros.fat)}g F
                  </p>
                  <p className="text-[11px] font-medium tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                    {activeDraftPreview.macros.isExactWeight
                      ? `${t('dietByExactWeight')} (${fmtNum(activeDraftPreview.macros.effectiveGrams ?? 0)} g)`
                      : activeDraftPreview.estG != null
                      ? `${t('dietEstFrom')} ${fmtNum(parsedDraftQty || 1)} ${activeDraftPreview.unitLabel} (~${activeDraftPreview.estG} g)`
                      : `${fmtNum(parsedDraftQty || 1)} ${activeDraftPreview.unitLabel}`}
                  </p>
                </div>

                <button
                  id="diet-draft-confirm-btn"
                  type="button"
                  disabled={parsedDraftQty <= 0}
                  onClick={handleConfirmAddOrEdit}
                  className="w-full min-h-[48px] rounded-full text-white font-display text-[15.5px] font-bold flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-40"
                  style={{ backgroundColor: '#E5484D', touchAction: 'manipulation' }}
                >
                  {editingItem ? t('dietSaveChanges') : t('dietAddToToday')}
                </button>
              </div>
            </div>
          )}
        </div>
      </AccessibleOverlay>
    </>
  );
});
