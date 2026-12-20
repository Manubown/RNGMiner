import { describe, expect, it } from "vitest";
import {
  advance,
  applyCommand,
  CONTENT,
  newGame,
  selectHub,
  type Command,
  type Content,
  type GameState,
  type TrackId,
} from ".";

/** Shipped content whose first Story Mission unlocks the Factory after `digs` Digs. */
function factoryAfter(digs: number): Content {
  return {
    ...CONTENT,
    storyChain: [
      { goal: { kind: "dig", count: digs }, reward: { finds: {} }, unlocks: ["factory"] },
      { goal: { kind: "dig", count: 1000 }, reward: { finds: {} } },
    ],
  };
}

/** The game after each command in turn. */
function play(game: GameState, content: Content, ...commands: Command[]): GameState {
  for (const command of commands) game = applyCommand(game, command, content);
  return game;
}

function digs(count: number): Command[] {
  return Array.from({ length: count }, () => ({ type: "dig" }) as const);
}

/** What the Hub shows as ready, running or blocked in one Track. */
function itemsOf(game: GameState, track: TrackId, content: Content) {
  return selectHub(game, content).find((each) => each.track === track)?.items;
}

/** The first two shipped layers, the second needing Mining level 2. */
const twoLayers: Content = {
  ...CONTENT,
  layers: [
    { ...CONTENT.layers[0]!, name: "Top" },
    { ...CONTENT.layers[1]!, name: "Below", requirements: [{ kind: "level", track: "mining", level: 2 }] },
  ],
};

