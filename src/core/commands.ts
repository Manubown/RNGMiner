import { buildAutomation } from "./automation";
import { CONTENT, type Content } from "./content";
import type { AutomationId } from "./content/automations";
import type { TrackId } from "./content/tracks";
import { settleMissions } from "./contracts";
import { assignRecipe, buildUpgrade, raiseTier, unlockSlot } from "./factory";
import type { GameState } from "./game";
import { goDeeper, goToLayer } from "./layers";
import { dig } from "./mining";
import { showScene } from "./tracks";

/** A player action. The interface changes the game only by applying one. */
export type Command =
  | { readonly type: "dig" }
  | { readonly type: "goDeeper" }
  | { readonly type: "goToLayer"; readonly depth: number }
  /** Puts a Track's Scene in view. */
  | { readonly type: "showScene"; readonly track: TrackId }
  /** Gives a Factory machine slot, counted from 0, a recipe by its id. */
  | { readonly type: "assignRecipe"; readonly machine: number; readonly recipe: string }
  /** Unlocks the next Factory machine slot once its requirements are met, using up what they spend. */
  | { readonly type: "unlockSlot" }
  /** Raises a Factory machine, counted from 0, to its next tier once its requirements are met, using up what they spend. */
  | { readonly type: "raiseTier"; readonly machine: number }
  /** Builds a storage upgrade by its id once it is offered and its requirements are met, using up what they spend. */
  | { readonly type: "buildUpgrade"; readonly upgrade: string }
  /** Builds an Automation once it is unlocked, using up the Parts it costs. */
  | { readonly type: "buildAutomation"; readonly automation: AutomationId };

/**
 * The game after the command and any Missions it completes; the given game is
 * left unchanged.
 */
export function applyCommand(game: GameState, command: Command, content: Content = CONTENT): GameState {
  return settleMissions(perform(game, command, content), content);
}

function perform(game: GameState, command: Command, content: Content): GameState {
  switch (command.type) {
    case "dig":
      return dig(game, content);
    case "goDeeper":
      return goDeeper(game, content);
    case "goToLayer":
      return goToLayer(game, command.depth);
    case "showScene":
      return showScene(game, command.track);
    case "assignRecipe":
      return assignRecipe(game, command.machine, command.recipe, content);
    case "unlockSlot":
      return unlockSlot(game, content);
    case "raiseTier":
      return raiseTier(game, command.machine, content);
    case "buildUpgrade":
      return buildUpgrade(game, command.upgrade, content);
    case "buildAutomation":
      return buildAutomation(game, command.automation, content);
  }
}
