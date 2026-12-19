import { CONTENT, type Content } from "./content";
import type { TrackId } from "./content/tracks";
import { assignRecipe } from "./factory";
import type { GameState } from "./game";
import { goDeeper, goToLayer } from "./layers";
import { dig } from "./mining";
import { settleStory } from "./story";
import { showScene } from "./tracks";

/** A player action. The interface changes the game only by applying one. */
export type Command =
  | { readonly type: "dig" }
  | { readonly type: "goDeeper" }
  | { readonly type: "goToLayer"; readonly depth: number }
  /** Puts a Track's Scene in view. */
  | { readonly type: "showScene"; readonly track: TrackId }
  /** Gives a Factory machine slot, counted from 0, a recipe by its id. */
  | { readonly type: "assignRecipe"; readonly machine: number; readonly recipe: string };

/**
 * The game after the command and any Story Missions it completes; the given
 * game is left unchanged.
 */
export function applyCommand(game: GameState, command: Command, content: Content = CONTENT): GameState {
  return settleStory(perform(game, command, content), content.storyChain);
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
  }
}
