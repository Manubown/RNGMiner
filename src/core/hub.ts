import { automationRequirements, automationUnlocked } from "./automation";
import type { Content } from "./content";
import type { AutomationId } from "./content/automations";
import { PARTS } from "./content/parts";
import type { TrackId } from "./content/tracks";
import type { Requirement } from "./content/requirements";
import { knownUpgrades, machineStatus, nextSlot, nextTier, recipeOf } from "./factory";
import type { GameState } from "./game";
import { nextLayer } from "./layers";
import { factoryLevel, miningLevel } from "./levels";
import { requirementMet, requirementsMet, requirementText, requirementTrack } from "./requirements";
import { countsText } from "./resources";
import { trackAdvances } from "./time";

/**
 * Ready: waiting for the player, who can act on it now. Running: moving with
 * time now, without the player. Blocked: stopped until something it needs is
 * supplied.
 */
export type HubStatus = "ready" | "running" | "blocked";

/** A requirement not yet met, in a few words, and the Track that supplies it: the one to go to. */
export interface MissingRequirement {
  readonly text: string;
  readonly track: TrackId;
}

/** One thing in a Track that is ready, running or blocked, in one short line. */
export interface HubItem {
  readonly status: HubStatus;
  /** The thing, or for an unlock that is blocked, what it is that needs `missing`. */
  readonly text: string;
  /** For an unlock that is blocked: each of its requirements not yet met. */
  readonly missing?: readonly MissingRequirement[];
}

/** What one Track tells the Hub. */
export interface TrackReport {
  /** The Track's level. */
  readonly level: number;
  readonly items: readonly HubItem[];
}

type TrackReporter = (game: GameState, content: Content) => TrackReport;

/** Mining: whether the layer below the deepest one reached can be reached now, and if not, what it needs. */
function reportMining(game: GameState, content: Content): TrackReport {
  const next = nextLayer(game, content);
  const items = next ? [unlockItem(game, next.requirements, `Go deeper to ${next.name}`, next.name)] : [];
  return { level: miningLevel(game.mining.experience).level, items };
}

/**
 * What the Hub shows of an unlock: ready once its every requirement is met,
 * else blocked by each that is not, with the Track that supplies it.
 */
function unlockItem(game: GameState, requirements: readonly Requirement[], ready: string, needing: string): HubItem {
  const missing = requirements.filter((requirement) => !requirementMet(game, requirement));
  if (missing.length === 0) return { status: "ready", text: ready };
  const needs = missing.map((requirement) => ({ text: requirementText(requirement), track: requirementTrack(requirement) }));
  return { status: "blocked", text: needing, missing: needs };
}

/**
 * The Factory: each machine without a recipe is ready for one; a machine that
 * holds what its next Part uses up is running while the Factory moves with
 * time, and ready to run otherwise; a machine short of it, or whose Part is at
 * its storage cap, is blocked. Then the next machine slot, blocked by what it
 * needs or ready to unlock, and each tier raise and storage upgrade that can
 * be had now.
 */
function reportFactory(game: GameState, content: Content): TrackReport {
  const items = game.factory.machines.map((machine): HubItem => {
    const recipe = recipeOf(machine, content);
    if (!recipe) return { status: "ready", text: "Machine ready for a recipe" };
    const part = PARTS[recipe.part].name;
    switch (machineStatus(game, machine, content)) {
      case "starved":
        return { status: "blocked", text: `${part} needs ${countsText(recipe.inputs)}` };
      case "full":
        return { status: "blocked", text: `${part} is full` };
    }
    return trackAdvances(game, "factory", game.scene.inView, content)
      ? { status: "running", text: `Making ${part}` }
      : { status: "ready", text: `Ready to make ${part}` };
  });
  const slot = nextSlot(game, content);
  if (slot) {
    const number = game.factory.machines.length + 1;
    items.push(unlockItem(game, slot.requirements, `Unlock machine slot ${number}`, `Machine slot ${number}`));
  }
  game.factory.machines.forEach((machine, index) => {
    const tier = nextTier(game, machine, content);
    if (tier && requirementsMet(game, tier.requirements)) {
      items.push({ status: "ready", text: `Raise machine ${index + 1} to tier ${machine.tier + 1}` });
    }
  });
  for (const [id, { name, requirements }] of knownUpgrades(game, content)) {
    if (game.factory.storageUpgrades.includes(id)) continue;
    if (requirementsMet(game, requirements)) items.push({ status: "ready", text: `Build ${name}` });
  }
  return { level: factoryLevel(game.factory.experience).level, items };
}

/**
 * Every unlocked Automation that takes over a Track's chore: running once
 * built, as the Track then moves whichever Scene is in view; ready to build
 * once the Parts it costs are held; blocked until then.
 */
function reportAutomations(game: GameState, track: TrackId, content: Content): HubItem[] {
  return (Object.keys(content.automations) as AutomationId[])
    .filter((id) => content.automations[id].track === track && automationUnlocked(game, id, content))
    .map((id): HubItem => {
      const automation = content.automations[id];
      if (game.automations.built.includes(id)) return { status: "running", text: `${automation.name}: ${automation.chore}` };
      return unlockItem(game, automationRequirements(automation), `Build ${automation.name}`, automation.name);
    });
}

/**
 * The one rule per Track that says what the Hub shows of it. A new Track
 * joins the Hub by adding its rule here.
 */
const TRACK_REPORTERS: { readonly [T in TrackId]: TrackReporter } = {
  mining: reportMining,
  factory: reportFactory,
};

/** What the Hub shows of a Track: what its own rule reports, then its Automations. */
export function reportTrack(game: GameState, track: TrackId, content: Content): TrackReport {
  const report = TRACK_REPORTERS[track](game, content);
  return { ...report, items: [...report.items, ...reportAutomations(game, track, content)] };
}
