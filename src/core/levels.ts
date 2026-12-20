import { FACTORY_EXPERIENCE, MINING_EXPERIENCE, type LevelCurve } from "./content/experience";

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

/** The level that a total of experience has reached on a curve. */
function levelOf(totalExperience: number, curve: LevelCurve): TrackLevel {
  let level = 1;
  let experience = totalExperience;
  let nextLevelAt = experienceForLevel(curve, level);
  while (experience >= nextLevelAt) {
    experience -= nextLevelAt;
    level += 1;
    nextLevelAt = experienceForLevel(curve, level);
  }
  return { level, experience, nextLevelAt };
}

/** The Mining level that a total of Mining experience has reached. */
export function miningLevel(totalExperience: number): TrackLevel {
  return levelOf(totalExperience, MINING_EXPERIENCE);
}

/** The Factory level that a total of Factory experience has reached. */
export function factoryLevel(totalExperience: number): TrackLevel {
  return levelOf(totalExperience, FACTORY_EXPERIENCE);
}
