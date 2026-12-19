import { countDig } from "./badLuckProtection";
import { FIND_TABLE } from "./content/findTable";
import { FINDS, type FindId } from "./content/finds";
import { rollFind } from "./findRoll";
import type { GameState } from "./game";
import { randomValue, stepRandom } from "./random";

export interface MiningState {
  /** Digs made since the game began. */
  readonly digs: number;
  /** The Find of the latest Dig, or null before the first Dig. */
  readonly lastFind: FindId | null;
}

export function newMiningState(): MiningState {
  return { digs: 0, lastFind: null };
}

/** One Dig: rolls once for a Find and adds it to what the player holds. */
export function dig(game: GameState): GameState {
  const random = stepRandom(game.random);
  const find = rollFind(FIND_TABLE, randomValue(random), game.protection.digsSince);
  return {
    ...game,
    random,
    mining: { ...game.mining, digs: game.mining.digs + 1, lastFind: find },
    held: { ...game.held, [find]: (game.held[find] ?? 0) + 1 },
    protection: countDig(game.protection, FINDS[find].tier),
  };
}
