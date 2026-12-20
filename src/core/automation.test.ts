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
  selectLastDig,
  selectMiningLevel,
  selectOdds,
  selectParts,
  type Command,
  type Content,
  type FindId,
  type GameState,
  type LastDig,
} from ".";

/**
 * The shipped content with the test's own Story chain, a Factory recipe and an
 * auto-dig the test states: a Copper Wire from 1 Copper Ore each second, and
 * auto-dig built from 3 Copper Wire, making one Dig every second, as no Track
 * gives a passive bonus.
 */
function withChain(storyChain: Content["storyChain"]): Content {
  return {
    ...CONTENT,
    storyChain,
    recipes: { wire: { part: "copperWire", inputs: { copperOre: 1 }, ms: 1000 } },
    automations: { ...CONTENT.automations, autoDig: { ...CONTENT.automations.autoDig, cost: { copperWire: 3 } } },
    autoDigMs: 1000,
    storageCaps: NO_CAP_REACHED,
    bonuses: { mining: { kind: "storageCaps", perLevel: 0 }, factory: { kind: "speed", perLevel: 0 } },
  };
}

/** Storage caps no test reaches. */
const NO_CAP_REACHED: Content["storageCaps"] = { common: 1e9, uncommon: 1e9, rare: 1e9, epic: 1e9 };
/** Storage caps a test reaches within a few hundred Digs. */
const SMALL_CAPS: Content["storageCaps"] = { common: 40, uncommon: 20, rare: 3, epic: 1 };

/**
 * Content in which the first command unlocks the Factory and auto-dig and pays
 * `copper` Copper Ore, with a last Story Mission that is never complete.
 */
function autoDigUnlockedBy(copper: number): Content {
  return withChain([
    { goal: { kind: "dig", count: 0 }, reward: { finds: { copperOre: copper } }, unlocks: ["factory", "autoDig"] },
    { goal: { kind: "dig", count: 100_000 }, reward: { finds: {} } },
  ]);
}

/** A game in which auto-dig is built, with the Mining Scene in view and the machine given the test's recipe and no Ore left. */
function withAutoDigBuilt(content: Content, seed = 1): GameState {
  const game = advance(play(newGame(seed), content, SHOW_MINING, ASSIGN_WIRE, SHOW_FACTORY), 3000, content);
  return play(game, content, BUILD_AUTO_DIG, SHOW_MINING);
}

function digsMade(game: GameState): number {
  return selectLastDig(game)?.number ?? 0;
}

/** The game after each command in turn. */
function play(game: GameState, content: Content, ...commands: Command[]): GameState {
  for (const command of commands) game = applyCommand(game, command, content);
  return game;
}

const SHOW_MINING: Command = { type: "showScene", track: "mining" };
const SHOW_FACTORY: Command = { type: "showScene", track: "factory" };
const ASSIGN_WIRE: Command = { type: "assignRecipe", machine: 0, recipe: "wire" };
const BUILD_AUTO_DIG: Command = { type: "buildAutomation", automation: "autoDig" };

function wireHeld(game: GameState): number {
  return selectParts(game).find((held) => held.part === "copperWire")?.count ?? 0;
}

