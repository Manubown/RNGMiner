import { create } from "zustand";
import { advance, applyCommand, deserialise, newGame, type Command, type GameState } from "../core";
import { loadStoredGame } from "./browserSave";

/** How often the running game is advanced while the page is open, in milliseconds. */
const CLOCK_MS = 100;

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

/**
 * Advances the running game by the time that passes while the page is open.
 * The core never reads the clock; this loop tells it how much time has passed.
 */
export function startClock(): void {
  let last = Date.now();
  setInterval(() => {
    const now = Date.now();
    // A clock set back counts as no time passing.
    const elapsed = Math.max(0, now - last);
    last = now;
    useGameStore.setState(({ game }) => ({ game: advance(game, elapsed) }));
  }, CLOCK_MS);
}

/** Reads the running game through a core selector, re-rendering when the game changes. */
export function useGame<T>(select: (game: GameState) => T): T {
  return select(useGameStore((store) => store.game));
}
