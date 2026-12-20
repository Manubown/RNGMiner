/** Test support: a scripted player, shared by the pacing tests. Not used by the game. */
import {
  advance,
  applyCommand,
  newGame,
  selectAutomations,
  selectFactory,
  type Command,
  type GameState,
} from ".";

/** How long the scripted player takes over each action: about three taps a second. */
export const TURN_MS = 350;
export const MINUTE_MS = 60 * 1000;

/**
 * One turn of a player with sensible habits: build an Automation as soon as it
 * can be built, give an empty machine slot the first recipe, watch the Factory
 * while its machine has the Ore to run, and otherwise Dig.
 */
export function takeTurn(game: GameState): GameState {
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
export function playUntilAutoDig(seed: number): { game: GameState; ms: number } {
  let game = newGame(seed);
  let ms = 0;
  while (!selectAutomations(game).find((automation) => automation.id === "autoDig")?.built) {
    if (ms > 60 * MINUTE_MS) throw new Error("Auto-dig is not built after an hour of play");
    game = takeTurn(game);
    ms += TURN_MS;
  }
  return { game, ms };
}
