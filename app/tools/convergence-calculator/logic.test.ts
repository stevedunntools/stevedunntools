import { describe, it, expect } from "vitest";
import { computeIntersection, desiredMoves, TrendInputs, projectedRounds } from "./logic";

// Steve's worked example: plaintiff 500k → 450k, defendant 50k → 75k.
// Gap of 375k closes at 75k per round → meet 5 moves later (round 7) at 200k.
const BASE: TrendInputs = { p1: 500000, p2: 450000, d1: 50000, d2: 75000 };

describe("computeIntersection", () => {
  it("projects converging trends to their intersection", () => {
    const r = computeIntersection(BASE);
    expect(r.converges).toBe(true);
    if (r.converges) {
      expect(r.intersectRound).toBeCloseTo(7, 5);
      expect(r.intersectValue).toBeCloseTo(200000, 5);
    }
  });

  it("handles fractional intersection rounds", () => {
    const r = computeIntersection({ p1: 500000, p2: 400000, d1: 50000, d2: 150000 });
    expect(r.converges).toBe(true);
    if (r.converges) {
      expect(r.intersectRound).toBeCloseTo(3.25, 5);
      expect(r.intersectValue).toBeCloseTo(275000, 5);
    }
  });

  it("reports parallel trends", () => {
    const r = computeIntersection({ p1: 500000, p2: 400000, d1: 100000, d2: 0 });
    expect(r.converges).toBe(false);
  });

  it("reports diverging trends", () => {
    const r = computeIntersection({ p1: 400000, p2: 500000, d1: 150000, d2: 50000 });
    expect(r.converges).toBe(false);
  });

  it("reports trends that cross between rounds 1 and 2 as already crossed, not diverging", () => {
    // Plaintiff drops below defendant's ascending line by round 2.
    const r = computeIntersection({ p1: 500000, p2: 100000, d1: 50000, d2: 200000 });
    expect(r.converges).toBe(false);
    if (!r.converges) expect(r.reason).toMatch(/already crossed/);
  });

  it("refuses near-parallel trends that would converge thousands of rounds out", () => {
    // Plaintiff creeps down $1/round; the naive intersection is ~500,001
    // rounds out, which would hang the chart trying to render it.
    const r = computeIntersection({ p1: 500000, p2: 499999, d1: 0, d2: 0 });
    expect(r.converges).toBe(false);
    if (!r.converges) expect(r.reason).toMatch(/too far out/);
  });

  it("still reports intersections just inside the round cap", () => {
    // Intersection exactly at round 50: gap 490k, closing 10k/round.
    const r = computeIntersection({ p1: 500000, p2: 490000, d1: 10000, d2: 10000 });
    expect(r.converges).toBe(true);
    if (r.converges) expect(r.intersectRound).toBeCloseTo(50, 5);
  });
});

