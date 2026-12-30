import type {
  AppLocale,
  BodyProfile,
  DietActivityLevel,
  DietGoalType,
  DietGoals,
  DietLogItem,
  FoodStateLabel,
  MacroPer100g,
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
  foodType: 'veg' | 'egg' | 'non_veg';
  unitLabel: string;
  defaultGramsPerUnit: number;
  stateLabel: FoodStateLabel;
  per100g: MacroPer100g;
  names: Record<AppLocale, string>;
  aliases?: string[];
}

export const DIET_FOODS: DietFoodItem[] = [
  // Daily Core (11)
  {
    id: 'roti',
    category: 'core',
    foodType: 'veg',
    unitLabel: 'pc',
    defaultGramsPerUnit: 35,
    stateLabel: 'cooked',
    per100g: { kcal: 285, protein: 8.6, carbs: 57, fat: 1.4 },
    names: {
      'en-US': 'Roti',
      'en-GB': 'Roti',
      hi: 'रोटी',
      'hi-Latn': 'Roti',
      'zh-CN': '全麦薄饼',
      ja: 'ロティ',
    },
    aliases: ['chapati', 'phulka', 'wheat roti', 'gehu'],
  },
  {
    id: 'paratha',
    category: 'core',
    foodType: 'veg',
    unitLabel: 'pc',
    defaultGramsPerUnit: 65,
    stateLabel: 'cooked',
    per100g: { kcal: 292, protein: 6.9, carbs: 43, fat: 10 },
    names: {
      'en-US': 'Plain Paratha',
      'en-GB': 'Plain Paratha',
      hi: 'सादा पराठा',
      'hi-Latn': 'Plain Paratha',
      'zh-CN': '原味煎饼',
      ja: 'プレーンパラタ',
    },
    aliases: ['paratha', 'parantha'],
  },
  {
    id: 'dal',
    category: 'core',
    foodType: 'veg',
    unitLabel: 'katori',
    defaultGramsPerUnit: 150,
    stateLabel: 'cooked',
    per100g: { kcal: 93, protein: 5.3, carbs: 13.3, fat: 2.0 },
    names: {
      'en-US': 'Dal',
      'en-GB': 'Dal',
      hi: 'दाल',
      'hi-Latn': 'Dal',
      'zh-CN': '熟扁豆汤',
      ja: 'ダール',
    },
    aliases: ['lentil', 'moong dal', 'toor dal', 'masoor', 'cooked dal'],
  },
  {
    id: 'dal-raw',
    category: 'core',
    foodType: 'veg',
    unitLabel: 'serving',
    defaultGramsPerUnit: 50,
    stateLabel: 'raw',
    per100g: { kcal: 345, protein: 24, carbs: 60, fat: 1.5 },
    names: {
      'en-US': 'Dal (Dry)',
      'en-GB': 'Dal (Dry)',
      hi: 'कच्ची दाल',
      'hi-Latn': 'Dal (Raw/Dry)',
      'zh-CN': '干扁豆',
      ja: '乾燥ダール豆',
    },
    aliases: ['dry dal', 'raw dal', 'lentils dry', 'kacchi dal'],
  },
  {
    id: 'white-rice',
    category: 'core',
    foodType: 'veg',
    unitLabel: 'katori',
    defaultGramsPerUnit: 150,
    stateLabel: 'cooked',
    per100g: { kcal: 130, protein: 2.7, carbs: 28, fat: 0.3 },
    names: {
      'en-US': 'White Rice',
      'en-GB': 'White Rice',
      hi: 'सफेद चावल',
      'hi-Latn': 'Rice (Chawal)',
      'zh-CN': '白米饭',
      ja: '白ご飯',
    },
    aliases: ['chawal', 'bhaat', 'rice'],
  },
  {
    id: 'dry-sabzi',
    category: 'core',
    foodType: 'veg',
    unitLabel: 'katori',
    defaultGramsPerUnit: 100,
    stateLabel: 'cooked',
    per100g: { kcal: 110, protein: 2.5, carbs: 12, fat: 5.5 },
    names: {
      'en-US': 'Dry Sabzi',
      'en-GB': 'Dry Sabzi',
      hi: 'सूखी सब्ज़ी',
      'hi-Latn': 'Dry Sabzi',
      'zh-CN': '清炒时蔬',
      ja: 'ドライサブジ',
    },
    aliases: ['sabji', 'bhindi', 'aloo gobhi', 'cabbage', 'beans'],
  },
  {
    id: 'gravy-sabzi',
    category: 'core',
    foodType: 'veg',
    unitLabel: 'katori',
    defaultGramsPerUnit: 150,
    stateLabel: 'cooked',
    per100g: { kcal: 117, protein: 2.3, carbs: 10, fat: 7.3 },
    names: {
      'en-US': 'Gravy Sabzi',
      'en-GB': 'Gravy Sabzi',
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
    foodType: 'veg',
    unitLabel: 'bowl',
    defaultGramsPerUnit: 50,
    stateLabel: 'raw',
    per100g: { kcal: 380, protein: 13, carbs: 66, fat: 6.5 },
    names: {
      'en-US': 'Oats',
      'en-GB': 'Oats',
      hi: 'ओट्स',
      'hi-Latn': 'Oats',
      'zh-CN': '燕麦片',
      ja: 'オートミール',
    },
    aliases: ['oatmeal', 'dalia'],
  },
  {
    id: 'poha',
    category: 'core',
    foodType: 'veg',
    unitLabel: 'plate',
    defaultGramsPerUnit: 180,
    stateLabel: 'cooked',
    per100g: { kcal: 138, protein: 2.8, carbs: 26, fat: 2.6 },
    names: {
      'en-US': 'Poha',
      'en-GB': 'Poha',
      hi: 'पोहा',
      'hi-Latn': 'Poha',
      'zh-CN': '扁米饭',
      ja: 'ポーハ',
    },
    aliases: ['chiwda', 'flattened rice'],
  },
  {
    id: 'idli',
    category: 'core',
    foodType: 'veg',
    unitLabel: 'pc',
    defaultGramsPerUnit: 40,
    stateLabel: 'cooked',
    per100g: { kcal: 145, protein: 4.0, carbs: 30, fat: 0.8 },
    names: {
      'en-US': 'Idli',
      'en-GB': 'Idli',
      hi: 'इडली',
      'hi-Latn': 'Idli',
      'zh-CN': '蒸米糕',
      ja: 'イドゥリ',
    },
    aliases: ['south indian', 'steamed'],
  },
  {
    id: 'plain-dosa',
    category: 'core',
    foodType: 'veg',
    unitLabel: 'pc',
    defaultGramsPerUnit: 90,
    stateLabel: 'cooked',
    per100g: { kcal: 185, protein: 4.5, carbs: 31, fat: 4.5 },
    names: {
      'en-US': 'Plain Dosa',
      'en-GB': 'Plain Dosa',
      hi: 'सादा डोसा',
      'hi-Latn': 'Plain Dosa',
      'zh-CN': '原味薄饼',
      ja: 'プレーンドーサ',
    },
    aliases: ['dosa', 'south indian'],
  },

  // Veg Protein (10)
  {
    id: 'black-chana',
    category: 'veg_protein',
    foodType: 'veg',
    unitLabel: 'serving',
    defaultGramsPerUnit: 50,
    stateLabel: 'raw',
    per100g: { kcal: 360, protein: 19, carbs: 61, fat: 5.3 },
    names: {
      'en-US': 'Black Chana (Dry)',
      'en-GB': 'Black Chana (Dry)',
      hi: 'काला चना (सूखा)',
      'hi-Latn': 'Black Chana (Raw)',
      'zh-CN': '干黑鹰嘴豆',
      ja: '乾燥黒ひよこ豆',
    },
    aliases: ['kala chana', 'chana', 'gram', 'raw chana'],
  },
  {
    id: 'black-chana-cooked',
    category: 'veg_protein',
    foodType: 'veg',
    unitLabel: 'katori',
    defaultGramsPerUnit: 150,
    stateLabel: 'cooked',
    per100g: { kcal: 164, protein: 8.9, carbs: 27, fat: 2.6 },
    names: {
      'en-US': 'Black Chana (Boiled)',
      'en-GB': 'Black Chana (Boiled)',
      hi: 'उबला काला चना',
      'hi-Latn': 'Black Chana (Boiled)',
      'zh-CN': '熟黑鹰嘴豆',
      ja: '茹で黒ひよこ豆',
    },
    aliases: ['boiled chana', 'ubla chana', 'kala chana cooked'],
  },
  {
    id: 'green-moong',
    category: 'veg_protein',
    foodType: 'veg',
    unitLabel: 'serving',
    defaultGramsPerUnit: 50,
    stateLabel: 'raw',
    per100g: { kcal: 347, protein: 24, carbs: 63, fat: 1.2 },
    names: {
      'en-US': 'Green Moong',
      'en-GB': 'Green Moong',
      hi: 'हरा मूंग',
      'hi-Latn': 'Green Moong',
      'zh-CN': '绿豆',
      ja: '緑豆',
    },
    aliases: ['moong', 'mung', 'sprouts', 'dry moong'],
  },
  {
    id: 'sattu',
    category: 'veg_protein',
    foodType: 'veg',
    unitLabel: 'tbsp',
    defaultGramsPerUnit: 15,
    stateLabel: 'raw',
    per100g: { kcal: 406, protein: 22, carbs: 63, fat: 6 },
    names: {
      'en-US': 'Sattu',
      'en-GB': 'Sattu',
      hi: 'सत्तू',
      'hi-Latn': 'Sattu',
      'zh-CN': '烤鹰嘴豆粉',
      ja: 'サトゥー',
    },
    aliases: ['sattu drink', 'chana sattu', 'powder'],
  },
  {
    id: 'paneer',
    category: 'veg_protein',
    foodType: 'veg',
    unitLabel: 'serving',
    defaultGramsPerUnit: 100,
    stateLabel: 'raw',
    per100g: { kcal: 265, protein: 18, carbs: 3, fat: 20 },
    names: {
      'en-US': 'Paneer',
      'en-GB': 'Paneer',
      hi: 'पनीर',
      'hi-Latn': 'Paneer',
      'zh-CN': '印度奶酪',
      ja: 'パニール',
    },
    aliases: ['cottage cheese', 'chhena'],
  },
  {
    id: 'soya-chunks',
    category: 'veg_protein',
    foodType: 'veg',
    unitLabel: 'serving',
    defaultGramsPerUnit: 50,
    stateLabel: 'raw',
    per100g: { kcal: 345, protein: 52, carbs: 33, fat: 0.5 },
    names: {
      'en-US': 'Soya Chunks',
      'en-GB': 'Soya Chunks',
      hi: 'सोया चंक्स',
      'hi-Latn': 'Soya Chunks',
      'zh-CN': '大豆蛋白块',
      ja: 'ソイミート',
    },
    aliases: ['soyabean', 'nutrela', 'soya', 'dry soya'],
  },
  {
    id: 'curd',
    category: 'veg_protein',
    foodType: 'veg',
    unitLabel: 'katori',
    defaultGramsPerUnit: 150,
    stateLabel: 'ready',
    per100g: { kcal: 61, protein: 3.5, carbs: 4.7, fat: 3.3 },
    names: {
      'en-US': 'Curd / Yogurt',
      'en-GB': 'Curd / Yoghurt',
      hi: 'दही',
      'hi-Latn': 'Dahi / Curd',
      'zh-CN': '原味酸奶',
      ja: 'ヨーグルト',
    },
    aliases: ['dahi', 'yogurt', 'yoghurt'],
  },
  {
    id: 'milk',
    category: 'veg_protein',
    foodType: 'veg',
    unitLabel: 'ml',
    defaultGramsPerUnit: 250,
    stateLabel: 'ready',
    per100g: { kcal: 60, protein: 3.2, carbs: 4.8, fat: 3.0 },
    names: {
      'en-US': 'Milk (Toned)',
      'en-GB': 'Milk (Semi)',
      hi: 'दूध (टोंड)',
      'hi-Latn': 'Milk (Toned)',
      'zh-CN': '低脂牛奶',
      ja: '牛乳（低脂肪）',
    },
    aliases: ['doodh', 'cow milk', 'dairy'],
  },
  {
    id: 'buffalo-milk',
    category: 'veg_protein',
    foodType: 'veg',
    unitLabel: 'ml',
    defaultGramsPerUnit: 250,
    stateLabel: 'ready',
    per100g: { kcal: 97, protein: 3.8, carbs: 5.2, fat: 6.9 },
    names: {
      'en-US': 'Buffalo Milk',
      'en-GB': 'Buffalo Milk',
      hi: 'भैंस का दूध',
      'hi-Latn': 'Buffalo Milk',
      'zh-CN': '水牛奶',
      ja: '水牛ミルク',
    },
    aliases: ['bhains doodh', 'full cream milk', 'full fat milk'],
  },
  {
    id: 'whey',
    category: 'veg_protein',
    foodType: 'veg',
    unitLabel: 'scoop',
    defaultGramsPerUnit: 30,
    stateLabel: 'ready',
    per100g: { kcal: 400, protein: 80, carbs: 10, fat: 5 },
    names: {
      'en-US': 'Whey Protein',
      'en-GB': 'Whey Protein',
      hi: 'व्हे प्रोटीन',
      'hi-Latn': 'Whey Protein',
      'zh-CN': '乳清蛋白粉',
      ja: 'ホエイプロテイン',
    },
    aliases: ['protein powder', 'shake'],
  },

  // Egg / Non-Veg (5)
  {
    id: 'boiled-eggs',
    category: 'egg_nonveg',
    foodType: 'egg',
    unitLabel: 'pc',
    defaultGramsPerUnit: 50,
    stateLabel: 'cooked',
    per100g: { kcal: 155, protein: 12.6, carbs: 1.1, fat: 10.6 },
    names: {
      'en-US': 'Boiled Egg',
      'en-GB': 'Boiled Egg',
      hi: 'उबला अंडा',
      'hi-Latn': 'Boiled Egg',
      'zh-CN': '水煮蛋',
      ja: 'ゆで卵',
    },
    aliases: ['anda', 'eggs', 'egg'],
  },
  {
    id: 'egg-whites',
    category: 'egg_nonveg',
    foodType: 'egg',
    unitLabel: 'pc',
    defaultGramsPerUnit: 33,
    stateLabel: 'cooked',
    per100g: { kcal: 52, protein: 11, carbs: 0.7, fat: 0.2 },
    names: {
      'en-US': 'Egg White',
      'en-GB': 'Egg White',
      hi: 'अंडे की सफ़ेदी',
      'hi-Latn': 'Egg White',
      'zh-CN': '蛋白',
      ja: '卵白',
    },
    aliases: ['safedi', 'egg white'],
  },
  {
    id: 'omelette',
    category: 'egg_nonveg',
    foodType: 'egg',
    unitLabel: 'pc',
    defaultGramsPerUnit: 55,
    stateLabel: 'cooked',
    per100g: { kcal: 185, protein: 11.5, carbs: 1.2, fat: 15 },
    names: {
      'en-US': 'Omelette',
      'en-GB': 'Omelette',
      hi: 'ऑमलेट',
      'hi-Latn': 'Omelette',
      'zh-CN': '煎蛋卷',
      ja: 'オムレツ',
    },
    aliases: ['anda', 'omlet', 'egg'],
  },
  {
    id: 'chicken-breast',
    category: 'egg_nonveg',
    foodType: 'non_veg',
    unitLabel: 'serving',
    defaultGramsPerUnit: 100,
    stateLabel: 'cooked',
    per100g: { kcal: 165, protein: 31, carbs: 0, fat: 3.6 },
    names: {
      'en-US': 'Chicken Breast',
      'en-GB': 'Chicken Breast',
      hi: 'चिकन ब्रेस्ट',
      'hi-Latn': 'Chicken Breast',
      'zh-CN': '鸡胸肉',
      ja: '鶏むね肉',
    },
    aliases: ['murga', 'chicken'],
  },
  {
    id: 'fish',
    category: 'egg_nonveg',
    foodType: 'non_veg',
    unitLabel: 'serving',
    defaultGramsPerUnit: 100,
    stateLabel: 'cooked',
    per100g: { kcal: 150, protein: 20, carbs: 3, fat: 6 },
    names: {
      'en-US': 'Fish Fillet / Curry',
      'en-GB': 'Fish Fillet / Curry',
      hi: 'मछली',
      'hi-Latn': 'Fish (Machhli)',
      'zh-CN': '鱼肉',
      ja: '魚料理',
    },
    aliases: ['machhli', 'fish'],
  },

  // Fruits & Fats (8)
  {
    id: 'banana',
    category: 'fruit_fat',
    foodType: 'veg',
    unitLabel: 'pc',
    defaultGramsPerUnit: 115,
    stateLabel: 'ready',
    per100g: { kcal: 89, protein: 1.1, carbs: 23, fat: 0.3 },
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
    foodType: 'veg',
    unitLabel: 'pc',
    defaultGramsPerUnit: 150,
    stateLabel: 'ready',
    per100g: { kcal: 68, protein: 2.6, carbs: 14, fat: 1.0 },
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
    foodType: 'veg',
    unitLabel: 'pc',
    defaultGramsPerUnit: 150,
    stateLabel: 'ready',
    per100g: { kcal: 52, protein: 0.3, carbs: 14, fat: 0.2 },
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
    foodType: 'veg',
    unitLabel: 'serving',
    defaultGramsPerUnit: 30,
    stateLabel: 'ready',
    per100g: { kcal: 567, protein: 26, carbs: 16, fat: 49 },
    names: {
      'en-US': 'Roasted Peanuts',
      'en-GB': 'Roasted Peanuts',
      hi: 'भुनी मूंगफली',
      'hi-Latn': 'Peanuts (Moongfali)',
      'zh-CN': '烤花生',
      ja: 'ピーナッツ',
    },
    aliases: ['moongfali', 'singdana', 'groundnut'],
  },
  {
    id: 'peanut-butter',
    category: 'fruit_fat',
    foodType: 'veg',
    unitLabel: 'tbsp',
    defaultGramsPerUnit: 16,
    stateLabel: 'ready',
    per100g: { kcal: 588, protein: 25, carbs: 20, fat: 50 },
    names: {
      'en-US': 'Peanut Butter',
      'en-GB': 'Peanut Butter',
      hi: 'पीनट बटर',
      'hi-Latn': 'Peanut Butter',
      'zh-CN': '花生酱',
      ja: 'ピーナッツバター',
    },
    aliases: ['pb'],
  },
  {
    id: 'raisins',
    category: 'fruit_fat',
    foodType: 'veg',
    unitLabel: 'serving',
    defaultGramsPerUnit: 20,
    stateLabel: 'ready',
    per100g: { kcal: 299, protein: 3.1, carbs: 79, fat: 0.5 },
    names: {
      'en-US': 'Raisins',
      'en-GB': 'Raisins',
      hi: 'किशमिश',
      'hi-Latn': 'Kishmish',
      'zh-CN': '葡萄干',
      ja: 'レーズン',
    },
    aliases: ['kishmish', 'dry fruit'],
  },
  {
    id: 'dates',
    category: 'fruit_fat',
    foodType: 'veg',
    unitLabel: 'pc',
    defaultGramsPerUnit: 8,
    stateLabel: 'ready',
    per100g: { kcal: 282, protein: 2.5, carbs: 75, fat: 0.4 },
    names: {
      'en-US': 'Dates',
      'en-GB': 'Dates',
      hi: 'खजूर / छुहारा',
      'hi-Latn': 'Dates (Chhuhara)',
      'zh-CN': '椰枣',
      ja: 'デーツ',
    },
    aliases: ['khajoor', 'chhuhara', 'dry fruit'],
  },
  {
    id: 'ghee-oil',
    category: 'fruit_fat',
    foodType: 'veg',
    unitLabel: 'tsp',
    defaultGramsPerUnit: 5,
    stateLabel: 'ready',
    per100g: { kcal: 900, protein: 0, carbs: 0, fat: 100 },
    names: {
      'en-US': 'Ghee / Oil',
      'en-GB': 'Ghee / Oil',
      hi: 'घी / तेल',
      'hi-Latn': 'Ghee / Oil',
      'zh-CN': '酥油/食用油',
      ja: 'ギー／調理油',
    },
    aliases: ['ghee', 'oil', 'tel', 'butter'],
  },
];

export const DIET_FOOD_MAP = new Map<string, DietFoodItem>(
  DIET_FOODS.map((f) => [f.id, f])
);

export interface ComputedFoodMacros {
  effectiveGrams: number | null;
  isExactWeight: boolean;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

/**
 * Single pure helper to calculate macros from either exact weight (g) or qty * defaultGramsPerUnit.
 * Falls back cleanly to stored per-serving kcal/macros for legacy items without per100g.
 */
export function computeFoodMacros(item: {
  qty: number;
  weightGrams?: number | null;
  defaultGramsPerUnit?: number;
  per100g?: MacroPer100g;
  kcal?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
}): ComputedFoodMacros {
  const safeQty = Number.isFinite(item.qty) && item.qty > 0 ? item.qty : 1;
  const hasExactWeight =
    item.weightGrams != null && Number.isFinite(item.weightGrams) && item.weightGrams > 0;

  if (item.per100g && Number.isFinite(item.per100g.kcal)) {
    const gPerUnit = item.defaultGramsPerUnit && item.defaultGramsPerUnit > 0 ? item.defaultGramsPerUnit : 100;
    const effectiveGrams = hasExactWeight
      ? Math.round(item.weightGrams! * 10) / 10
      : Math.round(safeQty * gPerUnit * 10) / 10;
    const factor = effectiveGrams / 100;
    return {
      effectiveGrams,
      isExactWeight: hasExactWeight,
      kcal: Math.round(item.per100g.kcal * factor),
      protein: Math.round(item.per100g.protein * factor * 10) / 10,
      carbs: Math.round(item.per100g.carbs * factor * 10) / 10,
      fat: Math.round(item.per100g.fat * factor * 10) / 10,
    };
  }

  // Legacy fallback (pre-v34 saved entries without per100g)
  const effectiveGrams = hasExactWeight ? Math.round(item.weightGrams! * 10) / 10 : null;
  return {
    effectiveGrams,
    isExactWeight: hasExactWeight,
    kcal: Math.round((item.kcal ?? 0) * safeQty),
    protein: Math.round((item.protein ?? 0) * safeQty * 10) / 10,
    carbs: Math.round((item.carbs ?? 0) * safeQty * 10) / 10,
    fat: Math.round((item.fat ?? 0) * safeQty * 10) / 10,
  };
}

/**
 * Helper to resolve full per100g macros for a logged item (checking DIET_FOOD_MAP if legacy item has foodId).
 */
export function resolveLoggedItemMacros(item: DietLogItem): ComputedFoodMacros {
  if (item.per100g) {
    return computeFoodMacros(item);
  }
  const catalog = item.foodId ? DIET_FOOD_MAP.get(item.foodId) : undefined;
  if (catalog && item.weightGrams != null && item.weightGrams > 0) {
    return computeFoodMacros({
      qty: item.qty,
      weightGrams: item.weightGrams,
      defaultGramsPerUnit: catalog.defaultGramsPerUnit,
      per100g: catalog.per100g,
    });
  }
  return computeFoodMacros(item);
}

const ACTIVITY_MULTIPLIER: Record<DietActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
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
  minSafeFloor: number;
}

/**
 * Computes maintenance (TDEE) & daily targets reusing Katch-McArdle / Mifflin-St Jeor RMR helper.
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
  const mult = ACTIVITY_MULTIPLIER[goals.activity] ?? 1.55;
  const maintenanceKcal = Math.round(rmr.rmrDay * mult);
  const minSafeFloor =
    profile.sex === 'male' ? 1500 : profile.sex === 'female' ? 1200 : 1350;

  let autoTargetKcal = maintenanceKcal;
  if (goals.goal === 'fat_loss') {
    autoTargetKcal = Math.max(minSafeFloor, maintenanceKcal - 450);
  } else if (goals.goal === 'muscle_gain') {
    autoTargetKcal = maintenanceKcal + 300;
  }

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
    minSafeFloor,
  };
}
