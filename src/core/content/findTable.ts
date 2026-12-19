import type { FindId } from "./finds";
import type { TierId } from "./rarityTiers";

/**
 * What a Dig can yield. Each tier's odds are its weight over the sum of all
 * weights; within a tier, each of its Finds in `finds` is equally likely.
 */
export interface FindTable {
  readonly weights: Readonly<Record<TierId, number>>;
  readonly finds: readonly FindId[];
}

export const FIND_TABLE: FindTable = {
  weights: { common: 70, uncommon: 22, rare: 7, epic: 1 },
  finds: [
    "copperOre",
    "tinOre",
    "ironOre",
    "amberFossil",
    "boneFlute",
    "clayTablet",
    "jadeBeetle",
    "starIdol",
    "sunMask",
    "crystalSkull",
  ],
};
