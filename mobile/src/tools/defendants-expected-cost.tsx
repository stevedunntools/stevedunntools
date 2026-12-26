import { calculateExpectedCost, expectedCostSensitivity } from "@web/app/tools/defendants-expected-cost/calculate";
import { parseNumNonNeg, fmtCents } from "@web/lib/format";
import { Row, Separator, TotalRow } from "@/components/breakdown";
import { Card, Field } from "@/components/card";
import { DollarInput } from "@/components/dollar-input";
import { Note } from "@/components/fields";
import { PercentSlider } from "@/components/percent-slider";
import { Results, ToolScreen } from "@/components/tool-screen";
import { clearToolKeys, useToolState } from "@/lib/tool-state";

/** Same inputs, math and breakdown as the website's Defendant's Expected Cost. */
export default function DefendantsExpectedCost() {
  const [damages, setDamages] = useToolState("tool:defendant-ec:damages", "");
  const [damagesProbability, setDamagesProbability] = useToolState("tool:defendant-ec:damagesProbability", 100);
  const [plaintiffFees, setPlaintiffFees] = useToolState("tool:defendant-ec:plaintiffFees", "");
  const [feeProbability, setFeeProbability] = useToolState("tool:defendant-ec:feeProbability", 100);
  const [defendantFees, setDefendantFees] = useToolState("tool:defendant-ec:defendantFees", "");
  const [defendantCosts, setDefendantCosts] = useToolState("tool:defendant-ec:defendantCosts", "");
  const [intangibleCosts, setIntangibleCosts] = useToolState("tool:defendant-ec:intangibleCosts", "");

  function clearAll() {
    setDamages("");
    setDamagesProbability(100);
    setPlaintiffFees("");
    setFeeProbability(100);
    setDefendantFees("");
    setDefendantCosts("");
    setIntangibleCosts("");
    clearToolKeys("tool:defendant-ec:");
  }

  const dmg = parseNumNonNeg(damages);
  const pFees = parseNumNonNeg(plaintiffFees);
  const dFees = parseNumNonNeg(defendantFees);
  const dCosts = parseNumNonNeg(defendantCosts);
  const intang = parseNumNonNeg(intangibleCosts);
  const input = {
    damages: dmg,
    damagesProbabilityPct: damagesProbability,
    plaintiffFees: pFees,
    feeProbabilityPct: feeProbability,
    defendantFees: dFees,
    defendantCosts: dCosts,
    intangibleCosts: intang,
  };
  const { expectedDamages, expectedFeeExposure, totalExpectedCost } = calculateExpectedCost(input);
  const sensitivity = expectedCostSensitivity(input);

  const hasAny =
    damages !== "" || plaintiffFees !== "" || defendantFees !== "" || defendantCosts !== "" || intangibleCosts !== "";
  const dash = "—";

  return (
    <ToolScreen
      slug="defendants-expected-cost"
      resultLabel="Expected cost"
      resultValue={hasAny ? fmtCents(totalExpectedCost) : dash}
      onClearAll={hasAny ? clearAll : undefined}
    >
      <Card title="Plaintiff's Damages">
        <Field label="Damages amount">
          <DollarInput label="Damages amount" value={damages} onChange={setDamages} placeholder="e.g. 250,000" />
        </Field>
        <PercentSlider
          label="Probability of plaintiff prevailing on damages"
          value={damagesProbability}
          onChange={setDamagesProbability}
          hint="Probability of plaintiff prevailing on damages"
        />
      </Card>

      <Card title="Plaintiff's Costs & Attorneys' Fees (if recoverable)">
        <Field label="Plaintiff's fees & costs">
          <DollarInput label="Plaintiff's fees & costs" value={plaintiffFees} onChange={setPlaintiffFees} placeholder="e.g. 75,000" />
        </Field>
        <PercentSlider
          label="Probability of fee shifting"
          value={feeProbability}
          onChange={setFeeProbability}
          hint="Probability of fee shifting — use the same percentage as above if fee shifting is presumed"
        />
      </Card>

      <Card title="Defendant's Costs">
        <Field label="Defendant's attorneys fees">
          <DollarInput label="Defendant's attorneys fees" value={defendantFees} onChange={setDefendantFees} placeholder="e.g. 100,000" />
        </Field>
        <Field label="Defendant's litigation costs">
          <DollarInput label="Defendant's litigation costs" value={defendantCosts} onChange={setDefendantCosts} placeholder="e.g. 25,000" />
        </Field>
        <Field label="Intangible costs">
          <DollarInput label="Intangible costs" value={intangibleCosts} onChange={setIntangibleCosts} placeholder="e.g. 10,000" />
        </Field>
      </Card>

      <Results>
      <Card title="Breakdown" compact>
        <Row label="Plaintiff's damages" value={hasAny ? dmg : dash} />
        <Row label="Probability" value={hasAny ? `${damagesProbability}%` : dash} />
        <Row label="Expected damages" value={hasAny ? expectedDamages : dash} bold />
        <Separator />
        <Row label="Plaintiff's fees & costs" value={hasAny ? pFees : dash} />
        <Row label="Fee shifting probability" value={hasAny ? `${feeProbability}%` : dash} />
        <Row label="Expected fee exposure" value={hasAny ? expectedFeeExposure : dash} bold />
        <Separator />
        <Row label="Defendant's attorneys fees" value={hasAny ? dFees : dash} />
        <Row label="Defendant's litigation costs" value={hasAny ? dCosts : dash} />
        <Row label="Intangible costs" value={hasAny ? intang : dash} />
        <Separator />
        <TotalRow label="Total expected cost" value={hasAny ? fmtCents(totalExpectedCost) : dash} />
      </Card>

      <Card title="At Other Probabilities" compact>
        {sensitivity.map((row) => (
          <Row key={row.pct} label={`${row.pct}%`} value={hasAny ? row.value : dash} bold={row.pct === damagesProbability} />
        ))}
        <Note>
          The total expected cost at other chances that the plaintiff prevails, with every other input unchanged.
        </Note>
      </Card>
      </Results>
    </ToolScreen>
  );
}
