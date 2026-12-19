import { create } from "zustand";
import {
  advance,
  advanceWhileClosed,
  applyCommand,
  deserialise,
  newGame,
  summariseAway,
  type AwaySummary,
  type Command,
  type GameState,
} from "../core";
import { loadStoredGame } from "./browserSave";

/** How often the running game is advanced while the page is open, in milliseconds. */
const CLOCK_MS = 100;
/** The shortest time away that a summary is shown for on return, in milliseconds. */
const AWAY_SUMMARY_MS = 60 * 1000;

/** What the game gained while it was closed, and for how long it was. */
export interface Away {
  readonly ms: number;
  readonly summary: AwaySummary;
}

interface GameStore {
  readonly game: GameState;
  /** What the game gained while it was last closed, until the player dismisses it; null when there is nothing to show. */
  readonly away: Away | null;
  /** The only way the Scenes and panels change the game. */
  readonly send: (command: Command) => void;
  /** Replaces the running game with the one in an exported save; returns why the save was refused, or null. */
  readonly importSave: (text: string) => string | null;
  readonly dismissAway: () => void;
}

/** Milliseconds from a save's time to now; none for a save without one, or from a clock set back since. */
function timeSince(savedAt: number | undefined): number {
  return savedAt === undefined ? 0 : Math.max(0, Date.now() - savedAt);
}

/**
 * A game reopened after it was closed for `ms` milliseconds, and what it
 * gained meanwhile when that is worth showing.
 */
function reopen(game: GameState, ms: number): { game: GameState; away: Away | null } {
  const reopened = advanceWhileClosed(game, ms);
  const summary = summariseAway(game, reopened);
  const gained = summary.digs > 0 || summary.finds.length > 0 || summary.parts.length > 0;
  return { game: reopened, away: ms >= AWAY_SUMMARY_MS && gained ? { ms, summary } : null };
}

/**
 * The running game: the one saved in this browser, moved on by the time it was
 * closed, or else a new one. The seed is the one random value the interface picks.
 */
export const useGameStore = create<GameStore>()((set) => {
  const stored = loadStoredGame();
  return {
    ...(stored
      ? reopen(stored.game, timeSince(stored.savedAt))
      : { game: newGame(crypto.getRandomValues(new Uint32Array(1))[0]!), away: null }),
    send: (command) => set(({ game }) => ({ game: applyCommand(game, command) })),
    importSave: (text) => {
      const loaded = deserialise(text);
      if (!loaded.ok) return loaded.message;
      set(reopen(loaded.game, timeSince(loaded.savedAt)));
      return null;
    },
    dismissAway: () => set({ away: null }),
  };
});

/**
 * Advances the running game by the time that passes while the page is open.
 * The core never reads the clock; this loop tells it how much time has passed.
 * While the page is hidden the game counts as closed: no Scene is in view, and
 * on return the time it was hidden is advanced as time closed.
 */
export function startClock(): void {
  let last = Date.now();
  const elapsed = () => {
    const now = Date.now();
    // A clock set back counts as no time passing.
    const ms = Math.max(0, now - last);
    last = now;
    return ms;
  };
  setInterval(() => {
    if (document.visibilityState === "hidden") return;
    const ms = elapsed();
    useGameStore.setState(({ game }) => ({ game: advance(game, ms) }));
  }, CLOCK_MS);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    const ms = elapsed();
    useGameStore.setState((store) => {
      const reopened = reopen(store.game, ms);
      return { game: reopened.game, away: reopened.away ?? store.away };
    });
  });
}

/** Reads the running game through a core selector, re-rendering when the game changes. */
export function useGame<T>(select: (game: GameState) => T): T {
  return select(useGameStore((store) => store.game));
}
