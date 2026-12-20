import type { TrackId } from "./tracks";

/**
 * What a passive bonus changes, everywhere but in the Track that gives it.
 * Each kind has one rule in `bonuses.ts`, which every number of that kind goes
 * through. Expedition, the Museum and Trade will add theirs: lower material
 * costs, more Track experience and larger Contract rewards.
 */
export type BonusKind =
  /** Raises storage caps. */
  | "storageCaps"
  /** Speeds up timed work: the same work takes less time. */
  | "speed";

/** A Track's passive bonus to every other Track. */
export interface Bonus {
  readonly kind: BonusKind;
  /** How many percent it grows by with each level of its Track past the first; at level 1 it is nothing. */
  readonly perLevel: number;
}

/**
 * Each Track's passive bonus. A new Track names its own here. Speed is kept
 * gentle: every Dig it adds is one more a long time away has to roll.
 */
export const BONUSES: { readonly [T in TrackId]: Bonus } = {
  mining: { kind: "storageCaps", perLevel: 5 },
  factory: { kind: "speed", perLevel: 3 },
};
