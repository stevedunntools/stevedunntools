import { calculateSimpleInterest, type TimeUnit } from "@web/app/tools/simple-interest-calculator/calculate";
import { parseNumNonNeg, fmtCents } from "@web/lib/format";
import { Row, Separator, TotalRow } from "@/components/breakdown";
import { Card, Field } from "@/components/card";
import { DollarInput } from "@/components/dollar-input";
import { ChoiceGroup, Note, NumberInput, SwitchRow } from "@/components/fields";
import { PercentSlider } from "@/components/percent-slider";
import { Results, ToolScreen } from "@/components/tool-screen";
import { clearToolKeys, useToolState } from "@/lib/tool-state";

const TIME_UNITS: { value: TimeUnit; label: string }[] = [
  { value: "days", label: "Days" },
  { value: "months", label: "Months" },
  { value: "years", label: "Years" },
];

/** Same inputs, math and breakdown as the website's Simple Interest Calculator. */
export default function SimpleInterestCalculator() {
  const [principal, setPrincipal] = useToolState("tool:simple-interest:principal", "");
  const [rate, setRate] = useToolState("tool:simple-interest:rate", 5);
  const [timePeriod, setTimePeriod] = useToolState("tool:simple-interest:timePeriod", "");
  const [timeUnit, setTimeUnit] = useToolState<TimeUnit>("tool:simple-interest:timeUnit", "months");
  const [compound, setCompound] = useToolState("tool:simple-interest:compound", false);

  function clearAll() {
    setPrincipal("");
    setRate(5);
    setTimePeriod("");
    setTimeUnit("months");
    setCompound(false);
    clearToolKeys("tool:simple-interest:");
  }

  const p = parseNumNonNeg(principal);
  const t = parseNumNonNeg(timePeriod);
  const { interest, total } = calculateSimpleInterest(p, rate, t, timeUnit, compound);

  const hasAny = principal !== "" || timePeriod !== "" || compound;
  const dash = "—";

  return (
    <ToolScreen
      slug="simple-interest-calculator"
      resultLabel="Total"
      resultValue={hasAny ? fmtCents(total) : dash}
      onClearAll={hasAny ? clearAll : undefined}
    >
      <Card title="Principal">
        <Field label="Principal amount">
          <DollarInput label="Principal amount" value={principal} onChange={setPrincipal} placeholder="e.g. 100,000" />
        </Field>
      </Card>

      <Card title="Interest Rate">
        <PercentSlider
          label="Annual interest rate"
          value={rate}
          onChange={setRate}
          max={20}
          allowOverflow
          hint="Annual interest rate (type a value for rates above 20%)"
        />
      </Card>

      <Card title="Time Period">
        <Field label="Duration">
          <NumberInput label="Duration" value={timePeriod} onChange={setTimePeriod} placeholder="e.g. 12" />
        </Field>
        <Field label="Unit">
          <ChoiceGroup label="Unit" value={timeUnit} onChange={setTimeUnit} options={TIME_UNITS} />
        </Field>
        <Note>Uses a 365-day year</Note>
        <SwitchRow
          label="Compound annually"
          description="For judgments and contracts that add each year's interest to the balance. Leave off for simple interest."
          value={compound}
          onChange={setCompound}
        />
      </Card>

      <Results>
      <Card title="Breakdown" compact>
        <Row label="Principal" value={hasAny ? p : dash} />
        <Row label="Interest rate" value={hasAny ? `${rate}%` : dash} />
        <Row label="Time period" value={t === 0 ? dash : `${t} ${timeUnit}`} />
        <Separator />
        <Row
          label={compound ? "Interest earned (compounded annually)" : "Interest earned"}
          value={hasAny ? interest : dash}
        />
        <Separator />
        <TotalRow label="Total (principal + interest)" value={hasAny ? fmtCents(total) : dash} />
      </Card>
      </Results>
    </ToolScreen>
  );
}
