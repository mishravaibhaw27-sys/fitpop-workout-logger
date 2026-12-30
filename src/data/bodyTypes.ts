import type { BodyTypeId, GuideFocus } from '../types/workout';

export type BodyTypeLang = 'en' | 'hi';

export interface BodyTypeCopy {
  label: string;
  shortTag: string;
  frameDesc: string;
  gainTendency: string;
  wristCue: string;
  workoutFocusLabel: string;
  tip: string;
  nutritionHint: string;
}

export interface BodyTypeInfo {
  id: BodyTypeId;
  recommendedFocus: GuideFocus;
  en: BodyTypeCopy;
  hi: BodyTypeCopy;
}

export const BODY_TYPES: BodyTypeInfo[] = [
  {
    id: 'ectomorph',
    recommendedFocus: 'muscle',
    en: {
      label: 'Ectomorph',
      shortTag: 'Slim / Hardgainer',
      frameDesc: 'Narrow shoulders & frame, longer limbs, naturally lean.',
      gainTendency: 'Harder to gain both muscle and fat.',
      wristCue: 'Thumb & middle finger overlap easily around wrist.',
      workoutFocusLabel: 'Muscle Build',
      tip: 'Prioritize compound lifts with full 90–150s rest. Keep extra cardio modest unless cutting.',
      nutritionHint: 'Slight calorie surplus + steady protein.',
    },
    hi: {
      label: 'Ectomorph',
      shortTag: 'Slim / Hardgainer',
      frameDesc: 'Patle shoulders aur frame, lambe haath-pair, naturally lean.',
      gainTendency: 'Muscle aur fat dono badhna mushkil hota hai.',
      wristCue: 'Kalai par ungliyan aasani se overlap ho jaati hain.',
      workoutFocusLabel: 'Muscle Build',
      tip: 'Compound lifts par focus karein aur 90–150s poora rest lein. Extra cardio kam rakhein.',
      nutritionHint: 'Halka calorie surplus + regular protein.',
    },
  },
  {
    id: 'ecto_mesomorph',
    recommendedFocus: 'muscle',
    en: {
      label: 'Ecto-Mesomorph',
      shortTag: 'Lean Athletic',
      frameDesc: 'Naturally lean waist with slightly broader shoulders.',
      gainTendency: 'Gains lean muscle cleanly without storing much fat.',
      wristCue: 'Fingers lightly touch or barely overlap.',
      workoutFocusLabel: 'Muscle Build / Strength',
      tip: 'Balanced progressive overload works great—add small reps or weight week by week.',
      nutritionHint: 'Small surplus or maintenance + steady protein.',
    },
    hi: {
      label: 'Ecto-Mesomorph',
      shortTag: 'Lean Athletic',
      frameDesc: 'Naturally patli kamar aur thode chaude shoulders.',
      gainTendency: 'Zyada fat ke bina saaf lean muscle banta hai.',
      wristCue: 'Kalai par ungliyan halke se touch ya barely overlap karti hain.',
      workoutFocusLabel: 'Muscle Build / Strength',
      tip: 'Balanced progressive overload follow karein—har hafte thoda rep ya weight badhayein.',
      nutritionHint: 'Chhota surplus ya maintenance + steady protein.',
    },
  },
  {
    id: 'mesomorph',
    recommendedFocus: 'muscle',
    en: {
      label: 'Mesomorph',
      shortTag: 'Naturally Muscular',
      frameDesc: 'Medium-to-broad shoulders, narrower waist, balanced frame.',
      gainTendency: 'Responds quickly to both strength & hypertrophy training.',
      wristCue: 'Fingers touch neatly without overlapping.',
      workoutFocusLabel: 'Muscle Build / Strength',
      tip: 'You adapt fast—mix moderate and heavier sets with clean form and consistent logging.',
      nutritionHint: 'Balanced maintenance or slight surplus by goal.',
    },
    hi: {
      label: 'Mesomorph',
      shortTag: 'Naturally Muscular',
      frameDesc: 'Medium se chaude shoulders, patli kamar, balanced frame.',
      gainTendency: 'Strength aur muscle dono training se jaldi result milta hai.',
      wristCue: 'Kalai par ungliyan barabar touch karti hain.',
      workoutFocusLabel: 'Muscle Build / Strength',
      tip: 'Moderate aur heavy dono sets ko saaf form aur regular tracking ke saath milayein.',
      nutritionHint: 'Goal ke hisaab se maintenance ya halka surplus.',
    },
  },
  {
    id: 'meso_endomorph',
    recommendedFocus: 'muscle',
    en: {
      label: 'Meso-Endomorph',
      shortTag: 'Broad & Strong',
      frameDesc: 'Solid thick frame, wide shoulders, sturdy limbs.',
      gainTendency: 'Builds muscle & strength readily, can gain fat easily too.',
      wristCue: 'Slight gap between thumb & middle finger.',
      workoutFocusLabel: 'Muscle Build + Conditioning',
      tip: 'Combine solid lifting with 1–2 optional Fat Loss conditioning circuits per week.',
      nutritionHint: 'Watch portions and prioritize high protein.',
    },
    hi: {
      label: 'Meso-Endomorph',
      shortTag: 'Broad & Strong',
      frameDesc: 'Solid bhari frame, chaude shoulders aur mazboot limbs.',
      gainTendency: 'Muscle & strength jaldi banti hai, par fat bhi jaldi badh sakta hai.',
      wristCue: 'Kalai par ungliyon ke beech halka gap rehta hai.',
      workoutFocusLabel: 'Muscle Build + Conditioning',
      tip: 'Heavy strength training ke saath hafte mein 1–2 Fat Loss circuit add karein.',
      nutritionHint: 'Portions control mein rakhein aur protein zyada lein.',
    },
  },
  {
    id: 'endomorph',
    recommendedFocus: 'fat_loss',
    en: {
      label: 'Endomorph',
      shortTag: 'Stocky / Full Frame',
      frameDesc: 'Broader waist & hips, fuller build, heavier bone structure.',
      gainTendency: 'Gains strength & fat readily; loses fat slower without consistency.',
      wristCue: 'Clear gap between thumb & middle finger.',
      workoutFocusLabel: 'Fat Loss or Recomp',
      tip: 'Keep rests comfortable and crisp, stay active daily, and pair cardio with resistance work.',
      nutritionHint: 'Gentle calorie deficit + daily steps + high protein.',
    },
    hi: {
      label: 'Endomorph',
      shortTag: 'Stocky / Full Frame',
      frameDesc: 'Chaudi kamar & hips, bhara hua strong build.',
      gainTendency: 'Taqat aur fat jaldi badhte hain; consistency ke bina fat loss slow hota hai.',
      wristCue: 'Kalai par ungliyon ke beech saaf gap rehta hai.',
      workoutFocusLabel: 'Fat Loss ya Recomp',
      tip: 'Rest tight & comfortable rakhein, roz steps badhayein, aur strength + cardio milayein.',
      nutritionHint: 'Halka calorie deficit + daily steps + high protein.',
    },
  },
  {
    id: 'ecto_endomorph',
    recommendedFocus: 'muscle',
    en: {
      label: 'Ecto-Endomorph',
      shortTag: 'Skinny-Fat',
      frameDesc: 'Slim arms, legs & shoulders with softer fat around the belly.',
      gainTendency: 'Looks slim clothed yet stores fat easily at the midsection.',
      wristCue: 'Small wrists, fingers overlap easily.',
      workoutFocusLabel: 'Recomp (Muscle First)',
      tip: 'Prioritize Muscle Build first—avoid crash cardio alone. Build strength and protein steadily.',
      nutritionHint: 'Maintenance or tiny deficit + high protein + patience.',
    },
    hi: {
      label: 'Ecto-Endomorph',
      shortTag: 'Skinny-Fat',
      frameDesc: 'Haath-pair aur shoulders patle, par pet ke paas soft fat.',
      gainTendency: 'Kapdon mein patle dikhte hain par fat pet par jama hota hai.',
      wristCue: 'Kalai patli hoti hai, ungliyan aasani se overlap hoti hain.',
      workoutFocusLabel: 'Recomp (Pehle Muscle)',
      tip: 'Pehle Muscle Build par focus karein—sirf crash cardio mat karein. Strength + protein badhayein.',
      nutritionHint: 'Maintenance ya halka deficit + high protein + sabar.',
    },
  },
];

