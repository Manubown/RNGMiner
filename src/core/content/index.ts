import { LAYERS, type LayerDefinition } from "./layers";
import { RECIPES, type Recipe } from "./recipes";
import { STORY_CHAIN, type StoryMission } from "./storyMissions";
import { SYSTEMS, type SystemDefinition } from "./systems";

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
}

/** The content the game ships with. */
export const CONTENT: Content = {
  storyChain: STORY_CHAIN,
  systems: SYSTEMS,
  layers: LAYERS,
  recipes: RECIPES,
};
