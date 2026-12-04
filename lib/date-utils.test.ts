import { describe, it, expect } from "vitest";
import {
  getFederalHolidays,
  isFederalHoliday,
  isWeekend,
  isBusinessDay,
  countBusinessDays,
  addBusinessDays,
  addMonthsClamped,
  daysInMonth,
  formatLongDate,
  parseTextDate,
} from "./date-utils";

function d(year: number, month: number, day: number) {
  return new Date(year, month, day);
}

describe("getFederalHolidays", () => {
  it("returns 11 federal holidays", () => {
    expect(getFederalHolidays(2026)).toHaveLength(11);
  });

  it("computes floating holidays for 2026", () => {
    const holidays = getFederalHolidays(2026);
    const has = (m: number, day: number) =>
      holidays.some((h) => h.getMonth() === m && h.getDate() === day);
    expect(has(0, 19)).toBe(true); // MLK Day — 3rd Monday of January 2026
    expect(has(4, 25)).toBe(true); // Memorial Day — last Monday of May 2026
    expect(has(10, 26)).toBe(true); // Thanksgiving — 4th Thursday of November 2026
  });

  it("observes a Saturday holiday on the preceding Friday", () => {
    // July 4, 2026 is a Saturday → observed Friday July 3
    const holidays = getFederalHolidays(2026);
    expect(holidays.some((h) => h.getMonth() === 6 && h.getDate() === 3)).toBe(true);
  });

  it("observes a Sunday holiday on the following Monday", () => {
    // July 4, 2027 is a Sunday → observed Monday July 5
    const holidays = getFederalHolidays(2027);
    expect(holidays.some((h) => h.getMonth() === 6 && h.getDate() === 5)).toBe(true);
  });
});

describe("isFederalHoliday", () => {
  it("recognizes a fixed holiday", () => {
    expect(isFederalHoliday(d(2026, 11, 25))).toBe(true); // Christmas 2026
  });

  it("recognizes next year's New Year's observed on Dec 31", () => {
    // Jan 1, 2028 is a Saturday → observed Friday Dec 31, 2027
    expect(isFederalHoliday(d(2027, 11, 31))).toBe(true);
  });

  it("does not flag an ordinary weekday", () => {
    expect(isFederalHoliday(d(2026, 2, 10))).toBe(false); // Tue Mar 10, 2026
  });
});

describe("isWeekend / isBusinessDay", () => {
  it("identifies weekends", () => {
    expect(isWeekend(d(2026, 5, 6))).toBe(true); // Sat June 6, 2026
    expect(isWeekend(d(2026, 5, 8))).toBe(false); // Mon June 8, 2026
  });

  it("treats holidays as non-business days when excluded", () => {
    const christmas = d(2026, 11, 25); // Friday
    expect(isBusinessDay(christmas, true)).toBe(false);
    expect(isBusinessDay(christmas, false)).toBe(true);
  });
});

describe("countBusinessDays", () => {
  it("counts weekdays across a full week", () => {
    // Mon June 8 → Mon June 15, 2026: Tue-Fri + Mon = 5
    expect(countBusinessDays(d(2026, 5, 8), d(2026, 5, 15), false)).toBe(5);
  });

  it("skips holidays when excluded", () => {
    // Thu July 2 → Mon July 6, 2026. July 3 is observed July 4th, 4-5 weekend.
    expect(countBusinessDays(d(2026, 6, 2), d(2026, 6, 6), true)).toBe(1);
    expect(countBusinessDays(d(2026, 6, 2), d(2026, 6, 6), false)).toBe(2);
  });
});

describe("addBusinessDays", () => {
  it("skips weekends", () => {
    // Fri June 5, 2026 + 1 business day = Mon June 8
    const result = addBusinessDays(d(2026, 5, 5), 1, false);
    expect(result.getDate()).toBe(8);
  });

  it("skips observed holidays", () => {
    // Thu July 2, 2026 + 1 business day: skips Fri July 3 (observed), Sat, Sun → Mon July 6
    const result = addBusinessDays(d(2026, 6, 2), 1, true);
    expect(result.getDate()).toBe(6);
  });

  it("subtracts business days with negative input", () => {
    // Mon June 8, 2026 - 1 business day = Fri June 5
    const result = addBusinessDays(d(2026, 5, 8), -1, false);
    expect(result.getDate()).toBe(5);
  });
});

describe("daysInMonth", () => {
  it("handles leap years", () => {
    expect(daysInMonth(2028, 1)).toBe(29);
    expect(daysInMonth(2026, 1)).toBe(28);
  });
});

