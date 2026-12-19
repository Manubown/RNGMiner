/** Rarity tiers, from the most common to the rarest. */
export const RARITY_TIERS = [
  { id: "common", name: "Common" },
  { id: "uncommon", name: "Uncommon" },
  { id: "rare", name: "Rare" },
  { id: "epic", name: "Epic" },
] as const;

export type TierId = (typeof RARITY_TIERS)[number]["id"];
