export function getTodayStr(): string {
  return formatDateLocal(new Date());
}

export function getYesterdayStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return formatDateLocal(d);
}

export function formatDateLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatFriendlyDate(dateStr: string): string {
  const today = getTodayStr();
  if (dateStr === today) return 'Today';
  if (dateStr === getYesterdayStr()) return 'Yesterday';
  const d = parseLocalDate(dateStr);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: d.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  });
}

/** e.g. "Tuesday, 29 Dec 2026" */
export function formatWeekdayDateLong(dateStr: string): string {
  const d = parseLocalDate(dateStr);
  const weekday = d.toLocaleDateString('en-IN', { weekday: 'long' });
  const dayPart = d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return `${weekday}, ${dayPart}`;
}

/** e.g. "Tue, 29 Dec" (adds year if from a previous/different year) */
export function formatWeekdayDateShort(dateStr: string): string {
  const d = parseLocalDate(dateStr);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  const weekday = d.toLocaleDateString('en-IN', { weekday: 'short' });
  const dayPart = d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: sameYear ? undefined : 'numeric',
  });
  return `${weekday}, ${dayPart}`;
}

/** e.g. "Tuesday, 29 Dec" (adds year if from a previous/different year) */
export function formatWeekdayDateMedium(dateStr: string): string {
  const d = parseLocalDate(dateStr);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  const weekday = d.toLocaleDateString('en-IN', { weekday: 'long' });
  const dayPart = d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: sameYear ? undefined : 'numeric',
  });
  return `${weekday}, ${dayPart}`;
}

export function formatMonthYear(year: number, monthIndex: number): string {
  return new Date(year, monthIndex, 1).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });
}

export function getCalendarDays(
  year: number,
  monthIndex: number
): Array<{ dateStr: string; day: number; inCurrentMonth: boolean }> {
  const firstDay = new Date(year, monthIndex, 1);
  const startWeekday = firstDay.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const prevMonthDays = new Date(year, monthIndex, 0).getDate();

  const cells: Array<{ dateStr: string; day: number; inCurrentMonth: boolean }> = [];

  for (let i = startWeekday - 1; i >= 0; i--) {
    const day = prevMonthDays - i;
    const d = new Date(year, monthIndex - 1, day);
    cells.push({ dateStr: formatDateLocal(d), day, inCurrentMonth: false });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, monthIndex, day);
    cells.push({ dateStr: formatDateLocal(d), day, inCurrentMonth: true });
  }

  const remainder = cells.length % 7;
  if (remainder !== 0) {
    const needed = 7 - remainder;
    for (let day = 1; day <= needed; day++) {
      const d = new Date(year, monthIndex + 1, day);
      cells.push({ dateStr: formatDateLocal(d), day, inCurrentMonth: false });
    }
  }

  return cells;
}

export function daysSince(isoString: string | null | undefined): number | null {
  if (!isoString) return null;
  const ms = Date.now() - new Date(isoString).getTime();
  if (!Number.isFinite(ms)) return null;
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
