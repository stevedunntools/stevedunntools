import { Fragment } from "react";
import { Linking, StyleSheet, Text, View } from "react-native";
import { calculate, type Income1099Type } from "@web/app/tools/take-home-after-taxes/calculate";
import { STATES, type FilingStatus } from "@web/app/tools/take-home-after-taxes/tax-data";
import { parseNumNonNeg, fmtCents } from "@web/lib/format";
import { Row, Separator, TotalRow } from "@/components/breakdown";
import { Card, Field } from "@/components/card";
import { DollarInput } from "@/components/dollar-input";
import { ChoiceGroup, Note } from "@/components/fields";
import { SelectField } from "@/components/select-field";
import { Results, ToolScreen } from "@/components/tool-screen";
import { ReportNote, ReportRows } from "@/lib/report";
import { clearToolKeys, useToolState } from "@/lib/tool-state";
import { useTheme } from "@/theme";

const FILING_STATUSES: { value: FilingStatus; label: string }[] = [
  { value: "single", label: "Single" },
  { value: "mfj", label: "Married Filing Jointly" },
  { value: "mfs", label: "Married Filing Separately" },
  { value: "hoh", label: "Head of Household" },
];
const INCOME_1099_TYPES: { value: Income1099Type; label: string }[] = [
  { value: "other", label: "Other (no SE tax)" },
  { value: "se", label: "Self-employment (subject to SE tax)" },
];
const STATE_OPTIONS = STATES.map((s) => ({
  value: s.code,
  label: s.hasIncomeTax ? s.name : `${s.name} (no income tax)`,
}));

// The website's source list for the tax figures.
const SOURCES: { text: string; links: { label: string; url: string }[] }[] = [
  {
    text: "Federal brackets, standard deduction, and QBI thresholds:",
    links: [
      {
        label: "IRS Rev. Proc. 2025-32 (2026 inflation adjustments)",
        url: "https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill",
      },
    ],
  },
  {
    text: "Social Security wage base ($184,500) and 2026 COLA:",
    links: [{ label: "SSA 2026 Fact Sheet", url: "https://www.ssa.gov/news/en/cola/factsheets/2026.html" }],
  },
  {
    text: "State income tax brackets, standard deductions, and personal exemptions:",
    links: [
      {
        label: "Tax Foundation, 2026 State Individual Income Tax Rates and Brackets",
        url: "https://taxfoundation.org/data/all/state/state-income-tax-rates-2026/",
      },
    ],
  },
  {
    text: "State payroll programs (SDI / PFL / PFML / FAMLI / TDI): individual state agency sources, including",
    links: [
      { label: "CA EDD", url: "https://edd.ca.gov/" },
      { label: "CO FAMLI", url: "https://famli.colorado.gov/" },
      { label: "CT Paid Leave", url: "https://ctpaidleave.org/" },
      {
        label: "MA PFML",
        url: "https://www.mass.gov/info-details/paid-family-and-medical-leave-employer-contribution-rates-and-calculator",
      },
      { label: "MN Paid Leave", url: "https://paidleave.mn.gov/" },
      { label: "NJ TDI/FLI", url: "https://www.nj.gov/labor/myleavebenefits/" },
      { label: "NY PFL", url: "https://paidfamilyleave.ny.gov/2026" },
      { label: "OR Paid Leave", url: "https://paidleave.oregon.gov/" },
      { label: "RI TDI", url: "https://dlt.ri.gov/individuals/temporary-disability-caregiver-insurance" },
      { label: "WA PFML", url: "https://paidleave.wa.gov/" },
    ],
  },
];

/** A bracket rate as a percentage: "22%", "3.99%". */
function fmtRate(rate: number): string {
  return `${parseFloat((rate * 100).toFixed(2))}%`;
}

