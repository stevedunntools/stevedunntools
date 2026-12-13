/** What defending a case is expected to cost, win or lose. */
export interface ExpectedCostInput {
  damages: number;
  damagesProbabilityPct: number;
  plaintiffFees: number;
  feeProbabilityPct: number;
  defendantFees: number;
  defendantCosts: number;
  intangibleCosts: number;
}

export function calculateExpectedCost(i: ExpectedCostInput) {
  const expectedDamages = i.damages * (i.damagesProbabilityPct / 100);
  const expectedFeeExposure = i.plaintiffFees * (i.feeProbabilityPct / 100);
  const totalExpectedCost = expectedDamages + expectedFeeExposure + i.defendantFees + i.defendantCosts + i.intangibleCosts;
  return { expectedDamages, expectedFeeExposure, totalExpectedCost };
}

/** Probabilities shown in the "at other probabilities" table. */
export const SENSITIVITY_PCTS = [30, 40, 50, 60, 70];

/**
 * The total expected cost at each of several chances that the plaintiff
 * prevails, everything else (including the fee-shifting probability) held.
 */
export function expectedCostSensitivity(i: ExpectedCostInput, pcts: number[] = SENSITIVITY_PCTS) {
  return pcts.map((pct) => ({ pct, value: calculateExpectedCost({ ...i, damagesProbabilityPct: pct }).totalExpectedCost }));
}
