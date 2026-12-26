import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Trash2 } from "lucide-react-native";
import {
  buildSchedule,
  type Frequency,
  type InstallmentMode,
  type InterestScope,
  type InterestStart,
} from "@web/app/tools/payment-over-time/schedule";
import { commaFmtNum, parseNumNonNeg, fmtCents } from "@web/lib/format";
import { makeId } from "@web/lib/id";
import { Card, Field } from "@/components/card";
import { DollarInput } from "@/components/dollar-input";
import { ChoiceGroup, Note, NumberInput } from "@/components/fields";
import { PercentSlider } from "@/components/percent-slider";
import { Results, ToolScreen } from "@/components/tool-screen";
import { ReportNote, ReportRows, ReportTable, ScreenOnly } from "@/lib/report";
import { clearToolKeys, useToolState } from "@/lib/tool-state";
import { useTheme } from "@/theme";

interface UpfrontPayment {
  id: string;
  amount: string;
  /** Days after the agreement date; "" or "0" = at signing. */
  days: string;
}

const defaultUpfront = (): UpfrontPayment => ({ id: makeId(), amount: "", days: "" });

const INTEREST_SCOPES: { value: InterestScope; label: string }[] = [
  { value: "none", label: "None (0% interest)" },
  { value: "installments", label: "On the unpaid balance" },
];
const INTEREST_STARTS: { value: InterestStart; label: string }[] = [
  { value: "agreement", label: "Date of agreement (today)" },
  { value: "days", label: "In a set number of days" },
  { value: "first-installment", label: "With the first installment" },
];
const FREQUENCIES: { value: Frequency; label: string }[] = [
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "custom", label: "Custom interval" },
];

/** Rows drawn before "Show all": a 1,200-row schedule would make the screen sluggish. */
const ROWS_SHOWN = 60;

function periodWord(frequency: Frequency, intervalDays: number) {
  if (frequency === "monthly") return { one: "one month", each: "month" };
  if (frequency === "quarterly") return { one: "one quarter", each: "quarter" };
  return { one: `${intervalDays} days`, each: `${intervalDays}-day interval` };
}

