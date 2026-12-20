import { describe, expect, it } from "vitest";
import {
  advance,
  advanceWhileClosed,
  applyCommand,
  CONTENT,
  newGame,
  selectAutomations,
  selectFactory,
  type Command,
  type Content,
  type GameState,
} from ".";

/** How long the scripted player takes over each action: about three taps a second. */
const TURN_MS = 350;
const MINUTE_MS = 60 * 1000;

/**
 * One turn of a player with sensible habits: build an Automation as soon as it
 * can be built, give an empty machine slot the first recipe, watch the Factory
 * while its machine has the Ore to run, and otherwise Dig.
 */
function takeTurn(game: GameState): GameState {
  const buildable = selectAutomations(game).find((automation) => automation.buildable);
  const factory = selectFactory(game);
  let command: Command;
  if (buildable) {
    command = { type: "buildAutomation", automation: buildable.id };
  } else if (factory?.machines[0]?.recipe === null) {
    command = { type: "assignRecipe", machine: 0, recipe: factory.recipes[0]!.id };
  } else if (factory?.machines[0]?.status === "running") {
    command = { type: "showScene", track: "factory" };
  } else {
    game = applyCommand(game, { type: "showScene", track: "mining" });
    command = { type: "dig" };
  }
  return advance(applyCommand(game, command), TURN_MS);
}

/** The game when that player first has auto-dig built, and how much play it took. */
function playUntilAutoDig(seed: number): { game: GameState; ms: number } {
  let game = newGame(seed);
  let ms = 0;
  while (!selectAutomations(game).find((automation) => automation.id === "autoDig")?.built) {
    if (ms > 60 * MINUTE_MS) throw new Error("Auto-dig is not built after an hour of play");
    game = takeTurn(game);
    ms += TURN_MS;
  }
  return { game, ms };
}

describe("pacing", () => {
  it("a scripted player starting a new game builds auto-dig within ten minutes of play", () => {
    for (const seed of [1, 2, 3, 42, 2024]) {
      const { ms } = playUntilAutoDig(seed);

      expect(ms, `seed ${seed}`).toBeLessThanOrEqual(10 * MINUTE_MS);
    }
  });

  it("advances twelve hours of auto-dig and a running Factory in well under a second", () => {
    const { game } = playUntilAutoDig(7);
    const watchingFactory = applyCommand(game, { type: "showScene", track: "factory" });
    // Part storage caps the Factory never reaches, so it runs all twelve hours.
    const content: Content = { ...CONTENT, partStorageCaps: CONTENT.partStorageCaps.map(() => 1e9) };

    // The fastest of three runs, so that other tests running alongside do not decide it.
    let fastest = Infinity;
    let later = watchingFactory;
    for (let run = 0; run < 3; run++) {
      const start = performance.now();
      later = advance(watchingFactory, 12 * 60 * MINUTE_MS, content);
      fastest = Math.min(fastest, performance.now() - start);
    }

    expect(selectFactory(later, content)?.partsMade).toBeGreaterThan(selectFactory(game)!.partsMade + 1000);
    expect(selectAutomations(later)[0]?.built).toBe(true);
    expect(fastest).toBeLessThan(500);
  });

  it("advances twelve hours of a closed game whose every machine slot runs a chain of recipes in well under a second", () => {
    // The first command unlocks the Factory and its Automation, which costs nothing, and pays Ore for days;
    // every slot and tier is free, and no storage cap is reached.
    const content: Content = {
      ...CONTENT,
      storyChain: [
        {
          goal: { kind: "dig", count: 0 },
          reward: { finds: { copperOre: 1e6, tinOre: 1e6, ironOre: 1e6 } },
          unlocks: ["factory", "steamEngine"],
        },
        { goal: { kind: "dig", count: 1e6 }, reward: { finds: {} } },
      ],
      machineSlots: CONTENT.machineSlots.map(() => ({ requirements: [] })),
      machineTiers: CONTENT.machineTiers.map(() => ({ requirements: [] })),
      automations: { ...CONTENT.automations, steamEngine: { ...CONTENT.automations.steamEngine, cost: {} } },
      partStorageCaps: CONTENT.partStorageCaps.map(() => 1e9),
    };
    const recipes = ["copperWire", "tinPlate", "bronzeGear", "ironFrame"];
    let game = applyCommand(newGame(3), { type: "showScene", track: "mining" }, content);
    game = applyCommand(game, { type: "buildAutomation", automation: "steamEngine" }, content);
    recipes.forEach((recipe, machine) => {
      if (machine > 0) game = applyCommand(game, { type: "unlockSlot" }, content);
      game = applyCommand(game, { type: "raiseTier", machine }, content);
      game = applyCommand(game, { type: "assignRecipe", machine, recipe }, content);
    });
    expect(selectFactory(game, content)!.machines.map(({ recipe }) => recipe)).toEqual(recipes);

    let fastest = Infinity;
    let later = game;
    for (let run = 0; run < 3; run++) {
      const start = performance.now();
      later = advanceWhileClosed(game, 12 * 60 * MINUTE_MS, content);
      fastest = Math.min(fastest, performance.now() - start);
    }

    expect(selectFactory(later, content)!.partsMade).toBeGreaterThan(20_000);
    expect(fastest).toBeLessThan(500);
  });
});
