import { describe, expect, it } from "vitest";
import {
  advance,
  advanceWhileClosed,
  applyCommand,
  CONTENT,
  deserialise,
  newGame,
  selectLastDig,
  selectMiningLevel,
  selectParts,
  serialise,
  summariseAway,
  type Command,
  type Content,
  type FindId,
  type GameState,
} from ".";

/**
 * Content in which the first command unlocks the Factory and auto-dig and pays
 * 60 Copper Ore. A Copper Wire takes 1 Copper Ore and a second; auto-dig costs
 * 3 Copper Wire and Digs every second, as no Track gives a passive bonus; no
 * storage cap is reached.
 */
const CONTENT_FOR_TEST: Content = {
  ...CONTENT,
  storyChain: [
    { goal: { kind: "dig", count: 0 }, reward: { finds: { copperOre: 60 } }, unlocks: ["factory", "autoDig"] },
    // Completed while the game is closed, by automated Digs; pays Ore the Factory would use.
    { goal: { kind: "dig", count: 500 }, reward: { finds: { copperOre: 50 } } },
    { goal: { kind: "dig", count: 100_000 }, reward: { finds: {} } },
  ],
  recipes: { wire: { part: "copperWire", inputs: { copperOre: 1 }, ms: 1000 } },
  automations: { ...CONTENT.automations, autoDig: { ...CONTENT.automations.autoDig, cost: { copperWire: 3 } } },
  autoDigMs: 1000,
  storageCaps: { common: 1e9, uncommon: 1e9, rare: 1e9, epic: 1e9 },
  bonuses: { mining: { kind: "storageCaps", perLevel: 0 }, factory: { kind: "speed", perLevel: 0 } },
};

const SHOW_MINING: Command = { type: "showScene", track: "mining" };
const SHOW_FACTORY: Command = { type: "showScene", track: "factory" };
const ASSIGN_WIRE: Command = { type: "assignRecipe", machine: 0, recipe: "wire" };
const BUILD_AUTO_DIG: Command = { type: "buildAutomation", automation: "autoDig" };

/** When each test's game is saved, in milliseconds since 1970, as the interface's clock would read it. */
const SAVED_AT = 1_765_000_000_000;
/** How long each test's game stays closed: a little over three hours. */
const AWAY_MS = 3 * 60 * 60 * 1000 + 1234;

/** The game after each command in turn. */
function play(game: GameState, ...commands: Command[]): GameState {
  for (const command of commands) game = applyCommand(game, command, CONTENT_FOR_TEST);
  return game;
}

/** A game with the machine given the test's recipe and holding Ore, after it made 3 Copper Wire while in view. */
function withFactoryRunning(seed: number): GameState {
  return advance(play(newGame(seed), SHOW_MINING, ASSIGN_WIRE, SHOW_FACTORY), 3000, CONTENT_FOR_TEST);
}

/** The game a save holds, advanced by the time from when it was saved to `now` with the game closed. */
function reopen(text: string, now: number): GameState {
  const loaded = deserialise(text);
  if (!loaded.ok) throw new Error(`The save was refused: ${loaded.message}`);
  if (loaded.savedAt === undefined) throw new Error("The save holds no time it was saved at");
  return advanceWhileClosed(loaded.game, now - loaded.savedAt, CONTENT_FOR_TEST);
}

function wireHeld(game: GameState): number {
  return selectParts(game).find((held) => held.part === "copperWire")?.count ?? 0;
}

describe("a closed game", () => {
  it("reopened later is the same as a game left open that long, for a player whose Tracks are automated or who was not watching an unautomated Track", () => {
    const games = {
      "auto-dig built, Mining Scene in view": play(withFactoryRunning(1), BUILD_AUTO_DIG, SHOW_MINING),
      "nothing built, Mining Scene in view": play(withFactoryRunning(2), SHOW_MINING),
    };

    for (const [name, game] of Object.entries(games)) {
      const keptOpen = advance(game, AWAY_MS, CONTENT_FOR_TEST);
      const reopened = reopen(serialise(game, SAVED_AT), SAVED_AT + AWAY_MS);

      expect(reopened, name).toEqual(keptOpen);
    }
    expect(selectLastDig(advance(games["auto-dig built, Mining Scene in view"], AWAY_MS, CONTENT_FOR_TEST))?.number).toBe(
      Math.floor(AWAY_MS / 1000),
    );
  });

  it("does not move an unautomated Track whose Scene was in view when it was closed", () => {
    const game = play(withFactoryRunning(3), BUILD_AUTO_DIG, SHOW_FACTORY);
    expect(wireHeld(game)).toBe(0);

    const keptOpen = advance(game, AWAY_MS, CONTENT_FOR_TEST);
    const reopened = reopen(serialise(game, SAVED_AT), SAVED_AT + AWAY_MS);

    expect(wireHeld(keptOpen)).toBeGreaterThan(0);
    expect(wireHeld(reopened)).toBe(0);
    expect(selectLastDig(reopened)?.number).toBe(Math.floor(AWAY_MS / 1000));
    expect(selectLastDig(reopened)).toEqual(selectLastDig(keptOpen));
  });

  it("sums up what was gained while it was closed, naming each Relic", () => {
    const game = play(withFactoryRunning(5), BUILD_AUTO_DIG, SHOW_FACTORY);
    const away = 10 * 60 * 1000;
    // The same span kept open, a second at a time, tallying the Find of each Dig.
    const tally = new Map<FindId, number>();
    let keptOpen = play(game, SHOW_MINING);
    for (let second = 0; second < away / 1000; second++) {
      keptOpen = advance(keptOpen, 1000, CONTENT_FOR_TEST);
      const { find } = selectLastDig(keptOpen)!;
      tally.set(find, (tally.get(find) ?? 0) + 1);
    }
    // The Mission completed by the 500th Dig pays 50 Copper Ore.
    tally.set("copperOre", tally.get("copperOre")! + 50);

    const reopened = reopen(serialise(game, SAVED_AT), SAVED_AT + away);
    const summary = summariseAway(game, reopened, CONTENT_FOR_TEST);

    expect(summary.digs).toBe(600);
    expect(Object.fromEntries(summary.finds.map(({ find, gained }) => [find, gained]))).toEqual(Object.fromEntries(tally));
    const relics = summary.finds.filter((found) => found.kind === "relic");
    expect(relics.length).toBeGreaterThan(0);
    for (const relic of relics) expect(relic.name).not.toBe("");
    expect(summary.parts).toEqual([]);
    expect(summary.miningLevels).toBe(selectMiningLevel(reopened).level - selectMiningLevel(game).level);
    expect(summary.miningLevels).toBeGreaterThan(0);
  });

  it("sums up nothing for a game reopened at once", () => {
    const game = play(withFactoryRunning(6), BUILD_AUTO_DIG);

    expect(summariseAway(game, reopen(serialise(game, SAVED_AT), SAVED_AT), CONTENT_FOR_TEST)).toEqual({
      digs: 0,
      miningLevels: 0,
      factoryLevels: 0,
      finds: [],
      parts: [],
    });
  });

  it("keeps the time it was saved at, and a save given no time keeps none", () => {
    const game = play(withFactoryRunning(4), BUILD_AUTO_DIG);

    expect(deserialise(serialise(game, SAVED_AT))).toEqual({ ok: true, game, savedAt: SAVED_AT });
    expect(deserialise(serialise(game))).toStrictEqual({ ok: true, game });
  });
});
