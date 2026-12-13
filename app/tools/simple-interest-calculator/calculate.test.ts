import { describe, it, expect } from "vitest";
import { calculateSimpleInterest } from "./calculate";

describe("calculateSimpleInterest", () => {
  it("worked example: $100,000 at 8% for 18 months", () => {
    const r = calculateSimpleInterest(100000, 8, 18, "months");
    expect(r.interest).toBeCloseTo(12000, 6);
    expect(r.total).toBeCloseTo(112000, 6);
  });

  it("worked example: 245 days at 8% on $100,000", () => {
    expect(calculateSimpleInterest(100000, 8, 245, "days").interest).toBeCloseTo(5369.86, 2);
  });

  it("annual compounding: $100,000 at 8% for 2 years is $16,640 of interest", () => {
    expect(calculateSimpleInterest(100000, 8, 2, "years", true).interest).toBeCloseTo(16640, 6);
  });

  it("annual compounding: a part-year earns simple interest on the compounded balance", () => {
    // 18 months: one full year to $108,000, then half a year at 8% on that
    expect(calculateSimpleInterest(100000, 8, 18, "months", true).interest).toBeCloseTo(12320, 6);
  });

  it("annual compounding changes nothing within the first year", () => {
    expect(calculateSimpleInterest(100000, 8, 245, "days", true).interest).toBeCloseTo(5369.86, 2);
  });
});
