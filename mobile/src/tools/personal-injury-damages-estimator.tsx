import { StyleSheet, Text, View } from "react-native";
import Slider from "@react-native-community/slider";
import {
  calculatePersonalInjury,
  MULTIPLIER_MAX,
  MULTIPLIER_MIN,
} from "@web/app/tools/personal-injury-damages-estimator/calculate";
import { parseNumNonNeg, fmtCents } from "@web/lib/format";
import { Row, Separator, TotalRow } from "@/components/breakdown";
import { Card, Field } from "@/components/card";
import { DollarInput } from "@/components/dollar-input";
import { Note, NumberInput, SwitchRow } from "@/components/fields";
import { PercentSlider } from "@/components/percent-slider";
import { Results, ToolScreen } from "@/components/tool-screen";
import { ReportRows } from "@/lib/report";
import { clearToolKeys, useToolState } from "@/lib/tool-state";
import { useTheme } from "@/theme";

/** Plain-English severity anchor for a multiplier value; the website's wording. */
function severityAnchor(m: number): string {
  if (m <= 1.5) return "minor soft-tissue injuries with full recovery";
  if (m <= 3) return "moderate injuries — fractures, injuries requiring surgery";
  if (m <= 4) return "severe injuries with lasting or partially permanent effects";
  return "permanent or catastrophic injuries";
}

