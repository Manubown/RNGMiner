import { describe, expect, it } from "vitest";
import {
  advance,
  applyCommand,
  CONTENT,
  newGame,
  selectLookups,
  type Command,
  type Content,
  type GameState,
  type Resource,
} from ".";

/**
 * The shipped first two layers, renamed, the second needing Mining level 2;
 * a recipe of the test's own; one machine slot and tier; and a first Story
 * Mission that unlocks the Factory after 10 Digs.
 */
const content: Content = {
  ...CONTENT,
  storyChain: [
    { goal: { kind: "dig", count: 10 }, reward: { finds: {} }, unlocks: ["factory"] },
    { goal: { kind: "dig", count: 1000 }, reward: { finds: {} } },
  ],
  layers: [
    { ...CONTENT.layers[0]!, name: "Top" },
    { ...CONTENT.layers[1]!, name: "Below", requirements: [{ kind: "level", track: "mining", level: 2 }] },
  ],
  recipes: { wire: { part: "copperWire", inputs: { copperOre: 2, tinOre: 1 }, ms: 1000 } },
  machineSlots: [{ requirements: [] }],
  machineTiers: [{ requirements: [] }],
};

function lookUp(game: GameState, resource: Resource) {
  return selectLookups(game, content).find(
    (lookup) => lookup.resource.kind === resource.kind && lookup.resource.id === resource.id,
  );
}

function dig(game: GameState, times: number): GameState {
  for (let i = 0; i < times; i++) game = applyCommand(game, { type: "dig" }, content);
  return game;
}

const TIN: Resource = { kind: "find", id: "tinOre" };
const RUNE_TABLET: Resource = { kind: "find", id: "runeTablet" };
const COPPER_WIRE: Resource = { kind: "part", id: "copperWire" };
const MAKE_WIRE = { track: "factory", text: "Make Copper Wire from 2 Copper Ore, 1 Tin Ore" };

describe("looking up a Find or a Part", () => {
  it("shows where a Find comes from and what uses it, only in what the player has unlocked", () => {
    const start = newGame(1);
    expect(lookUp(start, TIN)).toEqual({
      resource: TIN,
      name: "Tin Ore",
      what: "Common Ore",
      from: [{ track: "mining", text: "Dig in Top" }],
      usedFor: [],
    });
    expect(lookUp(start, RUNE_TABLET)).toBeUndefined();

    const factoryUnlocked = dig(start, 10);
    expect(lookUp(factoryUnlocked, TIN)?.usedFor).toEqual([MAKE_WIRE]);

    const below = applyCommand(factoryUnlocked, { type: "goDeeper" }, content);
    expect(lookUp(below, TIN)?.from).toEqual([
      { track: "mining", text: "Dig in Top" },
      { track: "mining", text: "Dig in Below" },
    ]);
    expect(lookUp(below, RUNE_TABLET)).toMatchObject({
      name: "Rune Tablet",
      what: "Rare Relic",
      from: [{ track: "mining", text: "Dig in Below" }],
      usedFor: [],
    });
  });

  it("shows a Part as used for building an Automation once its Story Mission unlocks it, until it is built", () => {
    // The Factory after 10 Digs, auto-dig after 20; auto-dig costs 1 Copper Wire.
    const withAutoDig: Content = {
      ...content,
      storyChain: [
        { goal: { kind: "dig", count: 10 }, reward: { finds: { copperOre: 2, tinOre: 1 } }, unlocks: ["factory"] },
        { goal: { kind: "dig", count: 10 }, reward: { finds: {} }, unlocks: ["autoDig"] },
        { goal: { kind: "dig", count: 1000 }, reward: { finds: {} } },
      ],
      automations: { ...CONTENT.automations, autoDig: { ...CONTENT.automations.autoDig, cost: { copperWire: 1 } } },
    };
    const play = (game: GameState, ...commands: Command[]) =>
      commands.reduce((each, command) => applyCommand(each, command, withAutoDig), game);
    const digs = (count: number): Command[] => Array.from({ length: count }, () => ({ type: "dig" }) as const);
    const usedFor = (game: GameState) =>
      selectLookups(game, withAutoDig).find(({ resource }) => resource.kind === "part" && resource.id === "copperWire")
        ?.usedFor;

    const factoryUnlocked = play(newGame(1), ...digs(10));
    expect(usedFor(factoryUnlocked)).toEqual([]);

    const autoDigUnlocked = play(factoryUnlocked, ...digs(10));
    expect(usedFor(autoDigUnlocked)).toEqual([{ track: "mining", text: "Build Auto-dig from 1 Copper Wire" }]);

    const wireMade = advance(
      play(autoDigUnlocked, { type: "assignRecipe", machine: 0, recipe: "wire" }, { type: "showScene", track: "factory" }),
      1000,
      withAutoDig,
    );
    expect(usedFor(play(wireMade, { type: "buildAutomation", automation: "autoDig" }))).toEqual([]);
  });

  it("shows a Part used for the Parts made from it, the next machine slot and tier raises that spend it, and storage upgrades once offered", () => {
    // The Factory after 10 Digs, its Automation after 20.
    const growing: Content = {
      ...content,
      storyChain: [
        { goal: { kind: "dig", count: 10 }, reward: { finds: {} }, unlocks: ["factory"] },
        { goal: { kind: "dig", count: 10 }, reward: { finds: {} }, unlocks: ["steamEngine"] },
        { goal: { kind: "dig", count: 1000 }, reward: { finds: {} } },
      ],
      recipes: {
        ...content.recipes,
        gear: { part: "bronzeGear", inputs: { copperWire: 2, tinOre: 1 }, ms: 1000 },
      },
      machineSlots: [
        { requirements: [] },
        { requirements: [{ kind: "spend", resource: "copperWire", count: 5 }] },
        { requirements: [{ kind: "spend", resource: "bronzeGear", count: 5 }] },
      ],
      machineTiers: [
        { requirements: [] },
        { requirements: [{ kind: "level", track: "factory", level: 2 }, { kind: "spend", resource: "copperWire", count: 3 }] },
      ],
      storageUpgrades: {
        racks: { name: "Racks", partTier: 1, raise: 10, requirements: [{ kind: "spend", resource: "copperWire", count: 4 }] },
      },
    };
    const usedFor = (game: GameState) =>
      selectLookups(game, growing).find(({ resource }) => resource.kind === "part" && resource.id === "copperWire")
        ?.usedFor;
    let game = newGame(1);
    for (let i = 0; i < 10; i++) game = applyCommand(game, { type: "dig" }, growing);

    expect(usedFor(game)).toEqual([
      { track: "factory", text: "Make Bronze Gear from 2 Copper Wire, 1 Tin Ore" },
      { track: "factory", text: "Unlock machine slot 2 with 5 Copper Wire" },
      { track: "factory", text: "Raise a machine to tier 2 with 3 Copper Wire" },
    ]);

    for (let i = 0; i < 10; i++) game = applyCommand(game, { type: "dig" }, growing);

    expect(usedFor(game)).toContainEqual({ track: "factory", text: "Build Racks from 4 Copper Wire" });
  });

  it("shows a Part only once the Track that makes it is unlocked, with the recipe it comes from", () => {
    const start = newGame(1);
    expect(lookUp(start, COPPER_WIRE)).toBeUndefined();

    expect(lookUp(dig(start, 10), COPPER_WIRE)).toEqual({
      resource: COPPER_WIRE,
      name: "Copper Wire",
      what: "Tier 1 Part",
      from: [MAKE_WIRE],
      usedFor: [],
    });
  });
});
