import type { Exercise, ParsedVoiceResult, WeightUnit } from '../types/workout';

const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
};

// Multi-word phrases MUST appear before single words
const MULTI_WORD_NUMBERS: Array<[string, number]> = [
  ['डेढ़ सौ', 150],
  ['डेढ सौ', 150],
  ['dedh sau', 150],
  ['dedh so', 150],
  ['ढाई सौ', 250],
  ['dhai sau', 250],
  ['सवा सौ', 125],
  ['sawa sau', 125],
  ['पौने दो सौ', 175],
  ['दो सौ', 200],
  ['do sau', 200],
  ['do so', 200],
  ['एक सौ पचास', 150],
  ['एक सौ चालीस', 140],
  ['एक सौ तीस', 130],
  ['एक सौ बीस', 120],
  ['एक सौ दस', 110],
  ['एक सौ पांच', 105],
  ['एक सौ पाँच', 105],
  ['एक सौ', 100],
  ['ek sau', 100],
  ['ek so', 100],
  ['one hundred', 100],
  ['two hundred', 200],
  ['साढ़े बहत्तर', 72.5],
  ['साढ़े बाईस', 22.5],
  ['साढ़े सत्तरह', 17.5],
  ['साढ़े सत्रह', 17.5],
  ['साढ़े बारह', 12.5],
  ['साढ़े सताईस', 27.5],
  ['साढ़े सत्ताईस', 27.5],
  ['साढ़े बत्तीस', 32.5],
  ['साढ़े सैंतीस', 37.5],
  ['साढ़े बयालीस', 42.5],
  ['साढ़े सैंतालीस', 47.5],
  ['साढ़े बावन', 52.5],
  ['साढ़े सत्तावन', 57.5],
  ['साढ़े बासठ', 62.5],
  ['साढ़े सड़सठ', 67.5],
  ['साढ़े सात', 7.5],
  ['साढ़े पांच', 5.5],
  ['साढ़े पाँच', 5.5],
  ['साढ़े तीन', 3.5],
  ['साढ़े चार', 4.5],
  ['साढ़े छह', 6.5],
  ['साढ़े आठ', 8.5],
  ['साढ़े नौ', 9.5],
  ['साढ़े दस', 10.5],
  ['साढ़े पंद्रह', 15.5],
  ['साढे सात', 7.5],
  ['साढे बाईस', 22.5],
  ['साढे बारह', 12.5],
  ['साढे सत्रह', 17.5],
  ['साढे बहत्तर', 72.5],
  ['sadhe saat', 7.5],
  ['sadhe baais', 22.5],
  ['sadhe barah', 12.5],
  ['sadhe satrah', 17.5],
  ['sadhe bahattar', 72.5],
  ['sadhe teen', 3.5],
  ['sadhe char', 4.5],
  ['sadhe chaar', 4.5],
  ['sadhe paanch', 5.5],
  ['sadhe panch', 5.5],
  ['sadhe chhah', 6.5],
  ['sadhe aath', 8.5],
  ['sadhe nau', 9.5],
  ['sadhe das', 10.5],
  ['seven and a half', 7.5],
  ['two and a half', 2.5],
  ['one and a half', 1.5],
];

