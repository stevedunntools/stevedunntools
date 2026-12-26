import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { CheckCircle2, Trash2 } from "lucide-react-native";
import {
  historyRows,
  nextRoundFor,
  parseInput,
  sanitizeOffers,
  type Offer,
  type Party,
} from "@web/app/tools/negotiation-visualizer/logic";
import { fmt, parseNumOrNull } from "@web/lib/format";
import { makeId } from "@web/lib/id";
import { Card, Field } from "@/components/card";
import { DollarInput } from "@/components/dollar-input";
import { ChoiceGroup, Note, SwitchRow } from "@/components/fields";
import { Results, ToolScreen } from "@/components/tool-screen";
import { useChartColors } from "@/lib/chart-colors";
import { negotiationChartSvg } from "@/lib/chart-svg";
import { ReportNote, ReportRows, ReportSvg, ReportTable, ScreenOnly } from "@/lib/report";
import { clearToolKeys, useToolState } from "@/lib/tool-state";
import { useDeviceBackup } from "@/lib/use-device-backup";
import { useTheme } from "@/theme";
import { NegotiationChart } from "./negotiation-chart";

/** Storage key for the opt-in copy of the negotiation (same name as the website's). */
const DEVICE_KEY = "remember:neg-viz";

type Kind = "number" | "bracket";

const KINDS: { value: Kind; label: string }[] = [
  { value: "number", label: "Single number" },
  { value: "bracket", label: "Bracket (range)" },
];

function formatMove(move: number | null): string {
  if (move === null) return "—";
  if (move === 0) return "No change";
  return move > 0 ? fmt(move) : `${fmt(-move)} away`;
}

/**
 * Same offers, history and chart as the website's Negotiation Visualizer,
 * without its JSON export and import (the PDF report covers sharing).
 * The website takes a bracket as typed text ("200,000-400,000");
 * a phone number pad has no dash, so here a bracket is two amount fields.
 */
