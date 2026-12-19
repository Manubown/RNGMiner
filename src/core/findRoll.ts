import type { FindTable } from "./content/findTable";
import { FINDS, type FindId } from "./content/finds";
import { RARITY_TIERS, type TierId } from "./content/rarityTiers";

export interface TierOdds {
  readonly tier: TierId;
  readonly name: string;
  /** The chance that a Dig yields a Find of this tier, in (0, 1]. */
  readonly odds: number;
}

function totalWeight(table: FindTable): number {
  return RARITY_TIERS.reduce((sum, tier) => sum + table.weights[tier.id], 0);
}

/** The odds of every tier a table can yield, from the most common to the rarest. */
export function tierOdds(table: FindTable): TierOdds[] {
  const total = totalWeight(table);
  return RARITY_TIERS.filter((tier) => table.weights[tier.id] > 0).map((tier) => ({
    tier: tier.id,
    name: tier.name,
    odds: table.weights[tier.id] / total,
  }));
}

/** The Find that a roll, uniform in [0, 1), draws from a table. */
export function rollFind(table: FindTable, roll: number): FindId {
  let position = roll * totalWeight(table);
  for (const tier of RARITY_TIERS) {
    const weight = table.weights[tier.id];
    if (position < weight) {
      const finds = table.finds.filter((find) => FINDS[find].tier === tier.id);
      const find = finds[Math.floor((position / weight) * finds.length)];
      if (find) return find;
      break;
    }
    position -= weight;
  }
  throw new Error(`The Find table has no Find for the roll ${roll}`);
}
