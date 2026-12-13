import { describe, it, expect } from "vitest";
import { presentValueFactor, calculatePersonalInjury } from "./calculate";

const example = { medicalToDate: 25000, futureMedical: 10000, lostEarningsToDate: 15000, futureLostEarnings: 20000, propertyDamage: 5000, multiplier: 3, pastOnlyBase: false, faultPct: 0 };

describe("calculatePersonalInjury", () => {
  it("worked example: $35,000 medicals at 3× plus $40,000 economic = $180,000; range $145,000–$215,000", () => {
    const r = calculatePersonalInjury(example);
    expect(r.painAndSuffering).toBe(105000);
    expect(r.total).toBe(180000);
    expect(r.rangeLow).toBe(145000);
    expect(r.rangeHigh).toBe(215000);
  });

  it("applies the multiple to past medicals only when asked", () => {
    expect(calculatePersonalInjury({ ...example, pastOnlyBase: true }).painAndSuffering).toBe(75000);
  });

  it("reduces the total by the plaintiff's share of fault, rounded to cents", () => {
    const r = calculatePersonalInjury({ ...example, faultPct: 20 });
    expect(r.faultReduction).toBe(36000);
    expect(r.total).toBe(144000);
  });

  it("clamps the range to the 1×–5× slider", () => {
    expect(calculatePersonalInjury({ ...example, multiplier: 5 }).rangeHighMult).toBe(5);
    expect(calculatePersonalInjury({ ...example, multiplier: 1 }).rangeLowMult).toBe(1);
  });
});

describe("present value of future items", () => {
  it("factor: $1 a year for 10 years at 3% is worth about 85 cents on the dollar", () => {
    expect(presentValueFactor(3, 10)).toBeCloseTo(0.85302, 5);
  });
  it("factor is 1 without a rate or a horizon", () => {
    expect(presentValueFactor(0, 10)).toBe(1);
    expect(presentValueFactor(3, 0)).toBe(1);
  });
  it("reduces only the future medical and future lost earnings", () => {
    const base = calculatePersonalInjury(example);
    const r = calculatePersonalInjury({ ...example, discountRatePct: 3, futureYears: 10 });
    const future = example.futureMedical + example.futureLostEarnings;
    expect(r.presentValueDiscount).toBeCloseTo(future * (1 - presentValueFactor(3, 10)), 2);
    expect(r.painAndSuffering).toBe(base.painAndSuffering);
    expect(r.grossTotal).toBeCloseTo(base.grossTotal - r.presentValueDiscount, 2);
  });
  it("applies no discount by default", () => {
    expect(calculatePersonalInjury(example).presentValueDiscount).toBe(0);
  });
});
