import { describe, expect, it } from "vitest";
import { applyCommand, newGame, selectLastDig, type Command, type FindId, type GameState } from ".";

type OtherCommand = Exclude<Command, { readonly type: "dig" }>;

/**
 * For every kind of command other than Dig, a few commands that use it and
 * leave the player Digging where they were. A new kind of command fails the
 * typecheck until it is listed here.
 */
const OTHER_COMMANDS: {
  readonly [Type in OtherCommand["type"]]: readonly [Extract<OtherCommand, { type: Type }>, ...Command[]];
} = {};

/** Digs `digs` times, applying `between` after every Dig; the Find of each Dig. */
function findsOfDigs(game: GameState, digs: number, between: readonly Command[] = []): FindId[] {
  const finds: FindId[] = [];
  for (let i = 0; i < digs; i++) {
    game = applyCommand(game, { type: "dig" });
    finds.push(selectLastDig(game)!.find);
    for (const command of between) game = applyCommand(game, command);
  }
  return finds;
}

describe("randomness", () => {
  it("only a Dig consumes it: other commands between Digs leave the next Finds unchanged", () => {
    const expected = findsOfDigs(newGame(21), 300);

    for (const [type, commands] of Object.entries<readonly Command[]>(OTHER_COMMANDS)) {
      expect(findsOfDigs(newGame(21), 300, commands), type).toEqual(expected);
    }
  });
});
