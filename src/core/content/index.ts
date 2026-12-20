import { AUTOMATIONS, type AutomationDefinition, type AutomationId } from "./automations";
import { BONUSES, type Bonus } from "./bonuses";
import { CHARACTERS, type Character } from "./characters";
import { CONTRACT_POOLS, type Contract } from "./contracts";
import {
  MACHINE_SLOTS,
  MACHINE_TIERS,
  STORAGE_UPGRADES,
  type MachineSlotDefinition,
  type MachineTierDefinition,
  type StorageUpgradeDefinition,
} from "./factory";
import { LAYERS, type LayerDefinition } from "./layers";
import type { TierId } from "./rarityTiers";
import { RECIPES, type Recipe } from "./recipes";
import { STORY_CHAIN, type StoryMission } from "./storyMissions";
import { SYSTEMS, type SystemDefinition } from "./systems";
import type { TrackId } from "./tracks";

/**
 * The content the rules read that a test may replace with its own. Rules that
 * read it take it as a last parameter that defaults to `CONTENT`.
 */
export interface Content {
  readonly storyChain: readonly StoryMission[];
  readonly systems: Readonly<Record<string, SystemDefinition>>;
  /** The depth layers, from the first one down. */
  readonly layers: readonly LayerDefinition[];
  /** Every recipe a Factory machine can be given, by id. */
  readonly recipes: Readonly<Record<string, Recipe>>;
  /** The Factory's machine slots, in the order they unlock; the Factory starts with the first. */
  readonly machineSlots: readonly MachineSlotDefinition[];
  /** The machine tiers, from tier 1 up; every machine starts at tier 1. */
  readonly machineTiers: readonly MachineTierDefinition[];
  /** Every Automation, by id. */
  readonly automations: Readonly<Record<AutomationId, AutomationDefinition>>;
  /** How long auto-dig takes over each Dig, in milliseconds. */
  readonly autoDigMs: number;
  /**
   * The storage cap of each Find, by its rarity tier: the most of it that
   * auto-dig and Mission rewards pile up. Digs by hand may go past it.
   */
  readonly storageCaps: Readonly<Record<TierId, number>>;
  /**
   * The storage cap of each Part, by its tier from Tier 1 up, one for each
   * machine tier: the most of it machines make. Storage upgrades raise it.
   */
  readonly partStorageCaps: readonly number[];
  /** Every upgrade that raises the storage cap of Parts, by id. */
  readonly storageUpgrades: Readonly<Record<string, StorageUpgradeDefinition>>;
  /** Each Track's pool of Contracts, by id. */
  readonly contracts: Readonly<Record<TrackId, Readonly<Record<string, Contract>>>>;
  /** Each Track's character, who hands out its Missions. */
  readonly characters: Readonly<Record<TrackId, Character>>;
  /** Each Track's passive bonus to every other Track. */
  readonly bonuses: Readonly<Record<TrackId, Bonus>>;
}

/** The content the game ships with. */
export const CONTENT: Content = {
  storyChain: STORY_CHAIN,
  systems: SYSTEMS,
  layers: LAYERS,
  recipes: RECIPES,
  machineSlots: MACHINE_SLOTS,
  machineTiers: MACHINE_TIERS,
  automations: AUTOMATIONS,
  autoDigMs: 2000,
  storageCaps: { common: 500, uncommon: 250, rare: 10, epic: 3 },
  partStorageCaps: [100, 40, 15],
  storageUpgrades: STORAGE_UPGRADES,
  contracts: CONTRACT_POOLS,
  characters: CHARACTERS,
  bonuses: BONUSES,
};
