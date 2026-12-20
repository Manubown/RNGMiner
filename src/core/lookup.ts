import { automationUnlocked, costOf } from "./automation";
import type { Content } from "./content";
import type { AutomationId } from "./content/automations";
import { FINDS } from "./content/finds";
import { PARTS } from "./content/parts";
import { RARITY_TIERS } from "./content/rarityTiers";
import type { TrackId } from "./content/tracks";
import type { Requirement } from "./content/requirements";
import { inputsOf, knownUpgrades, nextSlot } from "./factory";
import type { GameState } from "./game";
import { nextLayer } from "./layers";
import { requirementText, unlockOffered } from "./requirements";
import { countsText, resourceOf, type Resource } from "./resources";
import { trackUnlocked } from "./tracks";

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
    text: `Make ${PARTS[recipe.part].name} from ${countsText(recipe.inputs)}`,
    takes: inputsOf(recipe).map(([id]) => resourceOf(id)),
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
        text: `Build ${automation.name} from ${countsText(automation.cost)}`,
        takes: costOf(automation).map(([part]) => ({ kind: "part", id: part })),
        gives: [],
      };
    });

/**
 * Going deeper into the next layer, unlocking the next machine slot, raising a
 * machine to a tier above its own and building a storage upgrade on offer
 * each use up what they spend, in the Track whose unlock it is. `action`
 * names one with the word before what it spends.
 */
const unlockFlows: FlowRule = (game, content) => {
  const unlocks: { track: TrackId; action: string; requirements: readonly Requirement[] }[] = [];
  const layer = nextLayer(game, content);
  if (layer) unlocks.push({ track: "mining", action: `Go deeper to ${layer.name} with`, ...layer });
  const slot = nextSlot(game, content);
  if (slot) unlocks.push({ track: "factory", action: `Unlock machine slot ${game.factory.machines.length + 1} with`, ...slot });
  const tiers = new Set(game.factory.machines.map((machine) => machine.tier + 1));
  for (const tier of [...tiers].sort((a, b) => a - b)) {
    const definition = content.machineTiers[tier - 1];
    if (definition && unlockOffered(game, definition.requirements)) {
      unlocks.push({ track: "factory", action: `Raise a machine to tier ${tier} with`, ...definition });
    }
  }
  for (const [id, { name, requirements }] of knownUpgrades(game, content)) {
    if (!game.factory.storageUpgrades.includes(id)) unlocks.push({ track: "factory", action: `Build ${name} from`, requirements });
  }
  return unlocks.flatMap(({ track, action, requirements }): Flow[] => {
    const spends = requirements.filter((requirement) => requirement.kind === "spend");
    if (spends.length === 0) return [];
    return [
      {
        track,
        text: `${action} ${spends.map(requirementText).join(", ")}`,
        takes: spends.map(({ resource }) => resourceOf(resource)),
        gives: [],
      },
    ];
  });
};

/**
 * One rule per kind of content that turns resources into others. A new kind
 * joins the lookup by adding its rule here; its Track's unlock is checked for it.
 */
const FLOW_RULES: readonly FlowRule[] = [layerFlows, recipeFlows, automationFlows, unlockFlows];

/** Every flow the player has unlocked: in a Track that exists for them, and within what they have reached. */
export function unlockedFlows(game: GameState, content: Content): Flow[] {
  return FLOW_RULES.flatMap((rule) => rule(game, content)).filter(({ track }) => trackUnlocked(game, track));
}

/** What a resource is: a Find's rarity tier and whether it is Ore or a Relic, or a Part's tier. */
export function resourceKindText(resource: Resource): string {
  if (resource.kind === "part") return `Tier ${PARTS[resource.id].tier} Part`;
  const tier = RARITY_TIERS.find(({ id }) => id === FINDS[resource.id].tier)!;
  return `${tier.name} ${tier.kind === "ore" ? "Ore" : "Relic"}`;
}