export default function NegotiationVisualizer() {
  const { colors } = useTheme();
  const c = useChartColors();
  const [offers, setOffers] = useToolState<Offer[]>("tool:neg-viz:offers", []);
  const [party, setParty] = useToolState<Party>("tool:neg-viz:party", "plaintiff");
  const [showMidpoint, setShowMidpoint] = useToolState("tool:neg-viz:showMidpoint", false);
  const [settlementInput, setSettlementInput] = useToolState("tool:neg-viz:settlement", "");

  // The offer being typed; not kept once added.
  const [kind, setKind] = useState<Kind>("number");
  const [amount, setAmount] = useState("");
  const [low, setLow] = useState("");
  const [high, setHigh] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [chartWidth, setChartWidth] = useState(0);

  const settlement = parseNumOrNull(settlementInput);
  const nextRound = nextRoundFor(offers);

  // Opt-in copy on this phone, so closing the app does not lose the day's offers.
  const [remember, setRemember] = useDeviceBackup(
    DEVICE_KEY,
    { offers, settlement: settlementInput },
    (stored) => {
      const data = (typeof stored === "object" && stored !== null ? stored : {}) as Record<string, unknown>;
      setOffers(sanitizeOffers(data.offers));
      if (typeof data.settlement === "string") setSettlementInput(data.settlement);
    },
    () => offers.length > 0 || settlementInput !== "",
  );

  function resetDraft() {
    setAmount("");
    setLow("");
    setHigh("");
    setInputError(null);
  }

  function addOffer() {
    // Build the same text the website's single field takes, so one parser decides what is valid.
    const raw = kind === "number" ? amount : low.trim() === "" || high.trim() === "" ? "" : `${low}-${high}`;
    const parsed = parseInput(raw);
    if (!parsed || parsed.type !== kind) {
      const empty = kind === "number" ? amount.trim() === "" : low.trim() === "" && high.trim() === "";
      setInputError(
        empty
          ? null
          : kind === "number"
            ? "Couldn't read that offer. Enter a number like 500,000."
            : "Enter both ends of the bracket, as two different amounts.",
      );
      return;
    }
    if (offers.some((m) => m.round === nextRound && m.party === party)) {
      setInputError(`The ${party} already has an offer in round ${nextRound}. Switch parties or remove the existing offer.`);
      return;
    }
    setOffers([...offers, { id: makeId(), round: nextRound, party, ...parsed }]);
    setParty(party === "plaintiff" ? "defendant" : "plaintiff");
    resetDraft();
  }

  function clearAll() {
    setOffers([]);
    setParty("plaintiff");
    setSettlementInput("");
    resetDraft();
    clearToolKeys("tool:neg-viz:");
  }

  // Overlap of the two sides' latest brackets, if both have made one.
  const latestBracket = (who: Party) =>
    offers.filter((m) => m.party === who && m.type === "bracket").sort((a, b) => a.round - b.round).pop();
  const pb = latestBracket("plaintiff");
  const db = latestBracket("defendant");
  const overlap = pb && db && Math.max(pb.low, db.low) < Math.min(pb.high, db.high)
    ? { low: Math.max(pb.low, db.low), high: Math.min(pb.high, db.high) }
    : null;

  const rows = historyRows(offers);
  const lastGap = [...rows].reverse().find((r) => r.gap !== null)?.gap ?? null;
  const roundHasOne = offers.find((m) => m.round === nextRound);
  const hasAny = offers.length > 0 || settlementInput !== "";

  const legend = [
    { color: c.plaintiff, label: "Plaintiff", shape: "dot" },
    { color: c.defendant, label: "Defendant", shape: "dot" },
    { color: c.projected, label: "Bracket overlap", shape: "square" },
    { color: colors.muted, label: "Bracket midpoint", shape: "dash" },
    ...(showMidpoint ? [{ color: c.projected, label: "Midpoint between offers", shape: "dot" }] : []),
    ...(settlement !== null ? [{ color: c.settlement, label: "Settlement", shape: "dash" }] : []),
  ];

  const historyCard = (
      <Card title="Offer History" compact>
        {rows.length === 0 ? (
          <Note>No offers yet. Add your first offer to get started.</Note>
        ) : (
          <>
            {rows.map(({ offer: m, move, gap }) => (
              <View key={m.id} style={[styles.historyRow, { borderBottomColor: colors.border }]}>
                <Text style={[styles.round, { color: colors.muted }]}>{m.round}</Text>
                <View style={[styles.pill, { backgroundColor: m.party === "plaintiff" ? colors.cta : "#DC2626" }]}>
                  <Text style={styles.pillText}>{m.party === "plaintiff" ? "P" : "D"}</Text>
                </View>
                <View style={styles.historyBody}>
                  <Text style={[styles.value, { color: colors.text }]}>
                    {m.type === "number" ? fmt(m.value) : `${fmt(m.low)} – ${fmt(m.high)} (${fmt((m.low + m.high) / 2)})`}
                  </Text>
                  <Text style={[styles.moveGap, { color: colors.muted }]}>
                    Move {formatMove(move)} · Gap {gap === null ? "—" : fmt(gap)}
                  </Text>
                </View>
                <Pressable
                  onPress={() => setOffers(offers.filter((o) => o.id !== m.id))}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove round ${m.round} ${m.party} offer`}
                  hitSlop={12}
                >
                  <Trash2 size={18} color={colors.muted} />
                </Pressable>
              </View>
            ))}
            <Note>
              The first column is the round. Move is how far a side came toward the other since its last offer. Gap is
              the distance between the two sides after that offer. Brackets count at their midpoint.
            </Note>
          </>
        )}
      </Card>
  );

  // The chart leads the results, with the history under it.
  const chartCard = (
      <Card>
        <SwitchRow label="Show midpoint between offers" value={showMidpoint} onChange={setShowMidpoint} />
        <View onLayout={(e) => setChartWidth(Math.round(e.nativeEvent.layout.width))}>
          {chartWidth > 0 ? (
            <NegotiationChart offers={offers} showMidpoint={showMidpoint} settlement={settlement} width={chartWidth} c={c} />
          ) : null}
        </View>
        <View style={styles.legend}>
          {legend.map((l) => (
            <View key={l.label} style={styles.legendItem}>
              {l.shape === "dash" ? (
                <View style={[styles.dash, { borderColor: l.color }]} />
              ) : (
                <View style={[styles.swatch, l.shape === "dot" ? styles.dot : styles.square, { backgroundColor: l.color, opacity: l.shape === "square" ? 0.45 : 1 }]} />
              )}
              <Text style={[styles.legendText, { color: colors.muted }]}>{l.label}</Text>
            </View>
          ))}
        </View>
        {overlap ? (
          <View style={[styles.settled, { borderColor: colors.success }]}>
            <Text style={[styles.overlapText, { color: colors.text }]}>
              Current bracket overlap: {fmt(overlap.low)} – {fmt(overlap.high)}
            </Text>
          </View>
        ) : null}
      </Card>
  );

  return (
    <ToolScreen
      slug="negotiation-visualizer"
      resultLabel={settlement !== null ? "Settled for" : lastGap !== null ? "Current gap" : undefined}
      resultValue={settlement !== null ? fmt(settlement) : lastGap !== null ? fmt(lastGap) : undefined}
      disclaimer={false}
      onClearAll={hasAny ? clearAll : undefined}
    >
      <Results>
      {settlement !== null ? (
        <View style={[styles.settled, { borderColor: colors.success }]}>
          <CheckCircle2 size={20} color={colors.success} />
          <Text style={[styles.settledText, { color: colors.text }]}>Case settled for {fmt(settlement)}</Text>
        </View>
      ) : null}
      </Results>

      <ScreenOnly>
      <Card title="Add Offer">
        <Field label="Party">
          <View accessibilityRole="radiogroup" accessibilityLabel="Party" style={styles.parties}>
            {(["plaintiff", "defendant"] as const).map((who) => {
              const selected = party === who;
              const tint = who === "plaintiff" ? colors.cta : "#DC2626";
              return (
                <Pressable
                  key={who}
                  onPress={() => {
                    setParty(who);
                    setInputError(null);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={who === "plaintiff" ? "Plaintiff" : "Defendant"}
                  style={[styles.partyButton, { backgroundColor: selected ? tint : colors.field, borderColor: selected ? tint : colors.border }]}
                >
                  <Text style={[styles.buttonText, { color: selected ? "#FFFFFF" : colors.text }]}>
                    {who === "plaintiff" ? "Plaintiff" : "Defendant"}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Field>
        <Field label="Offer type">
          <ChoiceGroup
            label="Offer type"
            value={kind}
            onChange={(k) => {
              setKind(k);
              setInputError(null);
            }}
            options={KINDS}
          />
        </Field>
        {kind === "number" ? (
          <Field label="Offer">
            <DollarInput
              label="Offer amount"
              value={amount}
              onChange={(v) => {
                setAmount(v);
                setInputError(null);
              }}
              placeholder="e.g. 500,000"
            />
          </Field>
        ) : (
          <>
            <Field label="Bracket low end">
              <DollarInput
                label="Bracket low end"
                value={low}
                onChange={(v) => {
                  setLow(v);
                  setInputError(null);
                }}
                placeholder="e.g. 200,000"
              />
            </Field>
            <Field label="Bracket high end">
              <DollarInput
                label="Bracket high end"
                value={high}
                onChange={(v) => {
                  setHigh(v);
                  setInputError(null);
                }}
                placeholder="e.g. 400,000"
              />
            </Field>
          </>
        )}
        {inputError ? <Note error>{inputError}</Note> : null}
        <Note>
          Round {nextRound}
          {roundHasOne ? `: ${roundHasOne.party === "plaintiff" ? "defendant" : "plaintiff"}’s turn` : ""}
        </Note>
        <Pressable
          onPress={addOffer}
          accessibilityRole="button"
          style={({ pressed }) => [styles.button, styles.primary, { backgroundColor: colors.cta, opacity: pressed ? 0.85 : 1 }]}
        >
          <Text style={[styles.buttonText, { color: colors.onCta }]}>Add Offer</Text>
        </Pressable>
      </Card>
      </ScreenOnly>

      <Card title="Settlement">
        <Field label="Settlement amount">
          <DollarInput label="Settlement amount" value={settlementInput} onChange={setSettlementInput} placeholder="e.g. 450,000" />
          <Note>If the case settles, enter the settlement amount. It will be marked on the chart.</Note>
        </Field>
      </Card>

      <ReportTable
        title="Offer History"
        head={["Round", "Party", "Offer", "Move", "Gap"]}
        leftColumns={2}
        rows={rows.map(({ offer: m, move, gap }) => [
          String(m.round),
          m.party === "plaintiff" ? "Plaintiff" : "Defendant",
          m.type === "number" ? fmt(m.value) : `${fmt(m.low)} – ${fmt(m.high)} (midpoint ${fmt((m.low + m.high) / 2)})`,
          formatMove(move),
          gap === null ? "\u2014" : fmt(gap),
        ])}
      />
      {rows.length > 0 ? (
        <ReportNote text="Move is how far a side came toward the other since its last offer. Gap is the distance between the two sides after that offer. Brackets count at their midpoint." />
      ) : null}
      {offers.length > 0 ? (
        <>
          <ReportSvg title="Chart" svg={negotiationChartSvg(offers, showMidpoint, settlement)} />
          <ReportNote
            text={`Blue: plaintiff. Red: defendant. Shaded bands are brackets, with a dashed line through their midpoints; green shading is where the brackets overlap.${showMidpoint ? " Green dots: the midpoint between the two sides each round." : ""}${settlement !== null ? " Amber dashed line: the settlement." : ""}`}
          />
        </>
      ) : null}
      {overlap ? <ReportRows rows={[["Current bracket overlap", `${fmt(overlap.low)} – ${fmt(overlap.high)}`]]} /> : null}
      <Results>
      <ScreenOnly>
      {chartCard}
      {historyCard}
      </ScreenOnly>
      </Results>

      <ScreenOnly>
      <Card>
        <SwitchRow
          label="Remember this negotiation on this device"
          description="Keeps the offers on this device so they survive closing the app. Nothing is sent anywhere. To erase them, turn this off or use Clear All."
          value={remember}
          onChange={setRemember}
        />
      </Card>
      </ScreenOnly>
    </ToolScreen>
  );
}

const styles = StyleSheet.create({
  settled: { flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1, borderRadius: 10, padding: 12 },
  settledText: { fontSize: 15, fontWeight: "600" },
  overlapText: { fontSize: 14 },
  parties: { flexDirection: "row", gap: 8 },
  partyButton: { flex: 1, borderWidth: 1, borderRadius: 10, minHeight: 44, alignItems: "center", justifyContent: "center" },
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
  primary: { borderWidth: 0 },
  buttonText: { fontSize: 15, fontWeight: "600" },
  historyRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 9, borderBottomWidth: StyleSheet.hairlineWidth },
  round: { width: 18, fontSize: 14, textAlign: "center", fontVariant: ["tabular-nums"] },
  pill: { width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  pillText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  historyBody: { flex: 1 },
  value: { fontSize: 15, fontWeight: "600", fontVariant: ["tabular-nums"] },
  moveGap: { fontSize: 12, marginTop: 1, fontVariant: ["tabular-nums"] },
  legend: { flexDirection: "row", flexWrap: "wrap", columnGap: 16, rowGap: 6 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendText: { fontSize: 13 },
  swatch: { width: 12, height: 12 },
  dot: { borderRadius: 6 },
  square: { borderRadius: 2 },
  dash: { width: 16, borderTopWidth: 2, borderStyle: "dashed" },
});