describe("auto-dig", () => {
  it("does not exist for the player until a Story Mission unlocks it, and is then built with the Parts it costs", () => {
    // The first command unlocks the Factory and pays 20 Copper Ore; making 5 Copper Wire unlocks auto-dig.
    const content = withChain([
      { goal: { kind: "dig", count: 0 }, reward: { finds: { copperOre: 20 } }, unlocks: ["factory"] },
      { goal: { kind: "make", part: "copperWire", count: 4 }, reward: { finds: {} } },
      { goal: { kind: "make", part: "copperWire", count: 1 }, reward: { finds: {} }, unlocks: ["autoDig"] },
      { goal: { kind: "dig", count: 1000 }, reward: { finds: {} } },
    ]);
    let game = play(newGame(1), content, SHOW_MINING, ASSIGN_WIRE, SHOW_FACTORY);

    // Holding more Parts than it costs does not let the player build it before its Mission.
    game = advance(game, 4000, content);
    expect(wireHeld(game)).toBe(4);
    expect(selectActiveMission(game, content)?.number).toBe(3);
    expect(selectAutomations(game, content)).toEqual([]);
    expect(applyCommand(game, BUILD_AUTO_DIG, content)).toEqual(game);

    game = advance(game, 1000, content);
    expect(selectActiveMission(game, content)?.number).toBe(4);
    expect(selectAutomations(game, content)).toEqual([
      {
        id: "autoDig",
        name: "Auto-dig",
        chore: expect.any(String),
        track: "mining",
        cost: [{ part: "copperWire", name: "Copper Wire", count: 3, held: 5, track: "factory" }],
        built: false,
        buildable: true,
      },
    ]);

    game = applyCommand(game, BUILD_AUTO_DIG, content);

    expect(wireHeld(game)).toBe(2);
    expect(selectAutomations(game, content)).toMatchObject([
      { id: "autoDig", cost: [{ part: "copperWire", count: 3, held: 2 }], built: true, buildable: false },
    ]);
    expect(applyCommand(game, BUILD_AUTO_DIG, content)).toEqual(game);
  });

  it("is had only by building it: no Story Mission, reward, other command or time gives it", () => {
    // A player of the shipped game who does everything but build: Dig, give the machine a recipe and watch it work.
    let game = newGame(9);
    for (let turn = 0; turn < 3000; turn++) {
      const factory = selectFactory(game);
      if (factory?.machines[0]?.recipe === null) {
        game = applyCommand(game, { type: "assignRecipe", machine: 0, recipe: factory.recipes[0]!.id });
      }
      game =
        factory?.machines[0]?.status === "running"
          ? advance(applyCommand(game, SHOW_FACTORY), 1000)
          : applyCommand(applyCommand(game, SHOW_MINING), { type: "dig" });
    }
    const digs = digsMade(game);

    expect(selectAutomations(game)).toMatchObject([{ id: "autoDig", built: false, buildable: true }]);
    expect(selectActiveMission(game)?.goal).toBe("Build Auto-dig");
    expect(digsMade(advance(applyCommand(game, SHOW_FACTORY), 60 * 60 * 1000))).toBe(digs);

    game = applyCommand(game, BUILD_AUTO_DIG);
    expect(selectAutomations(game)).toMatchObject([{ id: "autoDig", built: true }]);
    expect(digsMade(advance(applyCommand(game, SHOW_FACTORY), 60 * 60 * 1000))).toBeGreaterThan(digs);
  });

  it("cannot be built while the player holds fewer Parts than it costs", () => {
    const content = withChain([
      { goal: { kind: "dig", count: 0 }, reward: { finds: { copperOre: 2 } }, unlocks: ["factory", "autoDig"] },
      { goal: { kind: "dig", count: 1000 }, reward: { finds: {} } },
    ]);
    let game = play(newGame(1), content, SHOW_MINING, ASSIGN_WIRE, SHOW_FACTORY);
    game = advance(game, 60_000, content);
    expect(wireHeld(game)).toBe(2);
    expect(selectAutomations(game, content)).toMatchObject([
      { id: "autoDig", cost: [{ count: 3, held: 2 }], built: false, buildable: false },
    ]);

    expect(applyCommand(game, BUILD_AUTO_DIG, content)).toEqual(game);
  });

  it("once built, Digs on its own whichever Scene is in view", () => {
    const content = autoDigUnlockedBy(3);
    const unbuilt = advance(play(newGame(1), content, SHOW_MINING, ASSIGN_WIRE, SHOW_FACTORY), 3000, content);
    expect(digsMade(advance(play(unbuilt, content, SHOW_MINING), 60_000, content))).toBe(0);

    let game = withAutoDigBuilt(content);
    expect(selectAutomations(game, content)[0]?.built).toBe(true);
    expect(digsMade(game)).toBe(0);

    game = advance(game, 999, content);
    expect(digsMade(game)).toBe(0);
    game = advance(game, 1, content);
    expect(digsMade(game)).toBe(1);

    game = advance(play(game, content, SHOW_FACTORY), 4500, content);
    expect(digsMade(game)).toBe(5);

    game = advance(play(game, content, SHOW_MINING), 500, content);
    expect(digsMade(game)).toBe(6);
  });

  it("gives the same game for one long advance as for the same span in pieces, with the Factory in view or not", () => {
    // Story Missions completed part-way through the span by automated Digs and by Parts, paying Ore the machine then uses.
    const content: Content = {
      ...withChain([
        { goal: { kind: "dig", count: 0 }, reward: { finds: { copperOre: 6 } }, unlocks: ["factory", "autoDig"] },
        { goal: { kind: "dig", count: 7 }, reward: { finds: { copperOre: 4 } } },
        { goal: { kind: "make", part: "copperWire", count: 6 }, reward: { finds: { copperOre: 9 } } },
        { goal: { kind: "dig", count: 100_000 }, reward: { finds: {} } },
      ]),
      autoDigMs: 700,
      recipes: { wire: { part: "copperWire", inputs: { copperOre: 2 }, ms: 1300 } },
      storageCaps: SMALL_CAPS,
    };
    // Three Copper Wire made in view, then auto-dig built from them.
    const built = play(
      advance(play(newGame(3), content, SHOW_MINING, ASSIGN_WIRE, SHOW_FACTORY), 3900, content),
      content,
      BUILD_AUTO_DIG,
    );
    expect(selectAutomations(built, content)[0]?.built).toBe(true);
    for (const scene of [SHOW_FACTORY, SHOW_MINING]) {
      const start = play(built, content, scene);

      const atOnce = advance(start, 90_000, content);
      let inPieces = start;
      for (const piece of [1, 99, 450, 3, 1447, 9000, 0, 19000, 60_000]) inPieces = advance(inPieces, piece, content);
      let inSteps = start;
      for (let ms = 0; ms < 90_000; ms += 100) inSteps = advance(inSteps, 100, content);

      expect(inPieces).toEqual(atOnce);
      expect(inSteps).toEqual(atOnce);
      expect(digsMade(atOnce)).toBe(128);
      expect(selectActiveMission(atOnce, content)?.number).toBe(scene === SHOW_FACTORY ? 4 : 3);
    }
  });

  it("rolls Finds, counts towards bad-luck protection and gives Mining experience exactly as Digs by hand do", () => {
    const content = autoDigUnlockedBy(3);
    const built = withAutoDigBuilt(content, 7);
    let automated = built;
    let byHand = built;
    const automatedDigs: LastDig[] = [];
    const handDigs: LastDig[] = [];

    for (let dig = 0; dig < 400; dig++) {
      automated = advance(automated, 1000, content);
      automatedDigs.push(selectLastDig(automated)!);
      byHand = applyCommand(byHand, { type: "dig" }, content);
      handDigs.push(selectLastDig(byHand)!);
    }

    expect(automatedDigs).toEqual(handDigs);
    expect(automatedDigs.some((dig) => dig.tier === "epic")).toBe(true);
    expect(selectHeld(automated, content)).toEqual(selectHeld(byHand, content));
    expect(selectOdds(automated, content)).toEqual(selectOdds(byHand, content));
    expect(selectMiningLevel(automated)).toEqual(selectMiningLevel(byHand));
    expect(selectMiningLevel(automated).level).toBeGreaterThan(selectMiningLevel(built).level);
  });
});

