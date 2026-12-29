import type { Exercise, WorkoutLog } from '../types/workout';
import { parseLocalDate } from './date';
import { scoreExerciseMatch } from './search';

export interface ParsedMonthFilter {
  monthIndex: number; // 0..11
  year?: number;
  label: string;
}

export interface ParsedProgressQuery {
  raw: string;
  month: ParsedMonthFilter | null;
  weekday: number | null; // 0 = Sun .. 6 = Sat
  weekdayLabel: string | null;
  exerciseQuery: string;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const MONTH_TOKEN_MAP: Record<string, number> = {
  // English full & common abbreviations
  jan: 0, january: 0,
  feb: 1, febr: 1, febry: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, augst: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
  // Hindi Devanagari (both nukta & non-nukta / half-letter variants)
  'जनवरी': 0,
  'फ़रवरी': 1, 'फरवरी': 1,
  'मार्च': 2,
  'अप्रैल': 3,
  'मई': 4,
  'जून': 5,
  'जुलाई': 6,
  'अगस्त': 7,
  'सितंबर': 8, 'सितम्बर': 8,
  'अक्टूबर': 9, 'अक्तूबर': 9,
  'नवंबर': 10, 'नवम्बर': 10,
  'दिसंबर': 11, 'दिसम्बर': 11,
};

const WEEKDAY_TOKEN_MAP: Record<string, number> = {
  sun: 0, sunday: 0, 'रविवार': 0,
  mon: 1, monday: 1, 'सोमवार': 1,
  tue: 2, tues: 2, tuesday: 2, 'मंगलवार': 2,
  wed: 3, wednesday: 3, 'बुधवार': 3,
  thu: 4, thur: 4, thurs: 4, thursday: 4, 'गुरुवार': 4, 'वीरवार': 4,
  fri: 5, friday: 5, 'शुक्रवार': 5,
  sat: 6, saturday: 6, 'शनिवार': 6,
};

function matchMonthToken(token: string): number | null {
  const clean = token.toLowerCase().trim();
  if (!clean) return null;
  if (clean in MONTH_TOKEN_MAP) return MONTH_TOKEN_MAP[clean];

  // Prefix matching for partial typing of English month names (>= 4 letters so "mar" vs "mark" stays safe)
  if (clean.length >= 4 && /^[a-z]+$/.test(clean)) {
    const idx = MONTH_NAMES.findIndex((m) => m.toLowerCase().startsWith(clean));
    if (idx !== -1) return idx;
  }
  return null;
}

export function parseProgressQuery(rawQuery: string): ParsedProgressQuery {
  const raw = rawQuery.trim();
  if (!raw) {
    return { raw: '', month: null, weekday: null, weekdayLabel: null, exerciseQuery: '' };
  }

  let working = raw;
  let month: ParsedMonthFilter | null = null;
  let weekday: number | null = null;
  let weekdayLabel: string | null = null;

  // 1. Check explicit ISO month "YYYY-MM" (e.g. "2026-12" or "2026/12")
  const isoMatch = working.match(/(^|\s)(20\d{2})[-/](0?[1-9]|1[0-2])(?=\s|$)/);
  if (isoMatch) {
    const year = Number(isoMatch[2]);
    const monthIndex = Number(isoMatch[3]) - 1;
    month = { monthIndex, year, label: `${MONTH_NAMES[monthIndex]} ${year}` };
    working = working.replace(isoMatch[0], ' ');
  }

  // 2. Check "MM/YYYY" (e.g. "12/2026")
  if (!month) {
    const myMatch = working.match(/(^|\s)(0?[1-9]|1[0-2])[-/](20\d{2})(?=\s|$)/);
    if (myMatch) {
      const monthIndex = Number(myMatch[2]) - 1;
      const year = Number(myMatch[3]);
      month = { monthIndex, year, label: `${MONTH_NAMES[monthIndex]} ${year}` };
      working = working.replace(myMatch[0], ' ');
    }
  }

  // 3. Tokenize remaining text to extract month name + optional year + weekday
  const tokens = working.split(/\s+/).filter(Boolean);
  const kept: string[] = [];

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const cleanTok = tok.replace(/[.,]/g, '');

    if (!month) {
      const mIdx = matchMonthToken(cleanTok);
      if (mIdx !== null) {
        let explicitYear: number | undefined;
        // Check next token for year
        if (i + 1 < tokens.length && /^20\d{2}$/.test(tokens[i + 1])) {
          explicitYear = Number(tokens[i + 1]);
          i += 1;
        } else if (kept.length > 0 && /^20\d{2}$/.test(kept[kept.length - 1])) {
          explicitYear = Number(kept.pop());
        }
        month = {
          monthIndex: mIdx,
          year: explicitYear,
          label: explicitYear ? `${MONTH_NAMES[mIdx]} ${explicitYear}` : MONTH_NAMES[mIdx],
        };
        continue;
      }
    }

    if (weekday === null) {
      const wIdx = WEEKDAY_TOKEN_MAP[cleanTok.toLowerCase()];
      if (wIdx !== undefined) {
        weekday = wIdx;
        weekdayLabel = WEEKDAY_NAMES[wIdx];
        continue;
      }
    }

    kept.push(tok);
  }

  return {
    raw,
    month,
    weekday,
    weekdayLabel,
    exerciseQuery: kept.join(' ').trim(),
  };
}

export function logMatchesParsedQuery(
  log: WorkoutLog,
  ex: Exercise | undefined,
  parsed: ParsedProgressQuery
): boolean {
  if (!parsed.raw) return true;

  if (parsed.month) {
    const [yStr, mStr] = log.date.split('-');
    const logYear = Number(yStr);
    const logMonthIdx = Number(mStr) - 1;
    if (logMonthIdx !== parsed.month.monthIndex) return false;
    if (parsed.month.year !== undefined && logYear !== parsed.month.year) return false;
  }

  if (parsed.weekday !== null) {
    const d = parseLocalDate(log.date);
    if (d.getDay() !== parsed.weekday) return false;
  }

  if (parsed.exerciseQuery) {
    if (!ex) return false;
    const score = scoreExerciseMatch(parsed.exerciseQuery, ex);
    if (score >= 40) return true;
    // Also allow plain substring matching against date string (e.g. "29 dec")
    const dateReadable = parseLocalDate(log.date)
      .toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
      .toLowerCase();
    return dateReadable.includes(parsed.exerciseQuery.toLowerCase());
  }

  return true;
}
