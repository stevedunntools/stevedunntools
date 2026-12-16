import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G, Line, Path, Text as SvgText } from "react-native-svg";
import { buildBand, buildLineSegments, buildOfferMidpoints, computeOverlapPolygons } from "@web/app/tools/negotiation-visualizer/chart-geometry";
import { offerValues, type Offer } from "@web/app/tools/negotiation-visualizer/logic";
import { formatTickLabel, generateRoundTicks, generateYTicks, pointsToPath } from "@web/lib/chart-utils";
import { fmt } from "@web/lib/format";
import type { ChartColors } from "@/lib/chart-colors";
import { useTheme } from "@/theme";

const CHART_H = 300;
// The right margin holds the "Plaintiff" and "Defendant" names beside the last dot of each line.
const PAD = { top: 20, right: 70, bottom: 44, left: 52 };

/** What a tapped point shows under the chart (the website's hover tooltip). */
type Selected =
  | { kind: "offer"; id: string }
  | { kind: "midpoint"; round: number };

interface Props {
  offers: Offer[];
  showMidpoint: boolean;
  settlement: number | null;
  width: number;
  c: ChartColors;
}

/** The website's negotiation chart, redrawn at the phone's width. Tap a point for its details. */
export function NegotiationChart({ offers, showMidpoint, settlement, width, c }: Props) {
  const { colors } = useTheme();
  const [selected, setSelected] = useState<Selected | null>(null);
  const innerW = width - PAD.left - PAD.right;
  const innerH = CHART_H - PAD.top - PAD.bottom;

  const pOffers = offers.filter((m) => m.party === "plaintiff").sort((a, b) => a.round - b.round);
  const dOffers = offers.filter((m) => m.party === "defendant").sort((a, b) => a.round - b.round);

  if (offers.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={[styles.emptyText, { color: colors.muted }]}>Add offers above to see the chart</Text>
      </View>
    );
  }

  // Midpoint between the two parties, for rounds where both have offered.
  const rounds = Math.max(...offers.map((m) => m.round));
  const roundMidpoints: { round: number; value: number }[] = [];
  for (let r = 1; r <= rounds; r++) {
    const p = pOffers.find((m) => m.round === r);
    const d = dOffers.find((m) => m.round === r);
    if (p && d) roundMidpoints.push({ round: r, value: (offerValues(p).mid + offerValues(d).mid) / 2 });
  }

  const allVals: number[] = [];
  for (const m of offers) {
    const e = offerValues(m);
    allVals.push(e.low, e.high);
  }
  if (showMidpoint) for (const m of roundMidpoints) allVals.push(m.value);
  if (settlement !== null) allVals.push(settlement);
  const rawMin = Math.min(...allVals);
  const rawMax = Math.max(...allVals);
  const padding = Math.max((rawMax - rawMin) * 0.15, Math.abs(rawMax) * 0.1, 1);
  // Anchor at zero only when every value is non-negative, so negative offers still render.
  const yMin = rawMin >= 0 ? Math.max(0, rawMin - padding) : rawMin - padding;
  const yMax = rawMax + padding;
  const xScale = (r: number) => (rounds <= 1 ? PAD.left + innerW / 2 : PAD.left + ((r - 1) / (rounds - 1)) * innerW);
  const yScale = (v: number) => PAD.top + innerH - ((v - yMin) / (yMax - yMin)) * innerH;

  const pBand = buildBand(pOffers, xScale, yScale);
  const dBand = buildBand(dOffers, xScale, yScale);
  const pLines = buildLineSegments(pOffers, xScale, yScale);
  const dLines = buildLineSegments(dOffers, xScale, yScale);
  const overlap = computeOverlapPolygons(pBand, dBand);
  const pMid = buildOfferMidpoints(pOffers, xScale, yScale);
  const dMid = buildOfferMidpoints(dOffers, xScale, yScale);
  const midpointPts = roundMidpoints.map((m) => ({ ...m, x: xScale(m.round), y: yScale(m.value) }));
  const yTicks = generateYTicks(yMin, yMax);
  const xTicks = generateRoundTicks(rounds, Math.max(4, Math.floor(innerW / 28)));

  // A name beside the last dot of each line, in the right margin and level with the dot, so it never
  // sits on its own line. If the two lines end close together, the names are nudged apart.
  const pEnd = pMid[pMid.length - 1];
  const dEnd = dMid[dMid.length - 1];
  const pOnTop = !pEnd || !dEnd || pEnd.y <= dEnd.y;
  const close = !!pEnd && !!dEnd && Math.abs(pEnd.y - dEnd.y) < 14;
  const endLabel = (pt: { x: number; y: number }, text: string, color: string, above: boolean) => ({
    text,
    color,
    x: pt.x + 9,
    y: close ? (above ? pt.y - 4 : pt.y + 12) : pt.y + 4,
    anchor: "start" as const,
  });
  const endLabels = [
    ...(pEnd ? [endLabel(pEnd, "Plaintiff", c.plaintiff, pOnTop)] : []),
    ...(dEnd ? [endLabel(dEnd, "Defendant", c.defendant, !pOnTop)] : []),
  ];

  const settleY = settlement !== null ? yScale(settlement) : 0;

  let detail: { title: string; color: string; lines: string[] } | null = null;
  if (selected?.kind === "offer") {
    const m = offers.find((o) => o.id === selected.id);
    if (m) {
      const v = offerValues(m);
      detail = {
        title: `${m.party === "plaintiff" ? "Plaintiff" : "Defendant"} · Round ${m.round}`,
        color: m.party === "plaintiff" ? c.plaintiff : c.defendant,
        lines: m.type === "number" ? [fmt(v.mid)] : [`Midpoint: ${fmt(v.mid)}`, `Range: ${fmt(v.low)} – ${fmt(v.high)}`],
      };
    }
  } else if (selected?.kind === "midpoint" && showMidpoint) {
    const m = roundMidpoints.find((x) => x.round === selected.round);
    if (m) detail = { title: `Midpoint · Round ${m.round}`, color: c.projected, lines: [fmt(m.value)] };
  }

  const dots = (list: Offer[], pts: { x: number; y: number }[], color: string, name: string) =>
    list.map((m, i) => {
      const v = offerValues(m);
      const on = selected?.kind === "offer" && selected.id === m.id;
      return (
        <G key={m.id}>
          <Circle cx={pts[i].x} cy={pts[i].y} r={on ? 6.5 : 4.5} fill={color} stroke={c.halo} strokeWidth={1.5} />
          <Circle
            cx={pts[i].x}
            cy={pts[i].y}
            r={20}
            fill="transparent"
            onPress={() => setSelected(on ? null : { kind: "offer", id: m.id })}
            accessibilityLabel={`${name} round ${m.round}: ${m.type === "number" ? fmt(v.mid) : `${fmt(v.low)} to ${fmt(v.high)}`}`}
          />
        </G>
      );
    });

  return (
    <View>
      <Svg width={width} height={CHART_H} accessibilityLabel="Negotiation chart showing offers and brackets from both parties">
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

        {pBand.polygon.length >= 3 ? <Path d={pointsToPath(pBand.polygon, true)} fill={c.plaintiff} fillOpacity={0.15} /> : null}
        {dBand.polygon.length >= 3 ? <Path d={pointsToPath(dBand.polygon, true)} fill={c.defendant} fillOpacity={0.15} /> : null}
        {/* Where the brackets overlap, cover both tints and show green instead. */}
        {overlap.map((poly, i) => (
          <G key={`overlap-${i}`}>
            <Path d={pointsToPath(poly, true)} fill={c.halo} />
            <Path d={pointsToPath(poly, true)} fill={c.projected} fillOpacity={0.25} />
          </G>
        ))}
        {[pBand.upperEdge, pBand.lowerEdge].map((edge, i) =>
          edge.length > 1 ? <Path key={`pe-${i}`} d={pointsToPath(edge)} fill="none" stroke={c.plaintiff} strokeOpacity={0.4} strokeWidth={1} /> : null,
        )}
        {[dBand.upperEdge, dBand.lowerEdge].map((edge, i) =>
          edge.length > 1 ? <Path key={`de-${i}`} d={pointsToPath(edge)} fill="none" stroke={c.defendant} strokeOpacity={0.4} strokeWidth={1} /> : null,
        )}

        {pLines.solid.map((seg, i) => <Path key={`ps-${i}`} d={pointsToPath(seg)} fill="none" stroke={c.plaintiff} strokeWidth={1.5} />)}
        {pLines.dotted.map((seg, i) => <Path key={`pd-${i}`} d={pointsToPath(seg)} fill="none" stroke={c.plaintiff} strokeWidth={1.5} strokeDasharray="5 3" />)}
        {dLines.solid.map((seg, i) => <Path key={`ds-${i}`} d={pointsToPath(seg)} fill="none" stroke={c.defendant} strokeWidth={1.5} />)}
        {dLines.dotted.map((seg, i) => <Path key={`dd-${i}`} d={pointsToPath(seg)} fill="none" stroke={c.defendant} strokeWidth={1.5} strokeDasharray="5 3" />)}

        {showMidpoint && midpointPts.length > 1 ? (
          <Path d={pointsToPath(midpointPts)} fill="none" stroke={c.projected} strokeWidth={1.5} strokeDasharray="4 3" />
        ) : null}

        {endLabels.map((l) => (
          <G key={l.text}>
            <SvgText x={l.x} y={l.y} textAnchor={l.anchor} fontSize={11} fontWeight="600" stroke={c.halo} strokeWidth={4} strokeLinejoin="round" fill={c.halo}>
              {l.text}
            </SvgText>
            <SvgText x={l.x} y={l.y} textAnchor={l.anchor} fontSize={11} fontWeight="600" fill={l.color}>
              {l.text}
            </SvgText>
          </G>
        ))}

        {settlement !== null ? (
          <G>
            <Line x1={PAD.left} y1={settleY} x2={PAD.left + innerW} y2={settleY} stroke={c.settlement} strokeWidth={2} strokeDasharray="7 4" />
            <SvgText x={PAD.left + innerW - 6} y={settleY < PAD.top + 20 ? settleY + 16 : settleY - 8} textAnchor="end" fontSize={12} fontWeight="600" fill={c.settlement}>
              {`Settled: ${fmt(settlement)}`}
            </SvgText>
          </G>
        ) : null}

        {dots(pOffers, pMid, c.plaintiff, "Plaintiff")}
        {dots(dOffers, dMid, c.defendant, "Defendant")}
        {showMidpoint
          ? midpointPts.map((p) => {
              const on = selected?.kind === "midpoint" && selected.round === p.round;
              return (
                <G key={`mid-${p.round}`}>
                  <Circle cx={p.x} cy={p.y} r={on ? 6 : 4} fill={c.projected} stroke={c.halo} strokeWidth={1.5} />
                  <Circle
                    cx={p.x}
                    cy={p.y}
                    r={20}
                    fill="transparent"
                    onPress={() => setSelected(on ? null : { kind: "midpoint", round: p.round })}
                    accessibilityLabel={`Midpoint round ${p.round}: ${fmt(p.value)}`}
                  />
                </G>
              );
            })
          : null}
      </Svg>
      <View style={[styles.detail, { borderColor: colors.border, backgroundColor: colors.field }]} accessibilityLiveRegion="polite">
        {detail ? (
          <>
            <Text style={[styles.detailTitle, { color: detail.color }]}>{detail.title}</Text>
            <Text style={[styles.detailText, { color: colors.text }]}>{detail.lines.join("  ·  ")}</Text>
          </>
        ) : (
          <Text style={[styles.detailText, { color: colors.muted }]}>Tap a point on the chart to see its amount.</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { height: 160, alignItems: "center", justifyContent: "center" },
  emptyText: { fontSize: 14 },
  detail: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, minHeight: 52, justifyContent: "center", marginTop: 4 },
  detailTitle: { fontSize: 13, fontWeight: "600" },
  detailText: { fontSize: 14, fontVariant: ["tabular-nums"] },
});
