import { describe, expect, it } from "vitest";
import {
  advance,
  applyCommand,
  CONTENT,
  newGame,
  selectActiveMission,
  selectFactory,
  selectHeld,
  selectParts,
  selectScenes,
  type Command,
  type Content,
  type FindId,
  type GameState,
} from ".";

/** The shipped content with the test's own Story chain and a Factory recipe the test states. */
function withChain(storyChain: Content["storyChain"]): Content {
  return {
    ...CONTENT,
    storyChain,
    recipes: { wire: { part: "copperWire", inputs: { copperOre: 2 }, ms: 1000 } },
  };
}

/**
 * Content whose first Story Mission is complete from the start: the first
 * command pays it, which gives `copper` Copper Ore and unlocks the Factory.
 */
function factoryUnlockedBy(copper: number, ...later: Content["storyChain"]): Content {
  return withChain([
    { goal: { kind: "dig", count: 0 }, reward: { finds: { copperOre: copper } }, unlocks: ["factory"] },
    ...later,
    { goal: { kind: "dig", count: 1000 }, reward: { finds: {} } },
  ]);
}

/** The game after each command in turn. */
function play(game: GameState, content: Content, ...commands: Command[]): GameState {
  for (const command of commands) game = applyCommand(game, command, content);
  return game;
}

const SHOW_MINING: Command = { type: "showScene", track: "mining" };
const SHOW_FACTORY: Command = { type: "showScene", track: "factory" };
const ASSIGN_WIRE: Command = { type: "assignRecipe", machine: 0, recipe: "wire" };

/** A new game in which the first Story Mission has unlocked the Factory and its machine has the test's recipe. */
function factoryWithWire(content: Content): GameState {
  return play(newGame(1), content, SHOW_MINING, ASSIGN_WIRE);
}

function heldOf(game: GameState, find: FindId): number {
  return selectHeld(game).find((held) => held.find === find)?.count ?? 0;
}

function wireHeld(game: GameState): number {
  return selectParts(game).find((held) => held.part === "copperWire")?.count ?? 0;
}

