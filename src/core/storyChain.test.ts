import { describe, expect, it } from "vitest";
import {
  advance,
  applyCommand,
  CONTENT,
  newGame,
  selectActiveMission,
  selectAutomations,
  selectFactory,
  selectParts,
  selectScenes,
  type ActiveMission,
  type GameState,
} from ".";

/**
 * The longest goal or reward line, in characters, that fits one line of the
 * Mission card on a phone held upright beside the progress count. The card
 * shows the goal on one line and the reward on the other.
 */
const MAX_LINE = 28;

/**
 * One turn of a player who Digs, builds every Automation as soon as it can,
 * and once the Factory exists gives its machine the first recipe and watches
 * it work whenever it has the Ore to.
 */
function takeTurn(game: GameState): GameState {
  const buildable = selectAutomations(game).find((automation) => automation.buildable);
  if (buildable) game = applyCommand(game, { type: "buildAutomation", automation: buildable.id });
  const factory = selectFactory(game);
  if (factory?.machines[0]?.recipe === null) {
    game = applyCommand(game, { type: "assignRecipe", machine: 0, recipe: factory.recipes[0]!.id });
  }
  if (selectFactory(game)?.machines[0]?.status === "running") {
    return advance(applyCommand(game, { type: "showScene", track: "factory" }), 1000);
  }
  return applyCommand(applyCommand(game, { type: "showScene", track: "mining" }), { type: "dig" });
}

/** Each Mission that player is given, until the chain is complete. */
function missionsGiven(seed: number): ActiveMission[] {
  let game = newGame(seed);
  const given: ActiveMission[] = [];
  for (let mission = selectActiveMission(game); mission; mission = selectActiveMission(game)) {
    given.push(mission);
    for (let turns = 0; selectActiveMission(game)?.number === mission.number; turns++) {
      if (turns === 1000) throw new Error(`Story Mission ${mission.number} is not complete after 1000 turns`);
      game = takeTurn(game);
    }
  }
  return given;
}

describe("the Story chain", () => {
  it("is given to a player who Digs and makes Parts one Mission at a time, in order, to its end", () => {
    for (const seed of [1, 2, 3, 99, 2024]) {
      const numbers = missionsGiven(seed).map((mission) => mission.number);

      expect(numbers[0]).toBe(1);
      expect(numbers.at(-1)).toBe(CONTENT.storyChain.length);
      numbers.slice(1).forEach((number, index) => expect(number).toBeGreaterThan(numbers[index]!));
    }
  });

  it("unlocks the Factory with a Mission, and the Mission it then gives is completed by making one Part", () => {
    for (const seed of [4, 5, 6]) {
      let game = newGame(seed);
      for (let digs = 0; !selectFactory(game); digs++) {
        if (digs === 1000) throw new Error("The Factory is not unlocked after 1000 Digs");
        expect(selectScenes(game).map((scene) => scene.track)).toEqual(["mining"]);
        game = applyCommand(game, { type: "dig" });
      }
      const mission = selectActiveMission(game)!;
      expect(mission).toMatchObject({ progress: 0, target: 1 });

      game = applyCommand(game, { type: "assignRecipe", machine: 0, recipe: selectFactory(game)!.recipes[0]!.id });
      game = applyCommand(game, { type: "showScene", track: "factory" });
      while (selectParts(game).length === 0) {
        expect(selectActiveMission(game)?.number).toBe(mission.number);
        const running = selectFactory(game)!.machines[0]!.status === "running";
        game = running ? advance(game, 100) : applyCommand(game, { type: "dig" });
      }

      expect(selectActiveMission(game)?.number).not.toBe(mission.number);
    }
  });

  it("unlocks auto-dig with a Mission, and the Mission it then gives is completed by building it", () => {
    for (const seed of [7, 8]) {
      let game = newGame(seed);
      for (let turns = 0; selectAutomations(game).length === 0; turns++) {
        if (turns === 5000) throw new Error("Auto-dig is not unlocked after 5000 turns");
        game = takeTurn(game);
      }
      const mission = selectActiveMission(game)!;
      expect(mission).toMatchObject({ goal: "Build Auto-dig", progress: 0, target: 1 });

      while (!selectAutomations(game)[0]!.built) {
        expect(selectActiveMission(game)?.number).toBe(mission.number);
        game = takeTurn(game);
      }

      expect(selectActiveMission(game)?.number).not.toBe(mission.number);
    }
  });

  it("states each Mission's goal and reward in one short line each", () => {
    for (const mission of CONTENT.storyChain) {
      const shown = selectActiveMission(newGame(1), { ...CONTENT, storyChain: [mission] })!;

      expect(shown.goal.length).toBeGreaterThan(0);
      expect(shown.goal.length).toBeLessThanOrEqual(MAX_LINE);
      expect(shown.reward.length).toBeLessThanOrEqual(MAX_LINE);
    }
  });

  it("unlocks each system in the content with exactly one Mission", () => {
    const unlocks = CONTENT.storyChain.flatMap((mission) => mission.unlocks ?? []);

    expect(unlocks.sort()).toEqual(Object.keys(CONTENT.systems).sort());
  });
});
