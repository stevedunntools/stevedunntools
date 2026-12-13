/** A 2D point for SVG chart rendering */
export interface Pt {
  x: number;
  y: number;
}

// ---------------------------------------------------------------------------
// Shared chart geometry + palette (negotiation visualizer, convergence calc)
// ---------------------------------------------------------------------------

export const CHART_W = 800;
export const CHART_H = 420;
export const PAD = { top: 20, right: 30, bottom: 50, left: 80 };
export const INNER_W = CHART_W - PAD.left - PAD.right;
export const INNER_H = CHART_H - PAD.top - PAD.bottom;

export const BLUE = "#4A90D9";
export const RED = "#DC2626";
export const GREEN = "#16A34A";

/** Convert an array of points to an SVG path string */
export function pointsToPath(pts: Pt[], closed: boolean = false): string {
  if (pts.length === 0) return "";
  const d = pts
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
  return closed ? d + " Z" : d;
}

/**
 * Round numbers to label on the x-axis: every round up to `maxTicks`, then
 * every 2nd, 3rd, ... so labels never overlap. The last round is always shown.
 */
export function generateRoundTicks(rounds: number, maxTicks: number = 12): number[] {
  if (rounds < 1) return [];
  const stride = Math.max(1, Math.ceil(rounds / maxTicks));
  const ticks: number[] = [];
  for (let r = 1; r <= rounds; r += stride) ticks.push(r);
  if (ticks[ticks.length - 1] !== rounds) {
    // Drop a striding label that would crowd the final one.
    if (rounds - ticks[ticks.length - 1] < stride / 2) ticks.pop();
    ticks.push(rounds);
  }
  return ticks;
}

const NICE_STEPS = [1, 2, 2.5, 5, 10];

/** Generate Y-axis tick values for a given range. Returns sensible defaults for degenerate ranges. */
export function generateYTicks(yMin: number, yMax: number, targetCount: number = 5): number[] {
  const range = yMax - yMin;
  if (range <= 0) return [yMin];

  const rawStep = range / targetCount;
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  if (mag <= 0) return [yMin];

  // Snap up to a step people read easily: 1, 2, 2.5 or 5 times a power of
  // ten. The 1e-9 epsilon guards against float noise like 0.2/0.1 =
  // 2.0000000000000004 rounding up to the next step.
  const ratio = rawStep / mag - 1e-9;
  const step = (NICE_STEPS.find((n) => n >= ratio) ?? 10) * mag;
  if (step <= 0) return [yMin];

  // Build ticks as integer multiples of the step (rather than accumulating
  // v += step) and snap away binary float garbage so sub-dollar scales don't
  // produce labels like "$0.6000000000000001".
  const ticks: number[] = [];
  let i = Math.ceil(yMin / step - 1e-9);
  while (i * step <= yMax + step * 1e-9 && ticks.length < 20) {
    ticks.push(parseFloat((i * step).toPrecision(12)));
    i += 1;
  }
  return ticks.length > 0 ? ticks : [yMin];
}

/** Format a dollar value for Y-axis labels (e.g. "$500k", "$1.5M", "$2B", "-$500k") */
export function formatTickLabel(v: number): string {
  const sign = v < 0 ? "-" : "";
  const abs = Math.abs(v);
  // Round to the nearest million first so values like $999,600,000 become
  // "$1.0B" instead of "$1000M"; likewise thousands → "$1.0M".
  if (Math.round(abs / 1000000) >= 1000) {
    return `${sign}$${(abs / 1000000000).toFixed(abs % 1000000000 === 0 ? 0 : 1)}B`;
  }
  if (Math.round(abs / 1000) >= 1000) {
    return `${sign}$${(abs / 1000000).toFixed(abs % 1000000 === 0 ? 0 : 1)}M`;
  }
  if (abs >= 1000) {
    // Smaller scales keep decimals so neighboring ticks such as $1,500 and
    // $2,000 (or $12,500 and $15,000) never collapse into the same label.
    const decimals = abs < 10000 ? 2 : abs < 100000 ? 1 : 0;
    return `${sign}$${parseFloat((abs / 1000).toFixed(decimals))}k`;
  }
  // Snap float noise and cap at cents so sub-$1000 scales stay readable.
  return `${sign}$${parseFloat(abs.toPrecision(10)).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}
