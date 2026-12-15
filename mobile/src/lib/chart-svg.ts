import { buildBand, buildLineSegments, buildOfferMidpoints, computeOverlapPolygons } from "@web/app/tools/negotiation-visualizer/chart-geometry";
import { offerValues, type Offer } from "@web/app/tools/negotiation-visualizer/logic";
import {
  BLUE,
  CHART_H,
  CHART_W,
  GREEN,
  INNER_H,
  INNER_W,
  PAD,
  RED,
  formatTickLabel,
  generateRoundTicks,
  generateYTicks,
  pointsToPath,
  type Pt,
} from "@web/lib/chart-utils";
import { fmt } from "@web/lib/format";

/**
 * The two charts as SVG markup for PDF reports. They follow the website's
 * charts (same size, colours and geometry helpers), always in light colours,
 * with each point's amount printed beside it since a page cannot be tapped.
 */

const VIOLET = "#7C3AED";
const AMBER = "#B45309";
const MUTED = "#6B7280";
const FONT = `font-family="-apple-system, Helvetica, Arial, sans-serif"`;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function text(x: number, y: number, body: string, opts: { anchor?: string; size?: number; fill?: string; bold?: boolean; halo?: boolean } = {}) {
  const { anchor = "start", size = 11, fill = MUTED, bold = false, halo = false } = opts;
  const attrs = `x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" font-size="${size}" ${bold ? 'font-weight="600" ' : ""}${FONT}`;
  const back = halo ? `<text ${attrs} fill="white" stroke="white" stroke-width="4" stroke-linejoin="round">${esc(body)}</text>` : "";
  return `${back}<text ${attrs} fill="${fill}">${esc(body)}</text>`;
}

const line = (pts: Pt[], stroke: string, width: number, dash?: string, opacity?: number) =>
  `<path d="${pointsToPath(pts)}" fill="none" stroke="${stroke}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ""}${opacity ? ` opacity="${opacity}"` : ""}/>`;

const dot = (p: Pt, r: number, fill: string) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${fill}" stroke="white" stroke-width="1.5"/>`;

function frame(yTicks: number[], xTicks: number[], xScale: (r: number) => number, yScale: (v: number) => number): string {
  const parts: string[] = [];
  for (const v of yTicks) {
    parts.push(`<line x1="${PAD.left}" y1="${yScale(v).toFixed(1)}" x2="${PAD.left + INNER_W}" y2="${yScale(v).toFixed(1)}" stroke="#E5E7EB" stroke-width="1"/>`);
    parts.push(text(PAD.left - 10, yScale(v) + 4, formatTickLabel(v), { anchor: "end" }));
  }
  for (const r of xTicks) parts.push(text(xScale(r), CHART_H - PAD.bottom + 25, String(r), { anchor: "middle", size: 12 }));
  parts.push(text(PAD.left + INNER_W / 2, CHART_H - 5, "Round", { anchor: "middle", size: 12 }));
  parts.push(`<line x1="${PAD.left}" y1="${PAD.top}" x2="${PAD.left}" y2="${PAD.top + INNER_H}" stroke="#D1D5DB" stroke-width="1"/>`);
  parts.push(`<line x1="${PAD.left}" y1="${PAD.top + INNER_H}" x2="${PAD.left + INNER_W}" y2="${PAD.top + INNER_H}" stroke="#D1D5DB" stroke-width="1"/>`);
  return parts.join("");
}

const wrap = (body: string, label: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CHART_W} ${CHART_H}" role="img" aria-label="${esc(label)}">${body}</svg>`;

export interface TrendData {
  p1: number;
  p2: number;
  d1: number;
  d2: number;
  intersectRound: number;
  intersectValue: number;
}

