import type {
  AppLocale,
  BodyProfile,
  DietActivityLevel,
  DietGoalType,
  DietGoals,
  DietMealSlot,
  DietPreference,
} from '../types/workout';
import {
  DEFAULT_REFERENCE_AGE,
  DEFAULT_REFERENCE_HEIGHT_CM,
  DEFAULT_REFERENCE_WEIGHT_KG,
  computeRmrDetails,
} from '../utils/workoutSummary';

export type FoodCategory = 'core' | 'veg_protein' | 'egg_nonveg' | 'fruit_fat';

export interface DietFoodItem {
  id: string;
  category: FoodCategory;
  dietType: 'veg' | 'egg' | 'non_veg';
  servingLabel: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  names: Record<AppLocale, string>;
  aliases?: string[];
}

export const DIET_FOODS: DietFoodItem[] = [
  // Daily Core (10)
  {
    id: 'roti',
    category: 'core',
    dietType: 'veg',
    servingLabel: '1 medium',
    kcal: 100,
    protein: 3,
    carbs: 18,
    fat: 1.5,
    names: {
      'en-US': 'Roti (Chapati)',
      'en-GB': 'Roti (Chapati)',
      hi: 'रोटी (चपाती)',
      'hi-Latn': 'Roti (Chapati)',
      'zh-CN': '全麦薄饼 (Roti)',
      ja: 'ロティ（チャパティ）',
    },
    aliases: ['chapati', 'phulka', 'wheat roti', 'gehu'],
  },
  {
    id: 'paratha',
    category: 'core',
    dietType: 'veg',
    servingLabel: '1 plain',
    kcal: 180,
    protein: 4,
    carbs: 24,
    fat: 7.5,
    names: {
      'en-US': 'Plain Paratha',
      'en-GB': 'Plain Paratha',
      hi: 'सादा पराठा',
      'hi-Latn': 'Plain Paratha',
      'zh-CN': '原味煎饼 (Paratha)',
      ja: 'プレーンパラタ',
    },
    aliases: ['paratha', 'parantha'],
  },
  {
    id: 'white-rice',
    category: 'core',
    dietType: 'veg',
    servingLabel: '1 katori (~150g)',
    kcal: 195,
    protein: 4,
    carbs: 43,
    fat: 0.4,
    names: {
      'en-US': 'Cooked White Rice',
      'en-GB': 'Cooked White Rice',
      hi: 'उबला सफेद चावल',
      'hi-Latn': 'Cooked Rice (Chawal)',
      'zh-CN': '熟白米饭',
      ja: '白ご飯（炊き上がり）',
    },
    aliases: ['chawal', 'bhaat', 'rice'],
  },
  {
    id: 'dal',
    category: 'core',
    dietType: 'veg',
    servingLabel: '1 katori cooked',
    kcal: 135,
    protein: 8,
    carbs: 20,
    fat: 2.5,
    names: {
      'en-US': 'Dal (Cooked Lentils)',
      'en-GB': 'Dal (Cooked Lentils)',
      hi: 'दाल (पकी हुई)',
      'hi-Latn': 'Dal (1 katori)',
      'zh-CN': '炖扁豆汤 (Dal)',
      ja: 'ダール（豆カレー）',
    },
    aliases: ['lentil', 'moong dal', 'toor dal', 'masoor'],
  },
  {
    id: 'dry-sabzi',
    category: 'core',
    dietType: 'veg',
    servingLabel: '1 katori (light oil)',
    kcal: 95,
    protein: 2.5,
    carbs: 11,
    fat: 4.5,
    names: {
      'en-US': 'Dry Sabzi (Veg)',
      'en-GB': 'Dry Sabzi (Veg)',
      hi: 'सूखी सब्ज़ी',
      'hi-Latn': 'Dry Sabzi',
      'zh-CN': '清炒时蔬',
      ja: '野菜のドライサブジ',
    },
    aliases: ['sabji', 'bhindi', 'aloo gobhi', 'cabbage', 'beans'],
  },
  {
    id: 'gravy-sabzi',
    category: 'core',
    dietType: 'veg',
    servingLabel: '1 katori',
    kcal: 155,
    protein: 3.5,
    carbs: 13,
    fat: 9.5,
    names: {
      'en-US': 'Gravy Sabzi (Curry)',
      'en-GB': 'Gravy Sabzi (Curry)',
      hi: 'ग्रेवी सब्ज़ी',
      'hi-Latn': 'Gravy Sabzi',
      'zh-CN': '咖喱炖菜',
      ja: 'グレービーサブジ',
    },
    aliases: ['curry', 'tari sabzi', 'sabji'],
  },
  {
    id: 'oats',
    category: 'core',
    dietType: 'veg',
    servingLabel: '50g dry',
    kcal: 190,
    protein: 6.5,
    carbs: 33,
    fat: 3.5,
    names: {
      'en-US': 'Oats (Dry)',
      'en-GB': 'Oats (Dry)',
      hi: 'ओट्स (50 ग्राम)',
      'hi-Latn': 'Oats (50g)',
      'zh-CN': '燕麦片 (50g)',
      ja: 'オートミール（50g）',
    },
    aliases: ['oatmeal', 'dalia'],
  },
  {
    id: 'poha',
    category: 'core',
    dietType: 'veg',
    servingLabel: '1 plate',
    kcal: 250,
    protein: 5,
    carbs: 44,
    fat: 6,
    names: {
      'en-US': 'Poha',
      'en-GB': 'Poha',
      hi: 'पोहा',
      'hi-Latn': 'Poha',
      'zh-CN': '印度扁米饭 (Poha)',
      ja: 'ポーハ（押し米炒め）',
    },
    aliases: ['chiwda', 'flattened rice'],
  },
  {
    id: 'idli',
    category: 'core',
    dietType: 'veg',
    servingLabel: '2 pcs',
    kcal: 116,
    protein: 4,
    carbs: 24,
    fat: 0.4,
    names: {
      'en-US': 'Idli (2 pcs)',
      'en-GB': 'Idli (2 pcs)',
      hi: 'इडली (2 पीस)',
      'hi-Latn': 'Idli (2 pcs)',
      'zh-CN': '蒸米糕 (Idli 2个)',
      ja: 'イドゥリ（2個）',
    },
    aliases: ['south indian', 'steamed'],
  },
  {
    id: 'plain-dosa',
    category: 'core',
    dietType: 'veg',
    servingLabel: '1 medium',
    kcal: 168,
    protein: 4,
    carbs: 29,
    fat: 3.7,
    names: {
      'en-US': 'Plain Dosa',
      'en-GB': 'Plain Dosa',
      hi: 'सादा डोसा',
      'hi-Latn': 'Plain Dosa',
      'zh-CN': '原味薄脆饼 (Dosa)',
      ja: 'プレーンドーサ',
    },
    aliases: ['dosa', 'south indian'],
  },

  // Veg Protein (8)
  {
    id: 'black-chana',
    category: 'veg_protein',
    dietType: 'veg',
    servingLabel: '100g raw/soaked',
    kcal: 360,
    protein: 19,
    carbs: 60,
    fat: 5.5,
    names: {
      'en-US': 'Black Chana (Chickpeas)',
      'en-GB': 'Black Chana (Chickpeas)',
      hi: 'काला चना (100 ग्राम)',
      'hi-Latn': 'Black Chana (Kala Chana)',
      'zh-CN': '黑鹰嘴豆 (100g)',
      ja: '黒ひよこ豆（100g）',
    },
    aliases: ['kala chana', 'chana', 'gram'],
  },
  {
    id: 'green-moong',
    category: 'veg_protein',
    dietType: 'veg',
    servingLabel: '100g soaked',
    kcal: 330,
    protein: 23,
    carbs: 57,
    fat: 1.2,
    names: {
      'en-US': 'Green Moong',
      'en-GB': 'Green Moong',
      hi: 'हरा मूंग (100 ग्राम)',
      'hi-Latn': 'Green Moong',
      'zh-CN': '绿豆 (100g)',
      ja: '緑豆（ムング豆 100g）',
    },
    aliases: ['moong', 'mung', 'sprouts'],
  },
  {
    id: 'sattu',
    category: 'veg_protein',
    dietType: 'veg',
    servingLabel: '30g / 2 tbsp',
    kcal: 118,
    protein: 7,
    carbs: 19,
    fat: 1.8,
    names: {
      'en-US': 'Sattu (Roasted Gram)',
      'en-GB': 'Sattu (Roasted Gram)',
      hi: 'सत्तू (30 ग्राम)',
      'hi-Latn': 'Sattu (2 tbsp)',
      'zh-CN': '烤鹰嘴豆粉 (Sattu)',
      ja: 'サトゥー（焙煎豆粉）',
    },
    aliases: ['sattu drink', 'chana sattu'],
  },
  {
    id: 'paneer',
    category: 'veg_protein',
    dietType: 'veg',
    servingLabel: '100g',
    kcal: 265,
    protein: 18,
    carbs: 3.5,
    fat: 20,
    names: {
      'en-US': 'Paneer (Cottage Cheese)',
      'en-GB': 'Paneer (Cottage Cheese)',
      hi: 'पनीर (100 ग्राम)',
      'hi-Latn': 'Paneer (100g)',
      'zh-CN': '印度奶酪 (Paneer)',
      ja: 'パニール（100g）',
    },
    aliases: ['cottage cheese', 'chhena'],
  },
  {
    id: 'soya-chunks',
    category: 'veg_protein',
    dietType: 'veg',
    servingLabel: '50g dry',
    kcal: 172,
    protein: 26,
    carbs: 16,
    fat: 0.3,
    names: {
      'en-US': 'Soya Chunks',
      'en-GB': 'Soya Chunks',
      hi: 'सोया चंक्स (50 ग्राम)',
      'hi-Latn': 'Soya Chunks (50g)',
      'zh-CN': '大豆蛋白块 (50g)',
      ja: 'ソイミート（乾燥50g）',
    },
    aliases: ['soyabean', 'nutrela', 'soya'],
  },
  {
    id: 'curd',
    category: 'veg_protein',
    dietType: 'veg',
    servingLabel: '1 katori (~150g)',
    kcal: 92,
    protein: 5.5,
    carbs: 6.5,
    fat: 4.5,
    names: {
      'en-US': 'Curd / Plain Yogurt',
      'en-GB': 'Curd / Plain Yoghurt',
      hi: 'दही (1 कटोरी)',
      'hi-Latn': 'Dahi / Curd',
      'zh-CN': '原味酸奶 (Dahi)',
      ja: 'ヨーグルト（ダヒ）',
    },
    aliases: ['dahi', 'yogurt', 'yoghurt'],
  },
  {
    id: 'milk',
    category: 'veg_protein',
    dietType: 'veg',
    servingLabel: '250 ml',
    kcal: 150,
    protein: 8,
    carbs: 12,
    fat: 8,
    names: {
      'en-US': 'Milk (Toned / Regular)',
      'en-GB': 'Milk (Semi / Regular)',
      hi: 'दूध (250 मिली)',
      'hi-Latn': 'Doodh / Milk (250ml)',
      'zh-CN': '牛奶 (250ml)',
      ja: '牛乳（250ml）',
    },
    aliases: ['doodh', 'dairy'],
  },
  {
    id: 'whey',
    category: 'veg_protein',
    dietType: 'veg',
    servingLabel: '1 scoop (~30g)',
    kcal: 120,
    protein: 24,
    carbs: 3,
    fat: 1.5,
    names: {
      'en-US': 'Whey Protein',
      'en-GB': 'Whey Protein',
      hi: 'व्हे प्रोटीन (1 स्कूप)',
      'hi-Latn': 'Whey Protein (1 scoop)',
      'zh-CN': '乳清蛋白粉 (1勺)',
      ja: 'ホエイプロテイン（1杯）',
    },
    aliases: ['protein powder', 'shake'],
  },

  // Egg / Non-Veg (5)
  {
    id: 'boiled-eggs',
    category: 'egg_nonveg',
    dietType: 'egg',
    servingLabel: '2 eggs',
    kcal: 155,
    protein: 12.6,
    carbs: 1.1,
    fat: 10.6,
    names: {
      'en-US': 'Boiled Eggs (2)',
      'en-GB': 'Boiled Eggs (2)',
      hi: 'उबले अंडे (2)',
      'hi-Latn': 'Boiled Eggs (2)',
      'zh-CN': '水煮蛋 (2个)',
      ja: 'ゆで卵（2個）',
    },
    aliases: ['anda', 'eggs', 'egg'],
  },
  {
    id: 'egg-whites',
    category: 'egg_nonveg',
    dietType: 'egg',
    servingLabel: '3 whites',
    kcal: 51,
    protein: 10.8,
    carbs: 0.7,
    fat: 0.2,
    names: {
      'en-US': 'Egg Whites (3)',
      'en-GB': 'Egg Whites (3)',
      hi: 'अंडे की सफ़ेदी (3)',
      'hi-Latn': 'Egg Whites (3)',
      'zh-CN': '蛋白 (3个)',
      ja: '卵白（3個）',
    },
    aliases: ['safedi', 'egg white'],
  },
  {
    id: 'omelette',
    category: 'egg_nonveg',
    dietType: 'egg',
    servingLabel: '2 eggs',
    kcal: 185,
    protein: 13,
    carbs: 2,
    fat: 14,
    names: {
      'en-US': 'Omelette (2 eggs)',
      'en-GB': 'Omelette (2 eggs)',
      hi: 'ऑमलेट (2 अंडे)',
      'hi-Latn': 'Omelette (2 eggs)',
      'zh-CN': '煎蛋卷 (2个蛋)',
      ja: 'オムレツ（卵2個）',
    },
    aliases: ['anda', 'omlet'],
  },
  {
    id: 'chicken-breast',
    category: 'egg_nonveg',
    dietType: 'non_veg',
    servingLabel: '100g cooked',
    kcal: 165,
    protein: 31,
    carbs: 0,
    fat: 3.6,
    names: {
      'en-US': 'Chicken Breast (Cooked)',
      'en-GB': 'Chicken Breast (Cooked)',
      hi: 'चिकन ब्रेस्ट (100 ग्राम)',
      'hi-Latn': 'Chicken Breast (100g)',
      'zh-CN': '熟鸡胸肉 (100g)',
      ja: '鶏むね肉（加熱100g）',
    },
    aliases: ['murga', 'chicken'],
  },
  {
    id: 'fish',
    category: 'egg_nonveg',
    dietType: 'non_veg',
    servingLabel: '100g cooked',
    kcal: 155,
    protein: 22,
    carbs: 2,
    fat: 6.5,
    names: {
      'en-US': 'Fish Curry / Fillet',
      'en-GB': 'Fish Curry / Fillet',
      hi: 'मछली करी / फ़िलेट',
      'hi-Latn': 'Fish (Machhli 100g)',
      'zh-CN': '鱼肉 (100g)',
      ja: '魚料理・切り身（100g）',
    },
    aliases: ['machhli', 'fish'],
  },

  // Fruits & Fats (8)
  {
    id: 'banana',
    category: 'fruit_fat',
    dietType: 'veg',
    servingLabel: '1 medium',
    kcal: 105,
    protein: 1.3,
    carbs: 27,
    fat: 0.4,
    names: {
      'en-US': 'Banana',
      'en-GB': 'Banana',
      hi: 'केला',
      'hi-Latn': 'Kela (Banana)',
      'zh-CN': '香蕉',
      ja: 'バナナ',
    },
    aliases: ['kela'],
  },
  {
    id: 'guava',
    category: 'fruit_fat',
    dietType: 'veg',
    servingLabel: '1 medium',
    kcal: 68,
    protein: 2.5,
    carbs: 14,
    fat: 0.9,
    names: {
      'en-US': 'Guava',
      'en-GB': 'Guava',
      hi: 'अमरूद',
      'hi-Latn': 'Amrood (Guava)',
      'zh-CN': '番石榴',
      ja: 'グアバ',
    },
    aliases: ['amrood', 'amrud'],
  },
  {
    id: 'apple',
    category: 'fruit_fat',
    dietType: 'veg',
    servingLabel: '1 medium',
    kcal: 95,
    protein: 0.5,
    carbs: 25,
    fat: 0.3,
    names: {
      'en-US': 'Apple',
      'en-GB': 'Apple',
      hi: 'सेब',
      'hi-Latn': 'Seb (Apple)',
      'zh-CN': '苹果',
      ja: 'りんご',
    },
    aliases: ['seb'],
  },
  {
    id: 'roasted-peanuts',
    category: 'fruit_fat',
    dietType: 'veg',
    servingLabel: '30g',
    kcal: 175,
    protein: 7.5,
    carbs: 5,
    fat: 14.5,
    names: {
      'en-US': 'Roasted Peanuts',
      'en-GB': 'Roasted Peanuts',
      hi: 'भुनी मूंगफली (30 ग्राम)',
      'hi-Latn': 'Moongfali (Peanuts 30g)',
      'zh-CN': '烤花生 (30g)',
      ja: 'ローストピーナッツ（30g）',
    },
    aliases: ['moongfali', 'singdana', 'groundnut'],
  },
  {
    id: 'peanut-butter',
    category: 'fruit_fat',
    dietType: 'veg',
    servingLabel: '1 tbsp (~16g)',
    kcal: 95,
    protein: 4,
    carbs: 3,
    fat: 8,
    names: {
      'en-US': 'Peanut Butter',
      'en-GB': 'Peanut Butter',
      hi: 'पीनट बटर (1 चम्मच)',
      'hi-Latn': 'Peanut Butter (1 tbsp)',
      'zh-CN': '花生酱 (1勺)',
      ja: 'ピーナッツバター（大さじ1）',
    },
    aliases: ['pb'],
  },
  {
    id: 'raisins',
    category: 'fruit_fat',
    dietType: 'veg',
    servingLabel: '20g',
    kcal: 60,
    protein: 0.6,
    carbs: 16,
    fat: 0.1,
    names: {
      'en-US': 'Raisins',
      'en-GB': 'Raisins',
      hi: 'किशमिश (20 ग्राम)',
      'hi-Latn': 'Kishmish (Raisins)',
      'zh-CN': '葡萄干 (20g)',
      ja: 'レーズン（20g）',
    },
    aliases: ['kishmish', 'dry fruit'],
  },
  {
    id: 'dates',
    category: 'fruit_fat',
    dietType: 'veg',
    servingLabel: '3 pcs',
    kcal: 70,
    protein: 0.6,
    carbs: 19,
    fat: 0.1,
    names: {
      'en-US': 'Dates (3 pcs)',
      'en-GB': 'Dates (3 pcs)',
      hi: 'खजूर / छुहारा (3 पीस)',
      'hi-Latn': 'Dates / Chhuhara (3 pcs)',
      'zh-CN': '椰枣 (3颗)',
      ja: 'デーツ（3粒）',
    },
    aliases: ['khajoor', 'chhuhara', 'dry fruit'],
  },
  {
    id: 'ghee-oil',
    category: 'fruit_fat',
    dietType: 'veg',
    servingLabel: '1 tsp (~5g)',
    kcal: 45,
    protein: 0,
    carbs: 0,
    fat: 5,
    names: {
      'en-US': 'Ghee / Cooking Oil',
      'en-GB': 'Ghee / Cooking Oil',
      hi: 'घी / तेल (1 छोटा चम्मच)',
      'hi-Latn': 'Ghee / Oil (1 tsp)',
      'zh-CN': '酥油/食用油 (1茶匙)',
      ja: 'ギー／調理油（小さじ1）',
    },
    aliases: ['ghee', 'oil', 'tel', 'butter'],
  },
];

