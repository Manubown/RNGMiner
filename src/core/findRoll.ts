import { longRunShares, protectedWeights, type DigsSince } from "./badLuckProtection";
import type { FindTable } from "./content/findTable";
import { FINDS, type FindId } from "./content/finds";
import { RARITY_TIERS, type TierId } from "./content/rarityTiers";

export interface TierOdds {
  readonly tier: TierId;
  readonly name: string;
  /**
   * The share of Digs that yield a Find of this tier over a long run, in
   * (0, 1], counting the Finds that bad-luck protection guarantees.
   */
  readonly odds: number;
  /** After this many Digs without a Find of this tier or better, the next Dig yields this tier. */
  readonly ceiling: number;
}

function totalWeight(weights: FindTable["weights"]): number {
  return RARITY_TIERS.reduce((sum, tier) => sum + weights[tier.id], 0);
}

const oddsOfTable = new WeakMap<FindTable, readonly TierOdds[]>();

/** The odds of every tier a table can yield, from the most common to the rarest. */
export function tierOdds(table: FindTable): readonly TierOdds[] {
  let odds = oddsOfTable.get(table);
  if (odds) return odds;
  const total = totalWeight(table.weights);
  const tiers = RARITY_TIERS.filter((tier) => table.weights[tier.id] > 0);
  const shares = longRunShares(tiers.map((tier) => ({ chance: table.weights[tier.id] / total, ceiling: tier.ceiling })));
  odds = tiers.map((tier, index) => ({ tier: tier.id, name: tier.name, odds: shares[index]!, ceiling: tier.ceiling }));
  oddsOfTable.set(table, odds);
  return odds;
}

/**
 * The Find that a roll, uniform in [0, 1), draws from a table, given the Digs
 * since the last Find of each tier or better.
 */
export function rollFind(table: FindTable, roll: number, digsSince: DigsSince): FindId {
  const weights = protectedWeights(table, digsSince);
  let position = roll * totalWeight(weights);
  for (const tier of RARITY_TIERS) {
    const weight = weights[tier.id];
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
