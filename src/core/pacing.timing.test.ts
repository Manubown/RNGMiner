// Wall-clock tests. `*.timing.test.ts` files run on their own, after the other
// tests, so that nothing competes with them for the processor.
import { describe, expect, it } from "vitest";
import {
  advance,
  advanceWhileClosed,
  applyCommand,
  CONTENT,
  newGame,
  selectAutomations,
  selectFactory,
  type Content,
} from ".";
import { MINUTE_MS, playUntilAutoDig } from "./scriptedPlayer";

describe("speed of a long advance", () => {
  it("advances twelve hours of auto-dig and a running Factory in well under a second", () => {
    const { game } = playUntilAutoDig(7);
    const watchingFactory = applyCommand(game, { type: "showScene", track: "factory" });
    // Part storage caps the Factory never reaches, so it runs all twelve hours.
    const content: Content = { ...CONTENT, partStorageCaps: CONTENT.partStorageCaps.map(() => 1e9) };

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
