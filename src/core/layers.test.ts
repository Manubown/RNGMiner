import { describe, expect, it } from "vitest";
import {
  applyCommand,
  CONTENT,
  newGame,
  selectLastDig,
  selectLayers,
  selectMiningLevel,
  selectOdds,
  type Content,
  type FindId,
  type GameState,
} from ".";

/** The game's first layer and, below it, a layer added here that yields only Star Idols. */
const content: Content = {
  ...CONTENT,
  layers: [
    CONTENT.layers[0]!,
    {
      name: "Test Vault",
      requirements: [{ kind: "miningLevel", level: 2 }],
      table: { weights: { common: 0, uncommon: 0, rare: 0, epic: 1 }, finds: ["starIdol"] },
    },
  ],
};

/** Digs until Mining reaches `level`. */
function digToLevel(game: GameState, level: number): GameState {
  while (selectMiningLevel(game).level < level) game = applyCommand(game, { type: "dig" }, content);
  return game;
}

/** A game that has reached the added layer and is in it. */
function inAddedLayer(seed: number): GameState {
  return applyCommand(digToLevel(newGame(seed), 2), { type: "goDeeper" }, content);
}

/** The Find of each of the next `digs` Digs. */
function findsOfDigs(game: GameState, digs: number): FindId[] {
  const finds: FindId[] = [];
  for (let i = 0; i < digs; i++) {
    game = applyCommand(game, { type: "dig" }, content);
    finds.push(selectLastDig(game)!.find);
  }
  return finds;
}

describe("depth layers", () => {
  it("a new game is in the first layer, and a layer not yet reached shows its requirement but not its Finds", () => {
    const [first, added] = selectLayers(newGame(1), content);

    expect(first).toMatchObject({ depth: 0, reached: true, current: true, requirements: [] });
    expect(added).toEqual({
      depth: 1,
      name: "Test Vault",
      reached: false,
      current: false,
      ready: false,
      requirements: [{ kind: "miningLevel", level: 2, met: false }],
    });
  });

  it("going deeper is refused until the requirement is met, then reaches the layer and moves the miner into it", () => {
    let game = newGame(1);
    const refused = applyCommand(game, { type: "goDeeper" }, content);
    expect(selectLayers(refused, content)).toEqual(selectLayers(game, content));

    game = digToLevel(game, 2);
    expect(selectLayers(game, content)[1]).toMatchObject({
      reached: false,
      ready: true,
      requirements: [{ kind: "miningLevel", level: 2, met: true }],
    });

    game = applyCommand(game, { type: "goDeeper" }, content);
    const [first, added] = selectLayers(game, content);
    expect(first).toMatchObject({ reached: true, current: false });
    expect(added).toMatchObject({ reached: true, current: true, ready: false });
  });

  it("a Dig in a deeper layer rolls that layer's table, and the shown odds are that layer's", () => {
    const firstLayerOdds = selectOdds(newGame(9), content);
    const game = inAddedLayer(9);

    expect(selectOdds(game, content)).toEqual([{ tier: "epic", name: "Epic", odds: 1 }]);
    expect(selectOdds(game, content)).not.toEqual(firstLayerOdds);
    expect(new Set(findsOfDigs(game, 50))).toEqual(new Set(["starIdol"]));
  });
});
