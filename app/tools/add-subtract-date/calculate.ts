import { addBusinessDays, addMonthsClamped, countBusinessDays } from "../../../lib/date-utils";

export type Direction = "add" | "subtract";
export type HolidayMode = "federal" | "weekends-only";

export interface AddSubtractInput {
  startDate: Date;
  direction: Direction;
  /** Whole, non-negative amounts; the direction supplies the sign. */
  years: number;
  months: number;
  weeks: number;
  days: number;
  /** Count the days figure in business days. Years, months and weeks stay calendar-based. */
  businessDays: boolean;
  holidayMode: HolidayMode;
}

export type AddSubtractResult =
  | { tooLarge: true }
  | { tooLarge: false; date: Date; totalCalendarDays: number; totalBusinessDays: number };

/** Spans beyond roughly 100 years are refused: the business-day walk goes day by day. */
export const MAX_SPAN_DAYS = 36600;

/**
 * A date moved forward or back by years, months, weeks and days. Returns
 * null when there is nothing to add.
 */
export function addSubtractDate(i: AddSubtractInput): AddSubtractResult | null {
  const yrs = Math.max(0, Math.trunc(i.years) || 0);
  const mos = Math.max(0, Math.trunc(i.months) || 0);
  const wks = Math.max(0, Math.trunc(i.weeks) || 0);
  const dys = Math.max(0, Math.trunc(i.days) || 0);
  if (yrs === 0 && mos === 0 && wks === 0 && dys === 0) return null;
  if (yrs * 366 + mos * 31 + wks * 7 + dys > MAX_SPAN_DAYS) return { tooLarge: true };

  const sign = i.direction === "add" ? 1 : -1;
  const excludeHolidays = i.holidayMode === "federal";

  // Years and months first (calendar-based, clamped so Jan 31 + 1 month
  // lands on Feb 28/29, not Mar 2/3), then weeks, then days.
  let date = addMonthsClamped(i.startDate, sign * yrs, sign * mos);
  date.setDate(date.getDate() + sign * wks * 7);
  if (i.businessDays && dys > 0) {
    date = addBusinessDays(date, sign * dys, excludeHolidays);
  } else {
    date.setDate(date.getDate() + sign * dys);
  }

  // Noon to avoid daylight-saving edge cases.
  const noon = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12).getTime();
  const totalCalendarDays = Math.abs(Math.round((noon(date) - noon(i.startDate)) / (1000 * 60 * 60 * 24)));
  const [from, to] = i.startDate <= date ? [i.startDate, date] : [date, i.startDate];

  return {
    tooLarge: false,
    date,
    totalCalendarDays,
    totalBusinessDays: countBusinessDays(from, to, excludeHolidays),
  };
}

/** Read a typed whole number the way the tool always has: blank or junk is 0, negatives are 0. */
export function parseCount(s: string): number {
  return Math.max(0, parseInt(s) || 0);
}
