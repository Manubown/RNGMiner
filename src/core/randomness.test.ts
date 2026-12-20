import { describe, expect, it } from "vitest";
import { applyCommand, newGame, selectLastDig, type Command, type FindId, type GameState } from ".";

type OtherCommand = Exclude<Command, { readonly type: "dig" }>;

/**
 * For every kind of command other than Dig, a few commands that use it and
 * leave the miner Digging where they were. A new kind of command fails the
 * typecheck until it is listed here.
 */
const OTHER_COMMANDS: {
  readonly [Type in OtherCommand["type"]]: readonly [Extract<OtherCommand, { type: Type }>, ...Command[]];
} = {
  goDeeper: [{ type: "goDeeper" }, { type: "goToLayer", depth: 0 }],
  goToLayer: [
    { type: "goToLayer", depth: 1 },
    { type: "goToLayer", depth: 0 },
  ],
  showScene: [
    { type: "showScene", track: "factory" },
    { type: "showScene", track: "mining" },
  ],
  assignRecipe: [{ type: "assignRecipe", machine: 0, recipe: "copperWire" }],
  unlockSlot: [{ type: "unlockSlot" }],
  raiseTier: [{ type: "raiseTier", machine: 0 }],
  buildUpgrade: [{ type: "buildUpgrade", upgrade: "partRacks" }],
  buildAutomation: [{ type: "buildAutomation", automation: "autoDig" }],
};

/** Digs `digs` times, applying `between` after every Dig: the game after, and the Find of each Dig. */
function digMany(game: GameState, digs: number, between: readonly Command[] = []) {
  const finds: FindId[] = [];
  for (let i = 0; i < digs; i++) {
    game = applyCommand(game, { type: "dig" });
    finds.push(selectLastDig(game)!.find);
    for (const command of between) game = applyCommand(game, command);
  }
  return { game, finds };
}

describe("randomness", () => {
  it("only a Dig consumes it: other commands between Digs leave the next Finds unchanged", () => {
    const between = Object.values<readonly Command[]>(OTHER_COMMANDS).flat();

    const plain = digMany(newGame(21), 300);
    const busy = digMany(newGame(21), 300, between);

    expect(busy.game).not.toEqual(plain.game);
    expect(busy.finds).toEqual(plain.finds);
  });
});
