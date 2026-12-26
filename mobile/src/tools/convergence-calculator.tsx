import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G, Line, Path, Text as SvgText } from "react-native-svg";
import { computeIntersection, desiredMoves, projectedRounds } from "@web/app/tools/convergence-calculator/logic";
import { formatTickLabel, generateRoundTicks, generateYTicks, pointsToPath } from "@web/lib/chart-utils";
import { fmt, parseNumOrNull } from "@web/lib/format";
import { Card, Field } from "@/components/card";
import { DollarInput } from "@/components/dollar-input";
import { Note } from "@/components/fields";
import { Results, ToolScreen } from "@/components/tool-screen";
import { useChartColors, type ChartColors } from "@/lib/chart-colors";
import { trendChartSvg } from "@/lib/chart-svg";
import { ReportNote, ReportRows, ReportSvg, ReportTable, ScreenOnly } from "@/lib/report";
import { clearToolKeys, useToolState } from "@/lib/tool-state";
import { useTheme } from "@/theme";

// Hard upper bound on rendered rounds, behind the MAX_PROJECTED_ROUND check in logic.ts.
const MAX_CHART_ROUNDS = 60;
const CHART_H = 280;
const PAD = { top: 16, right: 16, bottom: 44, left: 52 };
/** Room a value label needs to the right of its dot before it flips to the left. */
const LABEL_ROOM = 78;

interface ChartData {
  p1: number;
  p2: number;
  d1: number;
  d2: number;
  intersectRound: number;
  intersectValue: number;
}

interface DesiredPoint {
  round: number;
  value: number;
}

type Scenario = "same" | "plaintiff" | "defendant";

/** A value label with a halo behind it, so lines passing underneath do not obscure it. */
function HaloLabel({ x, y, anchor, color, halo, children }: { x: number; y: number; anchor: "start" | "end"; color: string; halo: string; children: string }) {
  return (
    <>
      <SvgText x={x} y={y} textAnchor={anchor} fontSize={11} fontWeight="600" stroke={halo} strokeWidth={4} strokeLinejoin="round" fill={halo}>
        {children}
      </SvgText>
      <SvgText x={x} y={y} textAnchor={anchor} fontSize={11} fontWeight="600" fill={color}>
        {children}
      </SvgText>
    </>
  );
}

