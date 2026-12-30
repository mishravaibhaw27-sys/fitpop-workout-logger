export type ExerciseLawLang = 'en' | 'hi';

export interface ExerciseLawCopy {
  category?: string;
  title: string;
  body: string;
  takeaway?: string;
  pill?: string;
}

export interface ExerciseLawPage {
  id: string;
  numberLabel: string;
  isCover?: boolean;
  isFinale?: boolean;
  en: ExerciseLawCopy;
  hi: ExerciseLawCopy;
}

export const EXERCISE_LAWS_LANG_KEY = 'exerciseLawsLang_v1';

export const EXERCISE_LAW_PAGES: ExerciseLawPage[] = [
  {
    id: 'cover',
    numberLabel: 'INTRO',
    isCover: true,
    en: {
      category: 'GROW DAY BY DAY',
      title: '15 Basic Laws to Improve Your Body',
      body: 'A short, honest guide to training smarter and safer.\n\nIf you genuinely follow these 15 laws with consistency, real progress in your strength, energy, and body is very likely to follow.\n\nSwipe sideways to begin.',
      takeaway: 'Follow all 15 honestly. Real progress follows.',
      pill: '15 Laws · ~2 min read',
    },
    hi: {
      category: 'GROW DAY BY DAY',
      title: 'Body Improve Karne ke 15 Basic Laws',
      body: 'Sahi, safe aur asardar training ke liye ek chhota, sachha guide.\n\nAgar aap in 15 laws ko imandari aur consistency se follow karte hain, to apni strength, energy aur body mein asli progress zaroor banne ki poori umeed hai.\n\nShuru karne ke liye side mein swipe karein.',
      takeaway: 'Bas in 15 ko sachhe mann se follow karo—asli progress dikhegi.',
      pill: '15 Laws · ~2 min read',
    },
  },
  {
    id: 'law-01',
    numberLabel: 'LAW 01',
    en: {
      category: 'Science',
      title: 'How Muscle Actually Grows',
      body: 'Muscles grow mainly from strong tension near fatigue—not from sweat, burning, or soreness alone. Training sends the signal; recovery rebuilds you stronger.',
      takeaway: "Soreness isn't proof of progress—getting stronger over time is.",
    },
    hi: {
      category: 'Science',
      title: 'Muscle grow kaise hota hai?',
      body: 'Sirf paseena, jalan ya agle din dard se muscle nahi banta. Asli growth mazboot tension aur thakan ke kareeb train karne se hoti hai, aur recovery mein body stronger banti hai.',
      takeaway: 'Dard saboot nahi hai—samay ke saath taqat badhna saboot hai.',
    },
  },
  {
    id: 'law-02',
    numberLabel: 'LAW 02',
    en: {
      category: 'Science',
      title: 'Strength vs Muscle Rep Ranges',
      body: 'Heavy sets of ~3–6 reps train maximum force (Strength). For muscle size, ~5–30 controlled reps all work—just finish close to failure.',
      takeaway: 'Strength = heavier load & longer rest. Muscle = controlled sets near fatigue.',
    },
    hi: {
      category: 'Science',
      title: 'Strength vs Muscle: Rep range',
      body: 'Strength ke liye heavy load se ~3–6 reps aur lamba rest asardar hai. Muscle size ke liye ~5–30 controlled reps sab kaam karte hain—bas set close to failure jaaye.',
      takeaway: 'Strength = heavy aur lamba rest. Muscle = control aur thakan ke kareeb set.',
    },
  },
  {
    id: 'law-03',
    numberLabel: 'LAW 03',
    en: {
      category: 'Before You Start',
      title: 'Warm-Up First, Skip Ego Lifting',
      body: 'Spend ~3–5 minutes loosening your joints and do 1–2 lighter practice sets first. Taking on too much load with sloppy form steals work from the muscle and risks injury.',
      takeaway: 'Leave ego at the door—clean reps build lasting strength.',
    },
    hi: {
      category: 'Before You Start',
      title: 'Pehle Warm-Up, Ego Bilkul Nahi',
      body: 'Heavy effort se pehle ~3–5 min joints warm karo aur 1–2 halke practice sets lagao. Zyada load lekar jhatke maarna muscle se kaam cheenta hai aur injury badhata hai.',
      takeaway: 'Ego bahar rakho—saaf aur safe reps hi asli taqat banate hain.',
    },
  },
  {
    id: 'law-04',
    numberLabel: 'LAW 04',
    en: {
      category: 'Before You Start',
      title: 'Breathe Right & Brace Your Core',
      body: 'Inhale while lowering the load, brace your stomach slightly on heavy efforts, and exhale through the hardest part of the movement.',
      takeaway: 'Calm breathing + a tight core protects your back and boosts power.',
    },
    hi: {
      category: 'Before You Start',
      title: 'Sahi Saans aur Tight Core',
      body: 'Load neeche laate waqt saans andar lo, heavy effort mein pet halka tight rakho, aur sabse mushkil hisse mein saans bahar chhodo.',
      takeaway: 'Control breathing + tight core kamar bachata hai aur power badhata hai.',
    },
  },
  {
    id: 'law-05',
    numberLabel: 'LAW 05',
    en: {
      category: 'Every Rep',
      title: 'Mind-Muscle Connection',
      body: 'Focus on the exact muscle doing the work—not just moving resistance from A to B. Feel the stretch down and the squeeze up.',
      takeaway: 'Lighten the load until you clearly feel the working muscle.',
    },
    hi: {
      category: 'Every Rep',
      title: 'Mind-Muscle Connection',
      body: 'Load ko sirf hilao mat—dhyan us muscle par rakho jo kaam kar rahi hai. Neeche khichaav (stretch) aur upar dabav (squeeze) mehsoos karo.',
      takeaway: 'Feel na aaye to load halka karke pehle sahi control seekho.',
    },
  },
  {
    id: 'law-06',
    numberLabel: 'LAW 06',
    en: {
      category: 'Every Rep',
      title: 'Chase the Feel, Not Just Reps',
      body: "Don't rush reps just for a big number. Slow down, pause a beat, and truly squeeze and hold the target muscle with full control.",
      takeaway: '10 controlled reps beat 20 rushed, swinging reps.',
    },
    hi: {
      category: 'Every Rep',
      title: 'Ginti nahi, Feel ke peeche bhaago',
      body: 'Sirf number badhane ke liye jaldi-jaldi mat karo. Slow chalo, ek pal ruko, aur target muscle ko sach mein squeeze karke hold karo.',
      takeaway: '20 jhatke wale reps se 10 control wale reps kahin behtar hain.',
    },
  },
  {
    id: 'law-07',
    numberLabel: 'LAW 07',
    en: {
      category: 'Every Rep',
      title: 'Full Range & Slow Lowering',
      body: 'Use a full, comfortable stretch and squeeze with zero bouncing. Lower slowly (~2–3 seconds) and lift smoothly to stimulate more muscle and protect joints.',
      takeaway: 'Dropping the load fast skips half the growth.',
    },
    hi: {
      category: 'Every Rep',
      title: 'Poora Range aur Slow Lowering',
      body: 'Poora safe stretch aur squeeze lo—bounce bilkul mat karo. Load ~2–3 second mein slow neeche laao aur smoothly upar uthao.',
      takeaway: 'Tezi se neeche giraane se aadha fayda chhoot jaata hai.',
    },
  },
  {
    id: 'law-08',
    numberLabel: 'LAW 08',
    en: {
      category: 'Inside the Set',
      title: 'Close to Failure',
      body: 'Stop when only 1 to 3 clean reps feel left in the tank. Those last slow, tough reps give muscles the strongest growth signal.',
      takeaway: 'If every set feels easy, your muscle has no reason to change.',
    },
    hi: {
      category: 'Inside the Set',
      title: 'Close to Failure',
      body: 'Jab bas 1 se 3 saaf reps aur nikal sakein, wahin rukna close to failure hai. Aakhiri ke wahi slow, mushkil reps asli growth dete hain.',
      takeaway: 'Har set aasan lage to muscle ko badhne ki wajah nahi milti.',
    },
  },
  {
    id: 'law-09',
    numberLabel: 'LAW 09',
    en: {
      category: 'Inside the Set',
      title: 'Failure Repetition',
      body: 'Failure means trying one more clean rep and being unable to finish it with good form. Save true failure mostly for final sets or safe movements.',
      takeaway: 'Form breaking = stop there. Forcing ugly reps invites injury.',
    },
    hi: {
      category: 'Inside the Set',
      title: 'Failure Repetition',
      body: 'Failure matlab poori koshish ke baad bhi sahi form mein agla rep poora na ho sake. Ye har set nahi, sirf aakhiri set ya safe moves ke liye rakho.',
      takeaway: 'Form tootne lage to ruk jaao—zabardasti se injury hoti hai.',
    },
  },
  {
    id: 'law-10',
    numberLabel: 'LAW 10',
    en: {
      category: 'Inside the Set',
      title: 'Respect Your Rest Time',
      body: 'Rest is part of training. Take ~2–3 min after heavy multi-joint movements and ~60–90 sec after smaller single-muscle movements so the next set stays strong.',
      takeaway: 'Rushing rest leaves you breathless, not automatically stronger.',
    },
    hi: {
      category: 'Inside the Set',
      title: 'Set ke beech Rest zaroori hai',
      body: 'Rest aalas nahi, training ka hissa hai. Heavy multi-joint moves ke baad ~2–3 min aur chhote single-muscle moves ke baad ~60–90 sec ruko.',
      takeaway: 'Kam rest se sirf saans phoolti hai—muscle ko recover hone do.',
    },
  },
  {
    id: 'law-11',
    numberLabel: 'LAW 11',
    en: {
      category: 'Progress & Recovery',
      title: 'Small Progress Every Week',
      body: 'Every week or two, aim to add 1 clean rep, a tiny bit of load, smoother form, or slower control. Quiet steady wins add up fast.',
      takeaway: "Log your sets so next time's target is always clear.",
    },
    hi: {
      category: 'Progress & Recovery',
      title: 'Thoda-Thoda Better Har Hafte',
      body: 'Har 1–2 hafte mein bas 1 saaf rep, thoda load, ya behtar form/control add karo. Chhoti jeet hi bada badlav laati hai.',
      takeaway: 'Sets note karo taaki agle din ka target saaf rahe.',
    },
  },
  {
    id: 'law-12',
    numberLabel: 'LAW 12',
    en: {
      category: 'Progress & Recovery',
      title: 'Growth Happens Outside the Gym',
      body: 'Training lights the spark. Real recovery and growth come from enough protein and food, water, ~7–9 hours of sleep, and steady week-after-week consistency.',
      takeaway: 'Regular weeks beat one extreme session.',
    },
    hi: {
      category: 'Progress & Recovery',
      title: 'Asli Growth Workout ke Bahar',
      body: 'Workout sirf signal deta hai. Asli growth sahi khana aur protein, paani, ~7–9 ghante ki neend, aur lagatar regular rehne se hoti hai.',
      takeaway: 'Har hafte aana ek din ki extreme mehnat se zyada kaam aata hai.',
    },
  },
  {
    id: 'law-13',
    numberLabel: 'LAW 13',
    en: {
      category: 'Progress & Recovery',
      title: 'Fat Loss Truth (No Spot Reduction)',
      body: "Endless reps on one area won't melt fat from just that spot. Lasting fat loss needs a slight calorie deficit, daily movement, and resistance training to keep muscle.",
      takeaway: 'Eat slightly less, move daily, train steadily—your whole body leans out.',
    },
    hi: {
      category: 'Progress & Recovery',
      title: 'Fat Loss ka Sach',
      body: 'Sirf ek jagah ke hazaaron reps se wahan ki charbi nahi jaati. Asli fat loss halka calorie deficit, roz movement, aur resistance training se poori body par hota hai.',
      takeaway: 'Sahi diet + roz movement + training = steady fat loss.',
    },
  },
  {
    id: 'law-14',
    numberLabel: 'LAW 14',
    en: {
      category: 'Mindset & Reality',
      title: 'Run Your Own Race',
      body: "Everyone starts at a different height, weight, and strength level. Never compare your Day 10 to someone else's Year 3.",
      takeaway: 'Your only real rival is yourself from last month.',
    },
    hi: {
      category: 'Mindset & Reality',
      title: 'Apni Race Khud Daudo',
      body: 'Har kisi ki shuruat alag hoti hai. Apne Day 10 ko kisi aur ke Year 3 se kabhi compare mat karo.',
      takeaway: 'Aapka asli mukabla bas pichle mahine ke aap khud se hai.',
    },
  },
  {
    id: 'law-15',
    numberLabel: '15 / 15',
    isFinale: true,
    en: {
      title: 'REALITY CHECK',
      body: "Six months won't hand you the final picture—it just builds the grit to stay.\nMost people walk away right before it starts showing; keep going, and time does the rest.",
    },
    hi: {
      title: 'REALITY CHECK',
      body: '6 mahine mein manzil nahi milti—bas yeh saabit hota hai ki aap tikne wale ho.\nZyada log wahin chhod dete hain jahan se asli fark shuru hota hai; bas lage raho, baaki waqt bana dega.',
    },
  },
];

export function loadExerciseLawsLang(): ExerciseLawLang {
  try {
    const raw = window.localStorage.getItem(EXERCISE_LAWS_LANG_KEY);
    return raw === 'hi' ? 'hi' : 'en';
  } catch {
    return 'en';
  }
}

export function saveExerciseLawsLang(lang: ExerciseLawLang): void {
  try {
    window.localStorage.setItem(EXERCISE_LAWS_LANG_KEY, lang);
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}
