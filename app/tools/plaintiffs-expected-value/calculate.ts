/** Probability-weighted, time-discounted value of pressing on, net of what it costs. */
export interface ExpectedValueInput {
  damages: number;
  /** Chance of success, e.g. 60. */
  probabilityPct: number;
  yearsToPayment: number;
  /** Annual discount rate, e.g. 4. */
  discountRatePct: number;
  fees: number;
  litigationCosts: number;
  intangibleCosts: number;
}

export function calculateExpectedValue(i: ExpectedValueInput) {
  const probabilityAdjusted = i.damages * (i.probabilityPct / 100);
  const discountFactor = i.yearsToPayment > 0 ? 1 / Math.pow(1 + i.discountRatePct / 100, i.yearsToPayment) : 1;
  const discountedValue = probabilityAdjusted * discountFactor;
  const expectedValue = discountedValue - i.fees - i.litigationCosts - i.intangibleCosts;
  return { probabilityAdjusted, discountFactor, discountedValue, expectedValue };
}

/** Probabilities shown in the "at other probabilities" table. */
export const SENSITIVITY_PCTS = [30, 40, 50, 60, 70];

/** The expected value at each of several chances of success, everything else held. */
export function expectedValueSensitivity(i: ExpectedValueInput, pcts: number[] = SENSITIVITY_PCTS) {
  return pcts.map((pct) => ({ pct, value: calculateExpectedValue({ ...i, probabilityPct: pct }).expectedValue }));
}
