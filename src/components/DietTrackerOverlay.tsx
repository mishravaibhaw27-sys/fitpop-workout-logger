import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Heart,
  Minus,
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
  type FoodCategory,
} from '../data/dietFoods';
import { useTranslation } from '../i18n';
import type {
  BodyProfile,
  DietActivityLevel,
  DietDayLog,
  DietFavorites,
  DietGoalType,
  DietGoals,
  DietLogItem,
  DietLogsMap,
  FavoriteCustomFood,
  FoodMeasureUnit,
  FoodStateLabel,
} from '../types/workout';
import { createId, getTodayStr } from '../utils/date';
import { AccessibleOverlay } from './AccessibleOverlay';
import { BackButton } from './BackButton';
import { FoodIcon } from './FoodIcons';

interface DietTrackerOverlayProps {
  isOpen: boolean;
  theme: 'light' | 'dark';
  bodyProfile: BodyProfile;
  dietGoals: DietGoals;
  dietLogs: DietLogsMap;
  dietFavorites: DietFavorites;
  onChangeGoals: (next: DietGoals) => void;
  onChangeLogs: (next: DietLogsMap) => void;
  onChangeFavorites: (next: DietFavorites) => void;
  onOpenBodyProfile: () => void;
  onClose: () => void;
}

const RAW_SOAK_IDS = new Set(['black-chana', 'green-moong', 'soya-chunks']);

function shiftDate(dateStr: string, deltaDays: number): string {
  const m = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return getTodayStr();
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  d.setDate(d.getDate() + deltaDays);
  const y = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const da = String(d.getDate()).padStart(2, '0');
  return `${y}-${mo}-${da}`;
}

function fmtNum(v: number): string {
  return Number.isInteger(v) ? String(v) : String(Math.round(v * 10) / 10);
}

function getEffectiveMeasureUnit(item: {
  measureUnit?: FoodMeasureUnit;
  foodId?: string;
}): FoodMeasureUnit {
  if (item.measureUnit === 'ml' || item.measureUnit === 'g') return item.measureUnit;
  if (item.foodId) {
    const cat = DIET_FOOD_MAP.get(item.foodId);
    if (cat) return cat.measureUnit;
  }
  return 'g';
}

function getEffectiveIconKey(item: { iconKey?: string; foodId?: string }): string {
  if (item.iconKey) return item.iconKey;
  if (item.foodId) {
    const cat = DIET_FOOD_MAP.get(item.foodId);
    if (cat) return cat.iconKey;
  }
  return 'custom_plate';
}

function buildFavoriteEntryFromCatalog(
  food: DietFoodItem,
  localeName: string
): {
  id: string;
  name: string;
  iconKey: string;
  kcal: number;
  defaultGramsPerUnit: number;
  measureUnit: FoodMeasureUnit;
  unitLabel: string;
  catalog: DietFoodItem;
  custom: null;
} {
  const oneServing = computeFoodMacros({
    qty: 1,
    weightGrams: null,
    defaultGramsPerUnit: food.defaultGramsPerUnit,
    per100g: food.per100g,
  });
  return {
    id: food.id,
    name: localeName,
    iconKey: food.iconKey,
    kcal: oneServing.kcal,
    defaultGramsPerUnit: food.defaultGramsPerUnit,
    measureUnit: food.measureUnit,
    unitLabel: food.unitLabel,
    catalog: food,
    custom: null,
  };
}

function favoriteCustomToDietFood(cf: FavoriteCustomFood): DietFoodItem {
  const per100 = cf.per100g ?? {
    kcal: Math.round((cf.kcal / Math.max(1, cf.defaultGramsPerUnit)) * 100),
    protein: Math.round((cf.protein / Math.max(1, cf.defaultGramsPerUnit)) * 100 * 10) / 10,
    carbs: Math.round((cf.carbs / Math.max(1, cf.defaultGramsPerUnit)) * 100 * 10) / 10,
    fat: Math.round((cf.fat / Math.max(1, cf.defaultGramsPerUnit)) * 100 * 10) / 10,
  };
  return {
    id: cf.id,
    category: 'snacks',
    iconKey: (cf.iconKey ?? 'custom_plate') as DietFoodItem['iconKey'],
    foodType: cf.foodType,
    unitLabel: cf.unitLabel || 'serving',
    defaultGramsPerUnit: cf.defaultGramsPerUnit || 100,
    measureUnit: cf.measureUnit ?? 'g',
    stateLabel: cf.stateLabel || 'ready',
    weighMode: cf.stateLabel === 'raw' ? 'raw_only' : cf.stateLabel === 'cooked' ? 'cooked_default' : 'ready',
    per100g: per100,
    names: {
      'en-US': cf.name,
      'en-GB': cf.name,
      hi: cf.name,
      'hi-Latn': cf.name,
      'zh-CN': cf.name,
      ja: cf.name,
    },
  };
}

const HeartToggleBtn = memo(function HeartToggleBtn({
  liked,
  label,
  onToggle,
  compact = false,
}: {
  liked: boolean;
  label: string;
  onToggle: () => void;
  compact?: boolean;
}) {
  const [popping, setPopping] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPopping(true);
    window.setTimeout(() => setPopping(false), 160);
    onToggle();
  };

  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={label}
      onClick={handleClick}
      className={
        compact
          ? 'min-w-[44px] h-11 px-3 rounded-full flex items-center justify-center gap-1.5 text-[13px] font-bold shrink-0'
          : 'w-11 h-11 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center shrink-0'
      }
      style={{
        color: liked ? '#E5484D' : 'var(--text-secondary)',
        backgroundColor: compact ? (liked ? 'rgba(229, 72, 77, 0.14)' : 'var(--bg-subtle)') : 'transparent',
        border: compact ? `1px solid ${liked ? 'rgba(229, 72, 77, 0.45)' : 'var(--border)'}` : 'none',
        transform: popping ? 'scale(1.14)' : 'scale(1)',
        transition: 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <Heart
        className="w-[19px] h-[19px]"
        strokeWidth={2.2}
        fill={liked ? '#E5484D' : 'none'}
        aria-hidden="true"
      />
      {compact && <span>{liked ? 'Pinned' : 'Pin'}</span>}
    </button>
  );
});

const StateBadge = memo(function StateBadge({
  stateLabel,
  weighMode,
  isDark,
  rawDryLabel,
  cookedLabel,
  readyLabel,
}: {
  stateLabel: FoodStateLabel;
  weighMode?: DietFoodItem['weighMode'];
  isDark: boolean;
  rawDryLabel: string;
  cookedLabel: string;
  readyLabel: string;
}) {
  if (stateLabel === 'raw' || weighMode === 'raw_only') {
    return (
      <span
        className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10.5px] font-bold leading-none shrink-0"
        style={{
          backgroundColor: isDark ? '#2B2112' : '#FEF3C7',
          color: isDark ? '#FCD34D' : '#92400E',
        }}
      >
        {rawDryLabel}
      </span>
    );
  }
  if (stateLabel === 'cooked') {
    return (
      <span
        className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10.5px] font-bold leading-none shrink-0"
        style={{
          backgroundColor: isDark ? '#14261E' : '#DCFCE7',
          color: isDark ? '#6EE7B7' : '#166534',
        }}
      >
        {cookedLabel}
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10.5px] font-semibold leading-none shrink-0"
      style={{
        backgroundColor: 'var(--bg-subtle)',
        color: 'var(--text-secondary)',
      }}
    >
      {readyLabel}
    </span>
  );
});

interface LoggedFoodRowProps {
  item: DietLogItem;
  isDark: boolean;
  cookedLabel: string;
  rawLabel: string;
  readyLabel: string;
  onEdit: (item: DietLogItem) => void;
  onAdjustQty: (id: string, delta: number) => void;
  onDelete: (id: string) => void;
}

