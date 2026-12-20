import { FACTORY_EXPERIENCE, MINING_EXPERIENCE, type LevelCurve } from "./content/experience";
import type { TrackId } from "./content/tracks";
import type { GameState } from "./game";

/** A Track's level and the progress towards the next one. */
export interface TrackLevel {
  /** The level, from 1. */
  readonly level: number;
  /** Experience gained since reaching this level. */
  readonly experience: number;
  /** The experience at which this level gives way to the next. */
  readonly nextLevelAt: number;
}

/** The experience that a level takes to reach the next one. */
function experienceForLevel(curve: LevelCurve, level: number): number {
  return Math.round(curve.firstLevel * curve.growth ** (level - 1));
}

/**
 * For each curve, the total experience at which each level is reached: level
 * k at place k - 1. Levels are read on every step a bonus applies to, so the
 * list is kept and only grown, never worked out again.
 */
const LEVEL_STARTS = new Map<LevelCurve, number[]>();

/** The level that a total of experience has reached on a curve. */
function levelOf(totalExperience: number, curve: LevelCurve): TrackLevel {
  let starts = LEVEL_STARTS.get(curve);
  if (!starts) LEVEL_STARTS.set(curve, (starts = [0]));
  while (starts[starts.length - 1]! <= totalExperience) {
    starts.push(starts[starts.length - 1]! + experienceForLevel(curve, starts.length));
  }
  // The last start is above the total, so the level is the last one whose start is not.
  let low = 0;
  let high = starts.length - 1;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (starts[middle]! <= totalExperience) low = middle;
    else high = middle;
  }
  return { level: low + 1, experience: totalExperience - starts[low]!, nextLevelAt: starts[high]! - starts[low]! };
}

/** The Mining level that a total of Mining experience has reached. */
export function miningLevel(totalExperience: number): TrackLevel {
  return levelOf(totalExperience, MINING_EXPERIENCE);
}

/** The Factory level that a total of Factory experience has reached. */
export function factoryLevel(totalExperience: number): TrackLevel {
  return levelOf(totalExperience, FACTORY_EXPERIENCE);
}

/** Where each Track keeps its experience and how its level follows from it. A new Track needs an entry here. */
const TRACK_LEVELS: { readonly [T in TrackId]: (game: GameState) => TrackLevel } = {
  mining: (game) => miningLevel(game.mining.experience),
  factory: (game) => factoryLevel(game.factory.experience),
};

/** How far the player has come in a Track: its level, from 1, and the progress towards the next. */
export function trackLevel(game: GameState, track: TrackId): TrackLevel {
  return TRACK_LEVELS[track](game);
}
