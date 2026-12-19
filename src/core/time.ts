import { runningAutomationBuilt } from "./automation";
import { CONTENT, type Content } from "./content";
import type { TrackId } from "./content/tracks";
import { settleMissions } from "./contracts";
import { nextPartIn, stepFactory } from "./factory";
import type { GameState } from "./game";
import { nextAutoDigIn, stepMining } from "./mining";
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

/** A Track that moves with time. */
interface TimedTrack {
  readonly track: TrackId;
  /** The game after the Track works for `ms` milliseconds. */
  readonly step: (game: GameState, ms: number, content: Content) => GameState;
  /**
   * How many milliseconds the Track works before it next changes anything but
   * how far it is through its work, as when it makes a Dig or a Part; Infinity
   * while it changes nothing until something else does.
   */
  readonly nextChangeIn: (game: GameState, content: Content) => number;
}

/** Every Track that moves with time, in the order they move within a step. */
const TIMED_TRACKS: readonly TimedTrack[] = [
  { track: "mining", step: stepMining, nextChangeIn: nextAutoDigIn },
  { track: "factory", step: stepFactory, nextChangeIn: nextPartIn },
];

/**
 * Whether a Track moves with time now: while its Scene is the one in view, and
 * in every Scene and while the game is closed once its running Automation is
 * built. `inView` is the Track whose Scene is in view, or null while the game
 * is closed.
 */
export function trackAdvances(game: GameState, track: TrackId, inView: TrackId | null, content: Content): boolean {
  return inView === track || runningAutomationBuilt(game, track, content);
}

/**
 * The game after `ms` more milliseconds of play, a whole number not below
 * zero. The same span gives the same game whether it is advanced at once or
 * in pieces.
 */
export function advance(game: GameState, ms: number, content: Content = CONTENT): GameState {
  return advanceWith(game, ms, game.scene.inView, content);
}

/**
 * The game after `ms` more milliseconds while it was closed: the time from
 * when it was saved to when it is reopened. No Scene is in view while the game
 * is closed, so only Tracks whose running Automation is built move. The Scene
 * in view before is in view again after.
 */
export function advanceWhileClosed(game: GameState, ms: number, content: Content = CONTENT): GameState {
  return advanceWith(game, ms, null, content);
}

/**
 * Moves the game one step at a time. A run of steps in which every Track that
 * moves only gets further through its work changes no count a Mission reads,
 * nothing another Track uses and nothing the player can see, so the run is
 * taken at once: the game after it is the same, and a long span takes as many
 * turns of this loop as there are Digs and Parts in it rather than steps.
 */
function advanceWith(game: GameState, ms: number, inView: TrackId | null, content: Content): GameState {
  let remainder = game.time.remainder + ms;
  // The first step is always taken whole, as it may settle a Mission the game
  // came in with already complete; after it, no step of a quiet run would
  // complete a Mission either.
  let stepped = false;
  while (remainder >= STEP_MS) {
    const moving = TIMED_TRACKS.filter(({ track }) => trackAdvances(game, track, inView, content));
    const quietSteps = stepped ? Math.min(Math.floor(remainder / STEP_MS), stepsBeforeChange(game, moving, content)) : 0;
    if (quietSteps > 0) {
      for (const track of moving) game = track.step(game, quietSteps * STEP_MS, content);
      remainder -= quietSteps * STEP_MS;
    } else {
      game = step(game, moving, content);
      remainder -= STEP_MS;
      stepped = true;
    }
  }
  return { ...game, time: { remainder } };
}

/** How many whole steps the moving Tracks take before one of them changes more than its own progress. */
function stepsBeforeChange(game: GameState, moving: readonly TimedTrack[], content: Content): number {
  let steps = Infinity;
  for (const { nextChangeIn } of moving) steps = Math.min(steps, Math.ceil(nextChangeIn(game, content) / STEP_MS) - 1);
  return steps;
}

/** One step: every Track that moves now moves, then any Mission this completes is paid. */
function step(game: GameState, moving: readonly TimedTrack[], content: Content): GameState {
  const before = game;
  for (const track of moving) game = track.step(game, STEP_MS, content);
  // Most steps only move work along; settling then would find nothing to complete.
  return countsChanged(before, game) ? settleMissions(game, content) : game;
}
