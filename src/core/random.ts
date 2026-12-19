/**
 * Seeded generator (mulberry32). Its state is a single unsigned 32-bit integer
 * that lives in the game state, so a save resumes the same sequence of rolls.
 *
 * Usage: `state = stepRandom(state); roll = randomValue(state);`
 */
export type RandomState = number;

export function seedRandom(seed: number): RandomState {
  return seed >>> 0;
}

/** The state to use for the next roll. */
export function stepRandom(state: RandomState): RandomState {
  return (state + 0x6d2b79f5) >>> 0;
}

/** The roll for a state: uniform in [0, 1). */
export function randomValue(state: RandomState): number {
  let t = state;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
