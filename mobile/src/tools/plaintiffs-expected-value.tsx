import {
  calculateExpectedValue,
  expectedValueSensitivity,
} from "@web/app/tools/plaintiffs-expected-value/calculate";
import { parseNumNonNeg, fmtCents } from "@web/lib/format";
import { Row, Separator, TotalRow } from "@/components/breakdown";
import { Card, Field } from "@/components/card";
import { DollarInput } from "@/components/dollar-input";
import { Note, NumberInput } from "@/components/fields";
import { PercentSlider } from "@/components/percent-slider";
import { ToolLink } from "@/components/tool-link";
import { Results, ToolScreen } from "@/components/tool-screen";
import { clearToolKeys, useToolState } from "@/lib/tool-state";

/** Same inputs, math and breakdown as the website's Plaintiff's Expected Value. */
export default function PlaintiffsExpectedValue() {
  const [damages, setDamages] = useToolState("tool:plaintiff-ev:damages", "");
  const [fees, setFees] = useToolState("tool:plaintiff-ev:fees", "");
  const [litigationCosts, setLitigationCosts] = useToolState("tool:plaintiff-ev:litigationCosts", "");
  const [intangibleCosts, setIntangibleCosts] = useToolState("tool:plaintiff-ev:intangibleCosts", "");
  const [probability, setProbability] = useToolState("tool:plaintiff-ev:probability", 100);
  const [yearsToPayment, setYearsToPayment] = useToolState("tool:plaintiff-ev:yearsToPayment", "");
  const [discountRate, setDiscountRate] = useToolState("tool:plaintiff-ev:discountRate", 4);

  function clearAll() {
    setDamages("");
    setFees("");
    setLitigationCosts("");
    setIntangibleCosts("");
    setProbability(100);
    setYearsToPayment("");
    setDiscountRate(4);
    clearToolKeys("tool:plaintiff-ev:");
  }

  const dmg = parseNumNonNeg(damages);
  const f = parseNumNonNeg(fees);
  const lit = parseNumNonNeg(litigationCosts);
  const intang = parseNumNonNeg(intangibleCosts);
  const years = parseNumNonNeg(yearsToPayment);
  const input = {
    damages: dmg,
    probabilityPct: probability,
    yearsToPayment: years,
    discountRatePct: discountRate,
    fees: f,
    litigationCosts: lit,
    intangibleCosts: intang,
  };
  const { probabilityAdjusted, discountedValue, expectedValue } = calculateExpectedValue(input);
  const sensitivity = expectedValueSensitivity(input);

  const hasAny =
    damages !== "" || fees !== "" || litigationCosts !== "" || intangibleCosts !== "" || yearsToPayment !== "";
  const dash = "—";

  return (
    <ToolScreen
      slug="plaintiffs-expected-value"
      resultLabel="Expected value"
      resultValue={hasAny ? fmtCents(expectedValue) : dash}
      onClearAll={hasAny ? clearAll : undefined}
    >
      <Card title="Damages">
        <Field label="Plaintiff's total damages">
          <DollarInput label="Plaintiff's total damages" value={damages} onChange={setDamages} placeholder="e.g. 250,000" />
        </Field>
      </Card>

      <Card title="Probability of Success">
        <PercentSlider label="Probability of success" value={probability} onChange={setProbability} />
      </Card>

      <Card title="Time Value Discount">
        <Field label="Years to payment">
          <NumberInput label="Years to payment" value={yearsToPayment} onChange={setYearsToPayment} placeholder="e.g. 2" />
        </Field>
        <PercentSlider
          label="Annual discount rate"
          value={discountRate}
          onChange={setDiscountRate}
          max={10}
          allowOverflow
          hint="Annual discount rate"
        />
      </Card>

      <Card title="Fees & Costs">
        <Field label="Attorneys' fees (leave blank if contingency)">
          <DollarInput label="Attorneys' fees (leave blank if contingency)" value={fees} onChange={setFees} placeholder="e.g. 25,000" />
        </Field>
        <Field label="Litigation costs">
          <DollarInput label="Litigation costs" value={litigationCosts} onChange={setLitigationCosts} placeholder="e.g. 10,000" />
        </Field>
        <Field label="Intangible costs">
          <DollarInput label="Intangible costs" value={intangibleCosts} onChange={setIntangibleCosts} placeholder="e.g. 5,000" />
        </Field>
      </Card>

      <Results>
      <Card title="Breakdown" compact>
        <Row label="Total damages" value={hasAny ? dmg : dash} />
        <Row label="Probability of success" value={hasAny ? `${probability}%` : dash} />
        <Row label="Probability-adjusted value" value={hasAny ? probabilityAdjusted : dash} bold />
        <Separator />
        <Row label="Years to payment" value={years > 0 ? `${years}` : dash} />
        <Row label="Annual discount rate" value={hasAny ? `${discountRate}%` : dash} />
        <Row label="Discounted value" value={hasAny ? discountedValue : dash} bold />
        <Separator />
        <Row label="Attorneys fees" value={hasAny ? f : dash} negative />
        <Row label="Litigation costs" value={hasAny ? lit : dash} negative />
        <Row label="Intangible costs" value={hasAny ? intang : dash} negative />
        <Separator />
        <TotalRow label="Expected value" value={hasAny ? fmtCents(expectedValue) : dash} />
        <Note>
          On contingency? Carry this number into the{" "}
          <ToolLink slug="contingency-calculator">Contingency Fee Calculator</ToolLink> to see what the plaintiff nets
          after the fee.
        </Note>
      </Card>

      <Card title="At Other Probabilities" compact>
        {sensitivity.map((row) => (
          <Row key={row.pct} label={`${row.pct}%`} value={hasAny ? row.value : dash} bold={row.pct === probability} />
        ))}
        <Note>The expected value at other chances of success, with every other input unchanged.</Note>
      </Card>
      </Results>
    </ToolScreen>
  );
}
