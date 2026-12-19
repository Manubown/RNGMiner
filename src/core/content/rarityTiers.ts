/** What a Find is: Ore stacks as bulk material; a Relic is a distinct, named object. */
export type FindKind = "ore" | "relic";

interface RarityTier {
  readonly id: string;
  readonly name: string;
  /** The common tiers yield Ore; the rare tiers yield Relics. */
  readonly kind: FindKind;
}

/** Rarity tiers, from the most common to the rarest. */
export const RARITY_TIERS = [
  { id: "common", name: "Common", kind: "ore" },
  { id: "uncommon", name: "Uncommon", kind: "ore" },
  { id: "rare", name: "Rare", kind: "relic" },
  { id: "epic", name: "Epic", kind: "relic" },
] as const satisfies readonly RarityTier[];

export type TierId = (typeof RARITY_TIERS)[number]["id"];
