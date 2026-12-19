import { describe, expect, it } from "vitest";
import { applyCommand, newGame, selectLastDig, selectOdds, type GameState, type TierId, type TierLuck } from ".";

interface DigSeen {
  /** Each tier as shown just before the Dig. */
  readonly before: readonly TierLuck[];
  /** Each tier as shown just after the Dig. */
  readonly after: readonly TierLuck[];
  /** The rank of the Find's tier, 0 for the most common. */
  readonly foundRank: number;
}

/** Digs `digs` times from a new game, recording what each tier shows around every Dig. */
function digMany(digs: number, seed: number): DigSeen[] {
  let game: GameState = newGame(seed);
  const rank = new Map<TierId, number>(selectOdds(game).map(({ tier }, index) => [tier, index]));
  const seen: DigSeen[] = [];
  for (let i = 0; i < digs; i++) {
    const before = selectOdds(game);
    game = applyCommand(game, { type: "dig" });
    seen.push({ before, after: selectOdds(game), foundRank: rank.get(selectLastDig(game)!.tier)! });
  }
  return seen;
}

describe("bad-luck protection", () => {
  it("a new game has made no Digs towards any ceiling", () => {
    for (const { digsSince } of selectOdds(newGame(4))) expect(digsSince).toBe(0);
  });

  it("at a tier's ceiling the next Dig yields that tier or better, and never later", () => {
    const reached = new Map<TierId, number>();
    const late: string[] = [];
    const missed: string[] = [];

    digMany(20_000, 11).forEach(({ before, foundRank }, dig) => {
      before.forEach(({ tier, ceiling, digsSince }, rank) => {
        if (digsSince > ceiling) late.push(`${tier} at ${digsSince}/${ceiling} before Dig ${dig + 1}`);
        if (digsSince !== ceiling) return;
        reached.set(tier, (reached.get(tier) ?? 0) + 1);
        if (foundRank < rank) missed.push(`${tier} at its ceiling on Dig ${dig + 1}`);
      });
    });

    expect(late).toEqual([]);
    expect(missed).toEqual([]);
    for (const { tier, ceiling } of selectOdds(newGame(11))) {
      expect(ceiling, `${tier} has a ceiling`).toBeGreaterThanOrEqual(0);
      expect(reached.get(tier) ?? 0, `${tier} reached its ceiling`).toBeGreaterThan(0);
    }
  });

  it("a Find resets the count of its tier and of every more common tier, and every rarer tier counts the Dig", () => {
    const seen = digMany(5_000, 12);

    for (const { before, after, foundRank } of seen) {
      const expected = before.map(({ digsSince }, rank) => (rank <= foundRank ? 0 : digsSince + 1));
      expect(after.map(({ digsSince }) => digsSince)).toEqual(expected);
    }
    const foundRanks = new Set(seen.map(({ foundRank }) => foundRank));
    expect(foundRanks.size).toBe(seen[0]!.before.length);
  });
});
