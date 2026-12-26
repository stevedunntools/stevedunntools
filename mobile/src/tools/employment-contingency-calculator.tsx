import { Text } from "react-native";
import { calculateEmploymentContingency } from "@web/app/tools/employment-contingency-calculator/calculate";
import { commaFmtNum, parseNumNonNeg, fmtCents, fmt } from "@web/lib/format";
import { Row, Separator } from "@/components/breakdown";
import { Card, Field } from "@/components/card";
import { DollarInput } from "@/components/dollar-input";
import { Note, SwitchRow } from "@/components/fields";
import { PercentSlider } from "@/components/percent-slider";
import { ToolLink } from "@/components/tool-link";
import { Results, ToolScreen } from "@/components/tool-screen";
import { clearToolKeys, setToolValue, useToolState } from "@/lib/tool-state";
import { useTheme } from "@/theme";

/** Same inputs, math and breakdown as the website's W-2, 1099, and Attorney Fee Calculator. */
export default function EmploymentContingencyCalculator() {
  const { colors } = useTheme();
  const [settlement, setSettlement] = useToolState("tool:emp-contingency:settlement", "");
  const [contingencyPct, setContingencyPct] = useToolState("tool:emp-contingency:contingencyPct", 0);
  const [costs, setCosts] = useToolState("tool:emp-contingency:costs", "");
  const [wagesPct, setWagesPct] = useToolState("tool:emp-contingency:wagesPct", 50);
  const [notCovered, setNotCovered] = useToolState("tool:emp-contingency:notCovered", "");
  const [hasNotCovered, setHasNotCovered] = useToolState("tool:emp-contingency:hasNotCovered", false);

  function clearAll() {
    setSettlement("");
    setContingencyPct(0);
    setCosts("");
    setWagesPct(50);
    setNotCovered("");
    setHasNotCovered(false);
    clearToolKeys("tool:emp-contingency:");
  }

  const s = parseNumNonNeg(settlement);
  const c = parseNumNonNeg(costs);
  const nc = hasNotCovered ? parseNumNonNeg(notCovered) : 0;
  const { covered, attorneyFee, netToPlaintiff, wages, nonWage } = calculateEmploymentContingency({
    settlement: s,
    feePct: contingencyPct,
    costs: c,
    wagesPct,
    notCovered: nc,
  });

  const hasAny = settlement !== "" || costs !== "" || notCovered !== "" || hasNotCovered;
  const dash = "—";

  // Hand the wage and non-wage amounts to the tax estimator, as the website does.
  function sendToTakeHome() {
    setToolValue("tool:take-home:w2", commaFmtNum(wages));
    setToolValue("tool:take-home:1099", commaFmtNum(nonWage));
  }

  return (
    <ToolScreen
      slug="employment-contingency-calculator"
      resultLabel="Net to plaintiff"
      resultValue={hasAny ? fmtCents(netToPlaintiff) : dash}
      onClearAll={hasAny ? clearAll : undefined}
    >
      <Card title="Settlement">
        <Field label="Settlement amount">
          <DollarInput label="Settlement amount" value={settlement} onChange={setSettlement} placeholder="e.g. 250,000" />
        </Field>
        <SwitchRow
          label="Part of the settlement is not covered by the contingency"
          value={hasNotCovered}
          onChange={setHasNotCovered}
        />
        {hasNotCovered ? (
          <Field label="Amount of settlement not covered by contingency">
            <DollarInput
              label="Amount of settlement not covered by contingency"
              value={notCovered}
              onChange={setNotCovered}
              placeholder="e.g. 100,000"
            />
          </Field>
        ) : null}
      </Card>

      <Card title="Contingency Fee">
        <PercentSlider
          label="Contingency fee percentage"
          value={contingencyPct}
          onChange={setContingencyPct}
          hint="Use slider or type exact percentage (ex. 33.333%)"
        />
      </Card>

      <Card title="Costs">
        <Field label="Litigation costs">
          <DollarInput label="Litigation costs" value={costs} onChange={setCosts} placeholder="e.g. 10,000" />
        </Field>
      </Card>

      <Card title="Allocated to Wages">
        <PercentSlider
          label="Percentage of net recovery allocated to wages"
          value={wagesPct}
          onChange={setWagesPct}
          hint="Percentage of plaintiff's net recovery allocated to wages"
        />
      </Card>

      <Results>
      <Card title="Breakdown" compact>
        <Row label="Settlement amount" value={hasAny ? s : dash} />
        <Row
          label={nc > 0 ? `Attorney fee (${contingencyPct}% of ${fmt(covered)})` : `Attorney fee (${contingencyPct}%)`}
          value={hasAny ? attorneyFee : dash}
          negative
        />
        <Row label="Costs" value={hasAny ? c : dash} negative />
        <Row label="Net to plaintiff" value={hasAny ? netToPlaintiff : dash} bold />
        <Separator />
        <Row label={`Wage portion of plaintiff's net (W-2, ${wagesPct}%)`} value={hasAny ? wages : dash} />
        <Row label={`Non-wage portion of plaintiff's net (1099, ${100 - wagesPct}%)`} value={hasAny ? nonWage : dash} />
        <Note>The allocation splits the plaintiff&apos;s net recovery after attorney fees and costs.</Note>
        {netToPlaintiff > 0 ? (
          <>
            <Text style={{ fontSize: 15, lineHeight: 21, color: colors.text, marginTop: 12 }}>
              <ToolLink slug="take-home-after-taxes" onBeforeOpen={sendToTakeHome}>
                Estimate the take-home after taxes on this split
              </ToolLink>
            </Text>
            <Note>
              Opens the Rough Guess After Taxes Estimator with {fmtCents(wages)} as W-2 wages and {fmtCents(nonWage)} as 1099
              income.
            </Note>
          </>
        ) : null}
      </Card>
      </Results>
    </ToolScreen>
  );
}
