"use client";

import ClearAllButton from "@/components/clear-all-button";
import ToolCard from "@/components/tool-card";
import { calculateExpectedValue, expectedValueSensitivity } from "./calculate";
import PrintInputs from "@/components/print-inputs";
import Link from "next/link";
import { useSessionState, clearSessionKeys, useHydrated } from "@/lib/use-session-state";
import { parseNumNonNeg, fmtCents } from "@/lib/format";
import { Row, Separator, TotalRow } from "@/components/breakdown-table";
import DollarInput from "@/components/dollar-input";
import PercentSlider from "@/components/percent-slider";
import ResultsShell from "@/components/results-shell";
import { textFieldClass } from "@/lib/field-styles";
import MobileResultBar from "@/components/mobile-result-bar";

export default function PlaintiffsExpectedValueClient() {
  const hydrated = useHydrated();
  const [damages, setDamages] = useSessionState("tool:plaintiff-ev:damages", "");
  const [fees, setFees] = useSessionState("tool:plaintiff-ev:fees", "");
  const [litigationCosts, setLitigationCosts] = useSessionState("tool:plaintiff-ev:litigationCosts", "");
  const [intangibleCosts, setIntangibleCosts] = useSessionState("tool:plaintiff-ev:intangibleCosts", "");
  const [probability, setProbability] = useSessionState("tool:plaintiff-ev:probability", 100);
  const [yearsToPayment, setYearsToPayment] = useSessionState("tool:plaintiff-ev:yearsToPayment", "");
  const [discountRate, setDiscountRate] = useSessionState("tool:plaintiff-ev:discountRate", 4);

  function clearAll() {
    setDamages("");
    setFees("");
    setLitigationCosts("");
    setIntangibleCosts("");
    setProbability(100);
    setYearsToPayment("");
    setDiscountRate(4);
    clearSessionKeys("tool:plaintiff-ev:");
  }

  const dmg = parseNumNonNeg(damages);
  const f = parseNumNonNeg(fees);
  const lit = parseNumNonNeg(litigationCosts);
  const intang = parseNumNonNeg(intangibleCosts);
  const years = parseNumNonNeg(yearsToPayment);

  const { probabilityAdjusted, discountedValue, expectedValue } = calculateExpectedValue({ damages: dmg, probabilityPct: probability, yearsToPayment: years, discountRatePct: discountRate, fees: f, litigationCosts: lit, intangibleCosts: intang });

  const sensitivity = expectedValueSensitivity({ damages: dmg, probabilityPct: probability, yearsToPayment: years, discountRatePct: discountRate, fees: f, litigationCosts: lit, intangibleCosts: intang });

  const hasAny =
    damages !== "" ||
    fees !== "" ||
    litigationCosts !== "" ||
    intangibleCosts !== "" ||
    yearsToPayment !== "";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Inputs */}
      <div className="lg:col-span-3 space-y-6 print:hidden">
        {/* Damages */}
        <ToolCard title="Damages">
            <div className="sm:max-w-[calc(50%-0.5rem)]">
              <label
                htmlFor="plaintiff-ev-damages"
                className="block text-sm font-medium text-brand-primary mb-1.5"
              >
                Plaintiff&apos;s total damages
              </label>
              <DollarInput
                id="plaintiff-ev-damages"
                value={damages}
                onChange={setDamages}
                placeholder="e.g. 250,000"
              />
            </div>
          </ToolCard>

        {/* Probability of Success */}
        <ToolCard title="Probability of Success">
            <PercentSlider
              value={probability}
              onChange={setProbability}
              min={0}
              max={100}
              aria-label="Probability of success"
            />
          </ToolCard>

        {/* Time Value Discount */}
        <ToolCard title="Time Value Discount" contentClassName="space-y-4">
            <div className="sm:max-w-[calc(50%-0.5rem)]">
              <label htmlFor="plaintiffs-expected-value-years-to-payment" className="block text-sm font-medium text-brand-primary mb-1.5">
                  Years to payment
                </label>
              <input
                id="plaintiffs-expected-value-years-to-payment"
                type="text"
                inputMode="decimal"
                value={yearsToPayment}
                onChange={(e) => setYearsToPayment(e.target.value)}
                placeholder="e.g. 2"
                className={textFieldClass}
              />
            </div>

            <PercentSlider
              value={discountRate}
              onChange={setDiscountRate}
              min={0}
              max={10}
              allowOverflow
              label="Annual discount rate"
              aria-label="Annual discount rate"
            />
          </ToolCard>

        {/* Fees & Costs */}
        <ToolCard title="Fees & Costs" contentClassName="space-y-4">
            <div>
              <label
                htmlFor="plaintiff-ev-fees"
                className="block text-sm font-medium text-brand-primary mb-1.5"
              >
                Attorneys&apos; fees (leave blank if contingency)
              </label>
              <DollarInput
                id="plaintiff-ev-fees"
                value={fees}
                onChange={setFees}
                placeholder="e.g. 25,000"
              />
            </div>
            <div>
              <label
                htmlFor="plaintiff-ev-litigation-costs"
                className="block text-sm font-medium text-brand-primary mb-1.5"
              >
                Litigation costs
              </label>
              <DollarInput
                id="plaintiff-ev-litigation-costs"
                value={litigationCosts}
                onChange={setLitigationCosts}
                placeholder="e.g. 10,000"
              />
            </div>
            <div>
              <label
                htmlFor="plaintiff-ev-intangible-costs"
                className="block text-sm font-medium text-brand-primary mb-1.5"
              >
                Intangible costs
              </label>
              <DollarInput
                id="plaintiff-ev-intangible-costs"
                value={intangibleCosts}
                onChange={setIntangibleCosts}
                placeholder="e.g. 5,000"
              />
            </div>
          </ToolCard>

        <ClearAllButton show={hasAny} onClick={clearAll} />
      </div>

      <PrintInputs items={[
        { label: "Potential damages", value: damages ? "$" + damages : "" },
        { label: "Attorney fees", value: fees ? "$" + fees : "" },
        { label: "Litigation costs", value: litigationCosts ? "$" + litigationCosts : "" },
        { label: "Intangible costs", value: intangibleCosts ? "$" + intangibleCosts : "" },
        { label: "Probability of success", value: `${probability}%` },
        { label: "Years to payment", value: yearsToPayment },
        { label: "Discount rate", value: `${discountRate}%` },
      ]} />
      {/* Results */}
      <div className="lg:col-span-2">
        <ResultsShell
          label="Plaintiff&apos;s Expected Value"
          value={hydrated && hasAny ? fmtCents(expectedValue) : "—"}
          headlineExtra={
            <p className="mt-2 text-xs text-brand-muted">
              On contingency? Carry this number into the{" "}
              <Link
                href="/tools/contingency-calculator"
                className="text-brand-accent-text hover:text-brand-accent-hover underline"
              >
                Contingency Fee Calculator
              </Link>{" "}
              to see what the plaintiff nets after the fee.
            </p>
          }
        >
          {/* Breakdown */}
          <ToolCard title="Breakdown">
              <table className="w-full text-sm">
                <tbody>
                  <Row label="Total damages" value={hydrated && hasAny ? dmg : "—"} />
                  <Row label="Probability of success" value={hydrated && hasAny ? `${probability}%` : "—"} />
                  <Row label="Probability-adjusted value" value={hydrated && hasAny ? probabilityAdjusted : "—"} bold />
                  <Separator />
                  <Row label="Years to payment" value={hydrated && years > 0 ? `${years}` : "—"} />
                  <Row label="Annual discount rate" value={hydrated && hasAny ? `${discountRate}%` : "—"} />
                  <Row label="Discounted value" value={hydrated && hasAny ? discountedValue : "—"} bold />
                  <Separator />
                  <Row label="Attorneys fees" value={hydrated && hasAny ? f : "—"} negative />
                  <Row label="Litigation costs" value={hydrated && hasAny ? lit : "—"} negative />
                  <Row label="Intangible costs" value={hydrated && hasAny ? intang : "—"} negative />
                  <Separator />
                  <TotalRow
                    label="Expected value"
                    value={hydrated && hasAny ? fmtCents(expectedValue) : "—"}
                  />
                </tbody>
              </table>
            </ToolCard>

          <ToolCard title="At Other Probabilities">
              <table className="w-full text-sm">
                <tbody>
                  {sensitivity.map((row) => (
                    <Row
                      key={row.pct}
                      label={`${row.pct}%`}
                      value={hydrated && hasAny ? row.value : "—"}
                      bold={row.pct === probability}
                    />
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-xs text-brand-muted">
                The expected value at other chances of success, with every other input unchanged.
              </p>
            </ToolCard>
        </ResultsShell>
      </div>
      <MobileResultBar label="Expected value" value={hydrated && hasAny ? fmtCents(expectedValue) : "—"} />
    </div>
  );
}