describe("addMonthsClamped", () => {
  it("adds months without rollover on month-end dates", () => {
    // Jan 31, 2026 + 1 month = Feb 28, 2026 (not Mar 3)
    const result = addMonthsClamped(d(2026, 0, 31), 0, 1);
    expect(result).toEqual(d(2026, 1, 28));
  });

  it("clamps to Feb 29 in leap years", () => {
    const result = addMonthsClamped(d(2028, 0, 31), 0, 1);
    expect(result).toEqual(d(2028, 1, 29));
  });

  it("clamps when adding years across a leap day", () => {
    // Feb 29, 2024 + 1 year = Feb 28, 2025 (not Mar 1)
    const result = addMonthsClamped(d(2024, 1, 29), 1, 0);
    expect(result).toEqual(d(2025, 1, 28));
  });

  it("subtracts months without moving forward", () => {
    // Oct 31 - 1 month = Sep 30 (not Oct 1)
    const result = addMonthsClamped(d(2026, 9, 31), 0, -1);
    expect(result).toEqual(d(2026, 8, 30));
  });

  it("handles month arithmetic across year boundaries", () => {
    expect(addMonthsClamped(d(2026, 11, 15), 0, 2)).toEqual(d(2027, 1, 15));
    expect(addMonthsClamped(d(2026, 0, 15), 0, -2)).toEqual(d(2025, 10, 15));
  });

  it("leaves mid-month dates untouched", () => {
    expect(addMonthsClamped(d(2026, 3, 15), 1, 6)).toEqual(d(2027, 9, 15));
  });
});

describe("Juneteenth", () => {
  it("is a federal holiday from 2021 on, not before", () => {
    expect(getFederalHolidays(2020)).toHaveLength(10);
    expect(getFederalHolidays(2021)).toHaveLength(11);
    expect(isFederalHoliday(d(2020, 5, 19))).toBe(false); // Fri June 19, 2020
    expect(isFederalHoliday(d(2021, 5, 18))).toBe(true); // observed Fri June 18, 2021
    expect(isFederalHoliday(d(2026, 5, 19))).toBe(true);
  });

  it("no longer shortens business-day counts before 2021", () => {
    // Mon June 15 → Mon June 22, 2020: five weekdays, none a holiday
    expect(countBusinessDays(d(2020, 5, 15), d(2020, 5, 22))).toBe(5);
  });
});

describe("formatLongDate", () => {
  it("writes the month out", () => {
    expect(formatLongDate(d(2026, 0, 15))).toBe("January 15, 2026");
  });
});

describe("parseTextDate", () => {
  it("reads M/D/YYYY with slashes, dashes or dots", () => {
    expect(parseTextDate("1/15/2026")).toEqual(d(2026, 0, 15));
    expect(parseTextDate("01-15-2026")).toEqual(d(2026, 0, 15));
    expect(parseTextDate("1.15.2026")).toEqual(d(2026, 0, 15));
  });
  it("pivots two-digit years at 50", () => {
    expect(parseTextDate("1/1/26")).toEqual(d(2026, 0, 1));
    expect(parseTextDate("1/1/49")).toEqual(d(2049, 0, 1));
    expect(parseTextDate("1/1/50")).toEqual(d(1950, 0, 1));
    expect(parseTextDate("1/1/99")).toEqual(d(1999, 0, 1));
  });
  it("reads ISO dates", () => {
    expect(parseTextDate("2026-01-15")).toEqual(d(2026, 0, 15));
    expect(parseTextDate("2026-1-5")).toEqual(d(2026, 0, 5));
  });
  it("reads written dates", () => {
    expect(parseTextDate("Jan 15, 2026")).toEqual(d(2026, 0, 15));
    expect(parseTextDate("January 15 2026")).toEqual(d(2026, 0, 15));
    expect(parseTextDate("Sept. 3, 2026")).toEqual(d(2026, 8, 3));
    expect(parseTextDate("15 Jan 2026")).toEqual(d(2026, 0, 15));
    expect(parseTextDate("March 1st, 2026")).toEqual(d(2026, 2, 1));
  });
  it("rejects dates that do not exist and text that is not a date", () => {
    expect(parseTextDate("2/30/2026")).toBeNull();
    expect(parseTextDate("2/29/2026")).toBeNull();
    expect(parseTextDate("2024-02-30")).toBeNull();
    expect(parseTextDate("13/1/2026")).toBeNull();
    expect(parseTextDate("Ma 5, 2026")).toBeNull();
    expect(parseTextDate("Foo 5, 2026")).toBeNull();
    expect(parseTextDate("1/1/123")).toBeNull();
    expect(parseTextDate("soon")).toBeNull();
    expect(parseTextDate("")).toBeNull();
  });
});
