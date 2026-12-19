import type { GameState } from "./game";
import { dig } from "./mining";

/** A player action. The interface changes the game only by applying one. */
export type Command = { readonly type: "dig" };

/** The game after the command; the given game is left unchanged. */
export function applyCommand(game: GameState, command: Command): GameState {
  switch (command.type) {
    case "dig":
      return dig(game);
  }
}
