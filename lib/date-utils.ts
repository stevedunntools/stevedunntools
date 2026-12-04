/**
 * U.S. Federal Holiday calculations and business day utilities.
 */

/**
 * Adjust a fixed-date holiday for weekend substitution:
 * Saturday → observed on preceding Friday, Sunday → observed on following Monday.
 */
function observedDate(d: Date): Date {
  const day = d.getDay();
  if (day === 6) return new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1);
  if (day === 0) return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
  return d;
}

/** Juneteenth National Independence Day was signed into law on June 17, 2021. */
const JUNETEENTH_FIRST_YEAR = 2021;

/** Get all U.S. federal holidays for a given year */
export function getFederalHolidays(year: number): Date[] {
  const holidays: Date[] = [];

  // New Year's Day — January 1
  holidays.push(observedDate(new Date(year, 0, 1)));

  // MLK Day — Third Monday of January
  holidays.push(nthWeekday(year, 0, 1, 3));

  // Presidents' Day — Third Monday of February
  holidays.push(nthWeekday(year, 1, 1, 3));

  // Memorial Day — Last Monday of May
  holidays.push(lastWeekday(year, 4, 1));

  // Juneteenth — June 19, a federal holiday since 2021
  if (year >= JUNETEENTH_FIRST_YEAR) holidays.push(observedDate(new Date(year, 5, 19)));

  // Independence Day — July 4
  holidays.push(observedDate(new Date(year, 6, 4)));

  // Labor Day — First Monday of September
  holidays.push(nthWeekday(year, 8, 1, 1));

  // Columbus Day — Second Monday of October
  holidays.push(nthWeekday(year, 9, 1, 2));

  // Veterans Day — November 11
  holidays.push(observedDate(new Date(year, 10, 11)));

  // Thanksgiving — Fourth Thursday of November
  holidays.push(nthWeekday(year, 10, 4, 4));

  // Christmas — December 25
  holidays.push(observedDate(new Date(year, 11, 25)));

  return holidays;
}

/** Get the nth occurrence of a weekday in a month (1-indexed) */
function nthWeekday(year: number, month: number, weekday: number, n: number): Date {
  const first = new Date(year, month, 1);
  const dayOfWeek = first.getDay();
  let diff = weekday - dayOfWeek;
  if (diff < 0) diff += 7;
  const day = 1 + diff + (n - 1) * 7;
  return new Date(year, month, day);
}

/** Get the last occurrence of a weekday in a month */
function lastWeekday(year: number, month: number, weekday: number): Date {
  const last = new Date(year, month + 1, 0); // last day of month
  const dayOfWeek = last.getDay();
  let diff = dayOfWeek - weekday;
  if (diff < 0) diff += 7;
  return new Date(year, month, last.getDate() - diff);
}

/**
 * Per-year cache of normalized holiday timestamps, so counting business days
 * across a multi-year span doesn't re-derive the holiday list for every day.
 */
const holidayCache = new Map<number, Set<number>>();

function holidayTimestamps(year: number): Set<number> {
  let set = holidayCache.get(year);
  if (!set) {
    const holidays = getFederalHolidays(year);
    // When next year's New Year's Day falls on a Saturday, it is observed on
    // December 31 of *this* year — include it so late-December checks are right.
    const nextNewYear = observedDate(new Date(year + 1, 0, 1));
    if (nextNewYear.getFullYear() === year) holidays.push(nextNewYear);
    set = new Set(
      holidays.map((h) => new Date(h.getFullYear(), h.getMonth(), h.getDate()).getTime()),
    );
    holidayCache.set(year, set);
  }
  return set;
}

/** Check if a date is a federal holiday */
export function isFederalHoliday(date: Date): boolean {
  const dNorm = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  return holidayTimestamps(date.getFullYear()).has(dNorm);
}

/** Check if a date is a weekend */
export function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

/** Check if a date is a business day */
export function isBusinessDay(date: Date, excludeHolidays: boolean = true): boolean {
  if (isWeekend(date)) return false;
  if (excludeHolidays && isFederalHoliday(date)) return false;
  return true;
}

/**
 * Count business days between two dates (exclusive of start, inclusive of end).
 */