export const BODY_TYPE_MAP = new Map<BodyTypeId, BodyTypeInfo>(
  BODY_TYPES.map((bt) => [bt.id, bt])
);

export const BODY_TYPE_HONEST_NOTE: Record<BodyTypeLang, string> = {
  en: 'Body types are a helpful starting guide, not a fixed label. Most people are a blend—and consistent training plus food can transform any frame over time.',
  hi: 'Body type sirf ek shuruati guide hai, pakka tag nahi. Zyada log do types ka mix hote hain—aur lagatar training + sahi khane se koi bhi frame badal sakta hai.',
};

export interface BodyTypeQuizAnswers {
  frame: 'slim' | 'medium' | 'broad' | null;
  gain: 'hard' | 'muscle' | 'fat' | null;
  storage: 'lean' | 'even' | 'belly' | null;
}

export function suggestBodyTypeFromQuiz(ans: BodyTypeQuizAnswers): BodyTypeId | null {
  if (!ans.frame || !ans.gain || !ans.storage) return null;
  if (ans.storage === 'belly' && ans.frame === 'slim') return 'ecto_endomorph';
  if (ans.frame === 'slim') {
    if (ans.gain === 'hard') return 'ectomorph';
    if (ans.gain === 'muscle') return 'ecto_mesomorph';
    return 'ecto_endomorph';
  }
  if (ans.frame === 'broad') {
    if (ans.gain === 'fat' && ans.storage === 'belly') return 'endomorph';
    if (ans.gain === 'muscle') return 'meso_endomorph';
    return ans.storage === 'even' ? 'meso_endomorph' : 'endomorph';
  }
  // medium frame
  if (ans.gain === 'hard') return ans.storage === 'lean' ? 'ectomorph' : 'ecto_mesomorph';
  if (ans.gain === 'muscle') return ans.storage === 'lean' ? 'ecto_mesomorph' : 'mesomorph';
  return ans.storage === 'belly' ? 'endomorph' : 'meso_endomorph';
}

export function getBodyTypeInfo(id: BodyTypeId | null | undefined): BodyTypeInfo | null {
  if (!id) return null;
  return BODY_TYPE_MAP.get(id) ?? null;
}
