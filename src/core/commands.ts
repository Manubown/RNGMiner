import { CONTENT, type Content } from "./content";
import type { GameState } from "./game";
import { dig } from "./mining";
import { settleStory } from "./story";

/** A player action. The interface changes the game only by applying one. */
export type Command = { readonly type: "dig" };

/**
 * The game after the command and any Story Missions it completes; the given
 * game is left unchanged.
 */
export function applyCommand(game: GameState, command: Command, content: Content = CONTENT): GameState {
  return settleStory(perform(game, command), content.storyChain);
}

function perform(game: GameState, command: Command): GameState {
  switch (command.type) {
    case "dig":
      return dig(game);
  }
}
