import { AUTOMATIONS, type AutomationDefinition, type AutomationId } from "./automations";
import { CHARACTERS, type Character } from "./characters";
import { CONTRACT_POOLS, type Contract } from "./contracts";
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
  /** Every Automation, by id. */
  readonly automations: Readonly<Record<AutomationId, AutomationDefinition>>;
  /** How long auto-dig takes over each Dig, in milliseconds. */
  readonly autoDigMs: number;
  /**
   * The storage cap of each Find, by its rarity tier: the most of it that
   * automated output piles up. Digs by hand and Mission rewards may go past it.
   */
  readonly storageCaps: Readonly<Record<TierId, number>>;
  /** Each Track's pool of Contracts, by id. */
  readonly contracts: Readonly<Record<TrackId, Readonly<Record<string, Contract>>>>;
  /** Each Track's character, who hands out its Missions. */
  readonly characters: Readonly<Record<TrackId, Character>>;
}

/** The content the game ships with. */
export const CONTENT: Content = {
  storyChain: STORY_CHAIN,
  systems: SYSTEMS,
  layers: LAYERS,
  recipes: RECIPES,
  automations: AUTOMATIONS,
  autoDigMs: 2000,
  storageCaps: { common: 500, uncommon: 250, rare: 10, epic: 3 },
  contracts: CONTRACT_POOLS,
  characters: CHARACTERS,
};
