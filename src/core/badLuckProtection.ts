import type { FindTable } from "./content/findTable";
import { RARITY_TIERS, type TierId } from "./content/rarityTiers";

/** For each tier, the Digs since the last Find of that tier or better. */
export type DigsSince = Readonly<Record<TierId, number>>;

/**
 * Bad-luck protection puts a ceiling on every dry streak. Its counts run over
 * every Dig, whichever Find table the Dig rolls on.
 */
export interface BadLuckProtectionState {
  readonly digsSince: DigsSince;
}

export function newBadLuckProtectionState(): BadLuckProtectionState {
  const digsSince = {} as Record<TierId, number>;
  for (const { id } of RARITY_TIERS) digsSince[id] = 0;
  return { digsSince };
}

/** The counts after a Dig: the Find's tier and every more common tier start again, every rarer tier counts the Dig. */
export function countDig(state: BadLuckProtectionState, found: TierId): BadLuckProtectionState {
  const foundRank = RARITY_TIERS.findIndex(({ id }) => id === found);
  const digsSince = {} as Record<TierId, number>;
  for (const [rank, { id }] of RARITY_TIERS.entries()) {
    digsSince[id] = rank <= foundRank ? 0 : state.digsSince[id] + 1;
  }
  return { digsSince };
}

/**
 * The tier weights a Dig rolls with. The rarest tier of the table that has
 * reached its ceiling takes the weight of every more common tier, so the Dig
 * yields that tier or better.
 */
export function protectedWeights(table: FindTable, digsSince: DigsSince): Readonly<Record<TierId, number>> {
  let due = -1;
  for (const [rank, { id, ceiling }] of RARITY_TIERS.entries()) {
    if (table.weights[id] > 0 && digsSince[id] >= ceiling) due = rank;
  }
  if (due <= 0) return table.weights;

  const dueTier = RARITY_TIERS[due]!.id;
  const weights = { ...table.weights };
  for (const { id } of RARITY_TIERS.slice(0, due)) {
    weights[dueTier] += weights[id];
    weights[id] = 0;
  }
  return weights;
}

export interface TierChance {
  /** The chance that a Dig yields this tier when no tier is at its ceiling. */
  readonly chance: number;
  readonly ceiling: number;
}

/**
 * The share of Digs that yield each tier over a long run on one table, counting
 * the Finds that bad-luck protection guarantees. `tiers` are the tiers the
 * table can yield, from the most common to the rarest.
 *
 * Exact, worked out from the rarest tier down. Whether a Dig yields a tier
 * rarer than t never depends on the count of t, and every such Find starts
 * the count of t again. So, given that the next rarer tier has gone g Digs
 * without a Find, the count of t is distributed as after g Digs that each
 * yield t or something more common.
 */
export function longRunShares(tiers: readonly TierChance[]): number[] {
  const rarest = tiers.length - 1;
  const shares = tiers.map(() => 0);
  // weight[c]: the chance that, before a Dig, tier t has gone c Digs without a
  // Find of t or better while no rarer tier is at its ceiling. The rarest tier
  // only waits on itself: each Dig short of its ceiling misses it by chance.
  const top = tiers[rarest]!;
  const dry = Array.from({ length: top.ceiling + 1 }, (_, c) => (1 - top.chance) ** c);
  const dryTotal = dry.reduce((sum, w) => sum + w, 0);
  let weight = dry.map((w) => w / dryTotal);
  // The chance that a Dig with no tier at its ceiling yields a tier rarer than t.
  let rarerChance = 0;
  for (let t = rarest; t > 0; t--) {
    const { chance, ceiling } = tiers[t]!;
    // At its ceiling, t also takes the chance of every more common tier.
    shares[t] = weight.reduce((sum, w, c) => sum + w * (c >= ceiling ? 1 - rarerChance : chance), 0);
    rarerChance += chance;
    if (t > 1) weight = countsOfNextTier(weight, ceiling, tiers[t - 1]!, 1 - rarerChance);
  }
  shares[0] = 1 - shares.reduce((sum, share) => sum + share, 0);
  return shares;
}

/**
 * The weights of the count of the next more common tier s, from the weights of
 * the count of tier t above it. Only Digs with t short of its ceiling count;
 * `notRarer` is the chance that a Dig with no tier at its ceiling yields s or
 * something more common.
 */
function countsOfNextTier(
  weight: readonly number[],
  ceilingAbove: number,
  { chance, ceiling }: TierChance,
  notRarer: number,
): number[] {
  const hazard = chance / notRarer;
  const next = new Array<number>(Math.min(ceiling, ceilingAbove) + 1).fill(0);
  // run[c]: the chance that the count of s is c after g Digs that each yield s or something more common.
  let run = [1];
  for (let g = 0; g < Math.min(ceilingAbove, weight.length); g++) {
    const w = weight[g]!;
    run.forEach((r, c) => (next[c] = next[c]! + w * r));
    const after = new Array<number>(Math.min(run.length + 1, ceiling + 1)).fill(0);
    run.forEach((r, c) => {
      const found = c >= ceiling ? 1 : hazard;
      after[0] = after[0]! + r * found;
      if (c < ceiling) after[c + 1] = after[c + 1]! + r * (1 - found);
    });
    run = after;
  }
  return next;
}