export const DIET_FOOD_MAP = new Map<string, DietFoodItem>(
  DIET_FOODS.map((f) => [f.id, f])
);

const ACTIVITY_MULTIPLIER: Record<DietActivityLevel, number> = {
  low: 1.35,
  moderate: 1.5,
  active: 1.65,
  very_active: 1.8,
};

const GOAL_DELTA: Record<DietGoalType, number> = {
  fat_loss: -400,
  maintain: 0,
  muscle_gain: 300,
};

const PROTEIN_PER_KG: Record<DietGoalType, number> = {
  fat_loss: 1.8,
  maintain: 1.5,
  muscle_gain: 1.7,
};

export interface DietTargets {
  rmrDay: number;
  maintenanceKcal: number;
  autoTargetKcal: number;
  targetKcal: number;
  isCustomTarget: boolean;
  isUsingDefaultProfile: boolean;
  weightUsedKg: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  waterGlasses: number;
}

/**
 * Computes maintenance & daily targets reusing the existing Katch-McArdle / Mifflin-St Jeor RMR helper.
 * Strictly NO somatotype calorie multipliers.
 */
export function computeDietTargets(profile: BodyProfile, goals: DietGoals): DietTargets {
  const isUsingDefaultProfile =
    profile.weightKg == null || profile.heightCm == null || profile.age == null;
  const safeProfile: BodyProfile = {
    weightKg: profile.weightKg ?? DEFAULT_REFERENCE_WEIGHT_KG,
    weightUnit: profile.weightUnit,
    heightCm: profile.heightCm ?? DEFAULT_REFERENCE_HEIGHT_CM,
    heightUnit: profile.heightUnit,
    age: profile.age ?? DEFAULT_REFERENCE_AGE,
    sex: profile.sex ?? null,
    bodyFatPct: profile.bodyFatPct ?? null,
    bodyType: profile.bodyType ?? null,
  };

  const rmr = computeRmrDetails(safeProfile);
  const weightUsedKg = safeProfile.weightKg ?? DEFAULT_REFERENCE_WEIGHT_KG;
  const maintenanceKcal = Math.round(rmr.rmrDay * ACTIVITY_MULTIPLIER[goals.activity]);
  const autoTargetKcal = Math.max(1200, maintenanceKcal + GOAL_DELTA[goals.goal]);
  const isCustomTarget =
    goals.customTargetKcal != null &&
    Number.isFinite(goals.customTargetKcal) &&
    goals.customTargetKcal >= 1200;
  const targetKcal = isCustomTarget ? Math.round(goals.customTargetKcal!) : autoTargetKcal;

  const proteinG = Math.min(180, Math.round(weightUsedKg * PROTEIN_PER_KG[goals.goal]));
  const fatG = Math.round((targetKcal * 0.25) / 9);
  const carbsG = Math.max(80, Math.round((targetKcal - proteinG * 4 - fatG * 9) / 4));
  const waterGlasses = Math.max(8, Math.min(16, Math.round((weightUsedKg * 35) / 250)));

  return {
    rmrDay: rmr.rmrDay,
    maintenanceKcal,
    autoTargetKcal,
    targetKcal,
    isCustomTarget,
    isUsingDefaultProfile,
    weightUsedKg,
    proteinG,
    carbsG,
    fatG,
    waterGlasses,
  };
}