/** Point of Intersection: both sides' two offers, projected to where they meet. */
export function trendChartSvg(data: TrendData, desired: { round: number; value: number } | null): string {
  const { p1, p2, d1, d2, intersectRound, intersectValue } = data;
  const maxRound = Math.min(60, Math.max(Math.ceil(intersectRound) + 1, desired ? Math.ceil(desired.round) + 1 : 0, 4));
  const vals = [p1, p2, d1, d2, intersectValue, p1 + (p2 - p1) * (maxRound - 1), d1 + (d2 - d1) * (maxRound - 1)];
  if (desired) vals.push(desired.value);
  const rawMin = Math.min(...vals);
  const rawMax = Math.max(...vals);
  const padding = Math.max((rawMax - rawMin) * 0.15, rawMax * 0.1, 1);
  const yMin = rawMin >= 0 ? Math.max(0, rawMin - padding) : rawMin - padding;
  const yMax = rawMax + padding;
  const xScale = (r: number) => PAD.left + ((r - 1) / (maxRound - 1)) * INNER_W;
  const yScale = (v: number) => PAD.top + INNER_H - ((v - yMin) / (yMax - yMin)) * INNER_H;

  const pA = { x: xScale(1), y: yScale(p1) };
  const pB = { x: xScale(2), y: yScale(p2) };
  const dA = { x: xScale(1), y: yScale(d1) };
  const dB = { x: xScale(2), y: yScale(d2) };
  const meet = { x: xScale(intersectRound), y: yScale(intersectValue) };
  const parts = [frame(generateYTicks(yMin, yMax), generateRoundTicks(maxRound), xScale, yScale)];
  parts.push(line([pA, pB], BLUE, 2), line([dA, dB], RED, 2), line([pB, meet], BLUE, 1.5, "5 3"), line([dB, meet], RED, 1.5, "5 3"));
  parts.push(dot(pA, 4.5, BLUE), dot(pB, 4.5, BLUE), dot(dA, 4.5, RED), dot(dB, 4.5, RED));

  const right = meet.x < CHART_W - 110;
  if (desired) {
    const want = { x: xScale(desired.round), y: yScale(desired.value) };
    const wantRight = want.x < CHART_W - 110;
    let labelY = want.y + 4;
    if (Math.abs(want.x - meet.x) < 24) labelY = want.y >= meet.y ? Math.max(labelY, meet.y + 18) : Math.min(labelY, meet.y - 10);
    parts.push(line([pB, want], VIOLET, 1.5, "2 4", 0.8), line([dB, want], VIOLET, 1.5, "2 4", 0.8), dot(want, 6, VIOLET));
    parts.push(text(wantRight ? want.x + 12 : want.x - 12, labelY, fmt(Math.round(desired.value)), { anchor: wantRight ? "start" : "end", fill: VIOLET, bold: true, halo: true }));
  }
  parts.push(dot(meet, 6, GREEN));
  parts.push(text(right ? meet.x + 12 : meet.x - 12, meet.y + 4, fmt(Math.round(intersectValue)), { anchor: right ? "start" : "end", fill: GREEN, bold: true, halo: true }));
  return wrap(parts.join(""), "Chart of both sides' offers projected to their intersection");
}

/** Short dollar label for a point on the chart, e.g. "$400k" or "$300k–$450k". */
function pointLabel(m: Offer): string {
  return m.type === "number" ? formatTickLabel(m.value) : `${formatTickLabel(m.low)}–${formatTickLabel(m.high)}`;
}

