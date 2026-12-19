import { FIND_TABLE } from "./content/findTable";
import { FIND_IDS, FINDS, type FindId } from "./content/finds";
import { RARITY_TIERS, type FindKind, type TierId } from "./content/rarityTiers";
import { tierOdds, type TierOdds } from "./findRoll";
import type { GameState } from "./game";

/** The odds of every rarity tier the next Dig can yield: the odds the roll uses. */
export function selectOdds(_game: GameState): TierOdds[] {
  return tierOdds(FIND_TABLE);
}

interface FindDescription {
  readonly find: FindId;
  readonly name: string;
  readonly tier: TierId;
  /** Ore or a Relic, which follows from the tier. */
  readonly kind: FindKind;
}

function describeFind(find: FindId): FindDescription {
  const { name, tier } = FINDS[find];
  const { kind } = RARITY_TIERS.find(({ id }) => id === tier)!;
  return { find, name, tier, kind };
}

export interface HeldFind extends FindDescription {
  readonly count: number;
}

/** Every Find the player holds at least one of, from the most common tier to the rarest. */
export function selectHeld(game: GameState): HeldFind[] {
  const held: HeldFind[] = [];
  for (const find of FIND_IDS) {
    const count = game.held[find] ?? 0;
    if (count > 0) held.push({ ...describeFind(find), count });
  }
  return held;
}

export interface LastDig extends FindDescription {
  /** Which Dig this was, counting from 1. */
  readonly number: number;
}

/** The latest Dig and its Find, or null before the first Dig. */
export function selectLastDig(game: GameState): LastDig | null {
  const find = game.mining.lastFind;
  if (find === null) return null;
  return { number: game.mining.digs, ...describeFind(find) };
}
