import { describe, expect, it } from "vitest";
import {
  advance,
  advanceWhileClosed,
  applyCommand,
  CONTENT,
  newGame,
  selectActiveMission,
  selectAutomations,
  selectFactory,
  selectHeld,
  selectParts,
  selectScenes,
  summariseAway,
  type Command,
  type Content,
  type FindId,
  type GameState,
  type PartId,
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
    expect(selectFactory(game, content)?.machines).toMatchObject([{ recipe: null, status: "idle", progress: 0 }]);

    const assigned = applyCommand(game, ASSIGN_WIRE, content);

    expect(selectFactory(assigned, content)?.machines).toMatchObject([{ recipe: "wire", status: "running", progress: 0 }]);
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
    expect(selectParts(game)).toEqual([{ part: "copperWire", name: "Copper Wire", tier: 1, count: 3, cap: null }]);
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
    expect(selectFactory(later, content)?.machines).toMatchObject([{ recipe: null, status: "idle", progress: 0 }]);
  });
});

/**
 * Content whose first command unlocks the Factory and pays 100 Copper Ore and
 * 100 Tin Ore, with recipes for Copper Wire and Tin Plate that each take one
 * Ore and a second, and a second machine slot that needs Factory level 2 and
 * 3 Copper Wire.
 */
const TWO_SLOTS: Content = {
  ...withChain([
    { goal: { kind: "dig", count: 0 }, reward: { finds: { copperOre: 100, tinOre: 100 } }, unlocks: ["factory"] },
    { goal: { kind: "dig", count: 1000 }, reward: { finds: {} } },
  ]),
  recipes: {
    wire: { part: "copperWire", inputs: { copperOre: 1 }, ms: 1000 },
    plate: { part: "tinPlate", inputs: { tinOre: 1 }, ms: 1000 },
  },
  machineSlots: [
    { requirements: [] },
    {
      requirements: [
        { kind: "level", track: "factory", level: 2 },
        { kind: "spend", resource: "copperWire", count: 3 },
      ],
    },
  ],
};

function partHeld(game: GameState, part: PartId): number {
  return selectParts(game).find((held) => held.part === part)?.count ?? 0;
}

describe("machine slots", () => {
  const UNLOCK_SLOT: Command = { type: "unlockSlot" };

  it("unlock in turn once each requirement is met, using up what they spend; each machine runs its own recipe", () => {
    let game = play(newGame(1), TWO_SLOTS, SHOW_MINING, ASSIGN_WIRE, SHOW_FACTORY);
    expect(selectFactory(game, TWO_SLOTS)!.nextSlot).toEqual({
      ready: false,
      requirements: [
        { kind: "level", track: "factory", level: 2, met: false, text: "Factory level 2" },
        { kind: "spend", resource: "copperWire", count: 3, met: false, text: "3 Copper Wire", track: "factory" },
      ],
    });
    expect(applyCommand(game, UNLOCK_SLOT, TWO_SLOTS)).toEqual(game);

    while (selectFactory(game, TWO_SLOTS)!.level.level < 2) game = advance(game, 1000, TWO_SLOTS);
    const wire = partHeld(game, "copperWire");
    expect(wire).toBeGreaterThanOrEqual(3);
    expect(selectFactory(game, TWO_SLOTS)!.nextSlot).toMatchObject({ ready: true });
    expect(applyCommand(game, { type: "assignRecipe", machine: 1, recipe: "plate" }, TWO_SLOTS)).toEqual(game);

    game = applyCommand(game, UNLOCK_SLOT, TWO_SLOTS);

    expect(partHeld(game, "copperWire")).toBe(wire - 3);
    expect(selectFactory(game, TWO_SLOTS)!.nextSlot).toBeNull();
    expect(selectFactory(game, TWO_SLOTS)!.machines).toMatchObject([
      { recipe: "wire", status: "running" },
      { recipe: null, status: "idle", progress: 0 },
    ]);
    expect(applyCommand(game, UNLOCK_SLOT, TWO_SLOTS)).toEqual(game);

    game = advance(play(game, TWO_SLOTS, { type: "assignRecipe", machine: 1, recipe: "plate" }), 3000, TWO_SLOTS);

    expect([partHeld(game, "copperWire"), partHeld(game, "tinPlate")]).toEqual([wire, 3]);
  });

  it("do not exist until a Story Mission unlocks the Factory", () => {
    const content: Content = {
      ...TWO_SLOTS,
      storyChain: [{ goal: { kind: "dig", count: 1000 }, reward: { finds: {} }, unlocks: ["factory"] }],
      machineSlots: [{ requirements: [] }, { requirements: [] }],
    };

    expect(applyCommand(newGame(1), UNLOCK_SLOT, content)).toEqual(newGame(1));
  });
});

