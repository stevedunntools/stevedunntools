import { Pressable, StyleSheet, Text, View } from "react-native";
import { Trash2 } from "lucide-react-native";
import {
  calculateEmploymentDamages,
  type LiquidatedType,
} from "@web/app/tools/employment-damages-estimator/calculate";
import { parseNumNonNeg, fmtCents } from "@web/lib/format";
import { makeId } from "@web/lib/id";
import { Row, Separator, TotalRow } from "@/components/breakdown";
import { Card, Field } from "@/components/card";
import { DollarInput } from "@/components/dollar-input";
import { ChoiceGroup, Note, NumberInput, SwitchRow } from "@/components/fields";
import { Results, ToolScreen } from "@/components/tool-screen";
import { clearToolKeys, useToolState } from "@/lib/tool-state";
import { useTheme } from "@/theme";

const LIQUIDATED_OPTIONS: { value: LiquidatedType; label: string }[] = [
  { value: "none", label: "None" },
  { value: "2x-wages", label: "2× net back pay compensation (FLSA / ADEA / EPA)" },
  { value: "2x-wages-benefits", label: "2× net back pay compensation + benefits (FMLA)" },
  { value: "3x-wages", label: "3× net back pay compensation (state statutes)" },
];

interface MitigationJob {
  id: string;
  months: string;
  monthlyComp: string;
  monthlyBenefits: string;
  current: boolean;
}

const emptyJob = (): MitigationJob => ({ id: makeId(), months: "", monthlyComp: "", monthlyBenefits: "", current: false });