const LoggedFoodRow = memo(function LoggedFoodRow({
  item,
  isDark,
  cookedLabel,
  rawLabel,
  readyLabel,
  onEdit,
  onAdjustQty,
  onDelete,
}: LoggedFoodRowProps) {
  const macros = resolveLoggedItemMacros(item);
  const measureUnit = getEffectiveMeasureUnit(item);
  const iconKey = getEffectiveIconKey(item);
  const stateTxt =
    item.stateLabel === 'cooked'
      ? cookedLabel
      : item.stateLabel === 'raw'
        ? rawLabel
        : item.stateLabel === 'ready'
          ? readyLabel
          : null;
  const qtyLabel = item.unitLabel ? `${fmtNum(item.qty)} ${item.unitLabel}` : `${fmtNum(item.qty)}×`;
  const weightTxt =
    macros.effectiveGrams != null
      ? ` · ${macros.isExactWeight ? '' : '~'}${fmtNum(macros.effectiveGrams)} ${measureUnit}`
      : '';

  return (
    <div
      className="flex items-center gap-2 py-2.5 px-2.5 rounded-[14px]"
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        contain: 'layout style paint',
      }}
    >
      <button
        type="button"
        onClick={() => onEdit(item)}
        className="flex-1 min-w-0 flex items-center gap-2.5 text-left py-0.5 active:opacity-75"
      >
        <FoodIcon iconKey={iconKey} size={34} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-[14px] font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
              {item.name}
            </span>
            {stateTxt && (
              <span
                className="px-1.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 leading-none"
                style={{
                  backgroundColor:
                    item.stateLabel === 'cooked'
                      ? isDark
                        ? '#14261E'
                        : '#DCFCE7'
                      : item.stateLabel === 'raw'
                        ? isDark
                          ? '#2B2112'
                          : '#FEF3C7'
                        : 'var(--bg-subtle)',
                  color:
                    item.stateLabel === 'cooked'
                      ? isDark
                        ? '#6EE7B7'
                        : '#166534'
                      : item.stateLabel === 'raw'
                        ? isDark
                          ? '#FCD34D'
                          : '#92400E'
                        : 'var(--text-secondary)',
                }}
              >
                {stateTxt}
              </span>
            )}
          </div>
          <p className="text-[12px] font-medium tabular-nums truncate mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            {qtyLabel}
            {weightTxt}
          </p>
          <p className="text-[12.5px] font-bold tabular-nums mt-0.5 truncate" style={{ color: 'var(--text-primary)' }}>
            {macros.kcal} kcal
            <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
              {' · '}
              {fmtNum(macros.protein)}g P · {fmtNum(macros.carbs)}g C · {fmtNum(macros.fat)}g F
            </span>
          </p>
        </div>
      </button>

      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={() => onAdjustQty(item.id, -1)}
          aria-label={`Decrease ${item.name}`}
          className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full surface-soft flex items-center justify-center active:scale-95 active:opacity-80"
          style={{ color: 'var(--text-primary)' }}
        >
          <Minus className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
        </button>
        <span
          className="w-6 text-center text-[13.5px] font-extrabold tabular-nums select-none"
          style={{ color: 'var(--text-primary)' }}
        >
          {fmtNum(item.qty)}
        </span>
        <button
          type="button"
          onClick={() => onAdjustQty(item.id, 1)}
          aria-label={`Increase ${item.name}`}
          className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full surface-soft flex items-center justify-center active:scale-95 active:opacity-80"
          style={{ color: 'var(--text-primary)' }}
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(item.id)}
          aria-label={`Delete ${item.name}`}
          className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center active:scale-95 active:opacity-80"
          style={{
            marginLeft: '14px',
            backgroundColor: isDark ? '#2B171A' : '#FEE2E2',
            color: isDark ? '#FCA5A5' : '#DC2626',
          }}
        >
          <Trash2 className="w-[17px] h-[17px]" strokeWidth={2.2} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
});

interface FoodPickerRowProps {
  food: DietFoodItem;
  displayName: string;
  isDark: boolean;
  liked: boolean;
  rawDryLabel: string;
  cookedLabel: string;
  readyLabel: string;
  pinLabel: string;
  onSelect: (food: DietFoodItem) => void;
  onToggleFavorite: (food: DietFoodItem) => void;
}

const FoodPickerRow = memo(function FoodPickerRow({
  food,
  displayName,
  isDark,
  liked,
  rawDryLabel,
  cookedLabel,
  readyLabel,
  pinLabel,
  onSelect,
  onToggleFavorite,
}: FoodPickerRowProps) {
  const oneServing = computeFoodMacros({
    qty: 1,
    weightGrams: null,
    defaultGramsPerUnit: food.defaultGramsPerUnit,
    per100g: food.per100g,
  });

  return (
    <div
      className="flex items-center gap-1 rounded-[14px] pl-2.5 pr-1 py-1.5"
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        contain: 'layout style paint',
      }}
    >
      <button
        type="button"
        onClick={() => onSelect(food)}
        className="flex-1 min-w-0 flex items-center gap-2.5 text-left py-1 active:opacity-75"
      >
        <FoodIcon iconKey={food.iconKey} size={38} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
            <span className="text-[14.5px] font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
              {displayName}
            </span>
            <StateBadge
              stateLabel={food.stateLabel}
              weighMode={food.weighMode}
              isDark={isDark}
              rawDryLabel={rawDryLabel}
              cookedLabel={cookedLabel}
              readyLabel={readyLabel}
            />
          </div>
          <p className="text-[12px] font-medium tabular-nums mt-0.5 truncate" style={{ color: 'var(--text-secondary)' }}>
            1 {food.unitLabel} ≈ {food.defaultGramsPerUnit} {food.measureUnit} · ~{oneServing.kcal} kcal
          </p>
        </div>
      </button>

      <HeartToggleBtn
        liked={liked}
        label={`${pinLabel}: ${displayName}`}
        onToggle={() => onToggleFavorite(food)}
      />
    </div>
  );
});

const CATEGORY_META: Array<{ id: FoodCategory; labelKey: Parameters<ReturnType<typeof useTranslation>['t']>[0] }> = [
  { id: 'potatoes', labelKey: 'dietCatPotatoes' },
  { id: 'grains', labelKey: 'dietCatGrains' },
  { id: 'protein', labelKey: 'dietCatProtein' },
  { id: 'dairy', labelKey: 'dietCatDairy' },
  { id: 'eggs_meat', labelKey: 'dietCatEggsMeat' },
  { id: 'sabzi', labelKey: 'dietCatSabzi' },
  { id: 'fruits', labelKey: 'dietCatFruits' },
  { id: 'fats_nuts', labelKey: 'dietCatFatsNuts' },
  { id: 'snacks', labelKey: 'dietCatSnacks' },
  { id: 'drinks', labelKey: 'dietCatDrinks' },
];

