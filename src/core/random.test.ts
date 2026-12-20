import { describe, expect, it } from "vitest";
import { randomValue, seedRandom, stepRandom } from "./random";

function rolls(seed: number, count: number): number[] {
  const out: number[] = [];
  let state = seedRandom(seed);
  for (let i = 0; i < count; i++) {
    state = stepRandom(state);
    out.push(randomValue(state));
  }
  return out;
}

describe("seeded generator", () => {
  it("gives the same rolls for the same seed", () => {
    expect(rolls(1234, 100)).toEqual(rolls(1234, 100));
  });

  it("gives different rolls for different seeds", () => {
    expect(rolls(1, 20)).not.toEqual(rolls(2, 20));
  });

  it("resumes the sequence from a stored state", () => {
    let state = seedRandom(99);
    for (let i = 0; i < 40; i++) state = stepRandom(state);
    const stored: number = JSON.parse(JSON.stringify(state));

    const resumed: number[] = [];
    let next = stored;
    for (let i = 0; i < 60; i++) {
      next = stepRandom(next);
      resumed.push(randomValue(next));
    }

    expect(resumed).toEqual(rolls(99, 100).slice(40));
  });

  it("spreads rolls evenly over [0, 1)", () => {
    const buckets = new Array<number>(10).fill(0);
    let lowest = Infinity;
    let highest = -Infinity;
    for (const roll of rolls(7, 100_000)) {
      lowest = Math.min(lowest, roll);
      highest = Math.max(highest, roll);
      buckets[Math.floor(roll * 10)]!++;
    }
    expect(lowest).toBeGreaterThanOrEqual(0);
    expect(highest).toBeLessThan(1);
    for (const count of buckets) {
      expect(count).toBeGreaterThan(9_500);
      expect(count).toBeLessThan(10_500);
    }
  });
});
