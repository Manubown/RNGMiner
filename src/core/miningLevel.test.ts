import { describe, expect, it } from "vitest";
import { applyCommand, newGame, selectMiningLevel } from ".";

describe("Mining level", () => {
  it("starts at level 1 with no progress", () => {
    expect(selectMiningLevel(newGame(1))).toMatchObject({ level: 1, experience: 0 });
  });

  it("rises with Digs: each Dig adds progress, and a full level moves to the next", () => {
    let game = newGame(3);
    let before = selectMiningLevel(game);
    for (let dig = 0; dig < 500; dig++) {
      game = applyCommand(game, { type: "dig" });
      const after = selectMiningLevel(game);

      if (after.level === before.level) {
        expect(after.experience).toBeGreaterThan(before.experience);
      } else {
        expect(after.level).toBe(before.level + 1);
        expect(before.experience).toBeLessThan(before.nextLevelAt);
        expect(after.experience).toBeLessThan(before.experience);
      }
      expect(after.experience).toBeLessThan(after.nextLevelAt);
      before = after;
    }

    expect(before.level).toBeGreaterThan(3);
  });
});