describe("desiredMoves", () => {
  it("has the defendant enlarge when the target is above the projected intersection", () => {
    const r = desiredMoves(BASE, 250000);
    expect(r).toMatchObject({
      kind: "ok",
      adjustParty: "defendant",
      adjustNeeded: 35000, // (250k − 75k) / 5
      adjustCurrent: 25000,
      otherParty: "plaintiff",
      otherNeeded: 40000, // (450k − 250k) / 5
      otherCurrent: 50000,
      movesRemaining: 5,
    });
  });

  it("computes the hold-plaintiff-constant scenario", () => {
    const r = desiredMoves(BASE, 250000);
    expect(r?.kind).toBe("ok");
    if (r?.kind === "ok") {
      // Plaintiff at 50k/move reaches 250k in (450k − 250k)/50k = 4 moves;
      // defendant then needs (250k − 75k)/4 = 43,750 per move.
      expect(r.holdPlaintiff).toEqual({
        heldParty: "plaintiff",
        heldIncrement: 50000,
        movingParty: "defendant",
        neededIncrement: 43750,
        currentIncrement: 25000,
        moves: 4,
      });
    }
  });

  it("computes the hold-defendant-constant scenario", () => {
    const r = desiredMoves(BASE, 250000);
    expect(r?.kind).toBe("ok");
    if (r?.kind === "ok") {
      // Defendant at 25k/move reaches 250k in (250k − 75k)/25k = 7 moves;
      // plaintiff then needs (450k − 250k)/7 ≈ 28,571.43 per move.
      expect(r.holdDefendant).toMatchObject({
        heldParty: "defendant",
        heldIncrement: 25000,
        movingParty: "plaintiff",
        currentIncrement: 50000,
        moves: 7,
      });
      expect(r.holdDefendant!.neededIncrement).toBeCloseTo(200000 / 7, 5);
    }
  });

  it("omits a hold scenario when the held side isn't moving", () => {
    // Flat plaintiff: its line never reaches the target, so that scenario
    // is impossible; the defendant-constant scenario still works.
    const inputs: TrendInputs = { p1: 400000, p2: 400000, d1: 100000, d2: 200000 };
    const r = desiredMoves(inputs, 300000);
    expect(r?.kind).toBe("ok");
    if (r?.kind === "ok") {
      expect(r.holdPlaintiff).toBeNull();
      expect(r.holdDefendant).toMatchObject({
        heldParty: "defendant",
        movingParty: "plaintiff",
        neededIncrement: 100000, // (400k − 300k) / 1 move
        moves: 1,
      });
    }
  });

  it("has the plaintiff enlarge when the target is below the projected intersection", () => {
    const r = desiredMoves(BASE, 150000);
    expect(r).toMatchObject({
      kind: "ok",
      adjustParty: "plaintiff",
      adjustNeeded: 60000, // (450k − 150k) / 5
      adjustCurrent: 50000,
      otherParty: "defendant",
      otherNeeded: 15000, // (150k − 75k) / 5
      otherCurrent: 25000,
    });
  });

  it("works with fractional moves remaining", () => {
    const inputs: TrendInputs = { p1: 500000, p2: 400000, d1: 50000, d2: 150000 };
    const r = desiredMoves(inputs, 300000); // above V=275k → defendant enlarges
    expect(r).toMatchObject({
      kind: "ok",
      adjustParty: "defendant",
      otherParty: "plaintiff",
      movesRemaining: 1.25,
    });
    if (r?.kind === "ok") {
      expect(r.adjustNeeded).toBeCloseTo(120000, 5); // (300k − 150k) / 1.25
      expect(r.otherNeeded).toBeCloseTo(80000, 5); // (400k − 300k) / 1.25
    }
  });

  it("rejects targets outside the parties' most recent offers", () => {
    expect(desiredMoves(BASE, 500000)).toEqual({ kind: "outside", low: 75000, high: 450000 });
    expect(desiredMoves(BASE, 50000)).toEqual({ kind: "outside", low: 75000, high: 450000 });
    // Endpoints themselves are excluded
    expect(desiredMoves(BASE, 450000)).toEqual({ kind: "outside", low: 75000, high: 450000 });
  });

  it("recognizes a target that equals the projected intersection", () => {
    expect(desiredMoves(BASE, 200000)).toEqual({ kind: "already-there" });
  });

  it("reports no moves left when the trends meet at the latest offers", () => {
    const inputs: TrendInputs = { p1: 300000, p2: 200000, d1: 100000, d2: 200000 };
    expect(desiredMoves(inputs, 200000)).toEqual({ kind: "no-moves-left" });
  });

  it("returns null when the trends don't converge at all", () => {
    const diverging: TrendInputs = { p1: 400000, p2: 500000, d1: 150000, d2: 50000 };
    expect(desiredMoves(diverging, 250000)).toBeNull();
  });
});

describe("projectedRounds", () => {
  it("lists both sides' offers at each whole round up to the meeting point", () => {
    // 500k → 400k and 50k → 150k meet at round 3.25 ($275,000)
    const inputs = { p1: 500000, p2: 400000, d1: 50000, d2: 150000 };
    expect(projectedRounds(inputs, 3.25)).toEqual([
      { round: 1, plaintiff: 500000, defendant: 50000, gap: 450000 },
      { round: 2, plaintiff: 400000, defendant: 150000, gap: 250000 },
      { round: 3, plaintiff: 300000, defendant: 250000, gap: 50000 },
    ]);
  });
  it("includes the meeting round when it is a whole number", () => {
    const rows = projectedRounds({ p1: 500, p2: 400, d1: 100, d2: 200 }, 3);
    expect(rows[rows.length - 1]).toEqual({ round: 3, plaintiff: 300, defendant: 300, gap: 0 });
  });
});

describe("parallel-trend tolerance", () => {
  it("treats equal negative slopes as parallel", () => {
    const r = computeIntersection({ p1: 500000, p2: 400000, d1: 300000, d2: 200000 });
    expect(r.converges).toBe(false);
  });
});
