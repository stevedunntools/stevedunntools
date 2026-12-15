import { describe, expect, it } from "vitest";
import { daysBetween, formatDuration } from "./calculate";

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day);

describe("daysBetween", () => {
  it("counts days and breaks the span into months without going negative", () => {
    // Jan 31 + 1 month clamps to Feb 28, leaving 1 day to Mar 1.
    expect(daysBetween(d(2026, 1, 31), d(2026, 3, 1))).toEqual({
      totalDays: 29, years: 0, months: 1, days: 1, totalMonths: 1, monthsDays: 1, weeks: 4, weeksDays: 1,
    });
  });

  it("counts the end day when asked", () => {
    const r = daysBetween(d(2024, 1, 15), d(2026, 12, 15), true);
    expect(r.totalDays).toBe(1066);
    expect([r.years, r.months, r.days]).toEqual([2, 11, 1]);
    expect(r.totalMonths).toBe(35);
  });

  it("gives the same answer whichever date comes first", () => {
    expect(daysBetween(d(2026, 3, 1), d(2026, 1, 31))).toEqual(daysBetween(d(2026, 1, 31), d(2026, 3, 1)));
  });

  it("is zero for the same day", () => {
    expect(daysBetween(d(2026, 6, 1), d(2026, 6, 1)).totalDays).toBe(0);
  });
});

describe("formatDuration", () => {
  it("drops zero parts and uses the singular", () => {
    expect(formatDuration([{ value: 2, label: "years" }, { value: 0, label: "months" }, { value: 1, label: "days" }])).toBe("2 years, 1 day");
    expect(formatDuration([{ value: 0, label: "weeks" }, { value: 0, label: "days" }])).toBe("0 days");
  });
});
