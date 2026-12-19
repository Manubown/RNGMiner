import type { RelicTierId, TierId } from "./rarityTiers";

export interface FindDefinition {
  readonly name: string;
  readonly tier: TierId;
}

/** Every Find in the game, listed from the most common tier to the rarest. */
export const FINDS = {
  copperOre: { name: "Copper Ore", tier: "common" },
  tinOre: { name: "Tin Ore", tier: "common" },
  leadOre: { name: "Lead Ore", tier: "common" },
  cobaltOre: { name: "Cobalt Ore", tier: "common" },
  ironOre: { name: "Iron Ore", tier: "uncommon" },
  silverOre: { name: "Silver Ore", tier: "uncommon" },
  goldOre: { name: "Gold Ore", tier: "uncommon" },
  amberFossil: { name: "Amber Fossil", tier: "rare" },
  boneFlute: { name: "Bone Flute", tier: "rare" },
  clayTablet: { name: "Clay Tablet", tier: "rare" },
  jadeBeetle: { name: "Jade Beetle", tier: "rare" },
  runeTablet: { name: "Rune Tablet", tier: "rare" },
  crystalSkull: { name: "Crystal Skull", tier: "rare" },
  starIdol: { name: "Star Idol", tier: "epic" },
  moonMask: { name: "Moon Mask", tier: "epic" },
  sunCrown: { name: "Sun Crown", tier: "epic" },
} as const satisfies Record<string, FindDefinition>;

export type FindId = keyof typeof FINDS;

/** Every Find that is Ore rather than a Relic. */
export type OreId = { [F in FindId]: (typeof FINDS)[F]["tier"] extends RelicTierId ? never : F }[FindId];

/** Every Find id, in the order of `FINDS`. */
export const FIND_IDS = Object.keys(FINDS) as FindId[];
