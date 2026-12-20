import { runningAutomationUnlocked, storageCap } from "./automation";
import { withBonuses } from "./bonuses";
import type { Content } from "./content";
import type { MachineSlotDefinition, MachineTierDefinition, StorageUpgradeDefinition } from "./content/factory";
import { PARTS, type PartId } from "./content/parts";
import type { Recipe } from "./content/recipes";
import type { ResourceId } from "./content/resources";
import type { GameState } from "./game";
import { meetRequirements, unlockOffered } from "./requirements";
import { changeHeld, heldCount } from "./resources";
import { trackUnlocked } from "./tracks";

/** A machine is a slot with a recipe: no grid, no placement, no routing. */
export interface MachineState {
  /** The id of the recipe in the slot, or null while the slot has none. */
  readonly recipe: string | null;
  /** Milliseconds of work done on the Part being made. */
  readonly progress: number;
  /** The machine's tier, from 1: it makes Parts of this tier and below. */
  readonly tier: number;
}

/** The machine in a slot the player has just unlocked. */
const NEW_MACHINE: MachineState = { recipe: null, progress: 0, tier: 1 };

export interface FactoryState {
  /** One machine per slot. */
  readonly machines: readonly MachineState[];
  /** How many of each Part the Factory has made since the game began; a Part never made is absent. */
  readonly made: Readonly<Partial<Record<PartId, number>>>;
  /** Factory experience gained since the game began. */
  readonly experience: number;
  /** The ids of the storage upgrades built, in the order they were built. */
  readonly storageUpgrades: readonly string[];
}

export function newFactoryState(): FactoryState {
  return { machines: [NEW_MACHINE], made: {}, experience: 0, storageUpgrades: [] };
}

/**
 * Running: making a Part. Starved: given a recipe, but short of what its next
 * Part uses up. Full: given a recipe, but the Part it makes is at its storage
 * cap. Idle: given no recipe.
 */
export type MachineStatus = "idle" | "running" | "starved" | "full";

/** The recipe in a machine's slot, or undefined while it has none. */
export function recipeOf(machine: MachineState, content: Content): Recipe | undefined {
  return machine.recipe === null ? undefined : content.recipes[machine.recipe];
}

/**
 * How many milliseconds a machine works on each Part of a recipe: the
 * recipe's time, with the bonuses that speed up the Factory's timed work. The
 * Factory's own Parts never change it, so it holds through a step.
 */
export function workTime(game: GameState, recipe: Recipe, content: Content): number {
  return withBonuses(game, "speed", "factory", recipe.ms, content);
}

/** Each recipe's inputs as a list, made once: machines read them on every step. */
const INPUT_LISTS = new WeakMap<Recipe, readonly [ResourceId, number][]>();

/** What each Part of a recipe uses up, as Find or Part and count. */
export function inputsOf(recipe: Recipe): readonly [ResourceId, number][] {
  let inputs = INPUT_LISTS.get(recipe);
  if (!inputs) INPUT_LISTS.set(recipe, (inputs = Object.entries(recipe.inputs) as [ResourceId, number][]));
  return inputs;
}

function holdsInputs(game: GameState, recipe: Recipe): boolean {
  return inputsOf(recipe).every(([input, count]) => heldCount(game, input) >= count);
}

export function machineStatus(game: GameState, machine: MachineState, content: Content): MachineStatus {
  const recipe = recipeOf(machine, content);
  if (!recipe) return "idle";
  if (heldCount(game, recipe.part) >= storageCap(game, recipe.part, content)) return "full";
  return holdsInputs(game, recipe) ? "running" : "starved";
}

/**
 * The game with a recipe in a machine's slot, once the machine's tier is at
 * least the tier of the Part it makes. A new recipe starts its first Part from
 * nothing; the recipe already in the slot changes nothing.
 */
export function assignRecipe(game: GameState, machine: number, recipe: string, content: Content): GameState {
  const current = game.factory.machines[machine];
  const given = Object.hasOwn(content.recipes, recipe) ? content.recipes[recipe] : undefined;
  if (!trackUnlocked(game, "factory") || !current || !given || current.recipe === recipe) return game;
  if (PARTS[given.part].tier > current.tier) return game;
  return withMachine(game, machine, { ...current, recipe, progress: 0 });
}

/**
 * The tier a machine can be raised to next, or undefined at the highest tier
 * and while the next one needs a Track not yet unlocked.
 */
export function nextTier(game: GameState, machine: MachineState, content: Content): MachineTierDefinition | undefined {
  // Tier k is at place k - 1, so the tier after it is at place k.
  const tier = content.machineTiers[machine.tier];
  return tier && unlockOffered(game, tier.requirements) ? tier : undefined;
}

/**
 * The game with a machine raised to its next tier, once that tier's
 * requirements are met, using up what they spend. Its recipe and the Part it
 * is making stay.
 */
