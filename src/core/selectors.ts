import { FIND_TABLE } from "./content/findTable";
import { FIND_IDS, FINDS, type FindId } from "./content/finds";
import type { TierId } from "./content/rarityTiers";
import { tierOdds, type TierOdds } from "./findRoll";
import type { GameState } from "./game";
import { miningLevel, type MiningLevel } from "./miningLevel";

/** The odds of every rarity tier the next Dig can yield: the odds the roll uses. */
export function selectOdds(_game: GameState): TierOdds[] {
  return tierOdds(FIND_TABLE);
}

export interface HeldFind {
  readonly find: FindId;
  readonly name: string;
  readonly tier: TierId;
  readonly count: number;
}

/** Every Find the player holds at least one of, from the most common tier to the rarest. */
export function selectHeld(game: GameState): HeldFind[] {
  const held: HeldFind[] = [];
  for (const find of FIND_IDS) {
    const count = game.held[find] ?? 0;
    if (count > 0) held.push({ find, name: FINDS[find].name, tier: FINDS[find].tier, count });
  }
  return held;
}

export interface LastDig {
  /** Which Dig this was, counting from 1. */
  readonly number: number;
  readonly find: FindId;
  readonly name: string;
  readonly tier: TierId;
}

/** The latest Dig and its Find, or null before the first Dig. */
export function selectLastDig(game: GameState): LastDig | null {
  const find = game.mining.lastFind;
  if (find === null) return null;
  return { number: game.mining.digs, find, name: FINDS[find].name, tier: FINDS[find].tier };
}

/** The Mining level and the progress towards the next one. */
export function selectMiningLevel(game: GameState): MiningLevel {
  return miningLevel(game.mining.experience);
}
