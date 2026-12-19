/** What a Find is: Ore stacks as bulk material; a Relic is a distinct, named object. */
export type FindKind = "ore" | "relic";

interface RarityTier {
  readonly id: string;
  readonly name: string;
  /** The common tiers yield Ore; the rare tiers yield Relics. */
  readonly kind: FindKind;
  /**
   * Bad-luck protection: after this many Digs without a Find of this tier or
   * better, the next Dig yields this tier. The same in every Find table.
   */
  readonly ceiling: number;
}

/** Rarity tiers, from the most common to the rarest. */
export const RARITY_TIERS = [
  { id: "common", name: "Common", kind: "ore", ceiling: 0 },
  { id: "uncommon", name: "Uncommon", kind: "ore", ceiling: 8 },
  { id: "rare", name: "Rare", kind: "relic", ceiling: 30 },
  { id: "epic", name: "Epic", kind: "relic", ceiling: 150 },
] as const satisfies readonly RarityTier[];

export type TierId = (typeof RARITY_TIERS)[number]["id"];

/** The tiers that yield Relics. */
export type RelicTierId = Extract<(typeof RARITY_TIERS)[number], { readonly kind: "relic" }>["id"];