export function raiseTier(game: GameState, machine: number, content: Content): GameState {
  const current = game.factory.machines[machine];
  const tier = current && nextTier(game, current, content);
  if (!trackUnlocked(game, "factory") || !current || !tier) return game;
  const paid = meetRequirements(game, tier.requirements);
  return paid ? withMachine(paid, machine, { ...current, tier: current.tier + 1 }) : game;
}

/**
 * The machine slot the player can unlock next, or undefined once every slot is
 * unlocked and while the next one needs a Track not yet unlocked.
 */
export function nextSlot(game: GameState, content: Content): MachineSlotDefinition | undefined {
  const slot = content.machineSlots[game.factory.machines.length];
  return slot && unlockOffered(game, slot.requirements) ? slot : undefined;
}

/**
 * The game with the next machine slot unlocked, once its requirements are met,
 * using up what they spend. Its machine starts with no recipe.
 */
export function unlockSlot(game: GameState, content: Content): GameState {
  const slot = nextSlot(game, content);
  const paid = trackUnlocked(game, "factory") && slot && meetRequirements(game, slot.requirements);
  if (!paid) return game;
  const machines = [...paid.factory.machines, NEW_MACHINE];
  return { ...paid, factory: { ...paid.factory, machines } };
}

/** Whether the storage upgrades are offered: once Part storage caps apply, which upgrades raise. */
export function storageUpgradesOffered(game: GameState, content: Content): boolean {
  return runningAutomationUnlocked(game, "factory", content);
}

/**
 * Every storage upgrade the player knows of, by id, in the order they are
 * offered: none until storage upgrades are offered, then each one built and
 * each that needs only Tracks that exist.
 */
export function knownUpgrades(game: GameState, content: Content): [string, StorageUpgradeDefinition][] {
  if (!storageUpgradesOffered(game, content)) return [];
  return Object.entries(content.storageUpgrades).filter(
    ([id, { requirements }]) => game.factory.storageUpgrades.includes(id) || unlockOffered(game, requirements),
  );
}

/**
 * The game with a storage upgrade built, once it is offered and its
 * requirements are met, using up what they spend. Each is built once.
 */
export function buildUpgrade(game: GameState, upgrade: string, content: Content): GameState {
  const definition = Object.hasOwn(content.storageUpgrades, upgrade) ? content.storageUpgrades[upgrade] : undefined;
  if (!definition || !storageUpgradesOffered(game, content) || game.factory.storageUpgrades.includes(upgrade)) {
    return game;
  }
  const paid = meetRequirements(game, definition.requirements);
  if (!paid) return game;
  return { ...paid, factory: { ...paid.factory, storageUpgrades: [...paid.factory.storageUpgrades, upgrade] } };
}

/**
 * One step of `ms` milliseconds, machine by machine in slot order: each that
 * is running works on its Part, and a finished Part uses up what it takes and
 * is held, where a later machine can use it in the same step.
 */
export function stepFactory(game: GameState, ms: number, content: Content): GameState {
  game.factory.machines.forEach((machine, index) => {
    const recipe = recipeOf(machine, content);
    if (!recipe || machineStatus(game, machine, content) !== "running") return;
    const time = workTime(game, recipe, content);
    const progress = machine.progress + ms;
    if (progress < time) {
      game = withMachine(game, index, { ...machine, progress });
    } else {
      game = makePart(withMachine(game, index, { ...machine, progress: progress - time }), recipe);
    }
  });
  return game;
}

/** How many milliseconds the machines work before one of them next makes a Part; Infinity while none is running. */
export function nextPartIn(game: GameState, content: Content): number {
  let next = Infinity;
  for (const machine of game.factory.machines) {
    const recipe = recipeOf(machine, content);
    if (recipe && machineStatus(game, machine, content) === "running") {
      next = Math.min(next, workTime(game, recipe, content) - machine.progress);
    }
  }
  return next;
}

function withMachine(game: GameState, index: number, machine: MachineState): GameState {
  const machines = game.factory.machines.map((each, at) => (at === index ? machine : each));
  return { ...game, factory: { ...game.factory, machines } };
}

/** The game with one Part of a recipe made: what it uses up is gone, the Part is held and counted, and it earns Factory experience. */
function makePart(game: GameState, recipe: Recipe): GameState {
  for (const [input, count] of inputsOf(recipe)) game = changeHeld(game, input, -count);
  const { part } = recipe;
  return {
    ...game,
    parts: { ...game.parts, [part]: (game.parts[part] ?? 0) + 1 },
    factory: {
      ...game.factory,
      made: { ...game.factory.made, [part]: (game.factory.made[part] ?? 0) + 1 },
      experience: game.factory.experience + PARTS[part].experience,
    },
  };
}
