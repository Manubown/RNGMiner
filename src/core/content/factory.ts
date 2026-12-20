import type { Requirement } from "./requirements";

/** A Factory machine slot: what unlocking it needs. */
export interface MachineSlotDefinition {
  readonly requirements: readonly Requirement[];
}

/**
 * A machine tier: what raising a machine to it needs, the Factory's Gate. A
 * machine of tier k makes Parts of Tier k and below. Every tier above the
 * first needs Ore that only a deeper layer holds.
 */
export interface MachineTierDefinition {
  readonly requirements: readonly Requirement[];
}

/** The machine tiers, from tier 1 up. Every machine starts at tier 1, which needs nothing. */
export const MACHINE_TIERS: readonly MachineTierDefinition[] = [
  { requirements: [] },
  {
    requirements: [
      { kind: "level", track: "factory", level: 3 },
      { kind: "spend", resource: "copperWire", count: 15 },
      { kind: "spend", resource: "tinPlate", count: 10 },
      { kind: "spend", resource: "leadOre", count: 20 },
    ],
  },
  {
    requirements: [
      { kind: "level", track: "factory", level: 6 },
      { kind: "spend", resource: "bronzeGear", count: 10 },
      { kind: "spend", resource: "ironFrame", count: 6 },
      { kind: "spend", resource: "cobaltOre", count: 20 },
    ],
  },
];

/** An upgrade that raises the storage cap of every Part of one tier, built once. */
export interface StorageUpgradeDefinition {
  readonly name: string;
  /** The tier of the Parts whose storage cap it raises. */
  readonly partTier: number;
  /** How much it raises that cap by. */
  readonly raise: number;
  /** What building it needs: what it spends is its cost. */
  readonly requirements: readonly Requirement[];
}

/** Every storage upgrade, by id, in the order they are offered. */
export const STORAGE_UPGRADES: Readonly<Record<string, StorageUpgradeDefinition>> = {
  partRacks: {
    name: "Part Racks",
    partTier: 1,
    raise: 150,
    requirements: [
      { kind: "level", track: "factory", level: 3 },
      { kind: "spend", resource: "copperWire", count: 30 },
      { kind: "spend", resource: "tinOre", count: 50 },
    ],
  },
  gearShelves: {
    name: "Gear Shelves",
    partTier: 2,
    raise: 40,
    requirements: [
      { kind: "level", track: "factory", level: 6 },
      { kind: "spend", resource: "bronzeGear", count: 20 },
      { kind: "spend", resource: "ironOre", count: 40 },
    ],
  },
  partWarehouse: {
    name: "Part Warehouse",
    partTier: 1,
    raise: 250,
    requirements: [
      { kind: "level", track: "factory", level: 8 },
      { kind: "spend", resource: "ironFrame", count: 15 },
      { kind: "spend", resource: "copperOre", count: 200 },
    ],
  },
  clockworkCases: {
    name: "Clockwork Cases",
    partTier: 3,
    raise: 15,
    requirements: [
      { kind: "level", track: "factory", level: 9 },
      { kind: "spend", resource: "clockwork", count: 10 },
      { kind: "spend", resource: "silverOre", count: 30 },
    ],
  },
};

/** The machine slots, in the order they unlock. The Factory starts with the first one, which needs nothing. */
export const MACHINE_SLOTS: readonly MachineSlotDefinition[] = [
  { requirements: [] },
  {
    requirements: [
      { kind: "level", track: "factory", level: 2 },
      { kind: "spend", resource: "copperWire", count: 10 },
      { kind: "spend", resource: "tinOre", count: 20 },
    ],
  },
  {
    requirements: [
      { kind: "level", track: "factory", level: 4 },
      { kind: "spend", resource: "tinPlate", count: 20 },
      { kind: "spend", resource: "ironOre", count: 15 },
    ],
  },
  {
    requirements: [
      { kind: "level", track: "factory", level: 7 },
      { kind: "spend", resource: "copperWire", count: 40 },
      { kind: "spend", resource: "tinPlate", count: 30 },
      { kind: "spend", resource: "leadOre", count: 40 },
    ],
  },
];
