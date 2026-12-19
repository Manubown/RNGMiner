import type { Content } from "./content";
import { FINDS, type FindId } from "./content/finds";
import type { PartId } from "./content/parts";
import type { Recipe } from "./content/recipes";
import type { GameState } from "./game";
import { trackUnlocked } from "./tracks";

/** A machine is a slot with a recipe: no grid, no placement, no routing. */
export interface MachineState {
  /** The id of the recipe in the slot, or null while the slot has none. */
  readonly recipe: string | null;
  /** Milliseconds of work done on the Part being made. */
  readonly progress: number;
}

export interface FactoryState {
  /** One machine per slot. */
  readonly machines: readonly MachineState[];
  /** How many of each Part the Factory has made since the game began; a Part never made is absent. */
  readonly made: Readonly<Partial<Record<PartId, number>>>;
}

export function newFactoryState(): FactoryState {
  return { machines: [{ recipe: null, progress: 0 }], made: {} };
}

/**
 * Running: making a Part. Starved: given a recipe, but short of what its next
 * Part uses up. Idle: given no recipe.
 */
export type MachineStatus = "idle" | "running" | "starved";

/** The recipe in a machine's slot, or undefined while it has none. */
export function recipeOf(machine: MachineState, content: Content): Recipe | undefined {
  return machine.recipe === null ? undefined : content.recipes[machine.recipe];
}

/** What each Part of a recipe uses up, as Find and count. */
export function inputsOf(recipe: Recipe): [FindId, number][] {
  return Object.entries(recipe.inputs) as [FindId, number][];
}

/** What each Part of a recipe uses up, in a few words. */
export function inputsText(recipe: Recipe): string {
  return inputsOf(recipe)
    .map(([find, count]) => `${count} ${FINDS[find].name}`)
    .join(", ");
}

function holdsInputs(game: GameState, recipe: Recipe): boolean {
  return inputsOf(recipe).every(([find, count]) => (game.held[find] ?? 0) >= count);
}

export function machineStatus(game: GameState, machine: MachineState, content: Content): MachineStatus {
  const recipe = recipeOf(machine, content);
  if (!recipe) return "idle";
  return holdsInputs(game, recipe) ? "running" : "starved";
}

/**
 * The game with a recipe in a machine's slot. A new recipe starts its first
 * Part from nothing; the recipe already in the slot changes nothing.
 */
export function assignRecipe(game: GameState, machine: number, recipe: string, content: Content): GameState {
  const current = game.factory.machines[machine];
  if (!trackUnlocked(game, "factory") || !current || !Object.hasOwn(content.recipes, recipe)) return game;
  if (current.recipe === recipe) return game;
  return withMachine(game, machine, { recipe, progress: 0 });
}

/**
 * One step of `ms` milliseconds: each machine that holds what its next Part
 * uses up works on it, and a finished Part uses that up and is held.
 */
export function stepFactory(game: GameState, ms: number, content: Content): GameState {
  game.factory.machines.forEach((machine, index) => {
    const recipe = recipeOf(machine, content);
    if (!recipe || !holdsInputs(game, recipe)) return;
    const progress = machine.progress + ms;
    if (progress < recipe.ms) {
      game = withMachine(game, index, { ...machine, progress });
    } else {
      game = makePart(withMachine(game, index, { ...machine, progress: progress - recipe.ms }), recipe);
    }
  });
  return game;
}

/** How many milliseconds the machines work before one of them next makes a Part; Infinity while none is running. */
export function nextPartIn(game: GameState, content: Content): number {
  let next = Infinity;
  for (const machine of game.factory.machines) {
    const recipe = recipeOf(machine, content);
    if (recipe && holdsInputs(game, recipe)) next = Math.min(next, recipe.ms - machine.progress);
  }
  return next;
}

function withMachine(game: GameState, index: number, machine: MachineState): GameState {
  const machines = game.factory.machines.map((each, at) => (at === index ? machine : each));
  return { ...game, factory: { ...game.factory, machines } };
}

/** The game with one Part of a recipe made: what it uses up is gone, and the Part is held and counted. */
function makePart(game: GameState, recipe: Recipe): GameState {
  const held = { ...game.held };
  for (const [find, count] of inputsOf(recipe)) held[find] = (held[find] ?? 0) - count;
  const { part } = recipe;
  return {
    ...game,
    held,
    parts: { ...game.parts, [part]: (game.parts[part] ?? 0) + 1 },
    factory: { ...game.factory, made: { ...game.factory.made, [part]: (game.factory.made[part] ?? 0) + 1 } },
  };
}
