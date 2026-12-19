"use client";

import ClearAllButton from "@/components/clear-all-button";
import ToolCard from "@/components/tool-card";
import PrintInputs from "@/components/print-inputs";
import { useSessionState, clearSessionKeys, useHydrated } from "@/lib/use-session-state";
import { parseNumNonNeg, fmtCents } from "@/lib/format";
import { Row, Separator, TotalRow } from "@/components/breakdown-table";
import DollarInput from "@/components/dollar-input";
import ResultsShell from "@/components/results-shell";
import { textFieldClass, selectFieldClass } from "@/lib/field-styles";
import MobileResultBar from "@/components/mobile-result-bar";
import { convertWage, PAY_PERIODS, type PayPeriod } from "./calculate";

const DEFAULT_HOURS = "40";
const DEFAULT_DAYS = "5";

export default function WageSalaryConverterClient() {
  const hydrated = useHydrated();
  const [amount, setAmount] = useSessionState("tool:wage-converter:amount", "");
  const [period, setPeriod] = useSessionState<PayPeriod>("tool:wage-converter:period", "annual");
  const [hoursPerWeek, setHoursPerWeek] = useSessionState("tool:wage-converter:hoursPerWeek", DEFAULT_HOURS);
  const [daysPerWeek, setDaysPerWeek] = useSessionState("tool:wage-converter:daysPerWeek", DEFAULT_DAYS);

  function clearAll() {
    setAmount("");
    setPeriod("annual");
    setHoursPerWeek(DEFAULT_HOURS);
    setDaysPerWeek(DEFAULT_DAYS);
    clearSessionKeys("tool:wage-converter:");
  }

  const hours = parseNumNonNeg(hoursPerWeek);
  const days = parseNumNonNeg(daysPerWeek);
  const pay = convertWage({ amount: parseNumNonNeg(amount), period, hoursPerWeek: hours, daysPerWeek: days });

  const hasAny = amount !== "" || period !== "annual" || hoursPerWeek !== DEFAULT_HOURS || daysPerWeek !== DEFAULT_DAYS;
  const show = hydrated && amount !== "";
  const periodLabel = PAY_PERIODS.find((p) => p.value === period)?.label ?? "";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Inputs */}
      <div className="lg:col-span-3 space-y-6 print:hidden">
        <ToolCard title="Pay" contentClassName="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="wage-converter-amount" className="block text-sm font-medium text-brand-primary mb-1.5">
                Pay amount
              </label>
              <DollarInput
                id="wage-converter-amount"
                value={amount}
                onChange={setAmount}
                placeholder="e.g. 84,000"
              />
            </div>
            <div>
              <label htmlFor="wage-converter-period" className="block text-sm font-medium text-brand-primary mb-1.5">
                Paid
              </label>
              <select
                id="wage-converter-period"
                value={period}
                onChange={(e) => setPeriod(e.target.value as PayPeriod)}
                className={selectFieldClass}
              >
                {PAY_PERIODS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </ToolCard>

        <ToolCard title="Work Schedule" contentClassName="space-y-3">
            <div className="grid grid-cols-2 gap-4 sm:max-w-[calc(66%)]">
              <div>
                <label htmlFor="wage-converter-hours" className="block text-sm font-medium text-brand-primary mb-1.5">
                  Hours per week
                </label>
                <input
                  id="wage-converter-hours"
                  type="text"
                  inputMode="decimal"
                  value={hoursPerWeek}
                  onChange={(e) => setHoursPerWeek(e.target.value)}
                  placeholder="e.g. 40"
                  className={textFieldClass}
                />
              </div>
              <div>
                <label htmlFor="wage-converter-days" className="block text-sm font-medium text-brand-primary mb-1.5">
                  Days per week
                </label>
                <input
                  id="wage-converter-days"
                  type="text"
                  inputMode="decimal"
                  value={daysPerWeek}
                  onChange={(e) => setDaysPerWeek(e.target.value)}
                  placeholder="e.g. 5"
                  className={textFieldClass}
                />
              </div>
            </div>
            <p className="text-xs text-brand-muted">
              Used for the hourly and daily figures. The year is 52 weeks:
              26 two-week pay periods, 24 twice-monthly ones, 12 months.
            </p>
          </ToolCard>

        <ClearAllButton show={hasAny} onClick={clearAll} />
      </div>

      <PrintInputs items={[
        { label: "Pay", value: amount ? `$${amount} ${periodLabel.toLowerCase()}` : "" },
        { label: "Hours per week", value: hoursPerWeek },
        { label: "Days per week", value: daysPerWeek },
      ]} />
      {/* Results */}
      <div className="lg:col-span-2">
        <ResultsShell
          label="Monthly Pay"
          value={show ? fmtCents(pay.monthly) : "—"}
          headlineExtra={
            <p className="mt-2 text-xs text-brand-muted">
              The monthly figure is what the damages estimators ask for.
            </p>
          }
        >
          <ToolCard title="Every Pay Period">
              <table className="w-full text-sm">
                <tbody>
                  <Row label={`Hourly (${hours || 0} hours a week)`} value={show ? pay.hourly : "—"} />
                  <Row label={`Daily (${days || 0} days a week)`} value={show ? pay.daily : "—"} />
                  <Row label="Weekly" value={show ? pay.weekly : "—"} />
                  <Row label="Every two weeks" value={show ? pay.biweekly : "—"} />
                  <Row label="Twice a month" value={show ? pay.semimonthly : "—"} />
                  <Row label="Monthly" value={show ? pay.monthly : "—"} bold />
                  <Separator />
                  <TotalRow label="Annual" value={show ? fmtCents(pay.annual) : "—"} />
                </tbody>
              </table>
            </ToolCard>
        </ResultsShell>
      </div>
      <MobileResultBar label="Monthly pay" value={show ? fmtCents(pay.monthly) : "—"} />
    </div>
  );
}
