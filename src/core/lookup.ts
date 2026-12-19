import { automationUnlocked, costOf, costText } from "./automation";
import type { Content } from "./content";
import type { AutomationId } from "./content/automations";
import { FINDS, type FindId } from "./content/finds";
import { PARTS, type PartId } from "./content/parts";
import { RARITY_TIERS } from "./content/rarityTiers";
import type { TrackId } from "./content/tracks";
import { inputsOf, inputsText } from "./factory";
import type { GameState } from "./game";
import { trackUnlocked } from "./tracks";

/** A Find or a Part, by its id. */
export type Resource = { readonly kind: "find"; readonly id: FindId } | { readonly kind: "part"; readonly id: PartId };

/** One way the game turns resources into others, in the Track where it happens. */
export interface Flow {
  readonly track: TrackId;
  /** The flow in one short line. */
  readonly text: string;
  readonly takes: readonly Resource[];
  readonly gives: readonly Resource[];
}

type FlowRule = (game: GameState, content: Content) => Flow[];

/** A Dig in each layer reached gives the Finds of that layer's table. */
const layerFlows: FlowRule = (game, content) =>
  content.layers.slice(0, game.mining.deepest + 1).map(({ name, table }) => ({
    track: "mining",
    text: `Dig in ${name}`,
    takes: [],
    gives: table.finds.map((id) => ({ kind: "find", id })),
  }));

/** A machine given a recipe uses up its inputs and gives its Part. */
const recipeFlows: FlowRule = (_game, content) =>
  Object.values(content.recipes).map((recipe) => ({
    track: "factory",
    text: `Make ${PARTS[recipe.part].name} from ${inputsText(recipe)}`,
    takes: inputsOf(recipe).map(([id]) => ({ kind: "find", id })),
    gives: [{ kind: "part", id: recipe.part }],
  }));

/** Building an Automation that is unlocked and not yet built uses up the Parts it costs. */
const automationFlows: FlowRule = (game, content) =>
  (Object.keys(content.automations) as AutomationId[])
    .filter((id) => automationUnlocked(game, id, content) && !game.automations.built.includes(id))
    .map((id) => {
      const automation = content.automations[id];
      return {
        track: automation.track,
        text: `Build ${automation.name} from ${costText(automation)}`,
        takes: costOf(automation).map(([part]) => ({ kind: "part", id: part })),
        gives: [],
      };
    });

/**
 * One rule per kind of content that turns resources into others. A new kind
 * joins the lookup by adding its rule here; its Track's unlock is checked for it.
 */
const FLOW_RULES: readonly FlowRule[] = [layerFlows, recipeFlows, automationFlows];

/** Every flow the player has unlocked: in a Track that exists for them, and within what they have reached. */
export function unlockedFlows(game: GameState, content: Content): Flow[] {
  return FLOW_RULES.flatMap((rule) => rule(game, content)).filter(({ track }) => trackUnlocked(game, track));
}

export function resourceName(resource: Resource): string {
  return resource.kind === "find" ? FINDS[resource.id].name : PARTS[resource.id].name;
}

/** What a resource is: a Find's rarity tier and whether it is Ore or a Relic, or a Part's tier. */
export function resourceKindText(resource: Resource): string {
  if (resource.kind === "part") return `Tier ${PARTS[resource.id].tier} Part`;
  const tier = RARITY_TIERS.find(({ id }) => id === FINDS[resource.id].tier)!;
  return `${tier.name} ${tier.kind === "ore" ? "Ore" : "Relic"}`;
}

/** How many of a resource the player holds. */
export function heldCount(game: GameState, resource: Resource): number {
  return (resource.kind === "find" ? game.held[resource.id] : game.parts[resource.id]) ?? 0;
}