describe("machine tiers", () => {
  /**
   * Content whose first command unlocks the Factory and pays 100 Copper Ore and
   * 100 Tin Ore, with a Tier 1 recipe for Copper Wire, a Tier 2 recipe for
   * Bronze Gear, and a second machine tier that costs 2 Copper Wire.
   */
  const content: Content = {
    ...TWO_SLOTS,
    recipes: {
      wire: { part: "copperWire", inputs: { copperOre: 1 }, ms: 1000 },
      gear: { part: "bronzeGear", inputs: { tinOre: 1 }, ms: 1000 },
    },
    machineTiers: [{ requirements: [] }, { requirements: [{ kind: "spend", resource: "copperWire", count: 2 }] }],
  };
  const ASSIGN_GEAR: Command = { type: "assignRecipe", machine: 0, recipe: "gear" };
  const RAISE_TIER: Command = { type: "raiseTier", machine: 0 };

  it("let a machine of tier k make Tier k Parts once the player raises it to tier k, paying the stated cost", () => {
    let game = play(newGame(1), content, SHOW_MINING, SHOW_FACTORY);
    const factory = selectFactory(game, content)!;
    expect(factory.recipes.map(({ id, tier }) => ({ id, tier }))).toEqual([
      { id: "wire", tier: 1 },
      { id: "gear", tier: 2 },
    ]);
    expect(factory.machines).toMatchObject([
      {
        tier: 1,
        nextTier: {
          tier: 2,
          ready: false,
          requirements: [{ kind: "spend", resource: "copperWire", count: 2, met: false, text: "2 Copper Wire" }],
        },
      },
    ]);
    expect(applyCommand(game, ASSIGN_GEAR, content)).toEqual(game);
    expect(applyCommand(game, RAISE_TIER, content)).toEqual(game);

    game = advance(play(game, content, ASSIGN_WIRE), 3000, content);
    expect(partHeld(game, "copperWire")).toBe(3);
    expect(selectFactory(game, content)!.machines[0]!.nextTier).toMatchObject({ ready: true });

    game = applyCommand(game, RAISE_TIER, content);

    expect(partHeld(game, "copperWire")).toBe(1);
    expect(selectFactory(game, content)!.machines).toMatchObject([
      { tier: 2, nextTier: null, recipe: "wire", status: "running" },
    ]);
    expect(applyCommand(game, RAISE_TIER, content)).toEqual(game);

    game = advance(play(game, content, ASSIGN_GEAR), 2000, content);

    expect(selectParts(game)).toEqual([
      { part: "copperWire", name: "Copper Wire", tier: 1, count: 1, cap: null },
      { part: "bronzeGear", name: "Bronze Gear", tier: 2, count: 2, cap: null },
    ]);
  });

  it("can still be given the recipes of lower tiers", () => {
    const raised = play(
      advance(play(newGame(1), content, SHOW_MINING, ASSIGN_WIRE, SHOW_FACTORY), 2000, content),
      content,
      RAISE_TIER,
      ASSIGN_GEAR,
    );
    expect(selectFactory(raised, content)!.machines[0]).toMatchObject({ tier: 2, recipe: "gear" });

    const back = advance(play(raised, content, ASSIGN_WIRE), 1000, content);

    expect(selectFactory(back, content)!.machines[0]).toMatchObject({ tier: 2, recipe: "wire" });
    expect(partHeld(back, "copperWire")).toBe(1);
  });
});

