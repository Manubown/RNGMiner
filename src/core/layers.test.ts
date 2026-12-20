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
      requirements: [{ kind: "level", track: "mining", level: 2 }],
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
function findsOfDigs(game: GameState, digs: number, digContent = content): FindId[] {
  const finds: FindId[] = [];
  for (let i = 0; i < digs; i++) {
    game = applyCommand(game, { type: "dig" }, digContent);
    finds.push(selectLastDig(game)!.find);
  }
  return finds;
}

describe("depth layers, with a layer added in the test", () => {
  it("a new game is in the first layer, and a layer not yet reached shows its requirement but not its Finds", () => {
    const [first, added] = selectLayers(newGame(1), content);

    expect(first).toMatchObject({ depth: 0, reached: true, current: true, requirements: [] });
    expect(added).toEqual({
      depth: 1,
      name: "Test Vault",
      reached: false,
      current: false,
      ready: false,
      requirements: [{ kind: "level", track: "mining", level: 2, met: false, text: "Mining level 2" }],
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
      requirements: [{ kind: "level", track: "mining", level: 2, met: true, text: "Mining level 2" }],
    });

    game = applyCommand(game, { type: "goDeeper" }, content);
    const [first, added] = selectLayers(game, content);
    expect(first).toMatchObject({ reached: true, current: false });
    expect(added).toMatchObject({ reached: true, current: true, ready: false });
  });

  it("a Dig in a deeper layer rolls that layer's table, and the shown odds are that layer's", () => {
    const firstLayerOdds = selectOdds(newGame(9), content);
    const game = inAddedLayer(9);

    expect(selectOdds(game, content)).toMatchObject([{ tier: "epic", name: "Epic", odds: 1 }]);
    expect(selectOdds(game, content)).not.toEqual(firstLayerOdds);
    expect(new Set(findsOfDigs(game, 50))).toEqual(new Set(["starIdol"]));
  });

  it("the miner can go back to any layer reached and Dig there as if they had never left", () => {
    const stayed = digToLevel(newGame(4), 2);
    const deep = applyCommand(stayed, { type: "goDeeper" }, content);

    const back = applyCommand(deep, { type: "goToLayer", depth: 0 }, content);
    expect(selectLayers(back, content).map((layer) => layer.current)).toEqual([true, false]);
    expect(selectOdds(back, content)).toEqual(selectOdds(stayed, content));
    expect(findsOfDigs(back, 50)).toEqual(findsOfDigs(stayed, 50));

    const again = applyCommand(back, { type: "goToLayer", depth: 1 }, content);
    expect(selectLayers(again, content).map((layer) => layer.current)).toEqual([false, true]);
    expect(findsOfDigs(again, 5)).toEqual(Array(5).fill("starIdol"));
  });

  it("the miner cannot go to a layer not yet reached", () => {
    const game = digToLevel(newGame(4), 2);

    const moved = applyCommand(game, { type: "goToLayer", depth: 1 }, content);

    expect(selectLayers(moved, content)).toEqual(selectLayers(game, content));
  });
});

describe("the game's layers", () => {
  it("each show a requirement before they are reached, and each deeper one brings other odds and other Finds", () => {
    // The Factory exists from the first command, so every layer is shown; then going deeper is made free to compare them.
    const shown: Content = {
      ...CONTENT,
      storyChain: [
        { goal: { kind: "dig", count: 0 }, reward: { finds: {} }, unlocks: ["factory"] },
        { goal: { kind: "dig", count: 1_000_000 }, reward: { finds: {} } },
      ],
    };
    const free: Content = { ...shown, layers: CONTENT.layers.map((layer) => ({ ...layer, requirements: [] })) };
    let game = applyCommand(newGame(8), { type: "showScene", track: "mining" }, shown);
    const layers = selectLayers(game, shown);
    expect(layers.length).toBe(CONTENT.layers.length);
    expect(layers[0]!.requirements).toEqual([]);
    for (const layer of layers.slice(1)) {
      expect(layer).toMatchObject({ reached: false, ready: false });
      expect(layer.requirements.length).toBeGreaterThan(0);
    }

    for (const layer of layers.slice(1)) {
      const oddsAbove = selectOdds(game, free);
      const findsAbove = new Set(findsOfDigs(game, 2_000, free));

      game = applyCommand(game, { type: "goDeeper" }, free);

      expect(selectLayers(game, free)[layer.depth]).toMatchObject({ reached: true, current: true });
      expect(selectOdds(game, free)).not.toEqual(oddsAbove);
      expect(findsOfDigs(game, 2_000, free).some((find) => !findsAbove.has(find))).toBe(true);
    }
  });
});
