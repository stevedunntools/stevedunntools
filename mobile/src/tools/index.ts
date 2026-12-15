import type { ComponentType } from "react";
import AddSubtractDate from "./add-subtract-date";
import BracketGenerator from "./bracket-generator";
import ConvergenceCalculator from "./convergence-calculator";
import ContingencyCalculator from "./contingency-calculator";
import DaysBetweenDates from "./days-between-dates";
import DefendantsExpectedCost from "./defendants-expected-cost";
import EmploymentContingencyCalculator from "./employment-contingency-calculator";
import EmploymentDamagesEstimator from "./employment-damages-estimator";
import NegotiationVisualizer from "./negotiation-visualizer";
import PaymentOverTime from "./payment-over-time";
import PersonalInjuryDamagesEstimator from "./personal-injury-damages-estimator";
import PlaintiffsExpectedValue from "./plaintiffs-expected-value";
import SimpleInterestCalculator from "./simple-interest-calculator";
import TakeHomeAfterTaxes from "./take-home-after-taxes";
import WageSalaryConverter from "./wage-salary-converter";

/**
 * Tools that have a native screen so far, by slug. A tool in the website's
 * list that is missing here shows as "Coming soon" in the app.
 */
export const TOOL_SCREENS: Record<string, ComponentType> = {
  "add-subtract-date": AddSubtractDate,
  "bracket-generator": BracketGenerator,
  "contingency-calculator": ContingencyCalculator,
  "days-between-dates": DaysBetweenDates,
  "defendants-expected-cost": DefendantsExpectedCost,
  "employment-contingency-calculator": EmploymentContingencyCalculator,
  "employment-damages-estimator": EmploymentDamagesEstimator,
  "convergence-calculator": ConvergenceCalculator,
  "negotiation-visualizer": NegotiationVisualizer,
  "payment-over-time": PaymentOverTime,
  "personal-injury-damages-estimator": PersonalInjuryDamagesEstimator,
  "plaintiffs-expected-value": PlaintiffsExpectedValue,
  "simple-interest-calculator": SimpleInterestCalculator,
  "take-home-after-taxes": TakeHomeAfterTaxes,
  "wage-salary-converter": WageSalaryConverter,
};