/** Same inputs, math and schedule as the website's Payment Over Time Calculator. */
export default function PaymentOverTime() {
  const { colors } = useTheme();
  const [totalSettlement, setTotalSettlement] = useToolState("tool:payment-time:totalSettlement", "");
  const [upfronts, setUpfronts] = useToolState<UpfrontPayment[]>("tool:payment-time:upfronts", [defaultUpfront()]);
  const [numPayments, setNumPayments] = useToolState("tool:payment-time:numPayments", "");
  const [installmentAmount, setInstallmentAmount] = useToolState("tool:payment-time:installmentAmount", "");
  const [frequency, setFrequency] = useToolState<Frequency>("tool:payment-time:frequency", "monthly");
  const [customIntervalDays, setCustomIntervalDays] = useToolState("tool:payment-time:customIntervalDays", "");
  const [interestScope, setInterestScope] = useToolState<InterestScope>("tool:payment-time:interestScope", "none");
  const [annualRate, setAnnualRate] = useToolState("tool:payment-time:annualRate", 5);
  const [interestStart, setInterestStart] = useToolState<InterestStart>("tool:payment-time:interestStart", "agreement");
  const [interestStartDays, setInterestStartDays] = useToolState("tool:payment-time:interestStartDays", "");
  // Whichever of "number of payments" and "payment amount" was typed last; the other is worked out.
  const [installmentMode, setInstallmentMode] = useToolState<InstallmentMode>("tool:payment-time:installmentMode", "count");
  const [showAll, setShowAll] = useState(false);

  function updateUpfront(id: string, change: Partial<UpfrontPayment>) {
    setUpfronts(upfronts.map((u) => (u.id === id ? { ...u, ...change } : u)));
  }

  function clearAll() {
    setTotalSettlement("");
    setUpfronts([defaultUpfront()]);
    setNumPayments("");
    setInstallmentAmount("");
    setInstallmentMode("count");
    setFrequency("monthly");
    setCustomIntervalDays("");
    setInterestScope("none");
    setAnnualRate(5);
    setInterestStart("agreement");
    setInterestStartDays("");
    setShowAll(false);
    clearToolKeys("tool:payment-time:");
  }

  const { schedule, summary, calculatedPayment, calculatedCount, periodDays, interestBeginsDay, installmentsAnchorDay, warnings } =
    buildSchedule({
      totalSettlement: parseNumNonNeg(totalSettlement),
      upfronts: upfronts.map((u) => ({ amount: parseNumNonNeg(u.amount), days: parseNumNonNeg(u.days) })),
      numPayments: parseNumNonNeg(numPayments),
      installmentAmount: parseNumNonNeg(installmentAmount),
      installmentMode: installmentMode === "amount" && parseNumNonNeg(installmentAmount) <= 0 ? "count" : installmentMode,
      frequency,
      customIntervalDays: parseNumNonNeg(customIntervalDays),
      interestScope,
      annualRate,
      interestStart,
      interestStartDays: parseNumNonNeg(interestStartDays),
    });

  const upfrontsAreDefault = upfronts.length === 1 && upfronts[0].amount === "" && upfronts[0].days === "";
  const hasAny =
    totalSettlement !== "" ||
    numPayments !== "" ||
    installmentAmount !== "" ||
    customIntervalDays !== "" ||
    installmentMode !== "count" ||
    frequency !== "monthly" ||
    interestScope !== "none" ||
    annualRate !== 5 ||
    interestStart !== "agreement" ||
    interestStartDays !== "" ||
    !upfrontsAreDefault;

  // Plain-language statement of the timing conventions, as on the website.
  const words = periodWord(frequency, Math.round(periodDays));
  let interestNote = "";
  if (interestBeginsDay !== null) {
    const begins =
      interestStart === "first-installment"
        ? "starting with the first installment, so that installment is all principal"
        : interestBeginsDay > 0
          ? `starting ${Math.round(interestBeginsDay).toLocaleString("en-US")} days after the agreement date`
          : "from the agreement date";
    interestNote = ` Interest at ${annualRate}% per year accrues on the unpaid balance ${begins}; each payment covers the interest accrued since the previous payment before it reduces principal.`;
  }
  const anchorPhrase =
    installmentsAnchorDay > 0
      ? `after the last up-front payment (day ${Math.round(installmentsAnchorDay).toLocaleString("en-US")})`
      : "after the agreement date";
  const conventionNote = `Up-front payments fall on the day shown. Installments then fall at the end of each ${words.each}, the first ${words.one} ${anchorPhrase}.${interestNote}`;

  const showInterest = summary.totalInterest > 0;
  const hasSchedule = schedule.length > 0;
  const installmentShown = installmentMode === "count" ? calculatedPayment : parseNumNonNeg(installmentAmount);
  const rows = showAll ? schedule : schedule.slice(0, ROWS_SHOWN);

  const outline = ({ pressed }: { pressed: boolean }) => [
    styles.button,
    { borderColor: colors.border, backgroundColor: pressed ? colors.border : colors.field },
  ];

  return (
    <ToolScreen
      slug="payment-over-time"
      resultLabel="Total paid"
      resultValue={hasSchedule ? fmtCents(summary.totalPaid) : "—"}
      disclaimer={false}
      onClearAll={hasAny ? clearAll : undefined}
    >
      <Card title="Settlement">
        <Field label="Total settlement amount">
          <DollarInput label="Total settlement amount" value={totalSettlement} onChange={setTotalSettlement} placeholder="e.g. 250,000" />
        </Field>
      </Card>

      <Card title="Interest">
        <ChoiceGroup label="Interest" value={interestScope} onChange={setInterestScope} options={INTEREST_SCOPES} stacked />
        {interestScope !== "none" ? (
          <>
            <Note>
              Interest is charged on whatever is still owed. A payment made at signing carries none, because nothing
              was outstanding before it was paid.
            </Note>
            <PercentSlider
              label="Annual interest rate"
              value={annualRate}
              onChange={setAnnualRate}
              min={1}
              max={20}
              allowOverflow
              hint="Annual interest rate"
            />
            <Field label="Interest begins">
              <ChoiceGroup label="Interest begins" value={interestStart} onChange={setInterestStart} options={INTEREST_STARTS} stacked />
            </Field>
            {interestStart === "days" ? (
              <Field label="Days until interest begins">
                <NumberInput label="Days until interest begins" value={interestStartDays} onChange={setInterestStartDays} placeholder="e.g. 30" integer />
                <Note>
                  Useful when today’s deal is preliminary: interest starts on the deadline for signing the formal
                  agreement.
                </Note>
              </Field>
            ) : null}
          </>
        ) : null}
      </Card>

      <Card title="Up-Front Payments">
        {upfronts.map((u, idx) => {
          const n = idx + 1;
          return (
            <View key={u.id} style={[styles.upfront, idx > 0 && { borderTopColor: colors.border, ...styles.divider }]}>
              <View style={styles.rowHeader}>
                <Text style={[styles.rowTitle, { color: colors.text }]}>Payment {n}</Text>
                <Pressable
                  onPress={() => setUpfronts(upfronts.filter((x) => x.id !== u.id))}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove up-front payment ${n}`}
                  hitSlop={12}
                >
                  <Trash2 size={20} color={colors.muted} />
                </Pressable>
              </View>
              <Field label="Amount">
                <DollarInput label={`Up-front payment ${n} amount`} value={u.amount} onChange={(v) => updateUpfront(u.id, { amount: v })} placeholder="e.g. 25,000" />
              </Field>
              <Field label="Days after agreement">
                <NumberInput label={`Up-front payment ${n} days after agreement`} value={u.days} onChange={(v) => updateUpfront(u.id, { days: v })} placeholder="0 = at signing" integer />
              </Field>
            </View>
          );
        })}
        <Pressable onPress={() => setUpfronts([...upfronts, defaultUpfront()])} accessibilityRole="button" style={outline}>
          <Text style={[styles.buttonText, { color: colors.text }]}>Add Up-Front Payment</Text>
        </Pressable>
      </Card>

      <Card title="Installments">
        <Field label="Number of payments">
          <NumberInput
            label="Number of payments"
            value={installmentMode === "amount" && calculatedCount > 0 ? calculatedCount.toString() : numPayments}
            onChange={(v) => {
              setNumPayments(v);
              setInstallmentMode("count");
            }}
            placeholder="e.g. 12"
            integer
            computed={installmentMode === "amount" && calculatedCount > 0}
          />
        </Field>
        <Field label="Payment amount">
          <DollarInput
            label="Payment amount"
            value={installmentMode === "count" && calculatedPayment > 0 ? commaFmtNum(calculatedPayment) : installmentAmount}
            onChange={(v) => {
              setInstallmentAmount(v);
              setInstallmentMode("amount");
            }}
            placeholder="e.g. 10,000"
            computed={installmentMode === "count" && calculatedPayment > 0}
          />
        </Field>
        <Note>Fill in one of the two; the tinted field is worked out from the other.</Note>
        <Field label="Frequency">
          <ChoiceGroup label="Frequency" value={frequency} onChange={setFrequency} options={FREQUENCIES} />
        </Field>
        {frequency === "custom" ? (
          <Field label="Interval (days)">
            <NumberInput label="Interval (days)" value={customIntervalDays} onChange={setCustomIntervalDays} placeholder="e.g. 60" integer />
          </Field>
        ) : null}
        <Note>
          The first installment is due {words.one} {anchorPhrase}.
        </Note>
      </Card>

      <Results>
      {warnings.map((w) => (
        <View key={w} accessibilityRole="alert" style={[styles.warning, { borderColor: colors.error }]}>
          <Text style={[styles.warningText, { color: colors.text }]}>{w}</Text>
        </View>
      ))}

      {hasSchedule ? (
        <>
          <ReportRows
            title="Summary"
            rows={[
              ["Installment", installmentShown > 0 ? fmtCents(installmentShown) : "\u2014"],
              ["Settlement amount", fmtCents(summary.totalSettlement)],
              ["Total interest", fmtCents(summary.totalInterest)],
              ["Total paid", fmtCents(summary.totalPaid)],
            ]}
          />
          <ReportTable
            title="Payment Schedule"
            head={showInterest ? ["Payment", "Amount", "Principal", "Interest", "Balance"] : ["Payment", "Amount", "Balance"]}
            rows={schedule.map((row) => {
              const money = (n: number) => (n > 0 ? fmtCents(n) : "\u2014");
              return showInterest
                ? [row.label, money(row.payment), money(row.principal), money(row.interest), fmtCents(row.balance)]
                : [row.label, money(row.payment), fmtCents(row.balance)];
            })}
          />
          <ReportNote text={conventionNote} />
          <ScreenOnly>
          <Card title="Summary" compact>
            <View style={styles.summary}>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryLabel, { color: colors.muted }]}>Installment</Text>
                <Text style={[styles.summaryValue, { color: colors.accent }]} numberOfLines={1} adjustsFontSizeToFit>
                  {installmentShown > 0 ? fmtCents(installmentShown) : "—"}
                </Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryLabel, { color: colors.muted }]}>Total interest</Text>
                <Text style={[styles.summaryValue, { color: colors.text }]} numberOfLines={1} adjustsFontSizeToFit>
                  {fmtCents(summary.totalInterest)}
                </Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryLabel, { color: colors.muted }]}>Settlement</Text>
                <Text style={[styles.summaryValue, { color: colors.text }]} numberOfLines={1} adjustsFontSizeToFit>
                  {fmtCents(summary.totalSettlement)}
                </Text>
              </View>
            </View>
          </Card>

          <Card title="Payment Schedule" compact>
            <View style={[styles.tableRow, { borderBottomColor: colors.border }]}>
              <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.cellLabel, styles.head, { color: colors.muted }]}>Payment</Text>
              <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.cell, styles.head, { color: colors.muted }]}>Amount</Text>
              <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.cell, styles.head, { color: colors.muted }]}>Balance</Text>
            </View>
            {rows.map((row, i) => (
              <View key={i} style={[styles.tableRowWrap, { borderBottomColor: colors.border }]}>
                <View style={styles.tableRowInner}>
                  <Text style={[styles.cellLabel, { color: colors.text }]}>{row.label}</Text>
                  <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.cell, styles.amount, { color: colors.text }]}>
                    {row.payment > 0 ? fmtCents(row.payment) : "—"}
                  </Text>
                  <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.cell, { color: colors.muted }]}>{fmtCents(row.balance)}</Text>
                </View>
                {showInterest ? (
                  <Text style={[styles.split, { color: colors.muted }]}>
                    Principal {row.principal > 0 ? fmtCents(row.principal) : "—"} · Interest{" "}
                    {row.interest > 0 ? fmtCents(row.interest) : "—"}
                  </Text>
                ) : null}
              </View>
            ))}
            {schedule.length > ROWS_SHOWN && !showAll ? (
              <Pressable onPress={() => setShowAll(true)} accessibilityRole="button" style={styles.showAll}>
                <Text style={[styles.buttonText, { color: colors.accentText }]}>Show all {schedule.length} payments</Text>
              </Pressable>
            ) : null}
            <Note>{conventionNote}</Note>
          </Card>

          </ScreenOnly>
        </>
      ) : (
        <Note>Enter a settlement amount and either a number of payments or a payment amount.</Note>
      )}
      </Results>
    </ToolScreen>
  );
}

const styles = StyleSheet.create({
  upfront: { gap: 12 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 14 },
  rowHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rowTitle: { fontSize: 15, fontWeight: "600" },
  button: {
    flexDirection: "row",
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    minHeight: 46,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { fontSize: 15, fontWeight: "500" },
  warning: { borderWidth: 1, borderRadius: 10, padding: 12 },
  warningText: { fontSize: 14, lineHeight: 20 },
  summary: { flexDirection: "row", gap: 12 },
  summaryItem: { flex: 1 },
  summaryLabel: { fontSize: 12 },
  summaryValue: { fontSize: 18, fontWeight: "700", fontVariant: ["tabular-nums"] },
  tableRow: { flexDirection: "row", gap: 8, paddingBottom: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  tableRowWrap: { paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  tableRowInner: { flexDirection: "row", gap: 8 },
  head: { fontWeight: "500" },
  cellLabel: { flex: 0.8, fontSize: 14 },
  // Amounts get the room; a figure that still does not fit shrinks slightly instead of wrapping.
  cell: { flex: 1.15, fontSize: 14, textAlign: "right", fontVariant: ["tabular-nums"] },
  amount: { fontWeight: "600" },
  split: { fontSize: 12, marginTop: 2 },
  showAll: { minHeight: 44, alignItems: "center", justifyContent: "center" },
});