export function countBusinessDays(
  start: Date,
  end: Date,
  excludeHolidays: boolean = true
): number {
  let count = 0;
  const direction = end >= start ? 1 : -1;
  const current = new Date(start);
  current.setDate(current.getDate() + direction);

  while (
    direction > 0 ? current <= end : current >= end
  ) {
    if (isBusinessDay(current, excludeHolidays)) count++;
    current.setDate(current.getDate() + direction);
  }

  return count;
}

/**
 * Add business days to a date. Positive to add, negative to subtract.
 */
export function addBusinessDays(
  start: Date,
  days: number,
  excludeHolidays: boolean = true
): Date {
  const direction = days >= 0 ? 1 : -1;
  let remaining = Math.abs(days);
  const current = new Date(start);

  while (remaining > 0) {
    current.setDate(current.getDate() + direction);
    if (isBusinessDay(current, excludeHolidays)) {
      remaining--;
    }
  }

  return current;
}

/** Month names for dropdowns */
export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Get days in a month */
export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/**
 * Add calendar years and months to a date (pass negative values to subtract),
 * clamping the day to the target month's last day instead of rolling over:
 * Jan 31 + 1 month = Feb 28/29 (not Mar 2/3), Feb 29 + 1 year = Feb 28.
 */
export function addMonthsClamped(start: Date, years: number, months: number): Date {
  const monthIndex = start.getMonth() + months;
  const targetYear = start.getFullYear() + years + Math.floor(monthIndex / 12);
  const targetMonth = ((monthIndex % 12) + 12) % 12;
  const day = Math.min(start.getDate(), daysInMonth(targetYear, targetMonth));
  return new Date(targetYear, targetMonth, day);
}

/** "January 15, 2026" — the one written date format used on screen and in print. */
export function formatLongDate(d: Date): string {
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

/**
 * Two-digit years pivot at 50: "1/1/26" is 2026, "1/1/99" is 1999. Dates in
 * this field are filing dates, incidents and deadlines, so a year more than
 * a few decades ahead is never what was meant.
 */
function expandYear(y: number, digits: number): number {
  if (digits > 2) return y;
  return y < 50 ? 2000 + y : 1900 + y;
}

/** A real calendar date from 1900 on, or null (2/30, 4/31, 2/29 in a common year). */
function validDate(y: number, m: number, d: number): Date | null {
  if (m < 0 || m > 11 || d < 1 || y < 1900 || y > 9999) return null;
  // Reject days the month doesn't have instead of silently clamping — a
  // deadline computed from a date the user never entered is worse than an
  // error message.
  if (d > daysInMonth(y, m)) return null;
  return new Date(y, m, d);
}

function monthFromName(name: string): number {
  const n = name.toLowerCase().replace(/\.$/, "");
  if (n.length < 3) return -1;
  // "sept" is the one common abbreviation that is not a three-letter prefix.
  return MONTHS.findIndex((m) => m.toLowerCase().startsWith(n) || (n === "sept" && m === "September"));
}

/**
 * Parse a typed date. Accepts M/D/YYYY (also with dashes or dots, and a
 * two-digit year), ISO YYYY-MM-DD, and written dates such as "Jan 15, 2026",
 * "January 15 2026" or "15 Jan 2026". Returns null for anything else.
 */
export function parseTextDate(s: string): Date | null {
  const trimmed = s.trim();
  if (!trimmed) return null;

  const iso = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) return validDate(parseInt(iso[1]), parseInt(iso[2]) - 1, parseInt(iso[3]));

  const numeric = trimmed.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{2}|\d{4})$/);
  if (numeric) {
    return validDate(expandYear(parseInt(numeric[3]), numeric[3].length), parseInt(numeric[1]) - 1, parseInt(numeric[2]));
  }

  // "Jan 15, 2026" / "January 15 2026" / "Jan. 15th, 2026"
  const monthFirst = trimmed.match(/^([A-Za-z]+\.?)\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/);
  if (monthFirst) return validDate(parseInt(monthFirst[3]), monthFromName(monthFirst[1]), parseInt(monthFirst[2]));

  // "15 Jan 2026" / "15 January, 2026"
  const dayFirst = trimmed.match(/^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+\.?),?\s+(\d{4})$/);
  if (dayFirst) return validDate(parseInt(dayFirst[3]), monthFromName(dayFirst[2]), parseInt(dayFirst[1]));

  return null;
}
