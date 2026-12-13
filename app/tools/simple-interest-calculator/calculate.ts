export type TimeUnit = "years" | "months" | "days";

/**
 * Interest on a principal; days use a 365-day year. Simple (non-compounding)
 * unless `compoundAnnually` is set, in which case interest is added to the
 * balance at the end of each full year and the final part-year earns simple
 * interest on that balance.
 */
export function calculateSimpleInterest(principal: number, annualRatePct: number, time: number, unit: TimeUnit, compoundAnnually: boolean = false) {
  const timeInYears = unit === "years" ? time : unit === "months" ? time / 12 : time / 365;
  const rate = annualRatePct / 100;
  let interest: number;
  if (compoundAnnually) {
    const fullYears = Math.floor(timeInYears + 1e-9);
    const partYear = Math.max(0, timeInYears - fullYears);
    interest = principal * Math.pow(1 + rate, fullYears) * (1 + rate * partYear) - principal;
  } else {
    interest = principal * rate * timeInYears;
  }
  return { timeInYears, interest, total: principal + interest };
}