describe("the Hub", () => {
  it("lists each unlocked Track with its level, and no locked Track", () => {
    const content = factoryAfter(12);
    const levels = (game: GameState) => selectHub(game, content).map(({ track, name, level }) => ({ track, name, level }));

    const before = play(newGame(1), content, ...digs(11));
    expect(levels(before)).toEqual([{ track: "mining", name: "Mining", level: 2 }]);

    const after = play(before, content, ...digs(1));
    expect(levels(after)).toEqual([
      { track: "mining", name: "Mining", level: 2 },
      { track: "factory", name: "Factory", level: 1 },
    ]);
  });

  it("shows Mining blocked by what the next layer needs, then ready once the miner can go deeper", () => {
    const game = newGame(1);
    expect(itemsOf(game, "mining", twoLayers)).toEqual([
      { status: "blocked", text: "Below", missing: [{ text: "Mining level 2", track: "mining" }] },
    ]);

    const levelTwo = play(game, twoLayers, ...digs(10));
    expect(itemsOf(levelTwo, "mining", twoLayers)).toEqual([{ status: "ready", text: "Go deeper to Below" }]);

    const deepest = play(levelTwo, twoLayers, { type: "goDeeper" });
    expect(itemsOf(deepest, "mining", twoLayers)).toEqual([]);
  });

  it("shows Mining's auto-dig blocked until its Parts are held, then ready to build, then running whichever Scene is in view", () => {
    // The first command pays the first Story Mission: 4 Copper Ore, the Factory and auto-dig, which costs 2 Copper Wire.
    const content: Content = {
      ...twoLayers,
      storyChain: [
        { goal: { kind: "dig", count: 0 }, reward: { finds: { copperOre: 4 } }, unlocks: ["factory", "autoDig"] },
        { goal: { kind: "dig", count: 1000 }, reward: { finds: {} } },
      ],
      recipes: { wire: { part: "copperWire", inputs: { copperOre: 2 }, ms: 1000 } },
      automations: { ...CONTENT.automations, autoDig: { ...CONTENT.automations.autoDig, cost: { copperWire: 2 } } },
    };
    const layerItem = { status: "blocked", text: "Below", missing: [{ text: "Mining level 2", track: "mining" }] };
    expect(itemsOf(newGame(1), "mining", content)).toEqual([layerItem]);

    const unlocked = play(newGame(1), content, { type: "showScene", track: "mining" });
    expect(itemsOf(unlocked, "mining", content)).toEqual([
      layerItem,
      { status: "blocked", text: "Auto-dig", missing: [{ text: "2 Copper Wire", track: "factory" }] },
    ]);

    const partsMade = advance(
      play(unlocked, content, { type: "assignRecipe", machine: 0, recipe: "wire" }, { type: "showScene", track: "factory" }),
      2000,
      content,
    );
    expect(itemsOf(partsMade, "mining", content)).toEqual([layerItem, { status: "ready", text: "Build Auto-dig" }]);

    const built = play(partsMade, content, { type: "buildAutomation", automation: "autoDig" });
    for (const track of ["factory", "mining"] as const) {
      expect(itemsOf(play(built, content, { type: "showScene", track }), "mining", content)).toEqual([
        layerItem,
        { status: "running", text: "Auto-dig: Digs for you" },
      ]);
    }
  });

  it("shows the Factory's next machine slot blocked by what it needs, then ready to unlock", () => {
    // The first command pays the first Story Mission: 10 Copper Ore, and the Factory.
    const content: Content = {
      ...CONTENT,
      storyChain: [
        { goal: { kind: "dig", count: 0 }, reward: { finds: { copperOre: 10 } }, unlocks: ["factory"] },
        { goal: { kind: "dig", count: 1000 }, reward: { finds: {} } },
      ],
      recipes: { wire: { part: "copperWire", inputs: { copperOre: 1 }, ms: 1000 } },
      machineSlots: [{ requirements: [] }, { requirements: [{ kind: "spend", resource: "copperWire", count: 2 }] }],
    };
    const unlocked = play(newGame(1), content, { type: "showScene", track: "mining" });
    expect(itemsOf(unlocked, "factory", content)).toContainEqual({
      status: "blocked",
      text: "Machine slot 2",
      missing: [{ text: "2 Copper Wire", track: "factory" }],
    });

    const wireMade = advance(
      play(unlocked, content, { type: "assignRecipe", machine: 0, recipe: "wire" }, { type: "showScene", track: "factory" }),
      2000,
      content,
    );
    expect(itemsOf(wireMade, "factory", content)).toContainEqual({ status: "ready", text: "Unlock machine slot 2" });

    expect(itemsOf(play(wireMade, content, { type: "unlockSlot" }), "factory", content)).toEqual([
      { status: "running", text: "Making Copper Wire" },
      { status: "ready", text: "Machine ready for a recipe" },
    ]);
  });

  it("shows a machine whose Part is at its storage cap blocked, and a tier raise or storage upgrade ready once it can be had", () => {
    // The first command pays the first Story Mission: 10 Copper Ore, the Factory and its Automation.
    const content: Content = {
      ...CONTENT,
      storyChain: [
        { goal: { kind: "dig", count: 0 }, reward: { finds: { copperOre: 10 } }, unlocks: ["factory", "steamEngine"] },
        { goal: { kind: "dig", count: 1000 }, reward: { finds: {} } },
      ],
      recipes: { wire: { part: "copperWire", inputs: { copperOre: 1 }, ms: 1000 } },
      machineSlots: [{ requirements: [] }],
      machineTiers: [{ requirements: [] }, { requirements: [{ kind: "spend", resource: "copperWire", count: 3 }] }],
      partStorageCaps: [3, 1],
      storageUpgrades: {
        racks: { name: "Racks", partTier: 1, raise: 2, requirements: [{ kind: "spend", resource: "copperOre", count: 8 }] },
      },
    };
    const running = play(
      newGame(1),
      content,
      { type: "showScene", track: "mining" },
      { type: "assignRecipe", machine: 0, recipe: "wire" },
      { type: "showScene", track: "factory" },
    );
    const factoryItems = (game: GameState) =>
      itemsOf(game, "factory", content)!.filter(({ text }) => !text.startsWith("Steam Engine"));
    expect(factoryItems(running)).toEqual([
      { status: "running", text: "Making Copper Wire" },
      { status: "ready", text: "Build Racks" },
    ]);

    const full = advance(running, 60_000, content);

    expect(factoryItems(full)).toEqual([
      { status: "blocked", text: "Copper Wire is full" },
      { status: "ready", text: "Raise machine 1 to tier 2" },
    ]);
  });

  it("shows a Factory machine ready for a recipe, running while its Scene is in view, and blocked once short of Ore", () => {
    // The first command pays the first Story Mission: 2 Copper Ore, and the Factory, which has one machine slot.
    const content: Content = {
      ...CONTENT,
      storyChain: [
        { goal: { kind: "dig", count: 0 }, reward: { finds: { copperOre: 2 } }, unlocks: ["factory"] },
        { goal: { kind: "dig", count: 1000 }, reward: { finds: {} } },
      ],
      recipes: { wire: { part: "copperWire", inputs: { copperOre: 2 }, ms: 1000 } },
      machineSlots: [{ requirements: [] }],
    };
    const unlocked = play(newGame(1), content, { type: "showScene", track: "mining" });
    expect(itemsOf(unlocked, "factory", content)).toEqual([{ status: "ready", text: "Machine ready for a recipe" }]);

    const assigned = play(unlocked, content, { type: "assignRecipe", machine: 0, recipe: "wire" });
    expect(itemsOf(assigned, "factory", content)).toEqual([{ status: "ready", text: "Ready to make Copper Wire" }]);

    const inView = play(assigned, content, { type: "showScene", track: "factory" });
    expect(itemsOf(inView, "factory", content)).toEqual([{ status: "running", text: "Making Copper Wire" }]);

    const outOfOre = advance(inView, 1000, content);
    expect(itemsOf(outOfOre, "factory", content)).toEqual([{ status: "blocked", text: "Copper Wire needs 2 Copper Ore" }]);
    expect(itemsOf(play(outOfOre, content, { type: "showScene", track: "mining" }), "factory", content)).toEqual([
      { status: "blocked", text: "Copper Wire needs 2 Copper Ore" },
    ]);
  });
});
