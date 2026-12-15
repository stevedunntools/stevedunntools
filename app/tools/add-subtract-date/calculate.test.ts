import { describe, expect, it } from "vitest";
import { addSubtractDate, parseCount, type AddSubtractInput } from "./calculate";

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day);
const base: Omit<AddSubtractInput, "startDate"> = {
  direction: "add", years: 0, months: 0, weeks: 0, days: 0, businessDays: false, holidayMode: "federal",
};
/** The resulting date as [year, month, day], or the raw result when there is no date. */
function land(i: Partial<AddSubtractInput> & { startDate: Date }) {
  const r = addSubtractDate({ ...base, ...i });
  return r && !r.tooLarge ? [r.date.getFullYear(), r.date.getMonth() + 1, r.date.getDate()] : r;
}

describe("addSubtractDate", () => {
  it("clamps month ends: Jan 31 plus one month is Feb 28", () => {
    expect(land({ startDate: d(2026, 1, 31), months: 1 })).toEqual([2026, 2, 28]);
  });

  it("skips weekends and federal holidays when counting business days", () => {
    // Fri Dec 18, 2026 + 5 business days: Christmas (Fri Dec 25) is skipped.
    expect(land({ startDate: d(2026, 12, 18), days: 5, businessDays: true })).toEqual([2026, 12, 28]);
    expect(land({ startDate: d(2026, 12, 18), days: 5, businessDays: true, holidayMode: "weekends-only" })).toEqual([2026, 12, 25]);
  });

  it("subtracts years, weeks and days", () => {
    const r = addSubtractDate({ ...base, startDate: d(2026, 12, 15), direction: "subtract", years: 1, weeks: 2, days: 3 });
    expect(r && !r.tooLarge && [r.date.getFullYear(), r.date.getMonth() + 1, r.date.getDate(), r.totalCalendarDays]).toEqual([2025, 11, 28, 382]);
  });

  it("returns null with nothing to add and refuses absurd spans", () => {
    expect(addSubtractDate({ ...base, startDate: d(2026, 1, 1) })).toBeNull();
    expect(addSubtractDate({ ...base, startDate: d(2026, 1, 1), years: 200 })).toEqual({ tooLarge: true });
  });
});

describe("parseCount", () => {
  it("treats blanks, junk and negatives as zero", () => {
    expect([parseCount(""), parseCount("abc"), parseCount("-5"), parseCount("12")]).toEqual([0, 0, 0, 12]);
  });
});
