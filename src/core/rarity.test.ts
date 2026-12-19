import { describe, expect, it } from "vitest";
import {
  applyCommand,
  CONTENT,
  newGame,
  selectHeld,
  selectLastDig,
  selectOdds,
  type Content,
  type FindId,
  type LastDig,
} from ".";

/** The game's content without Story Missions, so that only Digs add to what the player holds. */
const content: Content = { ...CONTENT, storyChain: [] };

/** The Dig record of each of the next `digs` Digs, and the game after them. */
function digMany(digs: number, seed: number) {
  let game = newGame(seed);
  const lastDigs: LastDig[] = [];
  for (let i = 0; i < digs; i++) {
    game = applyCommand(game, { type: "dig" }, content);
    lastDigs.push(selectLastDig(game)!);
  }
  return { game, lastDigs };
}

describe("Ore and Relics", () => {
  it("Finds from the common tiers are Ore, Finds from the rare tiers are Relics", () => {
    const { game, lastDigs } = digMany(5_000, 8);
    const rank = new Map(selectOdds(game).map(({ tier }, index) => [tier, index]));

    const oreRanks = lastDigs.filter((dig) => dig.kind === "ore").map((dig) => rank.get(dig.tier)!);
    const relicRanks = lastDigs.filter((dig) => dig.kind === "relic").map((dig) => rank.get(dig.tier)!);

    expect(oreRanks.length + relicRanks.length).toBe(lastDigs.length);
    expect(oreRanks.length).toBeGreaterThan(0);
    expect(relicRanks.length).toBeGreaterThan(0);
    expect(Math.max(...oreRanks)).toBeLessThan(Math.min(...relicRanks));
    for (const held of selectHeld(game)) {
      expect(held.kind).toBe(rank.get(held.tier)! <= Math.max(...oreRanks) ? "ore" : "relic");
    }
  });

  it("each kind of Ore stacks into one count of every Dig that yielded it", () => {
    const { game, lastDigs } = digMany(2_000, 9);
    const dugOre = new Map<FindId, number>();
    for (const dig of lastDigs) {
      if (dig.kind === "ore") dugOre.set(dig.find, (dugOre.get(dig.find) ?? 0) + 1);
    }

    const heldOre = selectHeld(game).filter((held) => held.kind === "ore");

    expect(dugOre.size).toBeGreaterThan(1);
    expect(new Set(heldOre.map((held) => held.find)).size).toBe(heldOre.length);
    expect(Object.fromEntries(heldOre.map(({ find, count }) => [find, count]))).toEqual(Object.fromEntries(dugOre));
  });

  it("each Relic has a name of its own, and the rare tiers hold several", () => {
    const { game } = digMany(20_000, 10);

    const relics = selectHeld(game).filter((held) => held.kind === "relic");
    const names = selectHeld(game).map((held) => held.name);

    expect(relics.length).toBeGreaterThan(2);
    for (const relic of relics) {
      expect(relic.name).not.toBe("");
      expect(names.filter((name) => name === relic.name)).toHaveLength(1);
    }
  });
});
