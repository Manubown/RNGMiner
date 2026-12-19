import { describe, expect, it } from "vitest";
import { applyCommand, newGame, selectHeld, selectOdds, type TierId } from ".";

describe("shown odds", () => {
  it("match how often each rarity tier is found over a long run", () => {
    const digs = 200_000;
    let game = newGame(5);
    for (let i = 0; i < digs; i++) game = applyCommand(game, { type: "dig" });

    const foundByTier = new Map<TierId, number>();
    for (const held of selectHeld(game)) {
      foundByTier.set(held.tier, (foundByTier.get(held.tier) ?? 0) + held.count);
    }
    const shown = selectOdds(game);

    expect(shown.length).toBeGreaterThan(1);
    expect([...foundByTier.keys()].sort()).toEqual(shown.map((tier) => tier.tier).sort());
    for (const { tier, odds } of shown) {
      const frequency = (foundByTier.get(tier) ?? 0) / digs;
      const standardError = Math.sqrt((odds * (1 - odds)) / digs);
      expect(Math.abs(frequency - odds)).toBeLessThan(4 * standardError);
    }
  });
});