export function DietTrackerOverlay({
  isOpen,
  theme,
  bodyProfile,
  dietGoals,
  dietLogs,
  dietFavorites,
  onChangeGoals,
  onChangeLogs,
  onChangeFavorites,
  onOpenBodyProfile,
  onClose,
}: DietTrackerOverlayProps) {
  const isDark = theme === 'dark';
  const { t, locale, formatShortDate } = useTranslation();
  const todayStr = getTodayStr();
  const [dateStr, setDateStr] = useState(todayStr);

  // Food Picker state (top-level sibling bare AccessibleOverlay)
  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'veg' | 'egg' | 'non_veg'>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | FoodCategory>('all');
  const [showCustomForm, setShowCustomForm] = useState(false);

  // Inline quick-confirm / edit draft state
  const [draftFood, setDraftFood] = useState<DietFoodItem | null>(null);
  const [editingItem, setEditingItem] = useState<DietLogItem | null>(null);
  const [draftQty, setDraftQty] = useState(1);
  const [draftWeightStr, setDraftWeightStr] = useState('');
  const [draftEditorSource, setDraftEditorSource] = useState<'picker' | 'main'>('picker');

  // Custom food form state
  const [customName, setCustomName] = useState('');
  const [customUnitLabel, setCustomUnitLabel] = useState('serving');
  const [customMeasureUnit, setCustomMeasureUnit] = useState<FoodMeasureUnit>('g');
  const [customGrams, setCustomGrams] = useState('100');
  const [customKcal, setCustomKcal] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCarbs, setCustomCarbs] = useState('');
  const [customFat, setCustomFat] = useState('');
  const [customSaveFav, setCustomSaveFav] = useState(false);

  // Custom target kcal editor state
  const [editingCustomTarget, setEditingCustomTarget] = useState(false);
  const [customTargetInput, setCustomTargetInput] = useState('');

  // Quick-add undo banner on main Diet screen
  const [undoBanner, setUndoBanner] = useState<{ itemId: string; name: string } | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      setDateStr(getTodayStr());
    } else {
      setPickerOpen(false);
      setEditingCustomTarget(false);
      setDraftFood(null);
      setEditingItem(null);
      setShowCustomForm(false);
      setUndoBanner(null);
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) window.clearTimeout(undoTimerRef.current);
    };
  }, []);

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
    for (const item of dayLog.items) {
      const m = resolveLoggedItemMacros(item);
      kcal += m.kcal;
      protein += m.protein;
      carbs += m.carbs;
      fat += m.fat;
    }
    return {
      kcal: Math.round(kcal),
      protein: Math.round(protein * 10) / 10,
      carbs: Math.round(carbs * 10) / 10,
      fat: Math.round(fat * 10) / 10,
    };
  }, [dayLog.items]);

  const favIdSet = useMemo(() => new Set(dietFavorites.foodIds), [dietFavorites.foodIds]);

  const resolvedFavorites = useMemo(() => {
    const customMap = new Map(dietFavorites.customFoods.map((c) => [c.id, c]));
    const out: Array<{
      id: string;
      name: string;
      iconKey: string;
      kcal: number;
      defaultGramsPerUnit: number;
      measureUnit: FoodMeasureUnit;
      unitLabel: string;
      catalog: DietFoodItem | null;
      custom: FavoriteCustomFood | null;
    }> = [];
    for (const id of dietFavorites.foodIds) {
      const cat = DIET_FOOD_MAP.get(id);
      if (cat) {
        out.push(buildFavoriteEntryFromCatalog(cat, cat.names[locale] ?? cat.names['en-US']));
        continue;
      }
      const cf = customMap.get(id);
      if (cf) {
        const one = computeFoodMacros({
          qty: 1,
          weightGrams: null,
          defaultGramsPerUnit: cf.defaultGramsPerUnit,
          per100g: cf.per100g,
          kcal: cf.kcal,
          protein: cf.protein,
          carbs: cf.carbs,
          fat: cf.fat,
        });
        out.push({
          id: cf.id,
          name: cf.name,
          iconKey: cf.iconKey ?? 'custom_plate',
          kcal: one.kcal,
          defaultGramsPerUnit: cf.defaultGramsPerUnit,
          measureUnit: cf.measureUnit ?? 'g',
          unitLabel: cf.unitLabel || 'serving',
          catalog: null,
          custom: cf,
        });
      }
    }
    return out;
  }, [dietFavorites, locale]);

  const ratio = targets.targetKcal > 0 ? totals.kcal / targets.targetKcal : 0;
  const barScale = Math.max(0, Math.min(1, ratio));
  const diff = targets.targetKcal - totals.kcal;
  const barColor =
    ratio > 1.05 ? '#F59E0B' : ratio >= 0.9 ? '#22C55E' : ratio >= 0.7 ? '#3B82F6' : '#E5484D';

  const statusText =
    ratio > 1.05
      ? `${Math.abs(diff)} ${t('dietOverTarget')}`
      : ratio >= 0.9
        ? t('dietOnTarget')
        : `${diff} ${t('dietKcalLeft')}`;

  const activeGoalTargetLabel =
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

  const toggleCatalogFavorite = useCallback(
    (food: DietFoodItem) => {
      const exists = dietFavorites.foodIds.includes(food.id);
      if (exists) {
        onChangeFavorites({
          foodIds: dietFavorites.foodIds.filter((id) => id !== food.id),
          customFoods: dietFavorites.customFoods,
        });
      } else {
        onChangeFavorites({
          foodIds: [...dietFavorites.foodIds, food.id],
          customFoods: dietFavorites.customFoods,
        });
      }
    },
    [dietFavorites, onChangeFavorites]
  );

  const toggleCustomFavorite = useCallback(
    (cf: FavoriteCustomFood) => {
      const exists = dietFavorites.foodIds.includes(cf.id);
      if (exists) {
        onChangeFavorites({
          foodIds: dietFavorites.foodIds.filter((id) => id !== cf.id),
          customFoods: dietFavorites.customFoods.filter((c) => c.id !== cf.id),
        });
      } else {
        const hasMeta = dietFavorites.customFoods.some((c) => c.id === cf.id);
        onChangeFavorites({
          foodIds: [...dietFavorites.foodIds, cf.id],
          customFoods: hasMeta ? dietFavorites.customFoods : [...dietFavorites.customFoods, cf],
        });
      }
    },
    [dietFavorites, onChangeFavorites]
  );

  const handleQuickLogFavorite = useCallback(
    (fav: (typeof resolvedFavorites)[number]) => {
      const newId = createId();
      let entry: DietLogItem;
      if (fav.catalog) {
        const f = fav.catalog;
        const one = computeFoodMacros({
          qty: 1,
          weightGrams: null,
          defaultGramsPerUnit: f.defaultGramsPerUnit,
          per100g: f.per100g,
        });
        entry = {
          id: newId,
          foodId: f.id,
          name: fav.name,
          servingLabel: `1 ${f.unitLabel} (~${f.defaultGramsPerUnit} ${f.measureUnit})`,
          qty: 1,
          weightGrams: null,
          measureUnit: f.measureUnit,
          unitLabel: f.unitLabel,
          stateLabel: f.stateLabel,
          defaultGramsPerUnit: f.defaultGramsPerUnit,
          per100g: f.per100g,
          iconKey: f.iconKey,
          kcal: one.kcal,
          protein: one.protein,
          carbs: one.carbs,
          fat: one.fat,
        };
      } else if (fav.custom) {
        const c = fav.custom;
        entry = {
          id: newId,
          foodId: c.id,
          name: c.name,
          servingLabel: `1 ${c.unitLabel} (~${c.defaultGramsPerUnit} ${c.measureUnit ?? 'g'})`,
          qty: 1,
          weightGrams: null,
          measureUnit: c.measureUnit ?? 'g',
          unitLabel: c.unitLabel,
          stateLabel: c.stateLabel,
          defaultGramsPerUnit: c.defaultGramsPerUnit,
          per100g: c.per100g,
          iconKey: c.iconKey ?? 'custom_plate',
          kcal: c.kcal,
          protein: c.protein,
          carbs: c.carbs,
          fat: c.fat,
          isCustom: true,
        };
      } else {
        return;
      }
      updateDayLog((prev) => ({
        ...prev,
        items: [...prev.items, entry],
      }));
      if (undoTimerRef.current !== null) window.clearTimeout(undoTimerRef.current);
      setUndoBanner({ itemId: newId, name: fav.name });
      undoTimerRef.current = window.setTimeout(() => setUndoBanner(null), 3200);
    },
    [updateDayLog]
  );

  const handleUndoBanner = useCallback(() => {
    if (!undoBanner) return;
    const idToRemove = undoBanner.itemId;
    if (undoTimerRef.current !== null) window.clearTimeout(undoTimerRef.current);
    setUndoBanner(null);
    updateDayLog((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.id !== idToRemove),
    }));
  }, [undoBanner, updateDayLog]);

  const handleAdjustQty = useCallback(
    (itemId: string, delta: number) => {
      updateDayLog((prev) => ({
        ...prev,
        items: prev.items
          .map((it) => {
            if (it.id !== itemId) return it;
            const nextQty = Math.round((it.qty + delta) * 10) / 10;
            if (nextQty <= 0) return null;
            // Clear exact weight override when using +/- stepper so scaling stays intuitive
            return { ...it, qty: nextQty, weightGrams: null };
          })
          .filter((x): x is DietLogItem => x !== null),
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

  const handleAdjustWater = (delta: number) => {
    updateDayLog((prev) => ({
      ...prev,
      waterGlasses: Math.max(0, Math.min(30, prev.waterGlasses + delta)),
    }));
  };

  const openPicker = () => {
    setSearch('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setShowCustomForm(false);
    setDraftFood(null);
    setEditingItem(null);
    setDraftEditorSource('picker');
    setPickerOpen(true);
  };

  const handleSelectFoodInPicker = useCallback((food: DietFoodItem) => {
    setShowCustomForm(false);
    setEditingItem(null);
    setDraftFood(food);
    setDraftQty(1);
    setDraftWeightStr('');
    setDraftEditorSource('picker');
  }, []);

  const handleEditLoggedItem = useCallback((item: DietLogItem) => {
    const matched = item.foodId ? DIET_FOOD_MAP.get(item.foodId) ?? null : null;
    setDraftFood(matched);
    setEditingItem(item);
    setDraftQty(item.qty);
    setDraftWeightStr(item.weightGrams != null && item.weightGrams > 0 ? String(item.weightGrams) : '');
    setShowCustomForm(false);
    setDraftEditorSource('main');
  }, []);

  const handleSwitchPairedState = useCallback((targetId: string) => {
    const target = DIET_FOOD_MAP.get(targetId);
    if (!target) return;
    setDraftFood(target);
    setDraftWeightStr('');
  }, []);

  const parsedDraftWeight = useMemo(() => {
    const trimmed = draftWeightStr.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    return Number.isFinite(n) && n > 0 ? n : null;
  }, [draftWeightStr]);

  const draftMacros = useMemo(() => {
    if (draftFood) {
      return computeFoodMacros({
        qty: draftQty,
        weightGrams: parsedDraftWeight,
        defaultGramsPerUnit: draftFood.defaultGramsPerUnit,
        per100g: draftFood.per100g,
      });
    }
    if (editingItem) {
      return computeFoodMacros({
        qty: draftQty,
        weightGrams: parsedDraftWeight,
        defaultGramsPerUnit: editingItem.defaultGramsPerUnit,
        per100g: editingItem.per100g,
        kcal: editingItem.kcal,
        protein: editingItem.protein,
        carbs: editingItem.carbs,
        fat: editingItem.fat,
      });
    }
    return null;
  }, [draftFood, editingItem, draftQty, parsedDraftWeight]);

  const handleConfirmDraft = () => {
    if (!draftMacros) return;
    if (editingItem) {
      updateDayLog((prev) => ({
        ...prev,
        items: prev.items.map((it) => {
          if (it.id !== editingItem.id) return it;
          if (draftFood) {
            const locName = draftFood.names[locale] ?? draftFood.names['en-US'];
            return {
              ...it,
              foodId: draftFood.id,
              name: locName,
              qty: draftQty,
              weightGrams: parsedDraftWeight,
              measureUnit: draftFood.measureUnit,
              unitLabel: draftFood.unitLabel,
              stateLabel: draftFood.stateLabel,
              defaultGramsPerUnit: draftFood.defaultGramsPerUnit,
              per100g: draftFood.per100g,
              iconKey: draftFood.iconKey,
              servingLabel: `${fmtNum(draftQty)} ${draftFood.unitLabel}${parsedDraftWeight ? ` (${fmtNum(parsedDraftWeight)} ${draftFood.measureUnit})` : ''}`,
              kcal: Math.round((draftFood.per100g.kcal * draftFood.defaultGramsPerUnit) / 100),
              protein: Math.round(((draftFood.per100g.protein * draftFood.defaultGramsPerUnit) / 100) * 10) / 10,
              carbs: Math.round(((draftFood.per100g.carbs * draftFood.defaultGramsPerUnit) / 100) * 10) / 10,
              fat: Math.round(((draftFood.per100g.fat * draftFood.defaultGramsPerUnit) / 100) * 10) / 10,
            };
          }
          return {
            ...it,
            qty: draftQty,
            weightGrams: parsedDraftWeight,
          };
        }),
      }));
      setEditingItem(null);
      setDraftFood(null);
      return;
    }

    if (draftFood) {
      const displayName = draftFood.names[locale] ?? draftFood.names['en-US'];
      const oneUnit = computeFoodMacros({
        qty: 1,
        weightGrams: null,
        defaultGramsPerUnit: draftFood.defaultGramsPerUnit,
        per100g: draftFood.per100g,
      });
      const entry: DietLogItem = {
        id: createId(),
        foodId: draftFood.id,
        name: displayName,
        servingLabel: `${fmtNum(draftQty)} ${draftFood.unitLabel}${parsedDraftWeight ? ` (${fmtNum(parsedDraftWeight)} ${draftFood.measureUnit})` : ''}`,
        qty: draftQty,
        weightGrams: parsedDraftWeight,
        measureUnit: draftFood.measureUnit,
        unitLabel: draftFood.unitLabel,
        stateLabel: draftFood.stateLabel,
        defaultGramsPerUnit: draftFood.defaultGramsPerUnit,
        per100g: draftFood.per100g,
        iconKey: draftFood.iconKey,
        kcal: oneUnit.kcal,
        protein: oneUnit.protein,
        carbs: oneUnit.carbs,
        fat: oneUnit.fat,
      };
      updateDayLog((prev) => ({
        ...prev,
        items: [...prev.items, entry],
      }));
      setDraftFood(null);
      setPickerOpen(false);
    }
  };

  const handleAddCustomFood = (e: React.FormEvent) => {
    e.preventDefault();
    const name = customName.trim();
    const kcalVal = Number(customKcal);
    if (!name || !Number.isFinite(kcalVal) || kcalVal < 0) return;
    const gPerUnit = Number(customGrams);
    const defaultG = Number.isFinite(gPerUnit) && gPerUnit > 0 ? Math.round(gPerUnit) : 100;
    const pVal = Math.max(0, Number(customProtein) || 0);
    const cVal = Math.max(0, Number(customCarbs) || 0);
    const fVal = Math.max(0, Number(customFat) || 0);
    const scale = 100 / defaultG;
    const customId = `cf_${createId()}`;
    const unitLbl = customUnitLabel.trim() || 'serving';
    const per100 = {
      kcal: Math.round(kcalVal * scale * 10) / 10,
      protein: Math.round(pVal * scale * 10) / 10,
      carbs: Math.round(cVal * scale * 10) / 10,
      fat: Math.round(fVal * scale * 10) / 10,
    };
    const iconKey = customMeasureUnit === 'ml' ? 'juice_glass' : 'custom_plate';

    const entry: DietLogItem = {
      id: createId(),
      foodId: customId,
      name,
      servingLabel: `1 ${unitLbl} (${defaultG} ${customMeasureUnit})`,
      qty: 1,
      weightGrams: null,
      measureUnit: customMeasureUnit,
      unitLabel: unitLbl,
      stateLabel: 'ready',
      defaultGramsPerUnit: defaultG,
      per100g: per100,
      iconKey,
      kcal: Math.round(kcalVal),
      protein: Math.round(pVal * 10) / 10,
      carbs: Math.round(cVal * 10) / 10,
      fat: Math.round(fVal * 10) / 10,
      isCustom: true,
    };
    updateDayLog((prev) => ({
      ...prev,
      items: [...prev.items, entry],
    }));

    if (customSaveFav) {
      const favObj: FavoriteCustomFood = {
        id: customId,
        name,
        unitLabel: unitLbl,
        defaultGramsPerUnit: defaultG,
        measureUnit: customMeasureUnit,
        stateLabel: 'ready',
        per100g: per100,
        kcal: Math.round(kcalVal),
        protein: Math.round(pVal * 10) / 10,
        carbs: Math.round(cVal * 10) / 10,
        fat: Math.round(fVal * 10) / 10,
        foodType: 'veg',
        iconKey,
      };
      onChangeFavorites({
        foodIds: [...dietFavorites.foodIds, customId],
        customFoods: [...dietFavorites.customFoods, favObj],
      });
    }

    setCustomName('');
    setCustomGrams('100');
    setCustomMeasureUnit('g');
    setCustomKcal('');
    setCustomProtein('');
    setCustomCarbs('');
    setCustomFat('');
    setCustomSaveFav(false);
    setShowCustomForm(false);
    setPickerOpen(false);
  };

  const filteredFoods = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = DIET_FOODS.filter((f) => {
      if (f.hideInDefaultSearch) return false;
      if (typeFilter !== 'all' && f.foodType !== typeFilter) return false;
      if (categoryFilter !== 'all' && f.category !== categoryFilter) return false;
      if (!q) return true;
      const locName = (f.names[locale] ?? '').toLowerCase();
      const enName = f.names['en-US'].toLowerCase();
      const aliasHit = f.aliases?.some((a) => a.toLowerCase().includes(q));
      return (
        locName.includes(q) ||
        enName.includes(q) ||
        f.stateLabel.includes(q) ||
        f.foodType.includes(q) ||
        f.category.includes(q) ||
        Boolean(aliasHit)
      );
    });
    if (!q) return list;
    // Smart relevance: exact/prefix name matches first, then cooked/raw primary ordering
    return [...list].sort((a, b) => {
      const aName = (a.names[locale] ?? a.names['en-US']).toLowerCase();
      const bName = (b.names[locale] ?? b.names['en-US']).toLowerCase();
      const aEn = a.names['en-US'].toLowerCase();
      const bEn = b.names['en-US'].toLowerCase();
      const aScore = aName.startsWith(q) || aEn.startsWith(q) ? 0 : aName.includes(q) || aEn.includes(q) ? 1 : 2;
      const bScore = bName.startsWith(q) || bEn.startsWith(q) ? 0 : bName.includes(q) || bEn.includes(q) ? 1 : 2;
      if (aScore !== bScore) return aScore - bScore;
      // Keep primary weighMode (raw_only / cooked_default) ahead of secondary raw_default pairs
      const aPri = a.weighMode === 'cooked_default' || a.weighMode === 'raw_only' ? 0 : 1;
      const bPri = b.weighMode === 'cooked_default' || b.weighMode === 'raw_only' ? 0 : 1;
      return aPri - bPri;
    });
  }, [search, typeFilter, categoryFilter, locale]);

  const handleSaveCustomTarget = () => {
    const n = Number(customTargetInput.trim());
    if (Number.isFinite(n) && n >= 1200 && n <= 6000) {
      onChangeGoals({ ...dietGoals, customTargetKcal: Math.round(n) });
    }
    setEditingCustomTarget(false);
  };

  const activityOptions: Array<{
    id: DietActivityLevel;
    label: string;
    hint: string;
  }> = [
    { id: 'sedentary', label: t('dietActSedentary'), hint: t('dietActSedentaryHint') },
    { id: 'light', label: t('dietActLight'), hint: t('dietActLightHint') },
    { id: 'moderate', label: t('dietActModerate'), hint: t('dietActModerateHint') },
    { id: 'active', label: t('dietActActive'), hint: t('dietActActiveHint') },
    { id: 'very_active', label: t('dietActVeryActive'), hint: t('dietActVeryActiveHint') },
  ];

  // Shared Inline Add/Edit Confirmation Editor
  const activeDraftIsLiked = useMemo(() => {
    if (draftFood) return favIdSet.has(draftFood.id);
    if (editingItem?.foodId) return favIdSet.has(editingItem.foodId);
    return false;
  }, [draftFood, editingItem, favIdSet]);

  const handleToggleDraftFavorite = () => {
    if (draftFood) {
      toggleCatalogFavorite(draftFood);
      return;
    }
    if (editingItem) {
      const cfId = editingItem.foodId ?? editingItem.id;
      const oneMacros = resolveLoggedItemMacros({ ...editingItem, qty: 1, weightGrams: null });
      toggleCustomFavorite({
        id: cfId,
        name: editingItem.name,
        unitLabel: editingItem.unitLabel ?? 'serving',
        defaultGramsPerUnit: editingItem.defaultGramsPerUnit ?? 100,
        measureUnit: getEffectiveMeasureUnit(editingItem),
        stateLabel: editingItem.stateLabel ?? 'ready',
        per100g: editingItem.per100g,
        kcal: oneMacros.kcal,
        protein: oneMacros.protein,
        carbs: oneMacros.carbs,
        fat: oneMacros.fat,
        foodType: 'veg',
        iconKey: getEffectiveIconKey(editingItem),
      });
    }
  };

  const pairedTarget = draftFood?.pairedFoodId ? DIET_FOOD_MAP.get(draftFood.pairedFoodId) ?? null : null;
  const draftMeasureUnit: FoodMeasureUnit = draftFood
    ? draftFood.measureUnit
    : editingItem
      ? getEffectiveMeasureUnit(editingItem)
      : 'g';
  const draftDisplayName = draftFood
    ? draftFood.names[locale] ?? draftFood.names['en-US']
    : editingItem?.name ?? '';
  const draftIconKey = draftFood
    ? draftFood.iconKey
    : editingItem
      ? getEffectiveIconKey(editingItem)
      : 'custom_plate';

  const renderInlineEditor = (onCancel: () => void) => {
    if ((!draftFood && !editingItem) || !draftMacros) return null;
    const isRawSoak = Boolean(draftFood && RAW_SOAK_IDS.has(draftFood.id));
    const isRaw = draftFood?.stateLabel === 'raw' || draftFood?.weighMode === 'raw_only';
    const isCooked = draftFood?.stateLabel === 'cooked';

    return (
      <div
        className="rounded-[18px] p-4 space-y-3.5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1.5px solid #E5484D',
          contain: 'layout style paint',
        }}
      >
        <div className="flex items-center gap-3">
          <FoodIcon iconKey={draftIconKey} size={40} />
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-[16px] font-bold leading-tight truncate">
              {draftDisplayName}
            </h3>
            <p className="text-[12px] font-medium tabular-nums mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {draftFood
                ? `1 ${draftFood.unitLabel} ≈ ${draftFood.defaultGramsPerUnit} ${draftMeasureUnit}`
                : editingItem?.servingLabel}
            </p>
          </div>
          <HeartToggleBtn
            liked={activeDraftIsLiked}
            label={`${t('dietPinFavorite')}: ${draftDisplayName}`}
            onToggle={handleToggleDraftFavorite}
            compact
          />
        </div>

        {/* Paired Cooked | Raw Switch */}
        {draftFood && pairedTarget && (
          <div
            className="grid grid-cols-2 gap-1 p-1 rounded-full"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          >
            {[draftFood, pairedTarget]
              .sort((a, b) => (a.stateLabel === 'cooked' ? -1 : b.stateLabel === 'cooked' ? 1 : 0))
              .map((opt) => {
                const active = opt.id === draftFood.id;
                const label = opt.stateLabel === 'cooked' ? t('dietCooked') : t('dietRaw');
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSwitchPairedState(opt.id)}
                    className="min-h-[40px] rounded-full text-[13px] font-bold"
                    style={
                      active
                        ? {
                            backgroundColor: opt.stateLabel === 'cooked' ? '#16A34A' : '#D97706',
                            color: '#FFFFFF',
                          }
                        : { color: 'var(--text-secondary)' }
                    }
                  >
                    {label}
                  </button>
                );
              })}
          </div>
        )}

        {/* Clear RAW ONLY / COOKED Measurement Banner */}
        {isRaw && (
          <div
            className="rounded-[12px] px-3 py-2 text-[12px] font-bold leading-snug"
            style={{
              backgroundColor: isDark ? '#2B2112' : '#FEF3C7',
              color: isDark ? '#FCD34D' : '#92400E',
              borderLeft: '3px solid #F59E0B',
            }}
          >
            <p>{t('dietRawOnlyWarning')}</p>
            {isRawSoak && (
              <p className="font-medium mt-0.5 opacity-95">{t('dietSoakWarning')}</p>
            )}
          </div>
        )}
        {!isRaw && isCooked && (
          <div
            className="rounded-[12px] px-3 py-1.5 text-[12px] font-semibold"
            style={{
              backgroundColor: isDark ? '#14261E' : '#DCFCE7',
              color: isDark ? '#6EE7B7' : '#166534',
              borderLeft: '3px solid #22C55E',
            }}
          >
            {t('dietCookedWeighHint')}
          </div>
        )}

        {/* Required Quantity + Optional Weight (g) / Volume (ml) */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label
              className="block text-[11.5px] font-bold mb-1"
              style={{ color: 'var(--text-secondary)' }}
            >
              {t('dietQuantity')} ({draftFood?.unitLabel ?? editingItem?.unitLabel ?? 'srv'})
            </label>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setDraftQty((q) => Math.max(0.5, Math.round((q - 1) * 10) / 10));
                  setDraftWeightStr('');
                }}
                aria-label="Decrease quantity"
                className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[12px] surface-soft flex items-center justify-center shrink-0 active:scale-95"
              >
                <Minus className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
              </button>
              <input
                type="number"
                inputMode="decimal"
                step="0.5"
                min="0.5"
                value={draftQty}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (Number.isFinite(v) && v > 0) {
                    setDraftQty(v);
                    setDraftWeightStr('');
                  }
                }}
                aria-label={t('dietQuantity')}
                className="w-full min-w-0 h-11 rounded-[12px] surface-soft text-center text-[16px] font-extrabold tabular-nums"
                style={{ color: 'var(--text-primary)' }}
              />
              <button
                type="button"
                onClick={() => {
                  setDraftQty((q) => Math.round((q + 1) * 10) / 10);
                  setDraftWeightStr('');
                }}
                aria-label="Increase quantity"
                className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[12px] surface-soft flex items-center justify-center shrink-0 active:scale-95"
              >
                <Plus className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div>
            <label
              className="block text-[11.5px] font-bold mb-1 truncate"
              style={{ color: 'var(--text-secondary)' }}
            >
              {draftMeasureUnit === 'ml' ? t('dietVolumeOpt') : t('dietWeightOpt')}
            </label>
            <input
              type="number"
              inputMode="decimal"
              min="1"
              placeholder={
                draftFood
                  ? `~${fmtNum(draftQty * draftFood.defaultGramsPerUnit)} ${draftMeasureUnit}`
                  : editingItem?.defaultGramsPerUnit
                    ? `~${fmtNum(draftQty * editingItem.defaultGramsPerUnit)} ${draftMeasureUnit}`
                    : draftMeasureUnit
              }
              value={draftWeightStr}
              onChange={(e) => setDraftWeightStr(e.target.value)}
              aria-label={draftMeasureUnit === 'ml' ? t('dietVolumeOpt') : t('dietWeightOpt')}
              className="w-full h-11 px-3 rounded-[12px] surface-soft text-[16px] font-bold tabular-nums"
              style={{ color: 'var(--text-primary)' }}
            />
          </div>
        </div>

        {/* One-Tap Quick Portion Presets (syncs qty + grams/ml!) */}
        {draftFood?.quickGramPresets && draftFood.quickGramPresets.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {draftFood.quickGramPresets.map((preset) => {
              const isActivePreset =
                parsedDraftWeight === preset.grams &&
                (preset.qty == null || draftQty === preset.qty);
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    if (preset.qty != null) setDraftQty(preset.qty);
                    setDraftWeightStr(String(preset.grams));
                  }}
                  className="min-h-[36px] px-3 rounded-full text-[12px] font-bold tabular-nums active:scale-95"
                  style={
                    isActivePreset
                      ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                      : {
                          backgroundColor: 'var(--bg-subtle)',
                          color: 'var(--text-primary)',
                          border: '1px solid var(--border)',
                        }
                  }
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Live Macro Preview */}
        <div
          className="rounded-[12px] px-3 py-2.5 flex items-center justify-between gap-2 text-[12.5px] font-bold tabular-nums"
          style={{
            backgroundColor: isDark ? '#141923' : '#F4F6F9',
            border: '1px solid var(--border)',
          }}
        >
          <span className="truncate" style={{ color: 'var(--text-secondary)' }}>
            {draftMacros.effectiveGrams != null
              ? draftMacros.isExactWeight
                ? `${fmtNum(draftMacros.effectiveGrams)} ${draftMeasureUnit}`
                : `${t('dietEstFrom')} ${fmtNum(draftMacros.effectiveGrams)} ${draftMeasureUnit}`
              : `${fmtNum(draftQty)}×`}
          </span>
          <span className="shrink-0" style={{ color: 'var(--text-primary)' }}>
            ~{draftMacros.kcal} kcal · {fmtNum(draftMacros.protein)}g P · {fmtNum(draftMacros.carbs)}g C · {fmtNum(draftMacros.fat)}g F
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[48px] px-4 rounded-full text-[14px] font-bold surface-soft active:scale-95"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t('cancel')}
          </button>
          <button
            id="diet-confirm-food-btn"
            type="button"
            onClick={handleConfirmDraft}
            className="flex-1 min-h-[48px] rounded-full text-white font-display text-[15.5px] font-bold flex items-center justify-center gap-2 active:scale-[0.98]"
            style={{ backgroundColor: '#E5484D' }}
          >
            <Check className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
            <span>{editingItem ? t('dietSaveChanges') : t('dietAddToToday')}</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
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
          style={{
            backgroundColor: 'var(--bg-app)',
            color: 'var(--text-primary)',
          }}
        >
          {/* Short Clean Header */}
          <header
            className="px-3 pb-2.5 flex items-center justify-between gap-2 border-b shrink-0"
            style={{
              paddingTop: 'calc(env(safe-area-inset-top) + 10px)',
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border)',
            }}
          >
            <div className="flex items-center gap-1 min-w-0">
              <BackButton onClick={onClose} ariaLabel={t('back')} />
              <h2
                id="diet-tracker-title"
                className="font-display text-[19px] font-bold leading-none truncate"
              >
                {t('dietShortTitle')}
              </h2>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setDateStr((d) => shiftDate(d, -1))}
                aria-label="Previous day"
                className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full surface-soft flex items-center justify-center active:scale-95"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[12.5px] font-bold tabular-nums px-1.5 whitespace-nowrap">
                {dateStr === todayStr ? t('today') : formatShortDate(dateStr)}
              </span>
              <button
                type="button"
                disabled={dateStr >= todayStr}
                onClick={() => setDateStr((d) => shiftDate(d, 1))}
                aria-label="Next day"
                className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full surface-soft flex items-center justify-center disabled:opacity-35 active:scale-95"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Main Scrollable Content */}
          <main
            className="flex-1 min-h-0 overflow-y-auto px-3.5 py-3.5"
            style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 32px)' }}
          >
            <div className="max-w-lg mx-auto space-y-3.5">
              {/* Hero Calorie & Macro Progress Card */}
              <section
                className="rounded-[20px] p-4 space-y-3"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border)',
                  contain: 'layout style paint',
                }}
              >
                <div className="flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-1.5 tabular-nums">
                      <span className="font-display text-[32px] font-extrabold leading-none">
                        {totals.kcal.toLocaleString()}
                      </span>
                      <span className="text-[14px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                        / {targets.targetKcal.toLocaleString()} kcal
                      </span>
                    </div>
                    <p className="text-[12.5px] font-bold mt-1" style={{ color: barColor }}>
                      {statusText}
                    </p>
                  </div>

                  {targets.isUsingDefaultProfile && (
                    <button
                      type="button"
                      onClick={onOpenBodyProfile}
                      className="text-[11.5px] font-bold px-2.5 py-1.5 rounded-full shrink-0 active:scale-95"
                      style={{
                        backgroundColor: isDark ? '#2B2216' : '#FFFBEB',
                        color: isDark ? '#FCD34D' : '#B45309',
                        border: `1px solid ${isDark ? '#4D3A16' : '#FDE68A'}`,
                      }}
                    >
                      {t('edit')} Profile
                    </button>
                  )}
                </div>

                <div
                  className="w-full h-3.5 rounded-full overflow-hidden"
                  style={{ backgroundColor: 'var(--bg-subtle)' }}
                  aria-hidden="true"
                >
                  <div
                    className="h-full w-full origin-left rounded-full"
                    style={{
                      backgroundColor: barColor,
                      transform: `scaleX(${barScale})`,
                      transition: 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 pt-0.5">
                  {[
                    { label: t('dietProtein'), val: totals.protein, tgt: targets.proteinG, color: '#3B82F6' },
                    { label: t('dietCarbs'), val: totals.carbs, tgt: targets.carbsG, color: '#F59E0B' },
                    { label: t('dietFat'), val: totals.fat, tgt: targets.fatG, color: '#E5484D' },
                  ].map((mac) => {
                    const pct = mac.tgt > 0 ? Math.min(1, mac.val / mac.tgt) : 0;
                    return (
                      <div key={mac.label} className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-bold tabular-nums">
                          <span style={{ color: 'var(--text-secondary)' }}>{mac.label}</span>
                          <span>
                            {Math.round(mac.val)}/{mac.tgt}g
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                          <div
                            className="h-full w-full origin-left rounded-full"
                            style={{
                              backgroundColor: mac.color,
                              transform: `scaleX(${pct})`,
                              transition: 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Water Row */}
                <div
                  className="pt-2.5 border-t flex items-center justify-between gap-2"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Droplets className="w-4 h-4 shrink-0" style={{ color: '#0EA5E9' }} aria-hidden="true" />
                    <span className="text-[13px] font-bold truncate">
                      {t('dietWater')} ·{' '}
                      <span className="tabular-nums">
                        {dayLog.waterGlasses} / {targets.waterGlasses} {t('dietGlasses')}
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleAdjustWater(-1)}
                      aria-label="Remove glass of water"
                      className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full surface-soft flex items-center justify-center active:scale-95"
                    >
                      <Minus className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdjustWater(1)}
                      aria-label="Add glass of water"
                      className="min-w-[44px] h-11 px-3.5 rounded-full text-[13px] font-bold text-white active:scale-95"
                      style={{ backgroundColor: '#0EA5E9' }}
                    >
                      +1
                    </button>
                  </div>
                </div>
              </section>

              {/* Directly Visible Goal & Daily Burn Card */}
              <section
                className="rounded-[20px] p-4 space-y-3"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border)',
                  contain: 'layout style paint',
                }}
              >
                <p className="text-[12.5px] font-extrabold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                  {t('dietGoalAndBurn')}
                </p>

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
                        type="button"
                        aria-pressed={active}
                        onClick={() => onChangeGoals({ ...dietGoals, goal: id })}
                        className="min-h-[44px] px-2 rounded-full text-[12.5px] font-bold whitespace-nowrap active:scale-95"
                        style={
                          active
                            ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                            : {
                                backgroundColor: 'var(--bg-subtle)',
                                color: 'var(--text-primary)',
                              }
                        }
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-1.5">
                  <p className="text-[12px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                    {t('dietActivityQuestion')}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {activityOptions.map((act) => {
                      const active = dietGoals.activity === act.id;
                      return (
                        <button
                          key={act.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => onChangeGoals({ ...dietGoals, activity: act.id })}
                          className="min-h-[44px] px-2.5 py-1.5 rounded-[12px] text-left active:scale-[0.98]"
                          style={
                            active
                              ? {
                                  backgroundColor: isDark ? '#2A181C' : '#FCEAEA',
                                  border: '1px solid #E5484D',
                                  color: 'var(--text-primary)',
                                }
                              : {
                                  backgroundColor: 'var(--bg-subtle)',
                                  border: '1px solid transparent',
                                  color: 'var(--text-primary)',
                                }
                          }
                        >
                          <span className="block text-[12px] font-bold leading-tight truncate">
                            {act.label}
                          </span>
                          <span
                            className="block text-[10.5px] font-medium leading-tight mt-0.5 truncate"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {act.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Single Crisp Readout + Custom/Auto Override */}
                <div
                  className="rounded-[12px] px-3 py-2 flex items-center justify-between gap-2"
                  style={{
                    backgroundColor: isDark ? '#141923' : '#F4F6F9',
                    border: '1px solid var(--border)',
                  }}
                >
                  <p className="text-[12px] font-bold tabular-nums min-w-0 leading-snug">
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {t('dietEstDailyBurn')}: ~{targets.maintenanceKcal.toLocaleString()}
                    </span>
                    <span style={{ color: 'var(--text-secondary)' }}> · </span>
                    <span style={{ color: 'var(--text-primary)' }}>
                      {activeGoalTargetLabel}: ~{targets.targetKcal.toLocaleString()} kcal
                    </span>
                  </p>

                  {!editingCustomTarget && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setCustomTargetInput(String(targets.targetKcal));
                          setEditingCustomTarget(true);
                        }}
                        className="px-2.5 h-8 rounded-full text-[11.5px] font-bold active:scale-95"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {targets.isCustomTarget ? t('edit') : t('dietCustomWord')}
                      </button>
                      {targets.isCustomTarget && (
                        <button
                          type="button"
                          onClick={() => onChangeGoals({ ...dietGoals, customTargetKcal: null })}
                          className="px-2.5 h-8 rounded-full text-[11.5px] font-bold active:scale-95"
                          style={{
                            backgroundColor: isDark ? '#2A181C' : '#FCEAEA',
                            color: '#E5484D',
                          }}
                        >
                          {t('dietAutoWord')}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {editingCustomTarget && (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      inputMode="numeric"
                      min="1200"
                      max="6000"
                      value={customTargetInput}
                      onChange={(e) => setCustomTargetInput(e.target.value)}
                      placeholder="1800"
                      aria-label={t('dietCustomTarget')}
                      className="flex-1 h-11 px-3 rounded-[12px] surface-soft text-[16px] font-bold tabular-nums"
                      style={{ color: 'var(--text-primary)' }}
                    />
                    <button
                      type="button"
                      onClick={handleSaveCustomTarget}
                      className="h-11 px-4 rounded-full text-[13.5px] font-bold text-white active:scale-95"
                      style={{ backgroundColor: '#E5484D' }}
                    >
                      {t('save')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCustomTarget(false)}
                      className="h-11 px-3 rounded-full text-[13px] font-semibold surface-soft active:scale-95"
                    >
                      {t('cancel')}
                    </button>
                  </div>
                )}
              </section>

              {/* PLACEMENT #1: ♥ Favorites Pinned Directly on Main Diet Screen */}
              <section className="space-y-2">
                <div className="flex items-center gap-1.5 px-0.5">
                  <Heart className="w-3.5 h-3.5" fill="#E5484D" stroke="#E5484D" aria-hidden="true" />
                  <h3 className="text-[12.5px] font-extrabold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                    {t('dietFavoritesTitle')}
                  </h3>
                </div>

                {resolvedFavorites.length === 0 ? (
                  <p className="text-[12px] font-medium px-1" style={{ color: 'var(--text-secondary)' }}>
                    {t('dietFavoritesEmpty')}
                  </p>
                ) : (
                  <div
                    className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
                    style={{ WebkitOverflowScrolling: 'touch' }}
                  >
                    {resolvedFavorites.map((fav) => (
                      <button
                        key={fav.id}
                        type="button"
                        onClick={() => handleQuickLogFavorite(fav)}
                        className="shrink-0 min-h-[48px] pl-2 pr-2.5 py-1.5 rounded-full flex items-center gap-2 text-left active:scale-95"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border)',
                          contain: 'layout style paint',
                        }}
                      >
                        <FoodIcon iconKey={fav.iconKey} size={28} />
                        <span className="min-w-0 leading-tight">
                          <span className="flex items-center gap-1 text-[13px] font-bold whitespace-nowrap">
                            <Heart className="w-3 h-3 shrink-0" fill="#E5484D" stroke="#E5484D" aria-hidden="true" />
                            <span>{fav.name}</span>
                          </span>
                          <span
                            className="block text-[11px] font-semibold tabular-nums whitespace-nowrap mt-0.5"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            ~{fav.kcal} kcal · {fav.defaultGramsPerUnit} {fav.measureUnit}
                          </span>
                        </span>
                        <span
                          className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: isDark ? '#2A181C' : '#FCEAEA',
                            color: '#E5484D',
                          }}
                          aria-hidden="true"
                        >
                          <Plus className="w-4 h-4" strokeWidth={2.6} />
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {undoBanner && (
                  <div
                    className="rounded-[12px] px-3 py-2 flex items-center justify-between gap-2 text-[13px] font-semibold"
                    style={{
                      backgroundColor: isDark ? '#14261E' : '#DCFCE7',
                      color: isDark ? '#A7F3D0' : '#166534',
                    }}
                  >
                    <span className="truncate">
                      {t('dietAddedPrefix')} 1× {undoBanner.name}
                    </span>
                    <button
                      type="button"
                      onClick={handleUndoBanner}
                      className="px-2.5 py-1 rounded-full text-[12px] font-extrabold shrink-0"
                      style={{
                        backgroundColor: isDark ? '#1E3A2F' : '#BBF7D0',
                        color: isDark ? '#FFFFFF' : '#14532D',
                      }}
                    >
                      {t('dietUndo')}
                    </button>
                  </div>
                )}
              </section>

              {/* Inline Edit Sheet when tapping a logged row */}
              {draftEditorSource === 'main' &&
                editingItem &&
                renderInlineEditor(() => {
                  setEditingItem(null);
                  setDraftFood(null);
                })}

              {/* ONE Direct Today's Food List + Prominent + Add Food Button */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <h3 className="text-[13px] font-extrabold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                    {t('dietTodaysFood')}
                    {dayLog.items.length > 0 && (
                      <span className="ml-1.5 tabular-nums opacity-80">({dayLog.items.length})</span>
                    )}
                  </h3>
                </div>

                {dayLog.items.length === 0 ? (
                  <div
                    className="rounded-[16px] px-4 py-6 text-center"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px dashed var(--border)',
                    }}
                  >
                    <p className="text-[13.5px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                      {t('dietEmptyList')}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {dayLog.items.map((item) => (
                      <LoggedFoodRow
                        key={item.id}
                        item={item}
                        isDark={isDark}
                        cookedLabel={t('dietCooked')}
                        rawLabel={t('dietRaw')}
                        readyLabel={t('dietReady')}
                        onEdit={handleEditLoggedItem}
                        onAdjustQty={handleAdjustQty}
                        onDelete={handleDeleteItem}
                      />
                    ))}
                  </div>
                )}

                <button
                  id="diet-add-food-btn"
                  type="button"
                  onClick={openPicker}
                  className="w-full min-h-[48px] rounded-full text-white font-display text-[15.5px] font-bold flex items-center justify-center gap-2 active:scale-[0.98]"
                  style={{ backgroundColor: '#E5484D' }}
                >
                  <Plus className="w-5 h-5" strokeWidth={2.6} aria-hidden="true" />
                  <span>{t('dietAddFood')}</span>
                </button>
              </section>

              <p className="text-[11px] font-medium text-center px-2 leading-snug" style={{ color: 'var(--text-secondary)' }}>
                {t('dietDisclaimer')}
              </p>
            </div>
          </main>
        </div>
      </AccessibleOverlay>

      {/* Top-Level Sibling bare FoodPickerOverlay (dynamic z-index above DietTrackerOverlay, opacity: 1) */}
      <AccessibleOverlay
        isOpen={isOpen && pickerOpen}
        onClose={() => {
          setPickerOpen(false);
          setDraftFood(null);
          setEditingItem(null);
          setShowCustomForm(false);
        }}
        id="diet-food-picker-overlay"
        ariaLabelledBy="food-picker-title"
        closeOnBack
        bare
        className="fixed inset-0 flex flex-col"
      >
        <div
          className="w-full h-[100dvh] flex flex-col overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-app)',
            color: 'var(--text-primary)',
          }}
        >
          {/* Top Bar: < Back | Add Food | Done ✓ */}
          <header
            className="px-3 pb-2.5 flex items-center justify-between gap-2 border-b shrink-0"
            style={{
              paddingTop: 'calc(env(safe-area-inset-top) + 10px)',
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border)',
            }}
          >
            <div className="flex items-center gap-1 min-w-0">
              <BackButton
                onClick={() => {
                  setPickerOpen(false);
                  setDraftFood(null);
                  setShowCustomForm(false);
                }}
                ariaLabel={t('back')}
              />
              <h2
                id="food-picker-title"
                className="font-display text-[18px] font-bold truncate"
              >
                {t('dietAddFood')}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                setPickerOpen(false);
                setDraftFood(null);
                setShowCustomForm(false);
              }}
              className="min-w-[44px] min-h-[44px] px-3.5 rounded-full text-[13.5px] font-bold flex items-center gap-1 shrink-0 active:scale-95"
              style={{
                backgroundColor: isDark ? '#14261E' : '#DCFCE7',
                color: isDark ? '#6EE7B7' : '#166534',
              }}
            >
              <span>{t('done')}</span>
              <Check className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
            </button>
          </header>

          {/* Picker Body */}
          <div
            className="flex-1 min-h-0 overflow-y-auto px-3.5 py-3"
            style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 28px)' }}
          >
            <div className="max-w-lg mx-auto space-y-3">
              {/* PLACEMENT #2: Pinned ♥ Favorites Strip Directly ABOVE Search Bar */}
              {resolvedFavorites.length > 0 && (
                <div
                  className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5"
                  style={{ WebkitOverflowScrolling: 'touch' }}
                  aria-label={t('dietFavoritesTitle')}
                >
                  {resolvedFavorites.map((fav) => (
                    <button
                      key={fav.id}
                      type="button"
                      onClick={() => {
                        const targetFood = fav.catalog ?? (fav.custom ? favoriteCustomToDietFood(fav.custom) : null);
                        if (targetFood) handleSelectFoodInPicker(targetFood);
                      }}
                      className="shrink-0 h-11 pl-2 pr-3 rounded-full flex items-center gap-1.5 text-[12.5px] font-bold whitespace-nowrap active:scale-95"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid rgba(229, 72, 77, 0.45)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <FoodIcon iconKey={fav.iconKey} size={26} />
                      <Heart className="w-3 h-3 shrink-0" fill="#E5484D" stroke="#E5484D" aria-hidden="true" />
                      <span>{fav.name}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Forgiving Search Bar */}
              <div className="relative flex items-center">
                <Search
                  className="w-4 h-4 absolute left-3.5 pointer-events-none"
                  style={{ color: 'var(--text-secondary)' }}
                  aria-hidden="true"
                />
                <input
                  id="food-picker-search"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t('dietSearchV36')}
                  className="w-full min-h-[46px] pl-10 pr-12 rounded-full surface-soft text-[16px] font-medium"
                  style={{ color: 'var(--text-primary)' }}
                />
                {search && (
                  <button
                    type="button"
                    aria-label={t('clear')}
                    onClick={() => setSearch('')}
                    className="w-11 h-11 min-w-[44px] min-h-[44px] absolute right-0.5 flex items-center justify-center rounded-full"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <X className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Compact Scale Guide Strip */}
              <p
                className="text-[11.5px] font-semibold px-3 py-2 rounded-[12px] leading-snug"
                style={{
                  backgroundColor: isDark ? '#141923' : '#EEF2F6',
                  color: 'var(--text-secondary)',
                }}
              >
                {t('dietScaleGuideV36')}
              </p>

              {/* Inline Add Editor when a food or pinned chip is tapped */}
              {draftEditorSource === 'picker' &&
                draftFood &&
                renderInlineEditor(() => setDraftFood(null))}

              {/* Food Type Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {(
                  [
                    ['all', t('dietFilterAll')],
                    ['veg', t('dietFilterVeg')],
                    ['egg', t('dietFilterEgg')],
                    ['non_veg', t('dietFilterNonVeg')],
                  ] as const
                ).map(([id, label]) => {
                  const active = typeFilter === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setTypeFilter(id)}
                      className="shrink-0 h-9 px-3.5 rounded-full text-[12.5px] font-bold active:scale-95"
                      style={
                        active
                          ? { backgroundColor: 'var(--text-primary)', color: 'var(--bg-surface)' }
                          : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }
                      }
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Category Chips (including Potatoes, Snacks, Drinks) */}
              <div
                className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
                style={{ WebkitOverflowScrolling: 'touch' }}
              >
                <button
                  type="button"
                  onClick={() => setCategoryFilter('all')}
                  className="shrink-0 h-9 px-3 rounded-full text-[12.5px] font-bold whitespace-nowrap active:scale-95"
                  style={
                    categoryFilter === 'all'
                      ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                      : {
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border)',
                          color: 'var(--text-primary)',
                        }
                  }
                >
                  {t('dietCatAll')}
                </button>
                {CATEGORY_META.map((cat) => {
                  const active = categoryFilter === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryFilter(cat.id)}
                      className="shrink-0 h-9 px-3 rounded-full text-[12.5px] font-bold whitespace-nowrap active:scale-95"
                      style={
                        active
                          ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                          : {
                              backgroundColor: 'var(--bg-surface)',
                              border: '1px solid var(--border)',
                              color: 'var(--text-primary)',
                            }
                      }
                    >
                      {t(cat.labelKey)}
                    </button>
                  );
                })}
              </div>

              {/* + Custom Food Toggle */}
              <button
                type="button"
                onClick={() => {
                  setDraftFood(null);
                  setShowCustomForm((v) => !v);
                }}
                className="w-full min-h-[44px] rounded-full text-[13.5px] font-bold flex items-center justify-center gap-1.5 active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border)',
                  color: '#E5484D',
                }}
              >
                <Plus className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                <span>{t('dietCustomFood')}</span>
              </button>

              {showCustomForm && (
                <form
                  onSubmit={handleAddCustomFood}
                  className="rounded-[18px] p-4 space-y-3"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <input
                    type="text"
                    required
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder={t('dietCustomNamePlaceholder')}
                    className="w-full h-11 px-3 rounded-[12px] surface-soft text-[16px] font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={customUnitLabel}
                      onChange={(e) => setCustomUnitLabel(e.target.value)}
                      placeholder="serving"
                      aria-label="Unit label"
                      className="h-11 px-2.5 rounded-[12px] surface-soft text-[15px] font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    />
                    <input
                      type="number"
                      inputMode="decimal"
                      min="1"
                      value={customGrams}
                      onChange={(e) => setCustomGrams(e.target.value)}
                      placeholder="100"
                      aria-label="Default grams or ml"
                      className="h-11 px-2.5 rounded-[12px] surface-soft text-[15px] font-bold tabular-nums"
                      style={{ color: 'var(--text-primary)' }}
                    />
                    <div className="grid grid-cols-2 rounded-[12px] p-0.5 surface-soft">
                      {(['g', 'ml'] as const).map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => setCustomMeasureUnit(u)}
                          className="rounded-[10px] text-[13px] font-bold"
                          style={
                            customMeasureUnit === u
                              ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                              : { color: 'var(--text-secondary)' }
                          }
                        >
                          {u}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    <input
                      type="number"
                      inputMode="decimal"
                      required
                      min="0"
                      value={customKcal}
                      onChange={(e) => setCustomKcal(e.target.value)}
                      placeholder="kcal"
                      aria-label="Calories"
                      className="h-11 px-2 rounded-[12px] surface-soft text-[15px] font-bold tabular-nums text-center"
                      style={{ color: 'var(--text-primary)' }}
                    />
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.1"
                      value={customProtein}
                      onChange={(e) => setCustomProtein(e.target.value)}
                      placeholder="P (g)"
                      aria-label="Protein grams"
                      className="h-11 px-2 rounded-[12px] surface-soft text-[15px] font-bold tabular-nums text-center"
                      style={{ color: 'var(--text-primary)' }}
                    />
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.1"
                      value={customCarbs}
                      onChange={(e) => setCustomCarbs(e.target.value)}
                      placeholder="C (g)"
                      aria-label="Carbs grams"
                      className="h-11 px-2 rounded-[12px] surface-soft text-[15px] font-bold tabular-nums text-center"
                      style={{ color: 'var(--text-primary)' }}
                    />
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.1"
                      value={customFat}
                      onChange={(e) => setCustomFat(e.target.value)}
                      placeholder="F (g)"
                      aria-label="Fat grams"
                      className="h-11 px-2 rounded-[12px] surface-soft text-[15px] font-bold tabular-nums text-center"
                      style={{ color: 'var(--text-primary)' }}
                    />
                  </div>
                  <label className="flex items-center gap-2 text-[13px] font-semibold cursor-pointer py-1">
                    <input
                      type="checkbox"
                      checked={customSaveFav}
                      onChange={(e) => setCustomSaveFav(e.target.checked)}
                      className="w-4 h-4 accent-[#E5484D]"
                    />
                    <Heart
                      className="w-4 h-4"
                      fill={customSaveFav ? '#E5484D' : 'none'}
                      stroke={customSaveFav ? '#E5484D' : 'currentColor'}
                      aria-hidden="true"
                    />
                    <span>{t('dietSaveToFavorites')}</span>
                  </label>
                  <button
                    type="submit"
                    className="w-full min-h-[48px] rounded-full text-white font-display text-[15.5px] font-bold active:scale-[0.98]"
                    style={{ backgroundColor: '#E5484D' }}
                  >
                    {t('dietCustomAddBtn')}
                  </button>
                </form>
              )}

              {/* Food Results List */}
              {filteredFoods.length === 0 ? (
                <div
                  className="rounded-[16px] p-5 text-center space-y-3"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <p className="text-[13.5px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                    No matches for &ldquo;{search.trim()}&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomName(search.trim());
                      setShowCustomForm(true);
                    }}
                    className="min-h-[44px] px-4 rounded-full text-[13.5px] font-bold text-white active:scale-95"
                    style={{ backgroundColor: '#E5484D' }}
                  >
                    + Add &ldquo;{search.trim()}&rdquo; {t('dietAddAsCustom')}
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredFoods.map((food) => (
                    <FoodPickerRow
                      key={food.id}
                      food={food}
                      displayName={food.names[locale] ?? food.names['en-US']}
                      isDark={isDark}
                      liked={favIdSet.has(food.id)}
                      rawDryLabel={t('dietRawDryBadge')}
                      cookedLabel={t('dietCooked')}
                      readyLabel={t('dietReady')}
                      pinLabel={t('dietPinFavorite')}
                      onSelect={handleSelectFoodInPicker}
                      onToggleFavorite={toggleCatalogFavorite}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </AccessibleOverlay>
    </>
  );
}