/** Same inputs, math and breakdown as the website's Personal Injury Damages Estimator. */
export default function PersonalInjuryDamagesEstimator() {
  const { colors } = useTheme();
  const [medicalToDate, setMedicalToDate] = useToolState("tool:pi-damages:medicalToDate", "");
  const [futureMedical, setFutureMedical] = useToolState("tool:pi-damages:futureMedical", "");
  const [lostEarningsToDate, setLostEarningsToDate] = useToolState("tool:pi-damages:lostEarningsToDate", "");
  const [futureLostEarnings, setFutureLostEarnings] = useToolState("tool:pi-damages:futureLostEarnings", "");
  const [propertyDamage, setPropertyDamage] = useToolState("tool:pi-damages:propertyDamage", "");
  const [multiplier, setMultiplier] = useToolState("tool:pi-damages:multiplier", 3);
  const [pastOnlyBase, setPastOnlyBase] = useToolState("tool:pi-damages:pastOnlyBase", false);
  const [faultPct, setFaultPct] = useToolState("tool:pi-damages:faultPct", 0);
  const [discountRate, setDiscountRate] = useToolState("tool:pi-damages:discountRate", 0);
  const [futureYears, setFutureYears] = useToolState("tool:pi-damages:futureYears", "");

  function clearAll() {
    setMedicalToDate("");
    setFutureMedical("");
    setLostEarningsToDate("");
    setFutureLostEarnings("");
    setPropertyDamage("");
    setMultiplier(3);
    setPastOnlyBase(false);
    setFaultPct(0);
    setDiscountRate(0);
    setFutureYears("");
    clearToolKeys("tool:pi-damages:");
  }

  const medTo = parseNumNonNeg(medicalToDate);
  const medFuture = parseNumNonNeg(futureMedical);
  const earnTo = parseNumNonNeg(lostEarningsToDate);
  const earnFuture = parseNumNonNeg(futureLostEarnings);
  const prop = parseNumNonNeg(propertyDamage);
  const years = parseNumNonNeg(futureYears);
  const r = calculatePersonalInjury({
    medicalToDate: medTo,
    futureMedical: medFuture,
    lostEarningsToDate: earnTo,
    futureLostEarnings: earnFuture,
    propertyDamage: prop,
    multiplier,
    pastOnlyBase,
    faultPct,
    discountRatePct: discountRate,
    futureYears: years,
  });

  const hasAny =
    medicalToDate !== "" ||
    futureMedical !== "" ||
    lostEarningsToDate !== "" ||
    futureLostEarnings !== "" ||
    propertyDamage !== "" ||
    futureYears !== "" ||
    discountRate !== 0 ||
    pastOnlyBase ||
    faultPct !== 0;
  const dash = "—";

  return (
    <ToolScreen
      slug="personal-injury-damages-estimator"
      resultLabel="Total damages"
      resultValue={hasAny ? fmtCents(r.total) : dash}
      onClearAll={hasAny ? clearAll : undefined}
    >
      <Card title="Medical Expenses">
        <Field label="Medical expenses to date">
          <DollarInput label="Medical expenses to date" value={medicalToDate} onChange={setMedicalToDate} placeholder="e.g. 25,000" />
        </Field>
        <Field label="Future medical expenses">
          <DollarInput label="Future medical expenses" value={futureMedical} onChange={setFutureMedical} placeholder="e.g. 10,000" />
        </Field>
      </Card>

      <Card title="Non-Economic Damages Multiple of Medical Expenses">
        <ReportRows rows={[["Multiple", `${multiplier}× (typical of ${severityAnchor(multiplier)})`]]} />
        <View style={styles.multiplierTop}>
          <Text style={[styles.bound, { color: colors.muted }]}>{MULTIPLIER_MIN}×</Text>
          <Text style={[styles.multiplier, { color: colors.accentText }]}>{multiplier}×</Text>
          <Text style={[styles.bound, { color: colors.muted }]}>{MULTIPLIER_MAX}×</Text>
        </View>
        <Slider
          value={multiplier}
          onValueChange={(v) => setMultiplier(Math.round(v * 2) / 2)}
          minimumValue={MULTIPLIER_MIN}
          maximumValue={MULTIPLIER_MAX}
          step={0.5}
          minimumTrackTintColor={colors.accent}
          maximumTrackTintColor={colors.border}
          thumbTintColor={colors.accent}
          accessibilityLabel="Non-economic damages multiple of medical expenses"
          style={styles.slider}
        />
        <Text style={[styles.anchor, { color: colors.text }]}>
          {multiplier}× is typical of <Text style={styles.anchorStrong}>{severityAnchor(multiplier)}</Text>.
        </Text>
        <Note>
          Clear liability, objectively documented injuries (imaging, surgery), physician-directed treatment, recovery
          over six months, and documented permanency justify the upper end of the range.
        </Note>
        <SwitchRow
          label="Apply multiplier to past medical expenses only"
          description="Large future medical costs (life-care plans) are often treated as economic damages rather than multiplied. Future medicals still count toward the total either way."
          value={pastOnlyBase}
          onChange={setPastOnlyBase}
        />
      </Card>

      <Card title="Lost Earnings">
        <Field label="Lost earnings to date">
          <DollarInput label="Lost earnings to date" value={lostEarningsToDate} onChange={setLostEarningsToDate} placeholder="e.g. 15,000" />
        </Field>
        <Field label="Future lost earnings">
          <DollarInput label="Future lost earnings" value={futureLostEarnings} onChange={setFutureLostEarnings} placeholder="e.g. 20,000" />
        </Field>
      </Card>

      <Card title="Property Damage">
        <Field label="Property damage">
          <DollarInput label="Property damage" value={propertyDamage} onChange={setPropertyDamage} placeholder="e.g. 5,000" />
        </Field>
      </Card>

      <Card title="Plaintiff's Share of Fault">
        <PercentSlider
          label="Plaintiff's share of fault percentage"
          value={faultPct}
          onChange={setFaultPct}
          hint="The estimate is reduced by this percentage. State rules differ: pure comparative states reduce recovery at any fault level, most states bar recovery entirely at 50% or 51%, and a few contributory-negligence states bar it at any fault."
        />
        {faultPct === 50 ? (
          <Note error>
            At exactly 50% fault, about a dozen states bar recovery entirely; most states bar it only at 51% and still
            allow a reduced recovery here. This estimate applies a proportional reduction only.
          </Note>
        ) : null}
        {faultPct > 50 ? (
          <Note error>
            At {faultPct}% fault, most states would bar recovery entirely — this estimate applies a proportional
            reduction only.
          </Note>
        ) : null}
      </Card>

      <Card title="Present Value of Future Items (optional)">
        <Field label="Years the future costs cover">
          <NumberInput label="Years the future costs cover" value={futureYears} onChange={setFutureYears} placeholder="e.g. 10" />
        </Field>
        <PercentSlider
          label="Annual discount rate for future items"
          value={discountRate}
          onChange={setDiscountRate}
          max={10}
          step={0.5}
          allowOverflow
          hint="Annual discount rate. Future medical expenses and future lost earnings are treated as spread evenly over those years and reduced to today's dollars. Leave at 0% for no discount."
        />
      </Card>

      <Results>
      <Card title="Breakdown" compact>
        <Row label="Medical expenses to date" value={hasAny ? medTo : dash} />
        <Row label="Future medical expenses" value={hasAny ? medFuture : dash} />
        <Row label="Total medical expenses" value={hasAny ? r.totalMedical : dash} bold />
        <Separator />
        <Row
          label={`Non-economic damages (${multiplier}× ${pastOnlyBase ? "past medical" : "medical"})`}
          value={hasAny ? r.painAndSuffering : dash}
          bold
        />
        <Separator />
        <Row label="Lost earnings to date" value={hasAny ? earnTo : dash} />
        <Row label="Future lost earnings" value={hasAny ? earnFuture : dash} />
        <Row label="Property damage" value={hasAny ? prop : dash} />
        {r.presentValueDiscount > 0 ? (
          <Row
            label={`Less: present-value discount on future items (${discountRate}%, ${years} ${years === 1 ? "year" : "years"})`}
            value={r.presentValueDiscount}
            negative
          />
        ) : null}
        {faultPct > 0 ? (
          <>
            <Separator />
            <Row label="Gross damages" value={r.grossTotal} bold />
            <Row label={`Less: plaintiff's fault (${faultPct}%)`} value={r.faultReduction} negative />
          </>
        ) : null}
        <Separator />
        <TotalRow label="Estimated total damages" value={hasAny ? fmtCents(r.total) : dash} />
        {r.showRange ? (
          <Note>
            Range at ±1×: {fmtCents(r.rangeLow)} ({r.rangeLowMult}×) – {fmtCents(r.rangeHigh)} ({r.rangeHighMult}×)
          </Note>
        ) : null}
      </Card>
      </Results>
    </ToolScreen>
  );
}

const styles = StyleSheet.create({
  multiplierTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  bound: { fontSize: 14 },
  multiplier: { fontSize: 22, fontWeight: "600" },
  slider: { width: "100%", height: 40 },
  anchor: { fontSize: 15, lineHeight: 21 },
  anchorStrong: { fontWeight: "600" },
});
