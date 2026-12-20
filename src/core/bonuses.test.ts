import { describe, expect, it } from "vitest";
import {
  advance,
  advanceWhileClosed,
  applyCommand,
  CONTENT,
  newGame,
  selectBonuses,
  selectFactory,
  selectHeld,
  selectLastDig,
  selectMiningLevel,
  selectParts,
  type Command,
  type Content,
  type GameState,
} from ".";

/** The game after each command in turn. */
function play(game: GameState, content: Content, ...commands: Command[]): GameState {
  for (const command of commands) game = applyCommand(game, command, content);
  return game;
}

const SHOW_MINING: Command = { type: "showScene", track: "mining" };
const SHOW_FACTORY: Command = { type: "showScene", track: "factory" };
const DIG: Command = { type: "dig" };
const ASSIGN_WIRE: Command = { type: "assignRecipe", machine: 0, recipe: "wire" };

/**
 * Shipped content whose first command unlocks `systems` and pays 10 000 Copper
 * Ore, with the test's bonuses: Mining raises storage caps by 10% and the
 * Factory speeds up timed work by 25% for each level past the first. A Copper
 * Wire takes 1 Copper Ore and a second; Factory level 2 takes 12 of them.
 */
function withBonuses(...systems: string[]): Content {
  return {
    ...CONTENT,
    storyChain: [
      { goal: { kind: "dig", count: 0 }, reward: { finds: { copperOre: 10_000 } }, unlocks: ["factory", ...systems] },
      { goal: { kind: "dig", count: 1_000_000 }, reward: { finds: {} } },
    ],
    recipes: { wire: { part: "copperWire", inputs: { copperOre: 1 }, ms: 1000 } },
    bonuses: { mining: { kind: "storageCaps", perLevel: 10 }, factory: { kind: "speed", perLevel: 25 } },
  };
}

/** Digs by hand until Mining reaches `level`. */
function digToLevel(game: GameState, level: number, content: Content): GameState {
  game = applyCommand(game, SHOW_MINING, content);
  while (selectMiningLevel(game).level < level) game = applyCommand(game, DIG, content);
  return game;
}

function digsMade(game: GameState): number {
  return selectLastDig(game)?.number ?? 0;
}

describe("Mining's passive bonus", () => {
  // Part storage caps apply once the Factory's Automation is unlocked, Find storage caps once auto-dig is.
  const content: Content = {
    ...withBonuses("steamEngine", "autoDig"),
    partStorageCaps: [100, 40, 20],
    storageUpgrades: {
      racks: { name: "Racks", partTier: 1, raise: 50, requirements: [{ kind: "spend", resource: "copperOre", count: 1 }] },
    },
  };
  const wireCap = (game: GameState) => {
    const held = play(game, content, ASSIGN_WIRE, SHOW_FACTORY);
    return selectParts(advance(held, 1000, content), content)[0]!.cap;
  };

  it("raises the storage caps of the other Tracks as Mining advances, and not Mining's own", () => {
    const start = play(newGame(1), content, SHOW_MINING);
    const copperCap = (game: GameState) => selectHeld(game, content).find(({ find }) => find === "copperOre")!.cap;
    expect([wireCap(start), copperCap(start)]).toEqual([100, 500]);

    const levelTwo = digToLevel(start, 2, content);
    expect([wireCap(levelTwo), copperCap(levelTwo)]).toEqual([110, 500]);

    const levelFour = digToLevel(levelTwo, 4, content);
    expect([wireCap(levelFour), copperCap(levelFour)]).toEqual([130, 500]);
  });

  it("raises what a storage upgrade adds as much, and the Factory's output stops at the raised cap", () => {
    const game = play(digToLevel(newGame(2), 3, content), content, { type: "buildUpgrade", upgrade: "racks" });
    expect(selectFactory(game, content)!.upgrades).toMatchObject([{ id: "racks", raise: 60, built: true }]);

    const full = advance(play(game, content, ASSIGN_WIRE, SHOW_FACTORY), 400_000, content);

    expect(selectParts(full, content)).toMatchObject([{ part: "copperWire", count: 180, cap: 180 }]);
    expect(selectFactory(full, content)!.machines[0]!.status).toBe("full");
  });
});

describe("each Track's bonuses", () => {
  it("are shown for every Track that exists: the bonus it gives, as big as its level makes it, and each it receives", () => {
    const content = withBonuses();
    expect(selectBonuses(newGame(1), content)).toEqual([
      { track: "mining", gives: { from: "mining", kind: "storageCaps", percent: 0, text: "+0% storage caps" }, receives: [] },
    ]);

    // Mining level 3, then 12 Copper Wire for Factory level 2.
    let game = digToLevel(newGame(1), 3, content);
    game = advance(play(game, content, ASSIGN_WIRE, SHOW_FACTORY), 12_000, content);

    const fromMining = { from: "mining", kind: "storageCaps", percent: 20, text: "+20% storage caps" };
    const fromFactory = { from: "factory", kind: "speed", percent: 25, text: "+25% work speed" };
    expect(selectBonuses(game, content)).toEqual([
      { track: "mining", gives: fromMining, receives: [fromFactory] },
      { track: "factory", gives: fromFactory, receives: [fromMining] },
    ]);
  });
});

