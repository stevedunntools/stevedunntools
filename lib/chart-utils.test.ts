import { describe, it, expect } from "vitest";
import { pointsToPath, generateYTicks, formatTickLabel, generateRoundTicks } from "./chart-utils";

describe("pointsToPath", () => {
  it("returns an empty string for no points", () => {
    expect(pointsToPath([])).toBe("");
  });

  it("builds an open path", () => {
    expect(pointsToPath([{ x: 0, y: 0 }, { x: 10, y: 20 }])).toBe("M0.0,0.0 L10.0,20.0");
  });

  it("closes the path when requested", () => {
    expect(pointsToPath([{ x: 0, y: 0 }, { x: 10, y: 20 }], true)).toBe(
      "M0.0,0.0 L10.0,20.0 Z"
    );
  });
});

describe("generateYTicks", () => {
  it("returns ticks within the range", () => {
    const ticks = generateYTicks(0, 1000000);
    expect(ticks.length).toBeGreaterThan(1);
    for (const t of ticks) {
      expect(t).toBeGreaterThanOrEqual(0);
      expect(t).toBeLessThanOrEqual(1000000);
    }
  });

  it("steps by 1, 2, 2.5 or 5 times a power of ten", () => {
    expect(generateYTicks(0, 3000)).toEqual([0, 1000, 2000, 3000]);
    expect(generateYTicks(0, 345000)).toEqual([0, 100000, 200000, 300000]);
    expect(generateYTicks(0, 575000)).toEqual([0, 200000, 400000]);
    expect(generateYTicks(0, 1100)).toEqual([0, 250, 500, 750, 1000]);
  });

  it("never labels two ticks the same", () => {
    for (const max of [1100, 3000, 7400, 12000, 48000, 345000, 575000, 2300000]) {
      const labels = generateYTicks(0, max).map(formatTickLabel);
      expect(new Set(labels).size).toBe(labels.length);
    }
  });

  it("handles a degenerate range", () => {
    expect(generateYTicks(100, 100)).toEqual([100]);
  });

  it("handles negative ranges", () => {
    const ticks = generateYTicks(-500000, 500000);
    expect(ticks.some((t) => t < 0)).toBe(true);
    expect(ticks.some((t) => t >= 0)).toBe(true);
  });
});

describe("formatTickLabel", () => {
  it("formats thousands and millions", () => {
    expect(formatTickLabel(500000)).toBe("$500k");
    expect(formatTickLabel(1500000)).toBe("$1.5M");
    expect(formatTickLabel(2000000)).toBe("$2M");
    expect(formatTickLabel(500)).toBe("$500");
  });

  it("formats negative values", () => {
    expect(formatTickLabel(-500000)).toBe("-$500k");
  });

  it("never produces $1000k near the million boundary", () => {
    expect(formatTickLabel(999600)).toBe("$1.0M");
    expect(formatTickLabel(999400)).toBe("$999k");
    expect(formatTickLabel(1000000)).toBe("$1M");
  });
});

describe("generateRoundTicks", () => {
  it("labels every round when there are few", () => {
    expect(generateRoundTicks(4)).toEqual([1, 2, 3, 4]);
    expect(generateRoundTicks(12)).toHaveLength(12);
  });
  it("strides long negotiations and always ends on the last round", () => {
    const ticks = generateRoundTicks(60);
    expect(ticks.length).toBeLessThanOrEqual(13);
    expect(ticks[0]).toBe(1);
    expect(ticks[ticks.length - 1]).toBe(60);
  });
  it("does not crowd the final label", () => {
    // stride 2: 1,3,...,13 — 13 is the last round, no duplicate
    expect(generateRoundTicks(13)).toEqual([1, 3, 5, 7, 9, 11, 13]);
    // stride 3 for 26 rounds: ...,22,25 then 26 would touch 25, so 25 is dropped
    const t26 = generateRoundTicks(26);
    expect(t26.slice(-2)).toEqual([22, 26]);
  });
  it("returns nothing for an empty chart", () => {
    expect(generateRoundTicks(0)).toEqual([]);
  });
});