/** The website's trend chart, redrawn at the phone's width instead of a scrolling 800px. */
function TrendChart({ data, desired, width, c }: { data: ChartData; desired: DesiredPoint | null; width: number; c: ChartColors }) {
  const { p1, p2, d1, d2, intersectRound, intersectValue } = data;
  const innerW = width - PAD.left - PAD.right;
  const innerH = CHART_H - PAD.top - PAD.bottom;

  // At least one round past the intersection (and the desired meeting point), minimum 4.
  const maxRound = Math.min(
    MAX_CHART_ROUNDS,
    Math.max(Math.ceil(intersectRound) + 1, desired ? Math.ceil(desired.round) + 1 : 0, 4),
  );

  const allVals = [p1, p2, d1, d2, intersectValue, p1 + (p2 - p1) * (maxRound - 1), d1 + (d2 - d1) * (maxRound - 1)];
  if (desired) allVals.push(desired.value);
  const rawMin = Math.min(...allVals);
  const rawMax = Math.max(...allVals);
  const padding = Math.max((rawMax - rawMin) * 0.15, rawMax * 0.1, 1);
  // Clamp at zero only when everything is non-negative: negative offers must stay on the chart.
  const yMin = rawMin >= 0 ? Math.max(0, rawMin - padding) : rawMin - padding;
  const yMax = rawMax + padding;

  const xScale = (r: number) => PAD.left + ((r - 1) / (maxRound - 1)) * innerW;
  const yScale = (v: number) => PAD.top + innerH - ((v - yMin) / (yMax - yMin)) * innerH;

  const yTicks = generateYTicks(yMin, yMax);
  const xTicks = generateRoundTicks(maxRound, Math.max(4, Math.floor(innerW / 28)));

  const pSolid = [{ x: xScale(1), y: yScale(p1) }, { x: xScale(2), y: yScale(p2) }];
  const dSolid = [{ x: xScale(1), y: yScale(d1) }, { x: xScale(2), y: yScale(d2) }];
  const intX = xScale(intersectRound);
  const intY = yScale(intersectValue);

  // Lines converge on the meeting points from the left, so labels sit to the right, flipping near the edge.
  const sideRight = intX < width - LABEL_ROOM;
  const desiredX = desired ? xScale(desired.round) : 0;
  const desiredY = desired ? yScale(desired.value) : 0;
  const desiredSideRight = desiredX < width - LABEL_ROOM;
  let desiredLabelY = desiredY + 4;
  if (desired && Math.abs(desiredX - intX) < 24) {
    desiredLabelY = desiredY >= intY ? Math.max(desiredLabelY, intY + 18) : Math.min(desiredLabelY, intY - 10);
  }

  return (
    <Svg
      width={width}
      height={CHART_H}
      accessibilityRole="image"
      accessibilityLabel={`Chart of both sides' offers projected to meet at ${fmt(Math.round(intersectValue))}`}
    >
      {yTicks.map((v) => (
        <G key={`y-${v}`}>
          <Line x1={PAD.left} y1={yScale(v)} x2={PAD.left + innerW} y2={yScale(v)} stroke={c.grid} strokeWidth={1} />
          <SvgText x={PAD.left - 8} y={yScale(v) + 4} textAnchor="end" fontSize={11} fill={c.label}>
            {formatTickLabel(v)}
          </SvgText>
        </G>
      ))}
      {xTicks.map((r) => (
        <SvgText key={`x-${r}`} x={xScale(r)} y={CHART_H - PAD.bottom + 18} textAnchor="middle" fontSize={11} fill={c.label}>
          {r}
        </SvgText>
      ))}
      <SvgText x={PAD.left + innerW / 2} y={CHART_H - 6} textAnchor="middle" fontSize={11} fill={c.label}>
        Round
      </SvgText>
      <Line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={PAD.top + innerH} stroke={c.axis} strokeWidth={1} />
      <Line x1={PAD.left} y1={PAD.top + innerH} x2={PAD.left + innerW} y2={PAD.top + innerH} stroke={c.axis} strokeWidth={1} />

      <Path d={pointsToPath(pSolid)} fill="none" stroke={c.plaintiff} strokeWidth={2} />
      <Path d={pointsToPath(dSolid)} fill="none" stroke={c.defendant} strokeWidth={2} />
      <Path d={pointsToPath([pSolid[1], { x: intX, y: intY }])} fill="none" stroke={c.plaintiff} strokeWidth={1.5} strokeDasharray="5 3" />
      <Path d={pointsToPath([dSolid[1], { x: intX, y: intY }])} fill="none" stroke={c.defendant} strokeWidth={1.5} strokeDasharray="5 3" />
      {pSolid.map((p, i) => (
        <Circle key={`p-${i}`} cx={p.x} cy={p.y} r={4.5} fill={c.plaintiff} stroke={c.halo} strokeWidth={1.5} />
      ))}
      {dSolid.map((p, i) => (
        <Circle key={`d-${i}`} cx={p.x} cy={p.y} r={4.5} fill={c.defendant} stroke={c.halo} strokeWidth={1.5} />
      ))}

      {desired ? (
        <>
          <Path d={pointsToPath([pSolid[1], { x: desiredX, y: desiredY }])} fill="none" stroke={c.desired} strokeWidth={1.5} strokeDasharray="2 4" opacity={0.8} />
          <Path d={pointsToPath([dSolid[1], { x: desiredX, y: desiredY }])} fill="none" stroke={c.desired} strokeWidth={1.5} strokeDasharray="2 4" opacity={0.8} />
          <Circle cx={desiredX} cy={desiredY} r={6} fill={c.desired} stroke={c.halo} strokeWidth={2} />
          <HaloLabel x={desiredSideRight ? desiredX + 12 : desiredX - 12} y={desiredLabelY} anchor={desiredSideRight ? "start" : "end"} color={c.desired} halo={c.halo}>
            {fmt(Math.round(desired.value))}
          </HaloLabel>
        </>
      ) : null}

      <Circle cx={intX} cy={intY} r={6} fill={c.projected} stroke={c.halo} strokeWidth={2} />
      <HaloLabel x={sideRight ? intX + 12 : intX - 12} y={intY + 4} anchor={sideRight ? "start" : "end"} color={c.projected} halo={c.halo}>
        {fmt(Math.round(intersectValue))}
      </HaloLabel>
    </Svg>
  );
}

