import { describe, expect, it } from "vitest";
import {
  applyCommand,
  CONTENT,
  newGame,
  selectHeld,
  selectLastDig,
  type FindId,
  type GameState,
} from ".";

/** The Find of each of the next `digs` Digs. */
function findsOfDigs(game: GameState, digs: number): FindId[] {
  const finds: FindId[] = [];
  for (let i = 0; i < digs; i++) {
    game = applyCommand(game, { type: "dig" });
    finds.push(selectLastDig(game)!.find);
  }
  return finds;
}

describe("Dig", () => {
  it("a new game holds no Finds", () => {
    const game = newGame(1);

    expect(selectHeld(game)).toEqual([]);
    expect(selectLastDig(game)).toBeNull();
  });

  it("yields exactly one Find and raises the held count of that Find by one", () => {
    // Without Story Missions, whose rewards would add Finds of their own.
    const content = { ...CONTENT, storyChain: [] };
    let game = newGame(42);
    for (let dig = 1; dig <= 50; dig++) {
      const before = selectHeld(game);
      game = applyCommand(game, { type: "dig" }, content);

      const lastDig = selectLastDig(game);
      expect(lastDig?.number).toBe(dig);
      const after = selectHeld(game);
      expect(after.some((held) => held.find === lastDig?.find)).toBe(true);
      for (const held of after) {
        const was = before.find((b) => b.find === held.find)?.count ?? 0;
        expect(held.count).toBe(held.find === lastDig?.find ? was + 1 : was);
      }
    }

    const total = selectHeld(game).reduce((sum, held) => sum + held.count, 0);
    expect(total).toBe(50);
  });

  it("gives the same Finds for the same seed and the same Digs", () => {
    expect(findsOfDigs(newGame(2024), 300)).toEqual(findsOfDigs(newGame(2024), 300));
  });

  it("gives other Finds for another seed", () => {
    expect(findsOfDigs(newGame(1), 300)).not.toEqual(findsOfDigs(newGame(2), 300));
  });

  it("leaves the game it was applied to unchanged", () => {
    const game = applyCommand(newGame(7), { type: "dig" });
    const copy = structuredClone(game);

    const next = applyCommand(game, { type: "dig" });

    expect(game).toEqual(copy);
    expect(findsOfDigs(game, 20)).toEqual([selectLastDig(next)!.find, ...findsOfDigs(next, 19)]);
  });
});
