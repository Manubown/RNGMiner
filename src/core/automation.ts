import type { Content } from "./content";
import type { AutomationDefinition, AutomationId } from "./content/automations";
import { FINDS } from "./content/finds";
import { PARTS, type PartId } from "./content/parts";
import type { ResourceId } from "./content/resources";
import type { TrackId } from "./content/tracks";
import type { GameState } from "./game";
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
 * raise it. Infinity until then.
 */
export function storageCap(game: GameState, id: ResourceId, content: Content): number {
  if (isFind(id)) {
    return runningAutomationUnlocked(game, "mining", content) ? content.storageCaps[FINDS[id].tier] : Infinity;
  }
  if (!runningAutomationUnlocked(game, "factory", content)) return Infinity;
  const { tier } = PARTS[id];
  // The content holds a cap for every machine tier, so for every Part.
  let cap = content.partStorageCaps[tier - 1]!;
  for (const upgrade of game.factory.storageUpgrades) {
    const { partTier, raise } = content.storageUpgrades[upgrade]!;
    if (partTier === tier) cap += raise;
  }
  return cap;
}

/** Whether the Automation that takes over a Track's chore is built, so the Track moves whichever Scene is in view. */
export function runningAutomationBuilt(game: GameState, track: TrackId, content: Content): boolean {
  return game.automations.built.some((automation) => content.automations[automation].track === track);
}

/** The Parts building an Automation uses up, as Part and count. */
export function costOf(automation: AutomationDefinition): [PartId, number][] {
  return Object.entries(automation.cost) as [PartId, number][];
}

/** Whether the player can build an Automation now: it is unlocked, not yet built, and every Part it costs is held. */
export function canBuild(game: GameState, automation: AutomationId, content: Content): boolean {
  return (
    automationUnlocked(game, automation, content) &&
    !game.automations.built.includes(automation) &&
    costOf(content.automations[automation]).every(([part, count]) => (game.parts[part] ?? 0) >= count)
  );
}

/** The game with an Automation built and the Parts it costs used up, once the player can build it. */
export function buildAutomation(game: GameState, automation: AutomationId, content: Content): GameState {
  if (!canBuild(game, automation, content)) return game;
  const parts = { ...game.parts };
  for (const [part, count] of costOf(content.automations[automation])) parts[part] = (parts[part] ?? 0) - count;
  return { ...game, parts, automations: { built: [...game.automations.built, automation] } };
}
