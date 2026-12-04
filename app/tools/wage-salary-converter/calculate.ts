/** Pay periods the converter reads and writes. */
export type PayPeriod = "hourly" | "daily" | "weekly" | "biweekly" | "semimonthly" | "monthly" | "annual";

export const PAY_PERIODS: { value: PayPeriod; label: string }[] = [
  { value: "hourly", label: "Hourly" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "biweekly", label: "Every two weeks" },
  { value: "semimonthly", label: "Twice a month" },
  { value: "monthly", label: "Monthly" },
  { value: "annual", label: "Annual" },
];

export const WEEKS_PER_YEAR = 52;

export interface WageInput {
  amount: number;
  period: PayPeriod;
  /** Hours worked in a week; the usual full-time figure is 40. */
  hoursPerWeek: number;
  /** Days worked in a week; the usual figure is 5. */
  daysPerWeek: number;
}

/**
 * Convert pay for one period into every other period. Everything goes
 * through the annual figure on a 52-week year: 26 biweekly and 24
 * semimonthly pay periods, 12 months. Hourly and daily amounts depend on the
 * hours and days worked each week; the rest do not.
 */
export function convertWage({ amount, period, hoursPerWeek, daysPerWeek }: WageInput): Record<PayPeriod, number> {
  const annual =
    period === "hourly" ? amount * hoursPerWeek * WEEKS_PER_YEAR
    : period === "daily" ? amount * daysPerWeek * WEEKS_PER_YEAR
    : period === "weekly" ? amount * WEEKS_PER_YEAR
    : period === "biweekly" ? amount * (WEEKS_PER_YEAR / 2)
    : period === "semimonthly" ? amount * 24
    : period === "monthly" ? amount * 12
    : amount;
  const weekly = annual / WEEKS_PER_YEAR;
  return {
    hourly: hoursPerWeek > 0 ? weekly / hoursPerWeek : 0,
    daily: daysPerWeek > 0 ? weekly / daysPerWeek : 0,
    weekly,
    biweekly: annual / (WEEKS_PER_YEAR / 2),
    semimonthly: annual / 24,
    monthly: annual / 12,
    annual,
  };
}