/** Same inputs, math and breakdowns as the website's Rough Guess After Taxes Estimator. */
export default function TakeHomeAfterTaxes() {
  const { colors, dark } = useTheme();
  const [filingStatus, setFilingStatus] = useToolState<FilingStatus>("tool:take-home:filingStatus", "single");
  const [stateCode, setStateCode] = useToolState<string>("tool:take-home:state", "NC");
  const [w2, setW2] = useToolState<string>("tool:take-home:w2", "");
  const [income1099, setIncome1099] = useToolState<string>("tool:take-home:1099", "");
  const [income1099Type, setIncome1099Type] = useToolState<Income1099Type>("tool:take-home:1099Type", "other");
  const [pi, setPi] = useToolState<string>("tool:take-home:pi", "");

  function clearAll() {
    setFilingStatus("single");
    setStateCode("NC");
    setW2("");
    setIncome1099("");
    setIncome1099Type("other");
    setPi("");
    clearToolKeys("tool:take-home:");
  }

  const state = STATES.find((s) => s.code === stateCode) ?? STATES.find((s) => s.code === "NC")!;
  const result = calculate({
    filingStatus,
    stateCode: state.code,
    w2Wages: parseNumNonNeg(w2),
    income1099: parseNumNonNeg(income1099),
    income1099Type,
    piIncome: parseNumNonNeg(pi),
  });

  const hasAny = w2 !== "" || income1099 !== "" || pi !== "";
  const hasResults = result.totals.gross > 0;
  const dash = "—";
  // The website's amber disclaimer panel.
  const amber = dark
    ? { bg: "#3A2A0A", border: "#7A5A12", text: "#FCD9A0" }
    : { bg: "#FFFBEB", border: "#FDE68A", text: "#78350F" };

  return (
    <ToolScreen
      slug="take-home-after-taxes"
      resultLabel="Take-home"
      resultValue={hasAny ? fmtCents(result.totals.net) : dash}
      disclaimer={false}
      onClearAll={hasAny ? clearAll : undefined}
    >
      <Card title="Filing Status & State">
        <Field label="Filing status">
          <ChoiceGroup label="Filing status" value={filingStatus} onChange={setFilingStatus} options={FILING_STATUSES} stacked />
        </Field>
        <Field label="State">
          <SelectField label="State" value={state.code} onChange={setStateCode} options={STATE_OPTIONS} />
        </Field>
      </Card>

      <Card title="Income">
        <Field label="W-2 wages">
          <DollarInput label="W-2 wages" value={w2} onChange={setW2} placeholder="e.g. 0" />
          <Note>Employee compensation subject to FICA and federal/state income tax.</Note>
        </Field>
        <Field label="1099 income">
          <DollarInput label="1099 income" value={income1099} onChange={setIncome1099} placeholder="e.g. 0" />
          <ChoiceGroup label="Type of 1099 income" value={income1099Type} onChange={setIncome1099Type} options={INCOME_1099_TYPES} stacked />
        </Field>
        <Field label="Tax-free personal injury settlement">
          <DollarInput label="Tax-free personal injury settlement" value={pi} onChange={setPi} placeholder="e.g. 0" />
          <Note>
            Damages on account of physical injury, excluded under IRC §104(a)(2). Punitive damages and pre-judgment
            interest are not excluded — don&apos;t enter those here.
          </Note>
        </Field>
      </Card>

      <Results>
      <Card title="Estimated Take-Home" compact>
        <Text style={[styles.headline, { color: colors.accent }]}>{hasAny ? fmtCents(result.totals.net) : dash}</Text>
        {hasResults ? (
          <ReportRows
            rows={[
              ["Estimated take-home", fmtCents(result.totals.net)],
              ["Gross", fmtCents(result.totals.gross)],
              ["Total taxes", fmtCents(result.totals.totalTax)],
              ["Effective rate", `${(result.notes.effectiveRate * 100).toFixed(1)}%`],
              ["Marginal federal income tax rate", fmtRate(result.notes.federalMarginalRate)],
              ["Marginal state income tax rate", fmtRate(result.notes.stateMarginalRate)],
            ]}
          />
        ) : null}
        {hasResults ? (
          <>
            <Note>
              {fmtCents(result.totals.gross)} gross · {fmtCents(result.totals.totalTax)} in taxes ·{" "}
              {(result.notes.effectiveRate * 100).toFixed(1)}% effective rate
            </Note>
            <Note>
              Marginal income tax rate: {fmtRate(result.notes.federalMarginalRate)} federal ·{" "}
              {fmtRate(result.notes.stateMarginalRate)} state (payroll taxes not included)
            </Note>
          </>
        ) : null}
      </Card>

      {hasResults ? (
        <>
          <Card title="By income category" compact>
            {result.categories.map((cat) => (
              <Fragment key={cat.label}>
                <Text style={[styles.category, { color: colors.text }]}>{cat.label}</Text>
                <ReportRows title={cat.label} rows={[]} />
                <Row label="Gross" value={cat.gross} />
                {cat.federalIncomeTax > 0 ? <Row label="Federal income tax" value={cat.federalIncomeTax} negative /> : null}
                {cat.fica > 0 ? <Row label="FICA" value={cat.fica} negative /> : null}
                {cat.seTax > 0 ? <Row label="Self-employment tax" value={cat.seTax} negative /> : null}
                {cat.stateIncomeTax > 0 ? <Row label="State income tax" value={cat.stateIncomeTax} negative /> : null}
                {cat.statePayrollTax > 0 ? <Row label="State payroll tax" value={cat.statePayrollTax} negative /> : null}
                <Row label="Net" value={cat.net} bold />
              </Fragment>
            ))}
            <ReportRows title="All income" rows={[]} />
            <Separator />
            <TotalRow label="Total take-home" value={fmtCents(result.totals.net)} />
          </Card>

          <Card title="By tax type" compact>
            <Row label="Federal income tax" value={result.totals.federalIncomeTax} />
            {result.totals.fica > 0 ? <Row label="FICA (Social Security + Medicare)" value={result.totals.fica} /> : null}
            {result.totals.seTax > 0 ? <Row label="Self-employment tax" value={result.totals.seTax} /> : null}
            {result.totals.stateIncomeTax > 0 ? (
              <Row label={`${state.name} income tax`} value={result.totals.stateIncomeTax} />
            ) : null}
            {result.notes.statePayrollBreakdown.map((p) => (
              <Row key={p.name} label={`${state.code} ${p.name}`} value={p.amount} />
            ))}
            <Separator />
            <Row label="Total taxes" value={result.totals.totalTax} bold />
          </Card>
        </>
      ) : null}

      <ReportNote text="Rough estimate only, on 2026 tax data. This is not tax advice and is not a substitute for advice from a qualified tax professional. It does not account for local income taxes, itemized deductions, credits, the alternative minimum tax, or the tax treatment of any particular settlement." />
      <View style={[styles.amber, { backgroundColor: amber.bg, borderColor: amber.border }]}>
        <Text accessibilityRole="header" style={[styles.amberTitle, { color: amber.text }]}>
          Disclaimer
        </Text>
        <Text style={[styles.small, { color: amber.text }]}>
          This tool is provided for illustrative purposes only. It is an estimate — not a guarantee, warranty, or
          representation of the actual tax that will be owed on any income. The underlying tax rates, brackets, wage
          bases, and program rules are subject to change, may be inaccurate, may not be current, and may not reflect
          every adjustment, credit, or special rule that applies to your situation.
        </Text>
        <Text style={[styles.small, { color: amber.text }]}>
          This is <Text style={styles.strong}>not tax advice</Text> and is not a substitute for advice from a
          qualified tax professional. You are solely responsible for paying your taxes correctly and on time,
          including any amounts not captured by this estimator. By using this tool you agree that neither Steve Dunn
          nor stevedunntools.com bears any responsibility for decisions you make in reliance on the output.
        </Text>
        <Text style={[styles.small, { color: amber.text }]}>
          The calculator does <Text style={styles.strong}>not</Text> account for: local (city or county) income
          taxes; pre-tax deductions like 401(k), HSA, or health premiums; itemized deductions; tax credits (child tax
          credit, EITC, etc.); the Net Investment Income Tax; capital gains; the alternative minimum tax; QBI&apos;s
          SSTB and W-2-wage limitations; or state phaseouts of standard deductions and personal exemptions. Head of
          Household and Married Filing Separately at the state level default to Single brackets where the state does
          not maintain separate schedules.
        </Text>
      </View>
      </Results>

      <Card title="Sources">
        {SOURCES.map((source) => (
          <Text key={source.text} style={[styles.small, { color: colors.muted }]}>
            {source.text}{" "}
            {source.links.map((link, i) => (
              <Fragment key={link.url}>
                {i > 0 ? ", " : ""}
                <Text
                  accessibilityRole="link"
                  onPress={() => Linking.openURL(link.url)}
                  style={{ color: colors.accentText, textDecorationLine: "underline" }}
                >
                  {link.label}
                </Text>
              </Fragment>
            ))}
            .
          </Text>
        ))}
      </Card>
    </ToolScreen>
  );
}

const styles = StyleSheet.create({
  headline: { fontSize: 30, fontWeight: "700", fontVariant: ["tabular-nums"] },
  category: { fontSize: 15, fontWeight: "600", marginTop: 10, marginBottom: 2 },
  amber: { borderWidth: 1, borderRadius: 14, padding: 16, gap: 10 },
  amberTitle: { fontSize: 15, fontWeight: "600" },
  small: { fontSize: 13, lineHeight: 19 },
  strong: { fontWeight: "700" },
});
