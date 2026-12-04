import { describe, it, expect } from "vitest";
import { convertWage } from "./calculate";

const fullTime = { hoursPerWeek: 40, daysPerWeek: 5 };

// Fixtures are the worked examples from lib/tool-content.ts.
describe("convertWage", () => {
  it("worked example: $84,000 a year is $7,000 a month and $40.38 an hour", () => {
    const r = convertWage({ amount: 84000, period: "annual", ...fullTime });
    expect(r.monthly).toBe(7000);
    expect(r.semimonthly).toBe(3500);
    expect(r.biweekly).toBeCloseTo(3230.77, 2);
    expect(r.weekly).toBeCloseTo(1615.38, 2);
    expect(r.daily).toBeCloseTo(323.08, 2);
    expect(r.hourly).toBeCloseTo(40.38, 2);
  });

  it("worked example: $25 an hour for 30 hours a week is $39,000 a year and $3,250 a month", () => {
    const r = convertWage({ amount: 25, period: "hourly", hoursPerWeek: 30, daysPerWeek: 5 });
    expect(r.annual).toBe(39000);
    expect(r.monthly).toBe(3250);
    expect(r.weekly).toBe(750);
  });

  it("round-trips every period back to the amount entered", () => {
    for (const period of ["hourly", "daily", "weekly", "biweekly", "semimonthly", "monthly", "annual"] as const) {
      expect(convertWage({ amount: 1234.5, period, ...fullTime })[period]).toBeCloseTo(1234.5, 8);
    }
  });

  it("gives no hourly or daily figure without hours or days to divide by", () => {
    const r = convertWage({ amount: 52000, period: "annual", hoursPerWeek: 0, daysPerWeek: 0 });
    expect(r.hourly).toBe(0);
    expect(r.daily).toBe(0);
    expect(r.monthly).toBeCloseTo(4333.33, 2);
  });
});
