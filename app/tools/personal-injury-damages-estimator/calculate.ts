/** Personal injury estimate: economic losses plus a multiple of medicals, less the plaintiff's share of fault. */
export interface PersonalInjuryInput {
  medicalToDate: number;
  futureMedical: number;
  lostEarningsToDate: number;
  futureLostEarnings: number;
  propertyDamage: number;
  /** Non-economic multiple of medical expenses, 1–5. */
  multiplier: number;
  /** Apply the multiple to past medicals only. */
  pastOnlyBase: boolean;
  /** Plaintiff's comparative fault, e.g. 20. */
  faultPct: number;
  /** Annual discount rate for future items, e.g. 3; 0 or omitted means no discount. */
  discountRatePct?: number;
  /** Years over which the future medical costs and lost earnings are incurred. */
  futureYears?: number;
}

/**
 * Present value of $1 spread evenly over `years` (paid at the end of each
 * year) at `ratePct`: the level-annuity factor divided by the number of
 * years. 1 when there is nothing to discount.
 */
export function presentValueFactor(ratePct: number, years: number): number {
  if (!(ratePct > 0) || !(years > 0)) return 1;
  const r = ratePct / 100;
  return (1 - Math.pow(1 + r, -years)) / (r * years);
}

export const MULTIPLIER_MIN = 1;
export const MULTIPLIER_MAX = 5;

export function calculatePersonalInjury(i: PersonalInjuryInput) {
  const totalMedical = i.medicalToDate + i.futureMedical;
  const multiplierBase = i.pastOnlyBase ? i.medicalToDate : totalMedical;
  // Future medical costs and lost earnings are reduced to present value when
  // a rate and horizon are given. The non-economic multiple still applies to
  // the medical expenses as entered.
  const futureItems = i.futureMedical + i.futureLostEarnings;
  const presentValueDiscount =
    Math.round(futureItems * (1 - presentValueFactor(i.discountRatePct ?? 0, i.futureYears ?? 0)) * 100) / 100;
  const economic = totalMedical + i.lostEarningsToDate + i.futureLostEarnings + i.propertyDamage - presentValueDiscount;
  /** Total at a given multiple, after the comparative-fault reduction (rounded to cents). */
  const totalAt = (m: number) => {
    const gross = economic + multiplierBase * m;
    return gross - Math.round(gross * i.faultPct) / 100;
  };
  const painAndSuffering = multiplierBase * i.multiplier;
  const grossTotal = economic + painAndSuffering;
  const faultReduction = Math.round(grossTotal * i.faultPct) / 100;
  const total = grossTotal - faultReduction;
  const rangeLowMult = Math.max(MULTIPLIER_MIN, i.multiplier - 1);
  const rangeHighMult = Math.min(MULTIPLIER_MAX, i.multiplier + 1);
  return {
    presentValueDiscount, totalMedical, multiplierBase, painAndSuffering, grossTotal, faultReduction, total,
    rangeLowMult, rangeHighMult, rangeLow: totalAt(rangeLowMult), rangeHigh: totalAt(rangeHighMult),
    showRange: multiplierBase > 0,
  };
}