const WORD_NUMBERS: Record<string, number> = {
  // Hindi Devanagari 0-100 + fractions
  'शून्य': 0, 'जीरो': 0, 'ज़ीरो': 0,
  'एक': 1, 'डेढ़': 1.5, 'डेढ': 1.5,
  'दो': 2, 'ढाई': 2.5,
  'तीन': 3,
  'चार': 4,
  'पांच': 5, 'पाँच': 5,
  'छह': 6, 'छः': 6, 'छे': 6,
  'सात': 7,
  'आठ': 8,
  'नौ': 9,
  'दस': 10,
  'ग्यारह': 11,
  'बारह': 12,
  'तेरह': 13,
  'चौदह': 14,
  'पंद्रह': 15, 'पन्द्रह': 15,
  'सोलह': 16,
  'सत्रह': 17, 'सत्तरह': 17,
  'अठारह': 18, 'अट्ठारह': 18,
  'उन्नीस': 19,
  'बीस': 20,
  'इक्कीस': 21, 'बाईस': 22, 'तेईस': 23, 'चौबीस': 24, 'पच्चीस': 25,
  'छब्बीस': 26, 'सत्ताईस': 27, 'सताईस': 27, 'अट्ठाईस': 28, 'उनतीस': 29,
  'तीस': 30, 'इकतीस': 31, 'बत्तीस': 32, 'तैंतीस': 33, 'चौंतीस': 34, 'पैंतीस': 35,
  'छत्तीस': 36, 'सैंतीस': 37, 'अड़तीस': 38, 'उनतालीस': 39,
  'चालीस': 40, 'इकतालीस': 41, 'बयालीस': 42, 'तैंतालीस': 43, 'चवालीस': 44, 'पैंतालीस': 45,
  'छियालीस': 46, 'सैंतालीस': 47, 'अड़तालीस': 48, 'उनचास': 49,
  'पचास': 50, 'इक्यावन': 51, 'बावन': 52, 'तिरेपन': 53, 'चौवन': 54, 'पचपन': 55,
  'छप्पन': 56, 'सत्तावन': 57, 'अट्ठावन': 58, 'उनसठ': 59,
  'साठ': 60, 'इकसठ': 61, 'बासठ': 62, 'तिरेसठ': 63, 'चौंसठ': 64, 'पैंसठ': 65,
  'छियासठ': 66, 'सड़सठ': 67, 'अड़सठ': 68, 'उनहत्तर': 69,
  'सत्तर': 70, 'इकहत्तर': 71, 'बहत्तर': 72, 'तिहत्तर': 73, 'चौहत्तर': 74, 'पचहत्तर': 75,
  'छिहत्तर': 76, 'सतहत्तर': 77, 'अठहत्तर': 78, 'उनासी': 79,
  'अस्सी': 80, 'इक्यासी': 81, 'बयासी': 82, 'तिरासी': 83, 'चौरासी': 84, 'पचासी': 85,
  'छियासी': 86, 'सतासी': 87, 'अठासी': 88, 'नवासी': 89,
  'नब्बे': 90, 'इक्यानवे': 91, 'बानवे': 92, 'तिरानवे': 93, 'चौरानवे': 94, 'पचानवे': 95,
  'छियानवे': 96, 'सत्तानवे': 97, 'अट्ठानवे': 98, 'निन्यानवे': 99,
  'सौ': 100,

  // Roman Hinglish
  'shunya': 0, 'zero': 0,
  'ek': 1, 'dedh': 1.5,
  'do': 2, 'dhai': 2.5,
  'teen': 3, 'tin': 3,
  'char': 4, 'chaar': 4,
  'panch': 5, 'paanch': 5,
  'chhe': 6, 'chhah': 6, 'che': 6,
  'saat': 7, 'sat': 7,
  'aath': 8, 'ath': 8,
  'nau': 9, 'no': 9,
  'das': 10,
  'gyarah': 11, 'gyara': 11,
  'barah': 12, 'bara': 12,
  'terah': 13, 'tera': 13,
  'chaudah': 14, 'chauda': 14,
  'pandrah': 15, 'pandra': 15,
  'solah': 16, 'sola': 16,
  'satrah': 17, 'satra': 17,
  'atharah': 18, 'athara': 18,
  'unnis': 19, 'unees': 19,
  'bees': 20, 'bis': 20,
  'pachis': 25, 'pacchis': 25, 'pachchees': 25,
  'tees': 30, 'tis': 30,
  'paintis': 35,
  'chalis': 40, 'chaalis': 40,
  'paintalis': 45,
  'pachas': 50, 'pachaas': 50,
  'pachpan': 55,
  'saath': 60, 'sath': 60,
  'painsath': 65,
  'sattar': 70,
  'pachhattar': 75, 'pichattar': 75, 'pachhatar': 75,
  'assi': 80, 'asee': 80,
  'pachasi': 85,
  'nabbe': 90, 'nabbey': 90,
  'sau': 100,

  // English
  'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
  'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
  'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15,
  'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19,
  'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50,
  'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90,
  'hundred': 100,
};

