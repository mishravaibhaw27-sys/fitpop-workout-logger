import { EXERCISE_LAWS_LANG_KEY, type ExerciseLawLang } from './exerciseLaws';

export type SafetyLawLang = ExerciseLawLang;

export interface SafetyLawCopy {
  category?: string;
  title: string;
  body: string;
  takeaway: string;
  pill?: string;
}

export interface SafetyLawPage {
  id: string;
  numberLabel: string;
  isCover?: boolean;
  isRedFlag?: boolean;
  en: SafetyLawCopy;
  hi: SafetyLawCopy;
}

export const SAFETY_LAWS_LANG_KEY = 'safetyLawsLang_v1';

export const SAFETY_LAW_PAGES: SafetyLawPage[] = [
  {
    id: 'safety-cover',
    numberLabel: 'INTRO',
    isCover: true,
    en: {
      category: 'SAFETY GUIDANCE',
      title: '10 Safety Laws Before You Lift',
      body: 'Avoid common gym mistakes that cause avoidable injuries, dizziness, and burnout.\n\nSwipe sideways for 10 short, science-backed safety rules.',
      takeaway: 'General safety guidance—not a substitute for a doctor or medical care.',
      pill: '10 Laws · ~2 min read',
    },
    hi: {
      category: 'SAFETY GUIDANCE',
      title: 'Lift Karne Se Pehle 10 Safety Laws',
      body: 'Un common gym galtiyon se bacho jo serious injury, chakkar ya burnout de sakti hain.\n\n10 chhote, science-backed safety rules padhne ke liye side mein swipe karein.',
      takeaway: 'Ye general safety guidance hai—doctor ya medical jaanch ka option nahi.',
      pill: '10 Laws · ~2 min read',
    },
  },
  {
    id: 'safety-01',
    numberLabel: 'SAFETY 01',
    en: {
      category: 'Form & Setup',
      title: 'No Thumbless Grip or Missing Safeties',
      body: 'Wrapping thumbs outside on heavy presses or lifting without collars, safety pins, or a spotter raises the risk of bar slips and severe crushing injuries.',
      takeaway: 'Wrap your thumb around the bar and set safety stops on heavy sets.',
    },
    hi: {
      category: 'Form & Setup',
      title: 'Thumbless Grip aur Bina Safety Setup',
      body: 'Heavy press mein angootha bahar rakhna ya collar, safety pin/spotter ke bina lift karna bar fisalne aur gambhir chot ka bada risk banata hai.',
      takeaway: 'Angootha bar par lapeto aur heavy sets par safety pin zaroor lagao.',
    },
  },
  {
    id: 'safety-02',
    numberLabel: 'SAFETY 02',
    en: {
      category: 'Spine Safety',
      title: "Don't Round Your Lower Back",
      body: 'Rounding the spine under heavy load sharply increases disc shear stress and lower-back injury risk.',
      takeaway: 'Keep your spine neutral and brace your core before lifting.',
    },
    hi: {
      category: 'Spine Safety',
      title: 'Heavy Load Mein Kamar Mat Modo',
      body: 'Bhari weight uthate waqt reedh gol karne se disc par shear stress tezi se badhta hai aur lower-back injury ka risk hota hai.',
      takeaway: 'Spine neutral rakho aur lift se pehle core tight (brace) karo.',
    },
  },
  {
    id: 'safety-03',
    numberLabel: 'SAFETY 03',
    en: {
      category: 'Joint Safety',
      title: 'Stop Knee Valgus & Bottom Bouncing',
      body: 'Letting knees collapse inward or bouncing sharply off the bottom under heavy load stresses the ACL, meniscus, and tendons.',
      takeaway: 'Lower smoothly and keep knees tracking with your toes.',
    },
    hi: {
      category: 'Joint Safety',
      title: 'Ghutne Andar Girna aur Bounce',
      body: 'Heavy load mein ghutne andar dhasna ya neeche se jhatke se bounce karna ACL, meniscus aur tendon tear ka risk badhata hai.',
      takeaway: 'Control se neeche jaao aur ghutne panjon ki disha mein rakho.',
    },
  },
  {
    id: 'safety-04',
    numberLabel: 'SAFETY 04',
    en: {
      category: 'Joint Mechanics',
      title: 'Avoid ~90° Flare & Hard Lockouts',
      body: 'Flaring elbows straight out on heavy presses can irritate the rotator cuff; slamming knees completely locked on heavy leg presses risks hyperextension.',
      takeaway: 'Keep elbows roughly ~45–60° tucked and leave a slight soft bend in the knees.',
    },
    hi: {
      category: 'Joint Mechanics',
      title: '~90° Elbow Flare aur Hard Knee Lock',
      body: 'Heavy press mein kohniyan zyada bahar failane se rotator cuff dabta hai, aur leg press mein ghutne zor se lock karne se hyperextension chot ho sakti hai.',
      takeaway: 'Kohniyan ~45–60° andar rakho aur ghutnon mein halka soft bend chhodo.',
    },
  },
  {
    id: 'safety-05',
    numberLabel: 'SAFETY 05',
    isRedFlag: true,
    en: {
      category: 'Medical Red Flags',
      title: 'Stop Immediately on Red-Flag Symptoms',
      body: "Sudden sharp joint pain, a 'pop', swelling, chest pressure, dizziness, cold sweats, or unusual shortness of breath mean stop that set right away.",
      takeaway: "If symptoms feel severe or don't settle quickly, get medical help promptly.",
    },
    hi: {
      category: 'Medical Red Flags',
      title: 'Red Flags Par Set Turant Roko',
      body: "Joint mein achanak tez dard, 'pop' awaaz, sujan, seene mein dabav, chakkar, thanda paseena ya zyada saans phoole to turant ruk jaao.",
      takeaway: 'Agar lakshan gambhir hon ya na thamein to turant medical madad lo.',
    },
  },
  {
    id: 'safety-06',
    numberLabel: 'SAFETY 06',
    en: {
      category: 'Supplements & Meds',
      title: 'Avoid Pre-Workout Painkillers & Heavy Caffeine',
      body: 'NSAIDs taken to hide pain can mask injury warnings and raise stomach or kidney risks when dehydrated; too much caffeine can spike heart rate and blood pressure.',
      takeaway: "Don't train through painkillers—let real warning signals guide you.",
    },
    hi: {
      category: 'Supplements & Meds',
      title: 'Painkillers aur Zyada Caffeine Se Bacho',
      body: 'Dard chhupane ke liye workout se pehle NSAIDs lena injury signal dabata hai aur dehydration mein pet/kidney risk badhata hai; zyada caffeine BP/dhadkan badhata hai.',
      takeaway: 'Dawa ke sahare dard mein lift mat karo.',
    },
  },
  {
    id: 'safety-07',
    numberLabel: 'SAFETY 07',
    en: {
      category: 'Pre-Workout Fuel',
      title: 'Skip Heavy Fried Meals & Long Fasts',
      body: 'Heavy or fried meals right before lifting can cause cramps, nausea, and sluggishness; hard training after very long fasts can trigger low blood sugar and dizziness.',
      takeaway: 'When possible, eat a light, easy meal ~60–120 minutes before training.',
    },
    hi: {
      category: 'Pre-Workout Fuel',
      title: 'Heavy Tala Khana ya Lamba Upwas Talo',
      body: 'Workout ke turant pehle tala/bhari khana matli aur cramps laata hai; bahut lambe upwas mein hard training se low blood sugar aur chakkar ka risk rehta hai.',
      takeaway: '~60–120 min pehle halka, easy meal lene ki koshish karo.',
    },
  },
  {
    id: 'safety-08',
    numberLabel: 'SAFETY 08',
    en: {
      category: 'Hydration',
      title: 'Hydrate Smart — Neither Dry Nor Flooded',
      body: 'Losing ~2%+ body water can drop strength and raise heat stress, while chugging huge amounts of plain water during heavy sweating can dilute sodium (hyponatremia).',
      takeaway: 'Sip fluids steadily; add light electrolytes during long, sweaty sessions.',
    },
    hi: {
      category: 'Hydration',
      title: 'Paani Kam Bhi Galat, Over-Drinking Bhi',
      body: '~2%+ paani ki kami strength ghatati aur heat stress badhati hai; tezi se paseene mein sirf bahut zyada saada paani peene se sodium gir (hyponatremia) sakta hai.',
      takeaway: 'Dheere-dheere piyo aur lambe paseene wale session mein halka electrolyte lo.',
    },
  },
  {
    id: 'safety-09',
    numberLabel: 'SAFETY 09',
    en: {
      category: 'Ego Lifting & Overload',
      title: 'Ego Lifting vs Controlled Overload',
      body: 'Ego lifting (heavier than you can control, jerking/bouncing) risks muscle or tendon tears, joint sprains, lower-back disc injuries, and dropped weights. Use controlled reps (~2–3 s lowering, no swinging).',
      takeaway: 'Add small weight (~2.5–5%) or 1–2 reps only when you hit your target reps cleanly with solid form.',
    },
    hi: {
      category: 'Ego Lifting & Overload',
      title: 'Ego Lifting vs Controlled Overload',
      body: 'Ego lifting (control se zyada weight, jhatke/bounce) se muscle ya tendon tear, joint sprain, lower-back disc injury aur weight girne ka risk badhta hai. Har rep control se karo (~2–3 s slow lowering, bina jhatke).',
      takeaway: 'Weight (~2.5–5%) ya 1–2 reps tabhi badhao jab target reps saaf form mein pure hon.',
    },
  },
  {
    id: 'safety-10',
    numberLabel: 'SAFETY 10',
    en: {
      category: 'Long-Term Recovery',
      title: 'Listen for Fatigue & Take a Deload Week',
      body: 'If lifts stall or dip for 2+ sessions, sleep worsens, resting heart rate rises, or joint aches linger, recovery may be falling behind.',
      takeaway: 'Every ~4–8 weeks as needed, deload 7 days (~40–50% fewer sets or ~10–20% lighter load).',
    },
    hi: {
      category: 'Long-Term Recovery',
      title: 'Overtraining Par Deload Week Lo',
      body: 'Agar 2+ sessions se lifts girein, neend kharab ho, resting heart rate badhe ya joint dard tika rahe, to recovery peeche ho sakti hai.',
      takeaway: 'Har ~4–8 hafte mein zaroorat ke hisaab se 1 week deload karo (~40–50% kam sets ya ~10–20% halka load).',
    },
  },
];

export function loadSafetyLawsLang(): SafetyLawLang {
  try {
    const saved = localStorage.getItem(SAFETY_LAWS_LANG_KEY);
    if (saved === 'en' || saved === 'hi') return saved;
    const sharedLaws = localStorage.getItem(EXERCISE_LAWS_LANG_KEY);
    if (sharedLaws === 'en' || sharedLaws === 'hi') return sharedLaws;
    const appLang = localStorage.getItem('appLanguage_v1');
    if (appLang === 'hi' || appLang === 'hi-Latn') return 'hi';
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export function saveSafetyLawsLang(lang: SafetyLawLang): void {
  try {
    localStorage.setItem(SAFETY_LAWS_LANG_KEY, lang);
  } catch {
    // ignore storage errors
  }
}