describe("recipes that take Parts", () => {
  /**
   * Two machine slots and two machine tiers, all free: one machine makes a
   * Copper Wire from 1 Copper Ore each second, the other a Bronze Gear from
   * 2 Copper Wire and 1 Tin Ore each second.
   */
  const content: Content = {
    ...TWO_SLOTS,
    recipes: {
      wire: { part: "copperWire", inputs: { copperOre: 1 }, ms: 1000 },
      gear: { part: "bronzeGear", inputs: { copperWire: 2, tinOre: 1 }, ms: 1000 },
    },
    machineSlots: [{ requirements: [] }, { requirements: [] }],
    machineTiers: [{ requirements: [] }, { requirements: [] }],
  };

  /** Both machines set up, the Factory Scene in view, and nothing made yet. */
  function chained(): GameState {
    return play(
      newGame(1),
      content,
      SHOW_MINING,
      { type: "unlockSlot" },
      { type: "raiseTier", machine: 1 },
      ASSIGN_WIRE,
      { type: "assignRecipe", machine: 1, recipe: "gear" },
      SHOW_FACTORY,
    );
  }

  it("form a chain: a two-step chain from Ore produces its final Part, the second step waiting on the first", () => {
    let game = chained();
    expect(selectFactory(game, content)!.machines.map(({ status }) => status)).toEqual(["running", "starved"]);
    expect(selectFactory(game, content)!.recipes[1]!.inputs).toEqual([
      { kind: "part", part: "copperWire", name: "Copper Wire", tier: 1, count: 2 },
      { kind: "find", find: "tinOre", name: "Tin Ore", tier: "common", count: 1 },
    ]);

    game = advance(game, 2000, content);
    expect([partHeld(game, "copperWire"), partHeld(game, "bronzeGear")]).toEqual([2, 0]);
    expect(selectFactory(game, content)!.machines.map(({ status }) => status)).toEqual(["running", "running"]);

    // Each Bronze Gear takes the second machine a second, once two Copper Wire are made.
    game = advance(game, 8000, content);

    expect([partHeld(game, "copperWire"), partHeld(game, "bronzeGear")]).toEqual([2, 4]);
    expect([heldOf(game, "copperOre"), heldOf(game, "tinOre")]).toEqual([90, 96]);
  });

  it("give the same game for one long advance as for the same span a step at a time", () => {
    const start = chained();

    const atOnce = advance(start, 30_000, content);
    let inSteps = start;
    for (let ms = 0; ms < 30_000; ms += 100) inSteps = advance(inSteps, 100, content);

    expect(inSteps).toEqual(atOnce);
    expect(partHeld(atOnce, "bronzeGear")).toBe(14);
  });
});

