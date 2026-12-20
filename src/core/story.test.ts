import { describe, expect, it } from "vitest";
import * as core from ".";
import {
  advance,
  applyCommand,
  CONTENT,
  newGame,
  selectActiveMission,
  selectHeld,
  selectLastDig,
  selectUnlockedSystems,
  type Content,
  type FindId,
  type GameState,
} from ".";

/** The shipped content with the test's own Story chain and systems in place of the shipped ones. */
function withStory(storyChain: Content["storyChain"], systems: Content["systems"] = {}): Content {
  return { ...CONTENT, storyChain, systems };
}

/** How many of a Find the player holds. */
function heldOf(game: GameState, find: FindId): number {
  return selectHeld(game).find((held) => held.find === find)?.count ?? 0;
}

/** Everything every selector of the core shows of a game, as text. */
function shownBySelectors(game: GameState, content: Content): string {
  const shown = Object.entries(core)
    .filter(([name, value]) => name.startsWith("select") && typeof value === "function")
    .map(([name, select]) => [name, (select as (game: GameState, content: Content) => unknown)(game, content)]);
  return JSON.stringify(shown);
}

describe("Story Missions", () => {
  it("a new game has the first Mission of the chain active, with no progress", () => {
    const content = withStory([
      { goal: { kind: "dig", count: 3 }, reward: { finds: { copperOre: 2 } } },
      { goal: { kind: "dig", count: 4 }, reward: { finds: { tinOre: 1 } } },
    ]);

    expect(selectActiveMission(newGame(1), content)).toEqual({
      number: 1,
      goal: "Dig 3 times",
      progress: 0,
      target: 3,
      reward: "2 Copper Ore",
      track: "mining",
      character: CONTENT.characters.mining,
      requirements: [],
    });
  });

  it("completing a Mission pays its reward and makes the next one active", () => {
    const content = withStory([
      { goal: { kind: "dig", count: 3 }, reward: { finds: { copperOre: 2 } } },
      { goal: { kind: "dig", count: 4 }, reward: { finds: { tinOre: 1 } } },
    ]);
    let game = newGame(8);
    let copperFromDigs = 0;
    for (let dig = 1; dig <= 2; dig++) {
      game = applyCommand(game, { type: "dig" }, content);
      if (selectLastDig(game)!.find === "copperOre") copperFromDigs++;
      expect(selectActiveMission(game, content)).toMatchObject({ number: 1, progress: dig });
      expect(heldOf(game, "copperOre")).toBe(copperFromDigs);
    }

    game = applyCommand(game, { type: "dig" }, content);
    if (selectLastDig(game)!.find === "copperOre") copperFromDigs++;

    expect(heldOf(game, "copperOre")).toBe(copperFromDigs + 2);
    expect(selectActiveMission(game, content)).toEqual({
      number: 2,
      goal: "Dig 4 times",
      progress: 0,
      target: 4,
      reward: "1 Tin Ore",
      track: "mining",
      character: CONTENT.characters.mining,
      requirements: [],
    });
  });

  it("a hold goal follows how many of its Find the player holds, and is met when that reaches its count", () => {
    const content = withStory([
      { goal: { kind: "hold", find: "tinOre", count: 4 }, reward: { finds: { copperOre: 1 } } },
      { goal: { kind: "dig", count: 1000 }, reward: { finds: {} } },
    ]);
    let game = newGame(3);
    expect(selectActiveMission(game, content)).toMatchObject({ number: 1, goal: "Hold 4 Tin Ore", target: 4 });

    while (heldOf(game, "tinOre") < 4) {
      expect(selectActiveMission(game, content)).toMatchObject({ number: 1, progress: heldOf(game, "tinOre") });
      game = applyCommand(game, { type: "dig" }, content);
    }

    expect(selectActiveMission(game, content)).toMatchObject({ number: 2, progress: 0 });
  });

  it("a Mission whose goal is already met when it becomes active completes at once", () => {
    const content = withStory([
      { goal: { kind: "dig", count: 1 }, reward: { finds: { ironOre: 5 } } },
      { goal: { kind: "hold", find: "ironOre", count: 5 }, reward: { finds: { tinOre: 3 } } },
      { goal: { kind: "dig", count: 2 }, reward: { finds: {} } },
    ]);

    const game = applyCommand(newGame(11), { type: "dig" }, content);
    const dug = selectLastDig(game)!.find;

    expect(selectActiveMission(game, content)).toMatchObject({ number: 3, progress: 0 });
    expect(heldOf(game, "ironOre")).toBe(5 + (dug === "ironOre" ? 1 : 0));
    expect(heldOf(game, "tinOre")).toBe(3 + (dug === "tinOre" ? 1 : 0));
  });

  it("a make goal counts the Parts made while the Mission is active", () => {
    const content: Content = {
      ...withStory([
        { goal: { kind: "dig", count: 0 }, reward: { finds: { copperOre: 20 } }, unlocks: ["factory"] },
        { goal: { kind: "make", part: "copperWire", count: 2 }, reward: { finds: {} } },
        { goal: { kind: "make", part: "copperWire", count: 1 }, reward: { finds: {} } },
      ]),
      recipes: { wire: { part: "copperWire", inputs: { copperOre: 1 }, ms: 1000 } },
    };
    let game = newGame(5);
    // The first command completes the first Mission, which unlocks the Factory.
    for (const command of [
      { type: "showScene", track: "mining" },
      { type: "assignRecipe", machine: 0, recipe: "wire" },
      { type: "showScene", track: "factory" },
    ] as const) {
      game = applyCommand(game, command, content);
    }
    expect(selectActiveMission(game, content)).toEqual({
      number: 2,
      goal: "Make 2 Copper Wire",
      progress: 0,
      target: 2,
      reward: "",
      track: "factory",
      character: CONTENT.characters.factory,
      requirements: [],
    });

    game = advance(game, 1000, content);
    expect(selectActiveMission(game, content)).toMatchObject({ number: 2, progress: 1 });

    game = advance(game, 1000, content);
    expect(selectActiveMission(game, content)).toMatchObject({ number: 3, progress: 0 });

    game = advance(game, 1000, content);
    expect(selectActiveMission(game, content)).toBeNull();
  });

  it("no Mission is active once the last one is complete", () => {
    const content = withStory([{ goal: { kind: "dig", count: 2 }, reward: { finds: {} } }]);
    let game = applyCommand(newGame(4), { type: "dig" }, content);
    expect(selectActiveMission(game, content)).toMatchObject({ number: 1, progress: 1 });

    game = applyCommand(game, { type: "dig" }, content);

    expect(selectActiveMission(game, content)).toBeNull();
    expect(selectActiveMission(applyCommand(game, { type: "dig" }, content), content)).toBeNull();
  });
});

