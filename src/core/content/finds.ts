import type { TierId } from "./rarityTiers";

export interface FindDefinition {
  readonly name: string;
  readonly tier: TierId;
}

/** Every Find in the game, listed from the most common tier to the rarest. */
export const FINDS = {
  copperOre: { name: "Copper Ore", tier: "common" },
  tinOre: { name: "Tin Ore", tier: "common" },
  ironOre: { name: "Iron Ore", tier: "uncommon" },
  amberFossil: { name: "Amber Fossil", tier: "rare" },
  boneFlute: { name: "Bone Flute", tier: "rare" },
  clayTablet: { name: "Clay Tablet", tier: "rare" },
  jadeBeetle: { name: "Jade Beetle", tier: "rare" },
  starIdol: { name: "Star Idol", tier: "epic" },
  sunMask: { name: "Sun Mask", tier: "epic" },
  crystalSkull: { name: "Crystal Skull", tier: "epic" },
} as const satisfies Record<string, FindDefinition>;

export type FindId = keyof typeof FINDS;

/** Every Find id, in the order of `FINDS`. */
export const FIND_IDS = Object.keys(FINDS) as FindId[];
