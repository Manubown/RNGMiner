import { countDig } from "./badLuckProtection";
import { discover } from "./collectionLog";
import type { Content } from "./content";
import { FINDS, type FindId } from "./content/finds";
import { MINING_EXPERIENCE } from "./content/miningExperience";
import { rollFind } from "./findRoll";
import type { GameState } from "./game";
import { currentLayer } from "./layers";
import { randomValue, stepRandom } from "./random";

export interface MiningState {
  /** Digs made since the game began. */
  readonly digs: number;
  /** The Find of the latest Dig, or null before the first Dig. */
  readonly lastFind: FindId | null;
  /** How many of each Find Digs have yielded; a Find never yielded is absent. */
  readonly found: Readonly<Partial<Record<FindId, number>>>;
  /** Mining experience gained since the game began. */
  readonly experience: number;
  /** The depth of the layer the miner is in: 0 for the first layer. */
  readonly depth: number;
  /** The depth of the deepest layer reached; every layer above it is reached too. */
  readonly deepest: number;
}

export function newMiningState(): MiningState {
  return { digs: 0, lastFind: null, found: {}, experience: 0, depth: 0, deepest: 0 };
}

/**
 * One Dig: rolls once for a Find from the table of the miner's layer, adds it
 * to what the player holds and, the first time, to the Collection Log.
 */
export function dig(game: GameState, content: Content): GameState {
  const random = stepRandom(game.random);
  const find = rollFind(currentLayer(game, content).table, randomValue(random), game.protection.digsSince);
  const digs = game.mining.digs + 1;
  return {
    ...game,
    random,
    mining: {
      ...game.mining,
      digs,
      lastFind: find,
      found: { ...game.mining.found, [find]: (game.mining.found[find] ?? 0) + 1 },
      experience: game.mining.experience + MINING_EXPERIENCE.perDig,
    },
    held: { ...game.held, [find]: (game.held[find] ?? 0) + 1 },
    protection: countDig(game.protection, FINDS[find].tier),
    collectionLog: discover(game.collectionLog, find, digs),
  };
}