describe("the Factory's Automation", () => {
  /**
   * The first command unlocks the Factory and pays 500 Copper Ore; making 3
   * Copper Wire then unlocks the Factory's Automation, which costs 3 of them.
   */
  const content: Content = {
    ...withChain([
      { goal: { kind: "dig", count: 0 }, reward: { finds: { copperOre: 500 } }, unlocks: ["factory"] },
      { goal: { kind: "make", part: "copperWire", count: 3 }, reward: { finds: {} }, unlocks: ["steamEngine"] },
      { goal: { kind: "dig", count: 1000 }, reward: { finds: {} } },
    ]),
    recipes: { wire: { part: "copperWire", inputs: { copperOre: 1 }, ms: 1000 } },
    automations: { ...CONTENT.automations, steamEngine: { ...CONTENT.automations.steamEngine, cost: { copperWire: 3 } } },
  };
  const BUILD: Command = { type: "buildAutomation", automation: "steamEngine" };

  /** The game once 3 Copper Wire are made in view, which unlocks the Automation; the Mining Scene is in view. */
  function unlocked(): GameState {
    return play(advance(play(factoryWithWire(content), content, SHOW_FACTORY), 3000, content), content, SHOW_MINING);
  }

  it("is unlocked by a Story Mission and built from Parts; once built, the Factory moves whichever Scene is in view and while the game is closed", () => {
    const before = advance(play(factoryWithWire(content), content, SHOW_FACTORY), 2000, content);
    expect(selectAutomations(before, content)).toEqual([]);
    expect(applyCommand(before, BUILD, content)).toEqual(before);

    let game = unlocked();
    expect(selectAutomations(game, content).find(({ id }) => id === "steamEngine")).toMatchObject({
      track: "factory",
      cost: [{ part: "copperWire", count: 3, held: 3 }],
      built: false,
      buildable: true,
    });
    expect(wireHeld(advance(game, 10_000, content))).toBe(3);
    expect(wireHeld(advanceWhileClosed(game, 10_000, content))).toBe(3);

    game = applyCommand(game, BUILD, content);
    expect(wireHeld(game)).toBe(0);

    game = advance(game, 5000, content);
    expect(wireHeld(game)).toBe(5);
    game = advanceWhileClosed(game, 5000, content);
    expect(wireHeld(game)).toBe(10);
  });

  it("once built, a game closed and reopened later is the same as one left open that long", () => {
    const game = applyCommand(unlocked(), BUILD, content);

    expect(advanceWhileClosed(game, 60_000, content)).toEqual(advance(game, 60_000, content));
    expect(wireHeld(advanceWhileClosed(game, 60_000, content))).toBe(60);
  });

  it("once built, the Parts and Factory levels gained while the game was closed are summed up", () => {
    const game = applyCommand(unlocked(), BUILD, content);
    const reopened = advanceWhileClosed(game, 60_000, content);

    const summary = summariseAway(game, reopened, content);

    expect(summary.parts).toMatchObject([{ part: "copperWire", gained: 60, count: 60 }]);
    expect(summary.factoryLevels).toBe(
      selectFactory(reopened, content)!.level.level - selectFactory(game, content)!.level.level,
    );
    expect(summary.factoryLevels).toBeGreaterThan(0);
  });
});

describe("Part storage caps", () => {
  /**
   * The first command pays 500 Copper Ore and unlocks the Factory and, with
   * `unlocks`, more. Tier 1 Parts are capped at 5; Wire Racks raise that cap by
   * 3 for 10 Copper Ore.
   */
  function cappedContent(...unlocks: string[]): Content {
    return {
      ...withChain([
        { goal: { kind: "dig", count: 0 }, reward: { finds: { copperOre: 500 } }, unlocks: ["factory", ...unlocks] },
        { goal: { kind: "dig", count: 1000 }, reward: { finds: {} } },
      ]),
      recipes: { wire: { part: "copperWire", inputs: { copperOre: 1 }, ms: 1000 } },
      partStorageCaps: [5, 2, 1],
      storageUpgrades: {
        wireRacks: {
          name: "Wire Racks",
          partTier: 1,
          raise: 3,
          requirements: [{ kind: "spend", resource: "copperOre", count: 10 }],
        },
      },
    };
  }
  const BUILD_RACKS: Command = { type: "buildUpgrade", upgrade: "wireRacks" };

  it("stop machine output at the cap once the Factory's Automation is unlocked, and the machine shows full", () => {
    const content = cappedContent("steamEngine");
    const game = advance(play(factoryWithWire(content), content, SHOW_FACTORY), 60_000, content);

    expect(selectParts(game, content)).toEqual([{ part: "copperWire", name: "Copper Wire", tier: 1, count: 5, cap: 5 }]);
    expect(heldOf(game, "copperOre")).toBe(495);
    expect(selectFactory(game, content)!.machines[0]!.status).toBe("full");
  });

  it("are raised by an upgrade, built once for what it costs", () => {
    const content = cappedContent("steamEngine");
    let game = advance(play(factoryWithWire(content), content, SHOW_FACTORY), 60_000, content);
    expect(selectFactory(game, content)!.upgrades).toEqual([
      {
        id: "wireRacks",
        name: "Wire Racks",
        partTier: 1,
        raise: 3,
        built: false,
        ready: true,
        requirements: [
          { kind: "spend", resource: "copperOre", count: 10, met: true, text: "10 Copper Ore", track: "mining" },
        ],
      },
    ]);

    game = applyCommand(game, BUILD_RACKS, content);

    expect(heldOf(game, "copperOre")).toBe(485);
    expect(selectParts(game, content)[0]).toMatchObject({ count: 5, cap: 8 });
    expect(selectFactory(game, content)!.machines[0]!.status).toBe("running");
    expect(selectFactory(game, content)!.upgrades[0]).toMatchObject({ built: true, ready: false });
    expect(applyCommand(game, BUILD_RACKS, content)).toEqual(game);

    game = advance(game, 60_000, content);
    expect(selectParts(game, content)[0]).toMatchObject({ count: 8, cap: 8 });
  });

  it("do not apply, and no upgrade is offered, before the Story Mission that unlocks the Factory's Automation", () => {
    const content = cappedContent();
    const game = advance(play(factoryWithWire(content), content, SHOW_FACTORY), 60_000, content);

    expect(selectParts(game, content)).toEqual([{ part: "copperWire", name: "Copper Wire", tier: 1, count: 60, cap: null }]);
    expect(selectFactory(game, content)!.upgrades).toEqual([]);
    expect(applyCommand(game, BUILD_RACKS, content)).toEqual(game);
  });
});