/** Same inputs, math and breakdown as the website's Employment Damages Estimator. */
export default function EmploymentDamagesEstimator() {
  const { colors } = useTheme();
  const [monthlyComp, setMonthlyComp] = useToolState("tool:emp-damages:monthlyComp", "");
  const [monthlyBenefits, setMonthlyBenefits] = useToolState("tool:emp-damages:monthlyBenefits", "");
  const [monthsSinceTermination, setMonthsSinceTermination] = useToolState("tool:emp-damages:monthsSinceTermination", "");
  const [frontPayMonths, setFrontPayMonths] = useToolState("tool:emp-damages:frontPayMonths", "");
  const [jobs, setJobs] = useToolState<MitigationJob[]>("tool:emp-damages:jobs", [emptyJob()]);
  const [compensatory, setCompensatory] = useToolState("tool:emp-damages:compensatory", "");
  const [liquidatedType, setLiquidatedType] = useToolState<LiquidatedType>("tool:emp-damages:liquidatedType", "none");
  const [punitive, setPunitive] = useToolState("tool:emp-damages:punitive", "");
  const [otherDamages, setOtherDamages] = useToolState("tool:emp-damages:otherDamages", "");

  function updateJob(id: string, change: Partial<MitigationJob>) {
    // Only one job can be the current one: the front-pay offset uses a single current job.
    if (change.current === true) {
      setJobs(jobs.map((j) => ({ ...j, current: j.id === id })));
      return;
    }
    setJobs(jobs.map((j) => (j.id === id ? { ...j, ...change } : j)));
  }

  function clearAll() {
    setMonthlyComp("");
    setMonthlyBenefits("");
    setMonthsSinceTermination("");
    setFrontPayMonths("");
    setJobs([emptyJob()]);
    setCompensatory("");
    setLiquidatedType("none");
    setPunitive("");
    setOtherDamages("");
    clearToolKeys("tool:emp-damages:");
  }

  const compDamages = parseNumNonNeg(compensatory);
  const pun = parseNumNonNeg(punitive);
  const other = parseNumNonNeg(otherDamages);
  const r = calculateEmploymentDamages({
    monthlyComp: parseNumNonNeg(monthlyComp),
    monthlyBenefits: parseNumNonNeg(monthlyBenefits),
    monthsSinceTermination: parseNumNonNeg(monthsSinceTermination),
    jobs: jobs.map((j) => ({
      months: parseNumNonNeg(j.months),
      monthlyComp: parseNumNonNeg(j.monthlyComp),
      monthlyBenefits: parseNumNonNeg(j.monthlyBenefits),
      current: j.current,
    })),
    frontPayMonths: parseNumNonNeg(frontPayMonths),
    compensatory: compDamages,
    liquidatedType,
    punitive: pun,
    otherDamages: other,
  });

  const hasAny =
    monthlyComp !== "" ||
    monthlyBenefits !== "" ||
    monthsSinceTermination !== "" ||
    frontPayMonths !== "" ||
    jobs.some((j) => j.months !== "" || j.monthlyComp !== "" || j.monthlyBenefits !== "" || j.current) ||
    jobs.length > 1 ||
    liquidatedType !== "none" ||
    compensatory !== "" ||
    punitive !== "" ||
    otherDamages !== "";
  const dash = "—";

  return (
    <ToolScreen
      slug="employment-damages-estimator"
      resultLabel="Total damages"
      resultValue={hasAny ? fmtCents(r.grossTotal) : dash}
      onClearAll={hasAny ? clearAll : undefined}
    >
      <Card title="Back Pay">
        <Field label="Monthly compensation at termination">
          <DollarInput label="Monthly compensation at termination" value={monthlyComp} onChange={setMonthlyComp} placeholder="e.g. 7,000" />
        </Field>
        <Field label="Monthly benefits value">
          <DollarInput label="Monthly benefits value" value={monthlyBenefits} onChange={setMonthlyBenefits} placeholder="e.g. 1,500" />
        </Field>
        <Field label="Months since termination">
          <NumberInput label="Months since termination" value={monthsSinceTermination} onChange={setMonthsSinceTermination} placeholder="e.g. 12" />
        </Field>
      </Card>

      <Card title="Mitigation">
        {jobs.map((job, idx) => {
          const n = idx + 1;
          return (
            <View key={job.id} style={[styles.job, idx > 0 && { borderTopColor: colors.border, ...styles.jobDivider }]}>
              <View style={styles.jobHeader}>
                <Text style={[styles.jobTitle, { color: colors.text }]}>Job {n}</Text>
                {jobs.length > 1 ? (
                  <Pressable
                    onPress={() => setJobs(jobs.filter((j) => j.id !== job.id))}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove job ${n}`}
                    hitSlop={12}
                  >
                    <Trash2 size={20} color={colors.muted} />
                  </Pressable>
                ) : null}
              </View>
              <Field label="Months employed">
                <NumberInput label={`Job ${n} months employed`} value={job.months} onChange={(v) => updateJob(job.id, { months: v })} placeholder="e.g. 6" />
              </Field>
              <Field label="Monthly compensation">
                <DollarInput label={`Job ${n} monthly compensation`} value={job.monthlyComp} onChange={(v) => updateJob(job.id, { monthlyComp: v })} placeholder="e.g. 5,000" />
              </Field>
              <Field label="Monthly benefits (optional)">
                <DollarInput label={`Job ${n} monthly benefits`} value={job.monthlyBenefits} onChange={(v) => updateJob(job.id, { monthlyBenefits: v })} placeholder="e.g. 800" />
              </Field>
              <SwitchRow label="Currently employed" value={job.current} onChange={(v) => updateJob(job.id, { current: v })} />
            </View>
          );
        })}
        <Pressable
          onPress={() => setJobs([...jobs, emptyJob()])}
          accessibilityRole="button"
          style={({ pressed }) => [styles.add, { borderColor: colors.border, backgroundColor: pressed ? colors.border : colors.field }]}
        >
          <Text style={[styles.addText, { color: colors.text }]}>Add Job</Text>
        </Pressable>
      </Card>

      <Card title="Front Pay">
        <Field label="Months of front pay">
          <NumberInput label="Months of front pay" value={frontPayMonths} onChange={setFrontPayMonths} placeholder="e.g. 6" />
        </Field>
        <Note>Offset by current compensation if applicable</Note>
      </Card>

      <Card title="Additional Damages">
        <Field label="Compensatory damages (emotional distress)">
          <DollarInput label="Compensatory damages (emotional distress)" value={compensatory} onChange={setCompensatory} placeholder="e.g. 50,000" />
        </Field>
        <Field label="Liquidated damages">
          <ChoiceGroup label="Liquidated damages" value={liquidatedType} onChange={setLiquidatedType} options={LIQUIDATED_OPTIONS} stacked />
        </Field>
        <Field label="Punitive damages">
          <DollarInput label="Punitive damages" value={punitive} onChange={setPunitive} placeholder="e.g. 0" />
        </Field>
        <Field label="Other damages">
          <DollarInput label="Other damages" value={otherDamages} onChange={setOtherDamages} placeholder="e.g. 0" />
        </Field>
      </Card>

      <Results>
      <Card title="Breakdown" compact>
        <Row label="Back pay (compensation)" value={hasAny ? r.backPayComp : dash} />
        <Row label="Back pay (benefits)" value={hasAny ? r.backPayBenefits : dash} />
        <Row label="Gross back pay" value={hasAny ? r.backPay : dash} bold />
        <Row label="Less: mitigation" value={hasAny ? r.totalMitigation : dash} negative />
        <Row label="Net back pay" value={hasAny ? r.netBackPay : dash} bold />
        {r.totalMitigation > r.backPay && r.backPay > 0 ? (
          <Note>
            Mitigation exceeds gross back pay; net back pay is floored at $0 and the excess does not offset other
            damages.
          </Note>
        ) : null}
        <Separator />
        <Row label="Front pay" value={hasAny ? r.frontPay : dash} />
        <Separator />
        <Row label="Compensatory damages" value={hasAny ? compDamages : dash} />
        <Row label="Liquidated damages" value={hasAny ? r.liquidated : dash} />
        <Row label="Punitive damages" value={hasAny ? pun : dash} />
        <Row label="Other damages" value={hasAny ? other : dash} />
        <Separator />
        <TotalRow label="Estimated total damages" value={hasAny ? fmtCents(r.grossTotal) : dash} />
      </Card>
      </Results>
    </ToolScreen>
  );
}

const styles = StyleSheet.create({
  job: { gap: 12 },
  jobDivider: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 14 },
  jobHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  jobTitle: { fontSize: 15, fontWeight: "600" },
  add: { borderWidth: 1, borderRadius: 10, minHeight: 46, alignItems: "center", justifyContent: "center" },
  addText: { fontSize: 15, fontWeight: "500" },
});