/** How many of each Find the player holds. */
function heldCounts(game: GameState, content: Content): Partial<Record<FindId, number>> {
  return Object.fromEntries(selectHeld(game, content).map(({ find, count }) => [find, count]));
}

describe("storage caps", () => {
  it("stop automated output of each Find at its cap, and are shown next to the amount", () => {
    const content = { ...autoDigUnlockedBy(3), storageCaps: SMALL_CAPS };
    const game = advance(withAutoDigBuilt(content, 4), 2000 * 1000, content);

    expect(digsMade(game)).toBe(2000);
    expect(heldCounts(game, content)).toEqual({
      copperOre: 40,
      tinOre: 40,
      ironOre: 20,
      amberFossil: 3,
      boneFlute: 3,
      clayTablet: 3,
      jadeBeetle: 3,
      starIdol: 1,
      moonMask: 1,
    });
    for (const held of selectHeld(game, content)) expect(held.cap).toBe(SMALL_CAPS[held.tier]);
  });

  it("change nothing about an automated Dig but whether its Find is kept: a Relic at its cap is left in the rock too", () => {
    const capped = { ...autoDigUnlockedBy(3), storageCaps: SMALL_CAPS };
    const uncapped = autoDigUnlockedBy(3);
    let inCappedGame = withAutoDigBuilt(capped, 5);
    let inUncappedGame = withAutoDigBuilt(uncapped, 5);
    let leftInTheRock = 0;

    for (let dig = 0; dig < 1000; dig++) {
      const heldBefore = heldCounts(inCappedGame, capped);
      inCappedGame = advance(inCappedGame, 1000, capped);
      inUncappedGame = advance(inUncappedGame, 1000, uncapped);
      const lastDig = selectLastDig(inCappedGame)!;
      const kept = (heldBefore[lastDig.find] ?? 0) < SMALL_CAPS[lastDig.tier];
      if (!kept) leftInTheRock++;
      expect(lastDig).toEqual({ ...selectLastDig(inUncappedGame), kept });
      expect(selectLastDig(inUncappedGame)?.kept).toBe(true);
      expect(selectOdds(inCappedGame, capped)).toEqual(selectOdds(inUncappedGame, uncapped));
      expect(selectMiningLevel(inCappedGame)).toEqual(selectMiningLevel(inUncappedGame));
    }

    expect(leftInTheRock).toBeGreaterThan(500);
    const relicsFound = selectHeld(inUncappedGame, uncapped).filter((held) => held.kind === "relic");
    expect(relicsFound.some((relic) => relic.count > SMALL_CAPS[relic.tier])).toBe(true);
    for (const relic of relicsFound) expect(heldCounts(inCappedGame, capped)[relic.find]).toBe(SMALL_CAPS[relic.tier]);
  });

  it("never refuse a Dig by hand, and automated output adds nothing to a Find held past its cap", () => {
    const content = { ...autoDigUnlockedBy(3), storageCaps: SMALL_CAPS };
    let game = advance(withAutoDigBuilt(content, 6), 1000 * 1000, content);
    expect(heldCounts(game, content).copperOre).toBe(40);

    let copperByHand = 0;
    while (copperByHand < 5) {
      game = applyCommand(game, { type: "dig" }, content);
      expect(selectLastDig(game)?.kept).toBe(true);
      if (selectLastDig(game)!.find === "copperOre") copperByHand++;
    }
    expect(heldCounts(game, content).copperOre).toBe(45);

    game = advance(game, 300 * 1000, content);
    expect(heldCounts(game, content).copperOre).toBe(45);
  });

  it("stop the Ore that Contracts pay as auto-dig completes them, while the game is closed or open", () => {
    // Every 5 Digs complete a Mining Contract paying 10 Copper Ore and 10 Tin Ore.
    const content: Content = {
      ...withChain([
        {
          goal: { kind: "dig", count: 0 },
          reward: { finds: { copperOre: 3 } },
          unlocks: ["factory", "autoDig", "contracts"],
        },
        { goal: { kind: "dig", count: 100_000 }, reward: { finds: {} } },
      ]),
      storageCaps: SMALL_CAPS,
      contracts: {
        mining: {
          shift: { goal: { kind: "dig", count: 5 }, perLevel: 0, maxCount: 5, reward: { finds: { copperOre: 10, tinOre: 10 } } },
        },
        factory: {},
      },
    };
    const built = withAutoDigBuilt(content, 8);

    for (const later of [advanceWhileClosed(built, 600 * 1000, content), advance(built, 600 * 1000, content)]) {
      expect(digsMade(later)).toBe(600);
      expect(heldCounts(later, content)).toMatchObject({ copperOre: 40, tinOre: 40 });
    }
  });

  it("stop a Story Mission reward once auto-dig is unlocked, but not before, while no cap is shown", () => {
    const content: Content = {
      ...withChain([
        { goal: { kind: "dig", count: 1 }, reward: { finds: { copperOre: 100 } } },
        { goal: { kind: "dig", count: 1 }, reward: { finds: {} }, unlocks: ["autoDig"] },
        { goal: { kind: "dig", count: 1 }, reward: { finds: { copperOre: 100 } } },
        { goal: { kind: "dig", count: 1000 }, reward: { finds: {} } },
      ]),
      storageCaps: SMALL_CAPS,
    };
    let game = applyCommand(newGame(3), { type: "dig" }, content);
    const copper = heldCounts(game, content).copperOre!;
    expect(copper).toBeGreaterThanOrEqual(100);

    // The third Dig completes the Mission paying 100 Copper Ore more, past the cap of 40.
    let copperDug = 0;
    for (let dig = 0; dig < 2; dig++) {
      game = applyCommand(game, { type: "dig" }, content);
      if (selectLastDig(game)!.find === "copperOre") copperDug++;
    }

    expect(selectActiveMission(game, content)?.number).toBe(4);
    expect(heldCounts(game, content).copperOre).toBe(copper + copperDug);
  });

  it("are not shown before the Story Mission that unlocks auto-dig", () => {
    const content = withChain([
      { goal: { kind: "dig", count: 3 }, reward: { finds: {} }, unlocks: ["autoDig"] },
      { goal: { kind: "dig", count: 1000 }, reward: { finds: {} } },
    ]);
    let game = newGame(2);
    for (let dig = 1; dig <= 2; dig++) game = applyCommand(game, { type: "dig" }, content);
    expect(selectHeld(game, content).map((held) => held.cap)).toEqual(selectHeld(game, content).map(() => null));

    game = applyCommand(game, { type: "dig" }, content);

    expect(selectHeld(game, content).map((held) => held.cap)).toEqual(selectHeld(game, content).map(() => 1e9));
  });
});