describe("passive bonuses", () => {
  it("are whatever the content gives each Track: given the other way round, Mining speeds up the Factory and the Factory raises Mining's storage caps", () => {
    const content: Content = {
      ...withBonuses("autoDig", "steamEngine"),
      partStorageCaps: [100, 40, 20],
      bonuses: { mining: { kind: "speed", perLevel: 100 }, factory: { kind: "storageCaps", perLevel: 100 } },
    };
    const copperCap = (game: GameState) => selectHeld(game, content).find(({ find }) => find === "copperOre")!.cap;
    let game = play(digToLevel(newGame(4), 2, content), content, ASSIGN_WIRE, SHOW_FACTORY);
    expect(selectFactory(game, content)!.recipes[0]!.seconds).toBe(0.5);
    expect(copperCap(game)).toBe(500);

    game = advance(game, 6000, content);
    // Twelve Copper Wire in six seconds raise the Factory to level 2, which doubles Mining's storage caps but not its own.
    expect(selectParts(game, content)).toMatchObject([{ part: "copperWire", count: 12, cap: 100 }]);
    expect(selectFactory(game, content)!.level.level).toBe(2);
    expect(copperCap(game)).toBe(1000);
  });
});

describe("the Factory's passive bonus", () => {
  /** Auto-dig, built from nothing, Digs every second; the machine makes a Copper Wire a second. */
  const content: Content = {
    ...withBonuses("autoDig"),
    automations: { ...CONTENT.automations, autoDig: { ...CONTENT.automations.autoDig, cost: {} } },
    autoDigMs: 1000,
    storageCaps: { common: 1e9, uncommon: 1e9, rare: 1e9, epic: 1e9 },
  };
  /** Auto-dig built, the machine making Copper Wire in view, nothing made yet. */
  const running = (withContent = content) =>
    play(newGame(3), withContent, SHOW_MINING, { type: "buildAutomation", automation: "autoDig" }, ASSIGN_WIRE, SHOW_FACTORY);
  const wireHeld = (game: GameState) => selectParts(game, content)[0]?.count ?? 0;

  it("speeds up the other Tracks' timed work as the Factory advances, and not the Factory's own", () => {
    let game = running();
    expect(selectFactory(game, content)!.recipes[0]!.seconds).toBe(1);

    // Factory level 2 takes 12 Copper Wire, one a second, while auto-dig Digs once a second.
    game = advance(game, 12_000, content);
    expect([digsMade(game), wireHeld(game), selectFactory(game, content)!.level.level]).toEqual([12, 12, 2]);

    // Auto-dig now Digs every 800 ms; the machine still takes a second.
    game = advance(game, 8000, content);
    expect([digsMade(game), wireHeld(game)]).toEqual([22, 20]);
    expect(selectFactory(game, content)!.recipes[0]!.seconds).toBe(1);
  });

  it("changing part-way through a span still gives the same game as the span in pieces, a step at a time or closed", () => {
    const start = running();
    const span = 60_000;

    const atOnce = advance(start, span, content);
    let inPieces = start;
    for (const piece of [1, 99, 450, 3, 1447, 9000, 0, 19000, 30000]) inPieces = advance(inPieces, piece, content);
    let inSteps = start;
    for (let ms = 0; ms < span; ms += 100) inSteps = advance(inSteps, 100, content);

    expect(inPieces).toEqual(atOnce);
    expect(inSteps).toEqual(atOnce);
    // The Factory rose past level 2, so auto-dig made more Digs than one a second.
    expect(selectFactory(atOnce, content)!.level.level).toBeGreaterThan(2);
    expect(digsMade(atOnce)).toBeGreaterThan(span / 1000 + 5);

    const steamEngine: Content = {
      ...content,
      storyChain: [{ ...content.storyChain[0]!, unlocks: ["factory", "autoDig", "steamEngine"] }, content.storyChain[1]!],
      automations: { ...content.automations, steamEngine: { ...CONTENT.automations.steamEngine, cost: {} } },
      partStorageCaps: [1e9, 1e9, 1e9],
    };
    const automated = play(running(steamEngine), steamEngine, { type: "buildAutomation", automation: "steamEngine" });
    expect(advanceWhileClosed(automated, span, steamEngine)).toEqual(advance(automated, span, steamEngine));
  });
});
