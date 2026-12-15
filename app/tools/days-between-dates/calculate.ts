import { addMonthsClamped } from "../../../lib/date-utils";

const MS_PER_DAY = 1000 * 60 * 60 * 24;

/** A date at local noon, so daylight-saving changes cannot shift a day count. */
function atNoon(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
}

export interface Duration {
  totalDays: number;
  /** Years + months + days breakdown. */
  years: number;
  months: number;
  days: number;
  /** Months + days breakdown (the days part equals `days`). */
  totalMonths: number;
  monthsDays: number;
  /** Weeks + days breakdown. */
  weeks: number;
  weeksDays: number;
}

/**
 * The time between two dates, in either order, expressed four ways. With
 * `includeEndDay` the end date itself is counted (one more day).
 */
export function daysBetween(startDate: Date, endDate: Date, includeEndDay: boolean = false): Duration {
  const [earlier, later] = startDate <= endDate ? [startDate, endDate] : [endDate, startDate];

  let totalDays = Math.round((atNoon(later).getTime() - atNoon(earlier).getTime()) / MS_PER_DAY);
  if (includeEndDay) totalDays += 1;

  // Counting the end day inclusively is the same as measuring the exclusive
  // span to the day after the end date; computing it that way keeps
  // month-length borrowing consistent.
  const breakdownEnd = includeEndDay
    ? new Date(later.getFullYear(), later.getMonth(), later.getDate() + 1)
    : later;

  // Whole months = the most that can be added to the start (day-of-month
  // clamped, as calendars do) without passing the end; days = what's left.
  // Borrowing a month's length instead can go negative (Jan 31 to Mar 1).
  let wholeMonths =
    (breakdownEnd.getFullYear() - earlier.getFullYear()) * 12 + (breakdownEnd.getMonth() - earlier.getMonth());
  while (wholeMonths > 0 && addMonthsClamped(earlier, 0, wholeMonths) > breakdownEnd) wholeMonths -= 1;
  const anchor = addMonthsClamped(earlier, 0, wholeMonths);
  const days = Math.round((atNoon(breakdownEnd).getTime() - atNoon(anchor).getTime()) / MS_PER_DAY);

  return {
    totalDays,
    years: Math.floor(wholeMonths / 12),
    months: wholeMonths % 12,
    days,
    totalMonths: wholeMonths,
    monthsDays: days,
    weeks: Math.floor(totalDays / 7),
    weeksDays: totalDays % 7,
  };
}

/** "2 years, 1 month, 3 days": zero parts dropped, singular where it applies. */
export function formatDuration(parts: { value: number; label: string }[]): string {
  const nonZero = parts.filter((p) => p.value > 0);
  if (nonZero.length === 0) return "0 days";
  return nonZero.map((p) => `${p.value} ${p.value === 1 ? p.label.replace(/s$/, "") : p.label}`).join(", ");
}