describe("a system a Story Mission unlocks", () => {
  const content = withStory(
    [
      { goal: { kind: "dig", count: 1 }, reward: { finds: { copperOre: 1 } } },
      { goal: { kind: "dig", count: 2 }, reward: { finds: { tinOre: 1 } }, unlocks: ["testBench"] },
      { goal: { kind: "dig", count: 5 }, reward: { finds: {} } },
    ],
    { testBench: { name: "Test Bench" } },
  );

  it("is absent from every selector until that Mission is complete", () => {
    let game = newGame(6);
    for (let dig = 1; dig <= 2; dig++) {
      expect(selectUnlockedSystems(game, content)).toEqual([]);
      expect(shownBySelectors(game, content)).not.toMatch(/testBench|Test Bench/);
      game = applyCommand(game, { type: "dig" }, content);
    }
    expect(selectActiveMission(game, content)).toMatchObject({ number: 2, progress: 1 });
    expect(shownBySelectors(game, content)).not.toMatch(/testBench|Test Bench/);

    game = applyCommand(game, { type: "dig" }, content);

    expect(selectActiveMission(game, content)).toMatchObject({ number: 3 });
    expect(selectUnlockedSystems(game, content)).toEqual([{ id: "testBench", name: "Test Bench" }]);
    expect(shownBySelectors(game, content)).toMatch(/Test Bench/);
  });

  it("stays unlocked after later Missions are complete", () => {
    let game = newGame(6);
    for (let dig = 1; dig <= 8; dig++) game = applyCommand(game, { type: "dig" }, content);

    expect(selectActiveMission(game, content)).toBeNull();
    expect(selectUnlockedSystems(game, content)).toEqual([{ id: "testBench", name: "Test Bench" }]);
  });
});
