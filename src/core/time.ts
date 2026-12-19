import { CONTENT, type Content } from "./content";
import type { TrackId } from "./content/tracks";
import { settleMissions } from "./contracts";
import { stepFactory } from "./factory";
import type { GameState } from "./game";
import { countsChanged } from "./missions";

/**
 * The length of one step, in milliseconds. Time moves the game one whole step
 * at a time, so how an advance is split up never changes what happens.
 */
const STEP_MS = 100;

export interface TimeState {
  /** Milliseconds advanced that do not yet make a whole step; the next advance spends them first. */
  readonly remainder: number;
}

export function newTimeState(): TimeState {
  return { remainder: 0 };
}

/** What a Track that moves with time does in one step of `ms` milliseconds. */
type TrackStep = (game: GameState, ms: number, content: Content) => GameState;

/** Every Track that moves with time, in the order they move within a step. */
const TIMED_TRACKS: readonly (readonly [TrackId, TrackStep])[] = [["factory", stepFactory]];

/** Whether a Track moves with time now: only while its Scene is the one in view. */
export function trackAdvances(game: GameState, track: TrackId): boolean {
  return game.scene.inView === track;
}

/**
 * The game after `ms` more milliseconds, a whole number not below zero. The
 * same span gives the same game whether it is advanced at once or in pieces.
 */
export function advance(game: GameState, ms: number, content: Content = CONTENT): GameState {
  let remainder = game.time.remainder + ms;
  for (; remainder >= STEP_MS; remainder -= STEP_MS) game = step(game, content);
  return { ...game, time: { remainder } };
}

/** One step: every Track that moves now moves, then any Mission this completes is paid. */
function step(game: GameState, content: Content): GameState {
  const before = game;
  for (const [track, stepTrack] of TIMED_TRACKS) {
    if (trackAdvances(game, track)) game = stepTrack(game, STEP_MS, content);
  }
  // Most steps only move work along; settling then would find nothing to complete.
  return countsChanged(before, game) ? settleMissions(game, content) : game;
}
