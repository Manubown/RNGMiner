import type { Goal, Reward } from "./missions";
import type { TrackId } from "./tracks";

/** The system a Story Mission unlocks to make every unlocked Track offer Contracts. */
export const CONTRACTS_SYSTEM = "contracts";

/** How many Contracts each Track offers at a time. */
export const CONTRACTS_OFFERED = 2;

/** Until the Factory has a level of its own, its Contracts count this many Parts made as one level. */
export const FACTORY_PARTS_PER_LEVEL = 10;

/**
 * What a Contract may ask for: only goals that count what happens once the
 * Contract is given, so a Contract is never complete the moment it is given.
 */
export type ContractGoal = Extract<Goal, { readonly kind: "dig" | "make" | "find" | "relic" }>;

/** A repeatable Mission in one Track's pool. */
export interface Contract {
  /** What it asks for at the start of its Track; `count` is the least it ever asks for. */
  readonly goal: ContractGoal;
  /** How much more it asks for with each level of its Track past the first, rounded down. */
  readonly perLevel: number;
  /** The most it ever asks for, however far its Track has come. */
  readonly maxCount: number;
  /** What it pays when it asks for its least; asking for more pays as much more in proportion. */
  readonly reward: Reward;
}

/**
 * Each Track's pool of Contracts, by id. A Track offers them in this order,
 * round and round, skipping any that ask for what a locked Track supplies.
 */
export const CONTRACT_POOLS: Readonly<Record<TrackId, Readonly<Record<string, Contract>>>> = {
  mining: {
    shift: { goal: { kind: "dig", count: 20 }, perLevel: 4, maxCount: 120, reward: { finds: { copperOre: 8 } } },
    relics: {
      goal: { kind: "relic", tier: "rare", count: 1 },
      perLevel: 0.2,
      maxCount: 3,
      reward: { finds: { ironOre: 4 } },
    },
    // The lamps in the tunnels need wire from the Factory.
    lampWire: {
      goal: { kind: "make", part: "copperWire", count: 2 },
      perLevel: 0.5,
      maxCount: 12,
      reward: { finds: { copperOre: 12 } },
    },
    tinHaul: {
      goal: { kind: "find", find: "tinOre", count: 10 },
      perLevel: 2,
      maxCount: 60,
      reward: { finds: { ironOre: 3 } },
    },
  },
  factory: {
    wireOrder: {
      goal: { kind: "make", part: "copperWire", count: 3 },
      perLevel: 2,
      maxCount: 30,
      reward: { finds: { copperOre: 10, ironOre: 2 } },
    },
    // The machines run on Ore from the mine.
    copperFeed: {
      goal: { kind: "find", find: "copperOre", count: 12 },
      perLevel: 3,
      maxCount: 60,
      reward: { finds: { ironOre: 4 } },
    },
    // Wren takes Relics apart to see how they were made.
    curio: {
      goal: { kind: "relic", tier: "rare", count: 1 },
      perLevel: 0.25,
      maxCount: 3,
      reward: { finds: { copperOre: 15 } },
    },
  },
};