export interface SuggestedMealTemplate {
  id: string;
  slot: DietMealSlot;
  dietType: DietPreference;
  goal: DietGoalType | 'any';
  title: string;
  items: Array<{ foodId: string; qty: number }>;
}

export const SUGGESTED_MEALS: SuggestedMealTemplate[] = [
  {
    id: 'veg-cut-breakfast',
    slot: 'morning',
    dietType: 'veg',
    goal: 'fat_loss',
    title: 'Oats + Milk + Banana',
    items: [
      { foodId: 'oats', qty: 1 },
      { foodId: 'milk', qty: 1 },
      { foodId: 'banana', qty: 1 },
    ],
  },
  {
    id: 'veg-lunch',
    slot: 'afternoon',
    dietType: 'veg',
    goal: 'any',
    title: '2 Roti + Dal + Dry Sabzi + Dahi',
    items: [
      { foodId: 'roti', qty: 2 },
      { foodId: 'dal', qty: 1 },
      { foodId: 'dry-sabzi', qty: 1 },
      { foodId: 'curd', qty: 1 },
    ],
  },
  {
    id: 'veg-protein-snack',
    slot: 'evening',
    dietType: 'veg',
    goal: 'any',
    title: 'Sattu + Guava / Roasted Peanuts',
    items: [
      { foodId: 'sattu', qty: 1 },
      { foodId: 'roasted-peanuts', qty: 1 },
    ],
  },
  {
    id: 'veg-gain-dinner',
    slot: 'night',
    dietType: 'veg',
    goal: 'muscle_gain',
    title: '3 Roti + Paneer + Dal',
    items: [
      { foodId: 'roti', qty: 3 },
      { foodId: 'paneer', qty: 1 },
      { foodId: 'dal', qty: 1 },
    ],
  },
  {
    id: 'egg-breakfast',
    slot: 'morning',
    dietType: 'eggetarian',
    goal: 'any',
    title: '2 Boiled Eggs + 3 Egg Whites + Banana',
    items: [
      { foodId: 'boiled-eggs', qty: 1 },
      { foodId: 'egg-whites', qty: 1 },
      { foodId: 'banana', qty: 1 },
    ],
  },
  {
    id: 'nonveg-lunch',
    slot: 'afternoon',
    dietType: 'non_veg',
    goal: 'any',
    title: '2 Roti + Chicken Breast + Rice',
    items: [
      { foodId: 'roti', qty: 2 },
      { foodId: 'chicken-breast', qty: 1 },
      { foodId: 'white-rice', qty: 1 },
    ],
  },
  {
    id: 'nonveg-cut-dinner',
    slot: 'night',
    dietType: 'non_veg',
    goal: 'fat_loss',
    title: 'Chicken Breast + Dry Sabzi + 1 Roti',
    items: [
      { foodId: 'chicken-breast', qty: 1 },
      { foodId: 'dry-sabzi', qty: 1 },
      { foodId: 'roti', qty: 1 },
    ],
  },
];
