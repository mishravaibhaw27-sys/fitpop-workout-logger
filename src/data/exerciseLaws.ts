export type ExerciseLawLang = 'en' | 'hi';

export interface ExerciseLawCopy {
  numberLabel: string;
  title: string;
  body: string;
  takeaway: string;
}

export interface ExerciseLawPage {
  id: string;
  isCover?: boolean;
  en: ExerciseLawCopy;
  hi: ExerciseLawCopy;
}

export const EXERCISE_LAWS_LANG_KEY = 'exerciseLawsLang_v1';

export const EXERCISE_LAW_PAGES: ExerciseLawPage[] = [
  {
    id: 'cover',
    isCover: true,
    en: {
      numberLabel: 'GROW DAY BY DAY',
      title: '10 Basic Laws of Exercise',
      body: 'A short guide to training smarter, safer, and seeing real progress. Swipe sideways to begin.',
      takeaway: '10 Laws · ~2 min read',
    },
    hi: {
      numberLabel: 'GROW DAY BY DAY',
      title: 'Exercise ke 10 Basic Law',
      body: 'Sahi, safe aur asardar training ke liye ek chhota guide. Shuru karne ke liye side mein swipe karein.',
      takeaway: '10 Laws · ~2 min read',
    },
  },
  {
    id: 'law-01',
    en: {
      numberLabel: 'LAW 01',
      title: 'Close to Failure',
      body: 'Stop when you feel only 1 to 3 clean reps left in your tank. Those last few slow, tough reps give your muscles the strongest signal to grow.',
      takeaway: 'If a set feels very easy, your muscle gets little reason to grow.',
    },
    hi: {
      numberLabel: 'LAW 01',
      title: 'Close to Failure kya hota hai?',
      body: 'Jab lage ki ab bas 1 se 3 saaf reps aur nikal sakte hain, wahin rukna close to failure hai. Aakhiri ke wahi slow aur mushkil reps asli growth dete hain.',
      takeaway: 'Agar set bahut aasan lag raha hai, to muscle ko badhne ki wajah nahi milti.',
    },
  },
  {
    id: 'law-02',
    en: {
      numberLabel: 'LAW 02',
      title: 'Failure Repetition',
      body: 'Failure means trying one more clean rep and being unable to finish it with good form. You do not need failure on every set—save it mostly for final sets or safe exercises.',
      takeaway: 'Form breaking = stop there. Forcing extra reps raises injury risk.',
    },
    hi: {
      numberLabel: 'LAW 02',
      title: 'Failure Repetition kya hota hai?',
      body: 'Failure ka matlab hai ki poori koshish ke baad bhi sahi form ke saath agla ek rep na uth sake. Har set failure tak jaana zaroori nahi—ye aakhiri set ya safe moves ke liye rakhein.',
      takeaway: 'Form tootne lage to ruk jaayein. Zabardasti ke reps se injury ka risk badhta hai.',
    },
  },
  {
    id: 'law-03',
    en: {
      numberLabel: 'LAW 03',
      title: 'How Muscle Actually Grows',
      body: 'Muscles grow mainly from strong tension near fatigue—not just sweating, burning, or soreness. Training challenges the muscle, and recovery rebuilds it stronger.',
      takeaway: 'Soreness is not proof of a good workout. Getting stronger over time is.',
    },
    hi: {
      numberLabel: 'LAW 03',
      title: 'Muscle actually grow kaise hota hai?',
      body: 'Sirf paseena, jalan (burn), ya agle din dard se muscle nahi banta. Asli growth tab hoti hai jab muscle par mazboot tension aur thakan aaye—aur aaram mein wo pehle se stronger bane.',
      takeaway: 'Dard achhe workout ka saboot nahi hai. Samay ke saath taqat badhna saboot hai.',
    },
  },
  {
    id: 'law-04',
    en: {
      numberLabel: 'LAW 04',
      title: 'Chase the Feel, Not Just Reps',
      body: 'Do not rush reps just to hit a big number. Slow down, pause briefly, and squeeze—for example, on push-ups, push the floor away and squeeze your chest.',
      takeaway: '10 controlled reps usually beat 20 rushed, swinging reps.',
    },
    hi: {
      numberLabel: 'LAW 04',
      title: 'Reps ke peeche nahi, Feel ke peeche bhaago',
      body: 'Sirf ginti poori karne ke liye jaldi-jaldi mat karo. Thoda slow chalo, top par halka pause aur squeeze karo—jaise push-up mein upar aakar chest ko dabao aur neeche poora control rakho.',
      takeaway: '20 jhatke wale reps se 10 control wale reps kahin behtar hote hain.',
    },
  },
  {
    id: 'law-05',
    en: {
      numberLabel: 'LAW 05',
      title: 'Mind-Muscle Connection',
      body: 'Focus on the exact muscle moving the weight—not just lifting from point A to B. Feel the stretch on the way down and the squeeze on the way up.',
      takeaway: 'Lower the weight slightly until you can clearly feel the working muscle.',
    },
    hi: {
      numberLabel: 'LAW 05',
      title: 'Mind-Muscle Connection kaise banayein?',
      body: 'Wazan ko sirf yahan se wahan mat hilao—dhyan us muscle par rakho jo kaam kar rahi hai. Neeche jaate waqt khichaav (stretch) aur upar aate waqt dabav (squeeze) mehsoos karo.',
      takeaway: 'Agar feel na aaye, to wazan thoda kam karke pehle sahi control seekho.',
    },
  },
  {
    id: 'law-06',
    en: {
      numberLabel: 'LAW 06',
      title: 'Strength vs Muscle Rep Ranges',
      body: 'Heavy sets of ~3–6 reps teach your brain and body to produce maximum force (Strength). For muscle size, ~5–30 reps all work well—as long as sets finish close to failure.',
      takeaway: 'Strength = heavier weight & longer rest. Muscle = controlled sets near fatigue.',
    },
    hi: {
      numberLabel: 'LAW 06',
      title: 'Strength vs Muscle: Kaunsi rep range?',
      body: 'Strength (zyada taqat) ke liye heavy weight se ~3–6 reps aur lamba rest asardar hota hai, kyunki isse body max force lagana seekhti hai. Muscle size ke liye ~5–30 reps sab kaam karte hain, bas set close to failure jaana chahiye.',
      takeaway: 'Strength = heavy aur lamba rest. Muscle = control aur thakan ke kareeb set.',
    },
  },
  {
    id: 'law-07',
    en: {
      numberLabel: 'LAW 07',
      title: 'Full Range & Slow Lowering',
      body: 'Move through a full, comfortable stretch and squeeze without bouncing. Lower the weight slowly (~2–3 seconds) and lift smoothly to build more muscle and protect joints.',
      takeaway: 'Dropping the weight fast skips half the stimulus.',
    },
    hi: {
      numberLabel: 'LAW 07',
      title: 'Poora Range aur Slow Lowering',
      body: 'Har rep mein poora safe stretch aur squeeze lo—jhatka ya bounce mat maro. Weight ko neeche ~2–3 second mein slow laao aur upar smoothly uthao. Slow lowering growth badhata hai aur joints bachata hai.',
      takeaway: 'Weight ko neeche patak kar giraane se aadha fayda chhoot jaata hai.',
    },
  },
  {
    id: 'law-08',
    en: {
      numberLabel: 'LAW 08',
      title: 'Respect Your Rest Time',
      body: 'Rest is part of training, not laziness. Take ~2–3 min after heavy compounds (squat, bench, row) and ~60–90 sec after smaller moves so your next set stays strong.',
      takeaway: 'Very short rest leaves you winded, which does not automatically build more muscle.',
    },
    hi: {
      numberLabel: 'LAW 08',
      title: 'Set ke beech Rest zaroori hai',
      body: 'Rest karna aalas nahi, training ka hissa hai. Heavy exercises (squat, bench, row) ke baad ~2–3 min aur chhoti exercises ke baad ~60–90 sec ruko taaki agla set bhi mazboot nikle.',
      takeaway: 'Bahut kam rest se saans phoolti hai—muscle ko recover hone ka mauka do.',
    },
  },
  {
    id: 'law-09',
    en: {
      numberLabel: 'LAW 09',
      title: 'Small Progress Every Week',
      body: 'Your body adapts quickly. Every week or two, aim to add 1 clean rep, a tiny bit of weight, smoother form, or slower control—small steady wins build big results.',
      takeaway: 'Log your workouts so you know what to beat next time.',
    },
    hi: {
      numberLabel: 'LAW 09',
      title: 'Thoda-Thoda Better Har Hafte',
      body: 'Body jaldi aadat daal leti hai. Har 1–2 hafte mein bas 1 saaf rep badhao, thoda weight add karo, ya form/control behtar karo—chhoti jeet hi bada badlav laati hai.',
      takeaway: 'Apne sets note karo taaki agle din ka target saaf pata rahe.',
    },
  },
  {
    id: 'law-10',
    en: {
      numberLabel: 'LAW 10',
      title: 'Growth Happens Outside the Gym',
      body: 'Workouts only send the signal. Real recovery and growth happen with enough protein and food, water, ~7–9 hours of sleep, and steady consistency week after week.',
      takeaway: 'Showing up regularly usually beats one extreme workout.',
    },
    hi: {
      numberLabel: 'LAW 10',
      title: 'Asli Growth Gym ke Bahar Hoti Hai',
      body: 'Workout sirf muscle ko signal deta hai. Asli recovery aur growth sahi khana aur protein, paani, ~7–9 ghante ki neend, aur hafte-dar-hafte regular rehne se hoti hai.',
      takeaway: 'Regular consistency aksar ek din ki extreme mehnat se zyada kaam aati hai.',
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
