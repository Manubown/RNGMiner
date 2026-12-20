import { withBonuses } from "./bonuses";
import type { Content } from "./content";
import type { AutomationDefinition, AutomationId } from "./content/automations";
import type { StorageUpgradeDefinition } from "./content/factory";
import type { Requirement } from "./content/requirements";
import { FINDS } from "./content/finds";
import { PARTS, type PartId } from "./content/parts";
import { RESOURCE_TRACKS, type ResourceId } from "./content/resources";
import type { TrackId } from "./content/tracks";
import type { GameState } from "./game";
import { meetRequirements, requirementsMet } from "./requirements";
import { isFind } from "./resources";

export interface AutomationState {
  /** The Automations the player has built. Building is the only way one gets here, and it stays for good. */
  readonly built: readonly AutomationId[];
}

export function newAutomationState(): AutomationState {
  return { built: [] };
}

/** Whether the Story Mission that unlocks an Automation is complete, so the player can see it and build it. */
export function automationUnlocked(game: GameState, automation: AutomationId, content: Content): boolean {
  return game.story.unlocked.includes(content.automations[automation].system);
}

/** Whether the Automation that takes over a Track's chore is unlocked, built or not. */
export function runningAutomationUnlocked(game: GameState, track: TrackId, content: Content): boolean {
  return (Object.keys(content.automations) as AutomationId[]).some(
    (automation) => content.automations[automation].track === track && automationUnlocked(game, automation, content),
  );
}

/**
 * The storage cap of a Find or a Part: the most of it that comes to the player
 * without a Dig by hand. A Find stops at it as auto-dig's output or a Mission's
 * reward, from when a Story Mission unlocks auto-dig, Mining's Automation; a
 * Dig by hand never stops at it. A Part stops at it as a machine's output, from
 * when a Story Mission unlocks the Factory's Automation, and storage upgrades
 * raise it. Infinity until then. It is a number of the Track that supplies
 * it, which the other Tracks' bonuses to storage caps raise.
 */
export function storageCap(game: GameState, id: ResourceId, content: Content): number {
  if (isFind(id)) {
    if (!runningAutomationUnlocked(game, "mining", content)) return Infinity;
    return withBonuses(game, "storageCaps", RESOURCE_TRACKS.find, content.storageCaps[FINDS[id].tier], content);
  }
  if (!runningAutomationUnlocked(game, "factory", content)) return Infinity;
  const { tier } = PARTS[id];
  // The content holds a cap for every machine tier, so for every Part.
  let cap = withBonuses(game, "storageCaps", RESOURCE_TRACKS.part, content.partStorageCaps[tier - 1]!, content);
  for (const upgrade of game.factory.storageUpgrades) {
    const definition = content.storageUpgrades[upgrade]!;
    if (definition.partTier === tier) cap += upgradeRaise(game, definition, content);
  }
  return cap;
}

/** How much a storage upgrade raises the storage cap of its Parts, with the bonuses that raise the Factory's storage caps. */
export function upgradeRaise(game: GameState, upgrade: StorageUpgradeDefinition, content: Content): number {
  return withBonuses(game, "storageCaps", RESOURCE_TRACKS.part, upgrade.raise, content);
}

/** Whether the Automation that takes over a Track's chore is built, so the Track moves whichever Scene is in view. */
export function runningAutomationBuilt(game: GameState, track: TrackId, content: Content): boolean {
  return game.automations.built.some((automation) => content.automations[automation].track === track);
}

/** The Parts building an Automation uses up, as Part and count. */
export function costOf(automation: AutomationDefinition): [PartId, number][] {
  return Object.entries(automation.cost) as [PartId, number][];
}

/** What building an Automation needs, as for any unlock: the Parts it costs, each spent. */
export function automationRequirements(automation: AutomationDefinition): Requirement[] {
  return costOf(automation).map(([resource, count]) => ({ kind: "spend", resource, count }));
}

/** Whether the player can build an Automation now: it is unlocked, not yet built, and every Part it costs is held. */
export function canBuild(game: GameState, automation: AutomationId, content: Content): boolean {
  return (
    automationUnlocked(game, automation, content) &&
    !game.automations.built.includes(automation) &&
    requirementsMet(game, automationRequirements(content.automations[automation]))
  );
}

/** The game with an Automation built and the Parts it costs used up, once the player can build it. */
export function buildAutomation(game: GameState, automation: AutomationId, content: Content): GameState {
  if (!canBuild(game, automation, content)) return game;
  const paid = meetRequirements(game, automationRequirements(content.automations[automation]))!;
  return { ...paid, automations: { built: [...paid.automations.built, automation] } };
}
