import { create } from "zustand";
import { applyCommand, deserialise, newGame, type Command, type GameState } from "../core";
import { loadStoredGame } from "./browserSave";

interface GameStore {
  readonly game: GameState;
  /** The only way the Scenes and panels change the game. */
  readonly send: (command: Command) => void;
  /** Replaces the running game with the one in an exported save; returns why the save was refused, or null. */
  readonly importSave: (text: string) => string | null;
}

/**
 * The running game: the one saved in this browser, or else a new one. The
 * seed is the one random value the interface picks.
 */
export const useGameStore = create<GameStore>()((set) => ({
  game: loadStoredGame() ?? newGame(crypto.getRandomValues(new Uint32Array(1))[0]!),
  send: (command) => set(({ game }) => ({ game: applyCommand(game, command) })),
  importSave: (text) => {
    const loaded = deserialise(text);
    if (!loaded.ok) return loaded.message;
    set({ game: loaded.game });
    return null;
  },
}));

/** Reads the running game through a core selector, re-rendering when the game changes. */
export function useGame<T>(select: (game: GameState) => T): T {
  return select(useGameStore((store) => store.game));
}
