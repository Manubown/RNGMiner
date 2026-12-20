import { describe, expect, it } from "vitest";
import {
  applyCommand,
  CONTENT,
  newGame,
  selectCollectionLog,
  selectLastDig,
  selectLayers,
  type CollectionLog,
  type Content,
  type FindId,
  type GameState,
} from ".";

/**
 * Two layers added here, without Story Missions: the upper one yields Copper
 * Ore and Amber Fossils, the lower one Copper Ore and Star Idols.
 */
const twoLayers: Content = {
  ...CONTENT,
  storyChain: [],
  layers: [
    {
      name: "Upper Pit",
      requirements: [],
      table: { weights: { common: 1, uncommon: 0, rare: 1, epic: 0 }, finds: ["copperOre", "amberFossil"] },
    },
    {
      name: "Lower Pit",
      requirements: [{ kind: "level", track: "mining", level: 2 }],
      table: { weights: { common: 1, uncommon: 0, rare: 0, epic: 1 }, finds: ["copperOre", "starIdol"] },
    },
  ],
};

/** A game of the two added layers that has reached the lower one, and is in it. */
function inLowerPit(seed: number): GameState {
  let game = newGame(seed);
  while (!selectLayers(game, twoLayers)[1]!.ready) game = applyCommand(game, { type: "dig" }, twoLayers);
  return applyCommand(game, { type: "goDeeper" }, twoLayers);
}

/** The Finds the log shows as discovered, by id. */
function discoveredIn(log: CollectionLog): FindId[] {
  return log.entries.flatMap((entry) => (entry.discovered ? [entry.find] : []));
}

describe("the Collection Log", () => {
  it("records the first discovery of each distinct Find, and a Find found again adds nothing", () => {
    // Without Story Missions, whose rewards would add Finds of their own.
    const content: Content = { ...CONTENT, storyChain: [] };
    let game = newGame(31);
    expect(selectCollectionLog(game, content).discovered).toBe(0);

    const found = new Set<FindId>();
    for (let dig = 1; dig <= 300; dig++) {
      game = applyCommand(game, { type: "dig" }, content);
      const { find, firstDiscovery } = selectLastDig(game)!;
      expect(firstDiscovery).toBe(!found.has(find));
      found.add(find);

      const log = selectCollectionLog(game, content);
      expect(log.discovered).toBe(found.size);
      expect(new Set(discoveredIn(log))).toEqual(found);
    }
  });

  it("lists what the layers reached yield, an undiscovered Find by its tier and layer but not its name", () => {
    const log = selectCollectionLog(newGame(1), twoLayers);

    expect(log).toEqual({
      discovered: 0,
      total: 2,
      entries: [
        { discovered: false, tier: "common", tierName: "Common", kind: "ore", layers: ["Upper Pit"] },
        { discovered: false, tier: "rare", tierName: "Rare", kind: "relic", layers: ["Upper Pit"] },
      ],
    });
    expect(JSON.stringify(log)).not.toMatch(/copper|amber|fossil|star|idol/i);
  });

  it("does not list a Find of a layer not yet reached, and lists it once the layer is reached", () => {
    let game = newGame(5);
    for (let dig = 1; dig <= 9; dig++) {
      game = applyCommand(game, { type: "dig" }, twoLayers);
      expect(JSON.stringify(selectCollectionLog(game, twoLayers))).not.toMatch(/star|idol|epic/i);
    }

    game = inLowerPit(5);
    const log = selectCollectionLog(game, twoLayers);

    expect(log.total).toBe(3);
    expect(log.entries.map(({ tier, layers }) => ({ tier, layers }))).toEqual([
      { tier: "common", layers: ["Upper Pit", "Lower Pit"] },
      { tier: "rare", layers: ["Upper Pit"] },
      { tier: "epic", layers: ["Lower Pit"] },
    ]);
    expect(log.entries[2]).toMatchObject({ discovered: false });
  });

  it("records a Find that a Story Mission pays as discovered, though no Dig yielded it", () => {
    const content: Content = {
      ...twoLayers,
      storyChain: [{ goal: { kind: "dig", count: 1 }, reward: { finds: { starIdol: 2 } } }],
    };
    const game = applyCommand(newGame(3), { type: "dig" }, content);
    const dug = selectLastDig(game)!;

    expect(dug.firstDiscovery).toBe(true);
    expect(discoveredIn(selectCollectionLog(game, content)).sort()).toEqual([dug.find, "starIdol"].sort());
    expect(selectCollectionLog(game, content).entries.find((entry) => entry.tier === "epic")).toEqual({
      discovered: true,
      find: "starIdol",
      name: "Star Idol",
      tier: "epic",
      tierName: "Epic",
      kind: "relic",
      layers: [],
    });
  });
});
