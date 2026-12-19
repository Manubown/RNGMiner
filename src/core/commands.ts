import { CONTENT, type Content } from "./content";
import type { GameState } from "./game";
import { goDeeper } from "./layers";
import { dig } from "./mining";

/** A player action. The interface changes the game only by applying one. */
export type Command = { readonly type: "dig" } | { readonly type: "goDeeper" };

/** The game after the command; the given game is left unchanged. */
export function applyCommand(game: GameState, command: Command, content: Content = CONTENT): GameState {
  switch (command.type) {
    case "dig":
      return dig(game, content);
    case "goDeeper":
      return goDeeper(game, content);
  }
}
