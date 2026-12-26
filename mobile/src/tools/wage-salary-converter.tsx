import { convertWage, PAY_PERIODS, type PayPeriod } from "@web/app/tools/wage-salary-converter/calculate";
import { parseNumNonNeg, fmtCents } from "@web/lib/format";
import { Row, Separator, TotalRow } from "@/components/breakdown";
import { Card, Field } from "@/components/card";
import { DollarInput } from "@/components/dollar-input";
import { ChoiceGroup, Note, NumberInput } from "@/components/fields";
import { Results, ToolScreen } from "@/components/tool-screen";
import { clearToolKeys, useToolState } from "@/lib/tool-state";

const DEFAULT_HOURS = "40";
const DEFAULT_DAYS = "5";

/** Same inputs, math and table as the website's Wage and Salary Converter. */
export default function WageSalaryConverter() {
  const [amount, setAmount] = useToolState("tool:wage-converter:amount", "");
  const [period, setPeriod] = useToolState<PayPeriod>("tool:wage-converter:period", "annual");
  const [hoursPerWeek, setHoursPerWeek] = useToolState("tool:wage-converter:hoursPerWeek", DEFAULT_HOURS);
  const [daysPerWeek, setDaysPerWeek] = useToolState("tool:wage-converter:daysPerWeek", DEFAULT_DAYS);

  function clearAll() {
    setAmount("");
    setPeriod("annual");
    setHoursPerWeek(DEFAULT_HOURS);
    setDaysPerWeek(DEFAULT_DAYS);
    clearToolKeys("tool:wage-converter:");
  }

  const hours = parseNumNonNeg(hoursPerWeek);
  const days = parseNumNonNeg(daysPerWeek);
  const pay = convertWage({ amount: parseNumNonNeg(amount), period, hoursPerWeek: hours, daysPerWeek: days });

  const hasAny =
    amount !== "" || period !== "annual" || hoursPerWeek !== DEFAULT_HOURS || daysPerWeek !== DEFAULT_DAYS;
  const show = amount !== "";
  const dash = "—";

  return (
    <ToolScreen
      slug="wage-salary-converter"
      resultLabel="Monthly pay"
      resultValue={show ? fmtCents(pay.monthly) : dash}
      onClearAll={hasAny ? clearAll : undefined}
    >
      <Card title="Pay">
        <Field label="Pay amount">
          <DollarInput label="Pay amount" value={amount} onChange={setAmount} placeholder="e.g. 84,000" />
        </Field>
        <Field label="Paid">
          <ChoiceGroup label="Paid" value={period} onChange={setPeriod} options={PAY_PERIODS} />
        </Field>
      </Card>

      <Card title="Work Schedule">
        <Field label="Hours per week">
          <NumberInput label="Hours per week" value={hoursPerWeek} onChange={setHoursPerWeek} placeholder="e.g. 40" />
        </Field>
        <Field label="Days per week">
          <NumberInput label="Days per week" value={daysPerWeek} onChange={setDaysPerWeek} placeholder="e.g. 5" />
        </Field>
        <Note>
          Used for the hourly and daily figures. The year is 52 weeks: 26 two-week pay periods, 24 twice-monthly ones,
          12 months.
        </Note>
      </Card>

      <Results>
      <Card title="Every Pay Period" compact>
        <Row label={`Hourly (${hours || 0} hours a week)`} value={show ? pay.hourly : dash} />
        <Row label={`Daily (${days || 0} days a week)`} value={show ? pay.daily : dash} />
        <Row label="Weekly" value={show ? pay.weekly : dash} />
        <Row label="Every two weeks" value={show ? pay.biweekly : dash} />
        <Row label="Twice a month" value={show ? pay.semimonthly : dash} />
        <Row label="Monthly" value={show ? pay.monthly : dash} bold />
        <Separator />
        <TotalRow label="Annual" value={show ? fmtCents(pay.annual) : dash} />
        <Note>The monthly figure is what the damages estimators ask for.</Note>
      </Card>
      </Results>
    </ToolScreen>
  );
}