/** "4 moves", "1 move", "3.8 moves": whole numbers shown clean. */
function fmtMoves(n: number): string {
  const shown = n % 1 === 0 ? n.toString() : n.toFixed(1);
  return `${shown} ${shown === "1" ? "move" : "moves"}`;
}

function fmtRound(n: number): string {
  return n % 1 === 0 ? n.toString() : n.toFixed(1);
}

/** Same inputs, math, chart and table as the website's Point of Intersection tool. */
export default function ConvergenceCalculator() {
  const { colors } = useTheme();
  const c = useChartColors();
  const [p1Str, setP1Str] = useToolState("tool:convergence:p1", "");
  const [p2Str, setP2Str] = useToolState("tool:convergence:p2", "");
  const [d1Str, setD1Str] = useToolState("tool:convergence:d1", "");
  const [d2Str, setD2Str] = useToolState("tool:convergence:d2", "");
  const [desiredStr, setDesiredStr] = useToolState("tool:convergence:desired", "");
  const [desiredScenario, setDesiredScenario] = useToolState<Scenario>("tool:convergence:desiredScenario", "same");
  const [chartWidth, setChartWidth] = useState(0);

  const p1 = parseNumOrNull(p1Str);
  const p2 = parseNumOrNull(p2Str);
  const d1 = parseNumOrNull(d1Str);
  const d2 = parseNumOrNull(d2Str);
  const ready = p1 !== null && p2 !== null && d1 !== null && d2 !== null;
  const result = ready ? computeIntersection({ p1, p2, d1, d2 }) : null;
  const data: ChartData | null =
    ready && result && result.converges
      ? { p1, p2, d1, d2, intersectRound: result.intersectRound, intersectValue: result.intersectValue }
      : null;

  const target = parseNumOrNull(desiredStr);
  const desired = data && target !== null ? desiredMoves(data, target) : null;
  const desiredOk = desired && desired.kind === "ok" && target !== null ? { target, ...desired } : null;

  // Fall back to the same-moves scenario when a hold scenario is selected but unavailable for these inputs.
  const scenario: Scenario =
    desiredScenario === "plaintiff" && desiredOk?.holdPlaintiff
      ? "plaintiff"
      : desiredScenario === "defendant" && desiredOk?.holdDefendant
        ? "defendant"
        : "same";

  // Moves are counted after each side's second offer, so round = 2 + moves.
  const desiredPoint: DesiredPoint | null = desiredOk
    ? {
        value: desiredOk.target,
        round:
          2 +
          (scenario === "plaintiff"
            ? desiredOk.holdPlaintiff!.moves
            : scenario === "defendant"
              ? desiredOk.holdDefendant!.moves
              : desiredOk.movesRemaining),
      }
    : null;

  function clearAll() {
    setP1Str("");
    setP2Str("");
    setD1Str("");
    setD2Str("");
    setDesiredStr("");
    setDesiredScenario("same");
    clearToolKeys("tool:convergence:");
  }

  const hasAny = p1Str !== "" || p2Str !== "" || d1Str !== "" || d2Str !== "";
  const projection = data ? projectedRounds(data, data.intersectRound) : [];
  const bold = { fontWeight: "600" as const };

  const scenarios: { key: Scenario; body: React.ReactNode }[] = [];
  if (desiredOk) {
    scenarios.push({
      key: "same",
      body: (
        <>
          To reach <Text style={bold}>{fmt(desiredOk.target)}</Text> in the same number of moves, the{" "}
          <Text style={bold}>{desiredOk.adjustParty}</Text> would have to move in increments of{" "}
          <Text style={bold}>{fmt(desiredOk.adjustNeeded)}</Text> instead of {fmt(desiredOk.adjustCurrent)}. The{" "}
          {desiredOk.otherParty}’s moves could ease to {fmt(desiredOk.otherNeeded)} from {fmt(desiredOk.otherCurrent)}.
        </>
      ),
    });
    for (const [key, s] of [["plaintiff", desiredOk.holdPlaintiff], ["defendant", desiredOk.holdDefendant]] as const) {
      if (!s) continue;
      scenarios.push({
        key,
        body: (
          <>
            To reach {fmt(desiredOk.target)} with the {s.heldParty}’s moves staying constant at {fmt(s.heldIncrement)},
            the {s.movingParty} would have to move in increments of <Text style={bold}>{fmt(s.neededIncrement)}</Text>{" "}
            instead of {fmt(s.currentIncrement)}, meeting in {fmtMoves(s.moves)} instead of{" "}
            {fmtMoves(desiredOk.movesRemaining)}.
          </>
        ),
      });
    }
  }

  // The selected scenario as plain text, for the PDF report.
  let scenarioText = "";
  if (desiredOk) {
    const held = scenario === "plaintiff" ? desiredOk.holdPlaintiff : scenario === "defendant" ? desiredOk.holdDefendant : null;
    scenarioText = held
      ? `To reach ${fmt(desiredOk.target)} with the ${held.heldParty}’s moves staying constant at ${fmt(held.heldIncrement)}, the ${held.movingParty} would have to move in increments of ${fmt(held.neededIncrement)} instead of ${fmt(held.currentIncrement)}, meeting in ${fmtMoves(held.moves)} instead of ${fmtMoves(desiredOk.movesRemaining)}.`
      : `To reach ${fmt(desiredOk.target)} in the same number of moves, the ${desiredOk.adjustParty} would have to move in increments of ${fmt(desiredOk.adjustNeeded)} instead of ${fmt(desiredOk.adjustCurrent)}. The ${desiredOk.otherParty}’s moves could ease to ${fmt(desiredOk.otherNeeded)} from ${fmt(desiredOk.otherCurrent)}.`;
  }

  const legend = [
    { color: c.plaintiff, label: "Plaintiff" },
    { color: c.defendant, label: "Defendant" },
    { color: c.projected, label: "Projected" },
    ...(desiredOk ? [{ color: c.desired, label: "Desired" }] : []),
  ];

  return (
    <ToolScreen
      slug="convergence-calculator"
      resultLabel="Projected intersection"
      resultValue={data ? fmt(Math.round(data.intersectValue)) : "—"}
      onClearAll={hasAny ? clearAll : undefined}
    >
      <ReportRows title="Offers" rows={[]} />
      <Card>
        <View style={styles.party}>
          <View style={[styles.dot, { backgroundColor: c.plaintiff }]} />
          <Text accessibilityRole="header" style={[styles.partyName, { color: colors.text }]}>Plaintiff</Text>
        </View>
        <Field label="Offer 1">
          <DollarInput label="Plaintiff offer 1" value={p1Str} onChange={setP1Str} placeholder="e.g. 500,000" />
        </Field>
        <Field label="Offer 2">
          <DollarInput label="Plaintiff offer 2" value={p2Str} onChange={setP2Str} placeholder="e.g. 400,000" />
        </Field>
      </Card>

      <Card>
        <View style={styles.party}>
          <View style={[styles.dot, { backgroundColor: c.defendant }]} />
          <Text accessibilityRole="header" style={[styles.partyName, { color: colors.text }]}>Defendant</Text>
        </View>
        <Field label="Offer 1">
          <DollarInput label="Defendant offer 1" value={d1Str} onChange={setD1Str} placeholder="e.g. 50,000" />
        </Field>
        <Field label="Offer 2">
          <DollarInput label="Defendant offer 2" value={d2Str} onChange={setD2Str} placeholder="e.g. 150,000" />
        </Field>
      </Card>

      {data ? (
        <Card>
          <Field label="Desired settlement number (optional)">
            <DollarInput label="Desired settlement number" value={desiredStr} onChange={setDesiredStr} placeholder="e.g. 250,000" />
            <Note>
              See what the moves would have to look like to land somewhere other than the projected intersection, in
              the same number of moves.
            </Note>
          </Field>
          {desiredOk ? (
            <ScreenOnly>
            <View accessibilityRole="radiogroup" style={[styles.panel, { borderColor: c.desired }]}>
              {scenarios.map((s) => {
                const selected = s.key === scenario;
                return (
                  <Pressable
                    key={s.key}
                    onPress={() => setDesiredScenario(s.key)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    style={styles.scenario}
                  >
                    <View style={[styles.radio, { borderColor: selected ? c.desired : colors.border }]}>
                      {selected ? <View style={[styles.radioDot, { backgroundColor: c.desired }]} /> : null}
                    </View>
                    <Text style={[styles.panelText, styles.scenarioText, { color: colors.text }]}>{s.body}</Text>
                  </Pressable>
                );
              })}
              <Note>The selected scenario is drawn on the chart.</Note>
            </View>
            </ScreenOnly>
          ) : null}
          {desired && desired.kind === "outside" ? (
            <View style={[styles.panel, { borderColor: colors.border }]}>
              <Text style={[styles.panelText, { color: colors.text }]}>
                Enter a number between the parties’ most recent offers, {fmt(desired.low)} and {fmt(desired.high)}, to
                model a different landing point.
              </Text>
            </View>
          ) : null}
          {desired && desired.kind === "already-there" ? (
            <View style={[styles.panel, { borderColor: c.projected }]}>
              <Text style={[styles.panelText, { color: colors.text }]}>That’s already where the current pattern lands.</Text>
            </View>
          ) : null}
          {desired && desired.kind === "no-moves-left" ? (
            <View style={[styles.panel, { borderColor: colors.border }]}>
              <Text style={[styles.panelText, { color: colors.muted }]}>
                The current trends already meet at the parties’ latest offers; there are no further moves to adjust.
              </Text>
            </View>
          ) : null}
        </Card>
      ) : null}

      {data ? (
        <>
          <ReportRows
            title="Projection"
            rows={[
              ["Projected intersection", fmt(Math.round(data.intersectValue))],
              ["Round", fmtRound(data.intersectRound)],
            ]}
          />
          <ReportNote text={scenarioText} />
          <ReportSvg svg={trendChartSvg(data, desiredPoint)} />
          <ReportNote
            text={`Blue: plaintiff. Red: defendant. Green: projected intersection.${desiredPoint ? " Violet: the path to the desired settlement number." : ""} Dashed lines are projections from each side's first move.`}
          />
          <ReportTable
            title="Projected rounds"
            head={["Round", "Plaintiff", "Defendant", "Gap"]}
            rows={[
              ...projection.map((row) => [
                `${row.round}${row.round > 2 ? " (projected)" : ""}`,
                fmt(Math.round(row.plaintiff)),
                fmt(Math.round(row.defendant)),
                fmt(Math.round(row.gap)),
              ]),
              ...(data.intersectRound % 1 !== 0
                ? [[`${data.intersectRound.toFixed(1)} (meet)`, fmt(Math.round(data.intersectValue)), fmt(Math.round(data.intersectValue)), fmt(0)]]
                : []),
            ]}
          />
        </>
      ) : null}
      <Results>
      <ScreenOnly>
      <Card>
        {data ? (
          <>
            <View onLayout={(e) => setChartWidth(Math.round(e.nativeEvent.layout.width))} style={styles.chart}>
              {chartWidth > 0 ? <TrendChart data={data} desired={desiredPoint} width={chartWidth} c={c} /> : null}
            </View>
            <View style={styles.legend}>
              {legend.map((l) => (
                <View key={l.label} style={styles.legendItem}>
                  <View style={[styles.dot, { backgroundColor: l.color }]} />
                  <Text style={[styles.legendText, { color: colors.muted }]}>{l.label}</Text>
                </View>
              ))}
            </View>
            <View style={[styles.panel, { borderColor: c.projected }]}>
              <Text style={[styles.panelText, { color: colors.text }]}>
                Projected intersection: <Text style={bold}>{fmt(Math.round(data.intersectValue))}</Text> at round{" "}
                <Text style={bold}>{fmtRound(data.intersectRound)}</Text>
              </Text>
            </View>

            <View>
              <Text accessibilityRole="header" style={[styles.tableTitle, { color: colors.text }]}>Projected rounds</Text>
              <View style={[styles.row, { borderBottomColor: colors.border }]}>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.roundCell, styles.head, { color: colors.muted }]}>Round</Text>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.cell, styles.head, { color: colors.muted }]}>Plaintiff</Text>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.cell, styles.head, { color: colors.muted }]}>Defendant</Text>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.cell, styles.head, { color: colors.muted }]}>Gap</Text>
              </View>
              {projection.map((row) => (
                <View key={row.round} style={[styles.row, { borderBottomColor: colors.border }]}>
                  <Text style={[styles.roundCell, { color: colors.text }]}>
                    {row.round}
                    {row.round > 2 ? <Text style={{ color: colors.muted }}> proj.</Text> : null}
                  </Text>
                  <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.cell, { color: colors.text }]}>{fmt(Math.round(row.plaintiff))}</Text>
                  <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.cell, { color: colors.text }]}>{fmt(Math.round(row.defendant))}</Text>
                  <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.cell, { color: colors.muted }]}>{fmt(Math.round(row.gap))}</Text>
                </View>
              ))}
              {data.intersectRound % 1 !== 0 ? (
                <View style={[styles.row, { borderBottomColor: colors.border }]}>
                  <Text style={[styles.roundCell, styles.meet, { color: colors.success }]}>{data.intersectRound.toFixed(1)} meet</Text>
                  <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.cell, styles.meet, styles.meetValue, { color: colors.success }]}>
                    {fmt(Math.round(data.intersectValue))}
                  </Text>
                  <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.cell, { color: colors.muted }]}>{fmt(0)}</Text>
                </View>
              ) : null}
              <Note>Rounds after 2 are projected from each side’s first move.</Note>
            </View>
          </>
        ) : (
          <View style={styles.empty}>
            {result && !result.converges ? (
              <>
                <Text style={[styles.noConverge, { color: colors.text }]}>No convergence</Text>
                <Text style={[styles.emptyText, { color: colors.muted }]}>{result.reason}</Text>
              </>
            ) : (
              <Text style={[styles.emptyText, { color: colors.muted }]}>Enter all four offers to see the projection</Text>
            )}
          </View>
        )}
      </Card>
      </ScreenOnly>
      </Results>
    </ToolScreen>
  );
}