/** Negotiation Visualizer: every offer and bracket, with overlap, midpoints and settlement. */
export function negotiationChartSvg(offers: Offer[], showMidpoint: boolean, settlement: number | null): string {
  if (offers.length === 0) return "";
  const pOffers = offers.filter((m) => m.party === "plaintiff").sort((a, b) => a.round - b.round);
  const dOffers = offers.filter((m) => m.party === "defendant").sort((a, b) => a.round - b.round);
  const rounds = Math.max(...offers.map((m) => m.round));

  const mids: { round: number; value: number }[] = [];
  for (let r = 1; r <= rounds; r++) {
    const p = pOffers.find((m) => m.round === r);
    const d = dOffers.find((m) => m.round === r);
    if (p && d) mids.push({ round: r, value: (offerValues(p).mid + offerValues(d).mid) / 2 });
  }

  const vals: number[] = [];
  for (const m of offers) vals.push(offerValues(m).low, offerValues(m).high);
  if (showMidpoint) for (const m of mids) vals.push(m.value);
  if (settlement !== null) vals.push(settlement);
  const rawMin = Math.min(...vals);
  const rawMax = Math.max(...vals);
  const padding = Math.max((rawMax - rawMin) * 0.15, Math.abs(rawMax) * 0.1, 1);
  const yMin = rawMin >= 0 ? Math.max(0, rawMin - padding) : rawMin - padding;
  const yMax = rawMax + padding;
  const xScale = (r: number) => (rounds <= 1 ? PAD.left + INNER_W / 2 : PAD.left + ((r - 1) / (rounds - 1)) * INNER_W);
  const yScale = (v: number) => PAD.top + INNER_H - ((v - yMin) / (yMax - yMin)) * INNER_H;

  const pBand = buildBand(pOffers, xScale, yScale);
  const dBand = buildBand(dOffers, xScale, yScale);
  const overlap = computeOverlapPolygons(pBand, dBand);
  const pLines = buildLineSegments(pOffers, xScale, yScale);
  const dLines = buildLineSegments(dOffers, xScale, yScale);
  const pMid = buildOfferMidpoints(pOffers, xScale, yScale);
  const dMid = buildOfferMidpoints(dOffers, xScale, yScale);

  const parts = [frame(generateYTicks(yMin, yMax), generateRoundTicks(rounds), xScale, yScale)];
  const band = (poly: Pt[], fill: string) => (poly.length >= 3 ? `<path d="${pointsToPath(poly, true)}" fill="${fill}" fill-opacity="0.15"/>` : "");
  parts.push(band(pBand.polygon, BLUE), band(dBand.polygon, RED));
  for (const poly of overlap) {
    parts.push(`<path d="${pointsToPath(poly, true)}" fill="white"/><path d="${pointsToPath(poly, true)}" fill="${GREEN}" fill-opacity="0.25"/>`);
  }
  for (const [b, colour] of [[pBand, BLUE], [dBand, RED]] as const) {
    for (const edge of [b.upperEdge, b.lowerEdge]) if (edge.length > 1) parts.push(line(edge, colour, 1, undefined, 0.4));
  }
  for (const seg of pLines.solid) parts.push(line(seg, BLUE, 1.5));
  for (const seg of pLines.dotted) parts.push(line(seg, BLUE, 1.5, "5 3"));
  for (const seg of dLines.solid) parts.push(line(seg, RED, 1.5));
  for (const seg of dLines.dotted) parts.push(line(seg, RED, 1.5, "5 3"));

  const midPts = mids.map((m) => ({ x: xScale(m.round), y: yScale(m.value) }));
  if (showMidpoint && midPts.length > 1) parts.push(line(midPts, GREEN, 1.5, "4 3"));

  if (settlement !== null) {
    const y = yScale(settlement);
    parts.push(`<line x1="${PAD.left}" y1="${y.toFixed(1)}" x2="${PAD.left + INNER_W}" y2="${y.toFixed(1)}" stroke="${AMBER}" stroke-width="2" stroke-dasharray="7 4"/>`);
    parts.push(text(PAD.left + INNER_W - 6, y < PAD.top + 20 ? y + 16 : y - 8, `Settled: ${fmt(settlement)}`, { anchor: "end", size: 12, fill: AMBER, bold: true, halo: true }));
  }

  // Amount beside each point: the higher side's labels sit above its dots, the lower side's below.
  const pEnd = pMid[pMid.length - 1];
  const dEnd = dMid[dMid.length - 1];
  const pOnTop = !pEnd || !dEnd || pEnd.y <= dEnd.y;
  const labels = (list: Offer[], pts: Pt[], colour: string, above: boolean, name: string) => {
    list.forEach((m, i) => {
      const last = i === list.length - 1;
      const body = last ? `${name} ${pointLabel(m)}` : pointLabel(m);
      const anchor = pts[i].x > CHART_W - 120 ? "end" : pts[i].x < PAD.left + 40 ? "start" : "middle";
      parts.push(text(pts[i].x + (anchor === "start" ? 8 : anchor === "end" ? -8 : 0), above ? pts[i].y - 10 : pts[i].y + 18, body, { anchor, size: 10, fill: colour, bold: true, halo: true }));
    });
  };
  labels(pOffers, pMid, BLUE, pOnTop, "Plaintiff");
  labels(dOffers, dMid, RED, !pOnTop, "Defendant");

  for (const p of pMid) parts.push(dot(p, 4.5, BLUE));
  for (const p of dMid) parts.push(dot(p, 4.5, RED));
  if (showMidpoint) for (const p of midPts) parts.push(dot(p, 4, GREEN));
  return wrap(parts.join(""), "Negotiation chart showing offers and brackets from both parties");
}