describe("the shipped Factory content", () => {
  const content: Content = {
    ...CONTENT,
    storyChain: [{ goal: { kind: "dig", count: 0 }, reward: { finds: {} }, unlocks: ["factory"] }],
  };
  const factory = selectFactory(applyCommand(newGame(1), SHOW_MINING, content), content)!;

  it("has a machine tier to make the Part of every recipe, and a storage cap for it", () => {
    for (const { id, tier } of factory.recipes) {
      expect(tier, id).toBeGreaterThanOrEqual(1);
      expect(tier, id).toBeLessThanOrEqual(CONTENT.machineTiers.length);
      expect(tier, id).toBeLessThanOrEqual(CONTENT.partStorageCaps.length);
    }
  });

  it("has recipes that take Parts, and a recipe for every Part a recipe takes", () => {
    const made = new Set(factory.recipes.map(({ part }) => part));
    const taken = factory.recipes.flatMap(({ inputs }) => inputs.flatMap((input) => (input.kind === "part" ? [input] : [])));

    expect(taken.length).toBeGreaterThan(0);
    for (const { part } of taken) expect(made, part).toContain(part);
  });
});

describe("the Factory level", () => {
  it("starts at level 1 with no progress, and rises as the Factory makes Parts: each Part adds progress", () => {
    const content = factoryUnlockedBy(1000);
    let game = play(factoryWithWire(content), content, SHOW_FACTORY);
    let before = selectFactory(game, content)!.level;
    expect(before).toMatchObject({ level: 1, experience: 0 });

    for (let part = 0; part < 300; part++) {
      game = advance(game, 1000, content);
      const after = selectFactory(game, content)!.level;

      if (after.level === before.level) {
        expect(after.experience).toBeGreaterThan(before.experience);
      } else {
        expect(after.level).toBe(before.level + 1);
        expect(after.experience).toBeLessThan(before.experience);
      }
      expect(after.experience).toBeLessThan(after.nextLevelAt);
      before = after;
    }

    expect(wireHeld(game)).toBe(300);
    expect(before.level).toBeGreaterThan(3);
  });

  it("does not rise while the Factory makes nothing", () => {
    const content = factoryUnlockedBy(9);
    const game = play(newGame(1), content, SHOW_MINING, SHOW_FACTORY);

    expect(selectFactory(advance(game, 60_000, content), content)!.level).toEqual(selectFactory(game, content)!.level);
  });
});
