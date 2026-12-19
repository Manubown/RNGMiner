import { describe, expect, it } from "vitest";
import { applyCommand, CONTENT, newGame, selectActiveMission, type ActiveMission } from ".";

/**
 * The longest goal or reward line, in characters, that fits one line of the
 * Mission card on a phone held upright beside the progress count. The card
 * shows the goal on one line and the reward on the other.
 */
const MAX_LINE = 28;

/** Each Mission the player is given while doing nothing but Dig, until the chain is complete. */
function missionsGivenToADigger(seed: number): ActiveMission[] {
  let game = newGame(seed);
  const given: ActiveMission[] = [];
  for (let mission = selectActiveMission(game); mission; mission = selectActiveMission(game)) {
    given.push(mission);
    for (let digs = 0; selectActiveMission(game)?.number === mission.number; digs++) {
      if (digs === 1000) throw new Error(`Story Mission ${mission.number} is not complete after 1000 Digs`);
      game = applyCommand(game, { type: "dig" });
    }
  }
  return given;
}

describe("the Story chain", () => {
  it("is given to a player who only Digs one Mission at a time, in order, to its end", () => {
    for (const seed of [1, 2, 3, 99, 2024]) {
      const numbers = missionsGivenToADigger(seed).map((mission) => mission.number);

      expect(numbers[0]).toBe(1);
      expect(numbers.at(-1)).toBe(CONTENT.storyChain.length);
      numbers.slice(1).forEach((number, index) => expect(number).toBeGreaterThan(numbers[index]!));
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