const styles = StyleSheet.create({
  party: { flexDirection: "row", alignItems: "center", gap: 8 },
  partyName: { fontSize: 17, fontWeight: "600" },
  dot: { width: 12, height: 12, borderRadius: 6 },
  panel: { borderWidth: 1, borderRadius: 10, padding: 12, gap: 12 },
  panelText: { fontSize: 14, lineHeight: 20 },
  scenario: { flexDirection: "row", gap: 10, minHeight: 44 },
  scenarioText: { flex: 1 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: "center", justifyContent: "center", marginTop: 1 },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
  chart: { minHeight: CHART_H },
  legend: { flexDirection: "row", flexWrap: "wrap", columnGap: 16, rowGap: 6 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendText: { fontSize: 13 },
  tableTitle: { fontSize: 15, fontWeight: "600", marginBottom: 8 },
  row: { flexDirection: "row", gap: 6, paddingVertical: 7, borderBottomWidth: StyleSheet.hairlineWidth },
  head: { fontWeight: "500" },
  roundCell: { flex: 0.8, fontSize: 14 },
  cell: { flex: 1, fontSize: 14, textAlign: "right", fontVariant: ["tabular-nums"] },
  meet: { fontWeight: "600" },
  meetValue: { flex: 2, textAlign: "center" },
  empty: { minHeight: 160, alignItems: "center", justifyContent: "center", gap: 4 },
  noConverge: { fontSize: 16, fontWeight: "600" },
  emptyText: { fontSize: 14, textAlign: "center" },
});
