import { FIND_TABLE } from "./content/findTable";
import type { FindId } from "./content/finds";
import { MINING_EXPERIENCE } from "./content/miningExperience";
import { rollFind } from "./findRoll";
import type { GameState } from "./game";
import { randomValue, stepRandom } from "./random";

export interface MiningState {
  /** Digs made since the game began. */
  readonly digs: number;
  /** The Find of the latest Dig, or null before the first Dig. */
  readonly lastFind: FindId | null;
  /** Mining experience gained since the game began. */
  readonly experience: number;
}

export function newMiningState(): MiningState {
  return { digs: 0, lastFind: null, experience: 0 };
}

/** One Dig: rolls once for a Find and adds it to what the player holds. */
export function dig(game: GameState): GameState {
  const random = stepRandom(game.random);
  const find = rollFind(FIND_TABLE, randomValue(random));
  return {
    ...game,
    random,
    mining: {
      ...game.mining,
      digs: game.mining.digs + 1,
      lastFind: find,
      experience: game.mining.experience + MINING_EXPERIENCE.perDig,
    },
    held: { ...game.held, [find]: (game.held[find] ?? 0) + 1 },
  };
}