describe("the Factory", () => {
  it("does not exist for the player until a Story Mission unlocks it", () => {
    const content = withChain([
      { goal: { kind: "dig", count: 2 }, reward: { finds: {} }, unlocks: ["factory"] },
      { goal: { kind: "dig", count: 1000 }, reward: { finds: {} } },
    ]);
    let game: GameState = newGame(3);
    for (let dig = 1; dig <= 2; dig++) {
      expect(selectFactory(game, content)).toBeNull();
      expect(selectScenes(game)).toEqual([{ track: "mining", name: "Mining", inView: true }]);
      expect(selectParts(game)).toEqual([]);
      for (const command of [
        { type: "showScene", track: "factory" },
        { type: "assignRecipe", machine: 0, recipe: "wire" },
      ] as const) {
        expect(applyCommand(game, command, content)).toEqual(game);
      }
      game = applyCommand(game, { type: "dig" }, content);
    }

    expect(selectFactory(game, content)).toMatchObject({
      machines: [{ recipe: null, status: "idle", progress: 0 }],
      recipes: [
        {
          id: "wire",
          name: "Copper Wire",
          inputs: [{ find: "copperOre", name: "Copper Ore", tier: "common", count: 2 }],
          seconds: 1,
        },
      ],
    });
    expect(selectScenes(game)).toEqual([
      { track: "mining", name: "Mining", inView: true },
      { track: "factory", name: "Factory", inView: false },
    ]);
  });

  it("gives a machine slot a recipe with one command", () => {
    const content = factoryUnlockedBy(9);
    const game = play(newGame(1), content, SHOW_MINING);
    expect(selectFactory(game, content)?.machines).toEqual([{ recipe: null, status: "idle", progress: 0 }]);

    const assigned = applyCommand(game, ASSIGN_WIRE, content);

    expect(selectFactory(assigned, content)?.machines).toEqual([{ recipe: "wire", status: "running", progress: 0 }]);
    expect(applyCommand(assigned, ASSIGN_WIRE, content)).toEqual(assigned);
    expect(applyCommand(game, { type: "assignRecipe", machine: 0, recipe: "noSuchRecipe" }, content)).toEqual(game);
    expect(applyCommand(game, { type: "assignRecipe", machine: 1, recipe: "wire" }, content)).toEqual(game);
  });

  it("uses up Ore and makes Parts at the recipe's rate as time advances", () => {
    const content = factoryUnlockedBy(9);
    let game = play(factoryWithWire(content), content, SHOW_FACTORY);

    game = advance(game, 999, content);
    expect([wireHeld(game), heldOf(game, "copperOre")]).toEqual([0, 9]);

    game = advance(game, 1, content);
    expect([wireHeld(game), heldOf(game, "copperOre")]).toEqual([1, 7]);

    game = advance(game, 2500, content);
    expect([wireHeld(game), heldOf(game, "copperOre")]).toEqual([3, 3]);
    expect(selectParts(game)).toEqual([{ part: "copperWire", name: "Copper Wire", tier: 1, count: 3 }]);
    expect(selectFactory(game, content)?.partsMade).toBe(3);
  });

  it("stops when Ore runs out and starts again when there is Ore again", () => {
    const content = factoryUnlockedBy(9);
    let game = play(factoryWithWire(content), content, SHOW_FACTORY);

    game = advance(game, 10_000, content);
    expect([wireHeld(game), heldOf(game, "copperOre")]).toEqual([4, 1]);
    expect(selectFactory(game, content)?.machines[0]?.status).toBe("starved");

    game = advance(game, 60_000, content);
    expect([wireHeld(game), heldOf(game, "copperOre")]).toEqual([4, 1]);
    expect(selectFactory(game, content)?.machines[0]?.status).toBe("starved");

    game = play(game, content, SHOW_MINING);
    while (heldOf(game, "copperOre") < 2) game = applyCommand(game, { type: "dig" }, content);
    const copper = heldOf(game, "copperOre");
    game = play(game, content, SHOW_FACTORY);
    expect(selectFactory(game, content)?.machines[0]?.status).toBe("running");

    game = advance(game, 1000, content);
    expect([wireHeld(game), heldOf(game, "copperOre")]).toEqual([5, copper - 2]);
  });

  it("gives the same game for one long advance as for the same span in pieces", () => {
    // Story Missions that complete part-way through the span, one paying Ore the machine then uses.
    const content = factoryUnlockedBy(
      40,
      { goal: { kind: "make", part: "copperWire", count: 3 }, reward: { finds: { copperOre: 5 } } },
      { goal: { kind: "make", part: "copperWire", count: 4 }, reward: { finds: { tinOre: 1 } } },
    );
    const start = play(factoryWithWire(content), content, SHOW_FACTORY);

    const atOnce = advance(start, 30_000, content);
    let inPieces = start;
    for (const piece of [1, 99, 450, 3, 1447, 9000, 0, 19000]) inPieces = advance(inPieces, piece, content);
    let inMilliseconds = start;
    for (let ms = 0; ms < 30_000; ms++) inMilliseconds = advance(inMilliseconds, 1, content);

    expect(inPieces).toEqual(atOnce);
    expect(inMilliseconds).toEqual(atOnce);
    expect([wireHeld(atOnce), heldOf(atOnce, "copperOre"), heldOf(atOnce, "tinOre")]).toEqual([22, 1, 1]);
    expect(selectActiveMission(atOnce, content)?.number).toBe(4);
  });

  it("advances only while its Scene is the one in view", () => {
    const content = factoryUnlockedBy(9);
    let game = factoryWithWire(content);
    expect(selectScenes(game).find((scene) => scene.inView)?.track).toBe("mining");

    game = advance(game, 60_000, content);
    expect([wireHeld(game), heldOf(game, "copperOre")]).toEqual([0, 9]);

    game = advance(play(game, content, SHOW_FACTORY), 1500, content);
    expect(selectScenes(game).find((scene) => scene.inView)?.track).toBe("factory");
    expect([wireHeld(game), heldOf(game, "copperOre")]).toEqual([1, 7]);

    game = advance(play(game, content, SHOW_MINING), 60_000, content);
    expect([wireHeld(game), heldOf(game, "copperOre")]).toEqual([1, 7]);

    // The half-made Part is where the machine left it.
    game = advance(play(game, content, SHOW_FACTORY), 500, content);
    expect([wireHeld(game), heldOf(game, "copperOre")]).toEqual([2, 5]);
  });

  it("makes nothing in a slot without a recipe", () => {
    const content = factoryUnlockedBy(9);
    const game = play(newGame(1), content, SHOW_MINING, SHOW_FACTORY);

    const later = advance(game, 60_000, content);

    expect(selectParts(later)).toEqual([]);
    expect(heldOf(later, "copperOre")).toBe(9);
    expect(selectFactory(later, content)?.machines).toEqual([{ recipe: null, status: "idle", progress: 0 }]);
  });
});