const WEIGHT_UNIT_TOKENS = [
  'किलोग्राम', 'किलो', 'केजी', 'के.जी', 'के जी',
  'kilograms', 'kilogram', 'kilos', 'kilo', 'kgs', 'kg',
  'पाउंड्स', 'पाउंड', 'pounds', 'pound', 'lbs', 'lb',
];

const LBS_TOKENS = new Set(['पाउंड्स', 'पाउंड', 'pounds', 'pound', 'lbs', 'lb']);

const REP_TOKENS = [
  'रेपिटेशंस', 'रेपिटेशन्स', 'रेपिटेशन', 'रेपिटिशन', 'रेपिटिशन्स',
  'रेप्स', 'रैप्स', 'रिप्स', 'रेप', 'रैप', 'रिप',
  'repetitions', 'repetition', 'reps', 'rep', 'times', 'time', 'बार', 'baar',
];

const BODYWEIGHT_TOKENS = [
  'bodyweight', 'body weight', 'bw', 'बॉडीवेट', 'बॉडी वेट', 'बिना वेट', 'बिना वजन',
];

function convertDevanagariDigits(text: string): string {
  return text.replace(/[०-९]/g, (d) => DEVANAGARI_DIGITS[d] ?? d);
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function normalizeVoiceText(raw: string): string {
  let text = convertDevanagariDigits(raw.toLowerCase());
  text = text.replace(/[,!?।;:"'()[\]{}]+/g, ' ');
  text = text.replace(/\s+/g, ' ').trim();

  // Replace multi-word Hindi/English numbers first
  for (const [phrase, value] of MULTI_WORD_NUMBERS) {
    if (text.includes(phrase)) {
      text = text.split(phrase).join(` ${value} `);
    }
  }

  // Handle "साढ़े X" / "sadhe X" generically for any integer or mapped word
  text = text.replace(/(?:साढ़े|साढे|sadhe)\s+(\S+)/g, (full, nextWord) => {
    const num = /^\d+$/.test(nextWord) ? Number(nextWord) : WORD_NUMBERS[nextWord];
    if (typeof num === 'number' && Number.isFinite(num)) {
      return ` ${num + 0.5} `;
    }
    return full;
  });

  // Handle glued units like "75kg", "75किलो", "4reps"
  text = text.replace(/(\d+(?:\.\d+)?)(किलोग्राम|किलो|केजी|kg|kgs|kilo|kilos|lbs|lb|reps|rep|रेप्स|रैप्स|रेप|रैप|रेपिटेशन|रेपिटेशंस|बार)/gi, '$1 $2');

  // Tokenize and replace single word numbers (avoiding accidental hits inside longer words)
  const tokens = text.split(/\s+/);
  const replaced = tokens.map((tok) => {
    const clean = tok.replace(/^\.+|\.+$/g, '');
    if (Object.prototype.hasOwnProperty.call(WORD_NUMBERS, clean)) {
      return String(WORD_NUMBERS[clean]);
    }
    return tok;
  });

  // Combine English compound numbers like "twenty five" -> "25", "seventy five" -> "75"
  let merged = replaced.join(' ');
  merged = merged.replace(/\b(20|30|40|50|60|70|80|90)\s+([1-9])\b/g, (_, tens, ones) => {
    return String(Number(tens) + Number(ones));
  });
  // Handle "100 20" or "100 5" or "100 50" from "एक सौ बीस"
  merged = merged.replace(/\b(100|200)\s+(\d{1,2})\b/g, (_, hundred, rest) => {
    return String(Number(hundred) + Number(rest));
  });

  // Handle spoken "point" / "पॉइंट" / "दशमलव" decimals: "72 point 5" -> "72.5"
  merged = merged.replace(/(\d+)\s+(?:point|पॉइंट|दशमलव|dot)\s+(\d+)/gi, '$1.$2');

  return merged.replace(/\s+/g, ' ').trim();
}

function findBestExercise(
  normalized: string,
  exercises: Exercise[]
): { exercise: Exercise | null; score: number } {
  let bestExercise: Exercise | null = null;
  let bestScore = 0;

  const candidateTerms = (ex: Exercise) => [ex.name, ...ex.aliases];

  for (const ex of exercises) {
    for (const rawTerm of candidateTerms(ex)) {
      const term = rawTerm.toLowerCase().trim();
      if (!term || term.length < 2) continue;

      if (normalized.includes(term)) {
        // Prefer longer, more specific matches (e.g. "incline bench press" > "bench press")
        const isExactWord = new RegExp(`(?:^|\\s)${escapeRegExp(term)}(?:\\s|$)`).test(normalized);
        const score = 70 + Math.min(28, term.length * 1.4) + (isExactWord ? 10 : 0);
        if (score > bestScore) {
          bestScore = score;
          bestExercise = ex;
        }
      }
    }
  }

  if (bestExercise) {
    return { exercise: bestExercise, score: Math.min(100, Math.round(bestScore)) };
  }

  // Fallback fuzzy token overlap against exercise names & aliases
  const words = normalized
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !/^\d+(\.\d+)?$/.test(w));

  for (const ex of exercises) {
    let score = 0;
    for (const termRaw of candidateTerms(ex)) {
      const termTokens = termRaw.toLowerCase().split(/\s+/).filter((t) => t.length >= 3);
      if (termTokens.length === 0) continue;
      let hits = 0;
      for (const tt of termTokens) {
        if (words.some((w) => w === tt || (w.length >= 4 && tt.includes(w)) || (tt.length >= 4 && w.includes(tt)))) {
          hits += 1;
        }
      }
      if (hits > 0) {
        const s = (hits / termTokens.length) * 68;
        if (s > score) score = s;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestExercise = ex;
    }
  }

  return {
    exercise: bestScore >= 42 ? bestExercise : null,
    score: Math.round(bestScore),
  };
}

export function parseVoiceCommand(
  rawTranscript: string,
  exercises: Exercise[],
  defaultUnit: WeightUnit = 'kg'
): ParsedVoiceResult {
  const normalizedText = normalizeVoiceText(rawTranscript);
  if (!normalizedText) {
    return {
      rawTranscript,
      normalizedText: '',
      matchedExercise: null,
      exerciseScore: 0,
      weight: null,
      unit: defaultUnit,
      reps: null,
      isBodyweight: false,
      confidence: 'low',
      reason: 'No speech detected. Try typing or speaking a set.',
    };
  }

  const tokens = normalizedText.split(/\s+/);
  const weightUnitSet = new Set(WEIGHT_UNIT_TOKENS);
  const repTokenSet = new Set(REP_TOKENS);

  const isNumericToken = (t: string) => /^\d+(?:\.\d+)?$/.test(t);

  let weight: number | null = null;
  let reps: number | null = null;
  let unit: WeightUnit = defaultUnit;
  let explicitBodyweight = BODYWEIGHT_TOKENS.some((bw) => normalizedText.includes(bw));

  const usedNumberIndexes = new Set<number>();

  // Pass 1: Explicit number + unit matches (e.g., "75 kg", "4 reps", "चार रेपिटेशंस")
  for (let i = 0; i < tokens.length; i++) {
    if (!isNumericToken(tokens[i])) continue;
    const val = Number(tokens[i]);
    const next = tokens[i + 1] ?? '';
    const prev = tokens[i - 1] ?? '';

    if (weight === null && weightUnitSet.has(next)) {
      weight = val;
      unit = LBS_TOKENS.has(next) ? 'lbs' : 'kg';
      usedNumberIndexes.add(i);
      continue;
    }
    if (reps === null && repTokenSet.has(next)) {
      reps = Math.round(val);
      usedNumberIndexes.add(i);
      continue;
    }
    // Handle reversed phrasing like "reps 4" or "रेप्स 12"
    if (reps === null && repTokenSet.has(prev)) {
      reps = Math.round(val);
      usedNumberIndexes.add(i);
      continue;
    }
    if (weight === null && weightUnitSet.has(prev)) {
      weight = val;
      unit = LBS_TOKENS.has(prev) ? 'lbs' : 'kg';
      usedNumberIndexes.add(i);
      continue;
    }
    // Handle Hindi "केजी 75" already covered above, and "X का / से" before rep or after weight
    if (weight === null && tokens[i + 1] === 'से' && i + 2 < tokens.length) {
      // "मैंने 75 से 4 रेप्स किए"
      weight = val;
      usedNumberIndexes.add(i);
      continue;
    }
  }

  // Handle "75x4" or "75 × 4"
  const xMatch = normalizedText.match(/(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+)/i);
  if (xMatch) {
    if (weight === null) weight = Number(xMatch[1]);
    if (reps === null) reps = Math.round(Number(xMatch[2]));
  }

  // Find exercise match
  const { exercise: matchedExercise, score: exerciseScore } = findBestExercise(
    normalizedText,
    exercises
  );

  // Pass 2: Unlabeled numbers fallback
  const unusedNums = tokens
    .map((t, idx) => ({ t, idx }))
    .filter(({ t, idx }) => isNumericToken(t) && !usedNumberIndexes.has(idx))
    .map(({ t }) => Number(t));

  const isBWExercise = Boolean(matchedExercise?.isBodyweight || explicitBodyweight);

  if (weight === null && reps === null) {
    if (unusedNums.length >= 2) {
      weight = unusedNums[0];
      reps = Math.round(unusedNums[1]);
    } else if (unusedNums.length === 1) {
      if (isBWExercise) {
        weight = 0;
        reps = Math.round(unusedNums[0]);
        explicitBodyweight = true;
      } else {
        reps = Math.round(unusedNums[0]);
      }
    }
  } else if (weight === null && reps !== null && unusedNums.length >= 1) {
    weight = unusedNums[0];
  } else if (reps === null && weight !== null && unusedNums.length >= 1) {
    reps = Math.round(unusedNums[0]);
  }

  // Apply bodyweight default when no weight was mentioned for bodyweight exercise
  let isBodyweight = explicitBodyweight;
  if (isBWExercise && weight === null && reps !== null) {
    weight = 0;
    isBodyweight = true;
  }
  if (weight === 0) {
    isBodyweight = true;
  }

  // Sanity guardrails
  if (reps !== null && (reps <= 0 || reps > 500)) reps = null;
  if (weight !== null && (weight < 0 || weight > 1000)) weight = null;

  // Determine confidence
  let confidence: 'high' | 'medium' | 'low' = 'low';
  let reason = '';

  if (matchedExercise && exerciseScore >= 68 && reps !== null && weight !== null) {
    confidence = 'high';
    reason = 'Matched exercise, weight, and reps clearly!';
  } else if (matchedExercise && reps !== null && weight !== null) {
    confidence = 'medium';
    reason = 'Matched exercise with slight ambiguity — please confirm.';
  } else if (!matchedExercise) {
    confidence = 'low';
    reason = 'Could not confidently identify the exercise. Please pick it below.';
  } else if (reps === null) {
    confidence = 'low';
    reason = 'Rep count was missing. Please confirm your reps.';
  } else if (weight === null) {
    confidence = 'low';
    reason = 'Weight was missing. Please confirm weight or toggle Bodyweight.';
  }

  return {
    rawTranscript,
    normalizedText,
    matchedExercise,
    exerciseScore,
    weight,
    unit,
    reps,
    isBodyweight,
    confidence,
    reason,
  };
}
