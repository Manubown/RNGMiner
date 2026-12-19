import { create } from "zustand";
import { applyCommand, newGame, type Command, type GameState } from "../core";

interface GameStore {
  readonly game: GameState;
  /** The only way the Scenes and panels change the game. */
  readonly send: (command: Command) => void;
}

/** The running game. The seed is the one random value the interface picks. */
export const useGameStore = create<GameStore>()((set) => ({
  game: newGame(crypto.getRandomValues(new Uint32Array(1))[0]!),
  send: (command) => set(({ game }) => ({ game: applyCommand(game, command) })),
}));

/** Reads the running game through a core selector, re-rendering when the game changes. */
export function useGame<T>(select: (game: GameState) => T): T {
  return select(useGameStore((store) => store.game));
}
