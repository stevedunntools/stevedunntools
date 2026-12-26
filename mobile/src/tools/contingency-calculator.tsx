import { calculateContingency } from "@web/app/tools/contingency-calculator/calculate";
import { parseNumNonNeg, fmtCents, fmt } from "@web/lib/format";
import { Row, Separator, TotalRow } from "@/components/breakdown";
import { Card, Field } from "@/components/card";
import { DollarInput } from "@/components/dollar-input";
import { SwitchRow } from "@/components/fields";
import { PercentSlider } from "@/components/percent-slider";
import { Results, ToolScreen } from "@/components/tool-screen";
import { clearToolKeys, useToolState } from "@/lib/tool-state";

/** Same inputs, math and breakdown as the website's Contingency Calculator. */
export default function ContingencyCalculator() {
  const [settlement, setSettlement] = useToolState("tool:contingency:settlement", "");
  const [contingencyPct, setContingencyPct] = useToolState("tool:contingency:contingencyPct", 0);
  const [costs, setCosts] = useToolState("tool:contingency:costs", "");
  const [notCovered, setNotCovered] = useToolState("tool:contingency:notCovered", "");
  const [hasNotCovered, setHasNotCovered] = useToolState("tool:contingency:hasNotCovered", false);

  function clearAll() {
    setSettlement("");
    setContingencyPct(0);
    setCosts("");
    setNotCovered("");
    setHasNotCovered(false);
    clearToolKeys("tool:contingency:");
  }

  const s = parseNumNonNeg(settlement);
  const c = parseNumNonNeg(costs);
  const nc = hasNotCovered ? parseNumNonNeg(notCovered) : 0;
  const { covered, attorneyFee, netToPlaintiff } = calculateContingency({
    settlement: s,
    feePct: contingencyPct,
    costs: c,
    notCovered: nc,
  });

  const hasAny = settlement !== "" || costs !== "" || notCovered !== "" || hasNotCovered;
  const dash = "—";

  return (
    <ToolScreen
      slug="contingency-calculator"
      resultLabel="Net to plaintiff"
      resultValue={hasAny ? fmtCents(netToPlaintiff) : dash}
      onClearAll={hasAny ? clearAll : undefined}
    >
      <Card title="Settlement">
        <Field label="Settlement amount">
          <DollarInput
            label="Settlement amount"
            value={settlement}
            onChange={setSettlement}
            placeholder="e.g. 250,000"
          />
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

      <Results>
      <Card title="Breakdown" compact>
          <Row label="Settlement amount" value={hasAny ? s : dash} />
          <Row
            label={
              nc > 0
                ? `Attorney fee (${contingencyPct}% of ${fmt(covered)})`
                : `Attorney fee (${contingencyPct}%)`
            }
            value={hasAny ? attorneyFee : dash}
            negative
          />
          <Row label="Costs" value={hasAny ? c : dash} negative />
          <Separator />
          <TotalRow label="Net to plaintiff" value={hasAny ? fmtCents(netToPlaintiff) : dash} />
      </Card>
      </Results>
    </ToolScreen>
  );
}
