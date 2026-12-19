import { describe, expect, it } from "vitest";
import { applyCommand, newGame, selectLastDig, selectOdds, type TierId } from ".";

describe("shown odds", () => {
  it("match how often each rarity tier is found over a long run, with bad-luck protection active", () => {
    const digs = 200_000;
    let game = newGame(5);
    const foundByTier = new Map<TierId, number>();
    const guaranteedByTier = new Map<TierId, number>();
    for (let i = 0; i < digs; i++) {
      for (const { tier, ceiling, digsSince } of selectOdds(game)) {
        if (ceiling > 0 && digsSince === ceiling) guaranteedByTier.set(tier, (guaranteedByTier.get(tier) ?? 0) + 1);
      }
      game = applyCommand(game, { type: "dig" });
      const { tier } = selectLastDig(game)!;
      foundByTier.set(tier, (foundByTier.get(tier) ?? 0) + 1);
    }
    const shown = selectOdds(game);

    expect(shown.length).toBeGreaterThan(1);
    expect([...foundByTier.keys()].sort()).toEqual(shown.map((tier) => tier.tier).sort());
    for (const { tier, ceiling } of shown) {
      if (ceiling > 0) expect(guaranteedByTier.get(tier) ?? 0, `Digs at the ${tier} ceiling`).toBeGreaterThan(100);
    }
    for (const { tier, odds } of shown) {
      const frequency = (foundByTier.get(tier) ?? 0) / digs;
      const standardError = Math.sqrt((odds * (1 - odds)) / digs);
      expect(Math.abs(frequency - odds), `${tier} shown ${odds}, found ${frequency}`).toBeLessThan(4 * standardError);
    }
  });
});
