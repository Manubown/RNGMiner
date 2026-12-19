import { MINING_EXPERIENCE } from "./content/miningExperience";

export interface MiningLevel {
  /** The Mining level, from 1. */
  readonly level: number;
  /** Experience gained since reaching this level. */
  readonly experience: number;
  /** The experience at which this level gives way to the next. */
  readonly nextLevelAt: number;
}

/** The experience that a level takes to reach the next one. */
function experienceForLevel(level: number): number {
  return Math.round(MINING_EXPERIENCE.firstLevel * MINING_EXPERIENCE.growth ** (level - 1));
}

/** The Mining level that a total of Mining experience has reached. */
export function miningLevel(totalExperience: number): MiningLevel {
  let level = 1;
  let experience = totalExperience;
  let nextLevelAt = experienceForLevel(level);
  while (experience >= nextLevelAt) {
    experience -= nextLevelAt;
    level += 1;
    nextLevelAt = experienceForLevel(level);
  }
  return { level, experience, nextLevelAt };
}
