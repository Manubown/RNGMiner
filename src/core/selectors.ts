import { CONTENT, type Content } from "./content";
import { FIND_TABLE } from "./content/findTable";
import { FIND_IDS, FINDS, type FindId } from "./content/finds";
import { PART_IDS, PARTS, type PartId } from "./content/parts";
import type { TierId } from "./content/rarityTiers";
import { TRACK_IDS, TRACKS, type TrackId } from "./content/tracks";
import { inputsOf, machineStatus, recipeOf, type MachineStatus } from "./factory";
import { tierOdds, type TierOdds } from "./findRoll";
import type { GameState } from "./game";
import { goalProgress, goalText, rewardText } from "./missions";
import { trackUnlocked } from "./tracks";

/** The odds of every rarity tier the next Dig can yield: the odds the roll uses. */
export function selectOdds(_game: GameState): TierOdds[] {
  return tierOdds(FIND_TABLE);
}

export interface HeldFind {
  readonly find: FindId;
  readonly name: string;
  readonly tier: TierId;
  readonly count: number;
}

/** Every Find the player holds at least one of, from the most common tier to the rarest. */
export function selectHeld(game: GameState): HeldFind[] {
  const held: HeldFind[] = [];
  for (const find of FIND_IDS) {
    const count = game.held[find] ?? 0;
    if (count > 0) held.push({ find, name: FINDS[find].name, tier: FINDS[find].tier, count });
  }
  return held;
}

export interface LastDig {
  /** Which Dig this was, counting from 1. */
  readonly number: number;
  readonly find: FindId;
  readonly name: string;
  readonly tier: TierId;
}

/** The latest Dig and its Find, or null before the first Dig. */
export function selectLastDig(game: GameState): LastDig | null {
  const find = game.mining.lastFind;
  if (find === null) return null;
  return { number: game.mining.digs, find, name: FINDS[find].name, tier: FINDS[find].tier };
}

export interface ActiveMission {
  /** Which Story Mission of the chain this is, counting from 1. */
  readonly number: number;
  /** What the goal asks for, in one short line. */
  readonly goal: string;
  /** How far the player has come towards `target`. */
  readonly progress: number;
  readonly target: number;
  /** What completing it pays, in one short line; "" if it pays nothing the player can see yet. */
  readonly reward: string;
}

/** The one active Story Mission, or null once the chain is complete. */
export function selectActiveMission(game: GameState, content: Content = CONTENT): ActiveMission | null {
  const mission = content.storyChain[game.story.completed];
  if (!mission) return null;
  return {
    number: game.story.completed + 1,
    goal: goalText(mission.goal),
    progress: goalProgress(game, mission.goal, game.story.goalStart),
    target: mission.goal.count,
    reward: rewardText(mission.reward),
  };
}

export interface UnlockedSystem {
  readonly id: string;
  readonly name: string;
}

/**
 * Every system a completed Story Mission has unlocked. A system not listed here
 * is locked, and every selector leaves it out.
 */
export function selectUnlockedSystems(game: GameState, content: Content = CONTENT): UnlockedSystem[] {
  return Object.entries(content.systems)
    .filter(([id]) => game.story.unlocked.includes(id))
    .map(([id, { name }]) => ({ id, name }));
}

export interface TrackScene {
  readonly track: TrackId;
  readonly name: string;
  /** Whether this is the Scene in view. */
  readonly inView: boolean;
}

/** The Scene of every Track that exists for the player, in the order the Tracks unlock. */
export function selectScenes(game: GameState): TrackScene[] {
  return TRACK_IDS.filter((track) => trackUnlocked(game, track)).map((track) => ({
    track,
    name: TRACKS[track].name,
    inView: game.scene.inView === track,
  }));
}

export interface RecipeInput {
  readonly find: FindId;
  readonly name: string;
  readonly count: number;
}

export interface FactoryRecipe {
  readonly id: string;
  /** The Part it makes. */
  readonly part: PartId;
  /** The name of the Part it makes. */
  readonly name: string;
  readonly tier: number;
  /** What each Part uses up. */
  readonly inputs: readonly RecipeInput[];
  /** How long each Part takes. */
  readonly seconds: number;
}

export interface FactoryMachine {
  /** The id of the recipe in the machine's slot, or null while it has none. */
  readonly recipe: string | null;
  readonly status: MachineStatus;
  /** How far the machine is through the Part it is making, from 0 to 1. */
  readonly progress: number;
}

export interface Factory {
  /** One machine per slot. */
  readonly machines: readonly FactoryMachine[];
  /** Every recipe a machine can be given. */
  readonly recipes: readonly FactoryRecipe[];
  /** How many Parts the Factory has made since the game began. */
  readonly partsMade: number;
}

/** The Factory's machines and the recipes they can be given, or null until a Story Mission unlocks the Factory. */
export function selectFactory(game: GameState, content: Content = CONTENT): Factory | null {
  if (!trackUnlocked(game, "factory")) return null;
  return {
    machines: game.factory.machines.map((machine) => ({
      recipe: machine.recipe,
      status: machineStatus(game, machine, content),
      progress: machine.progress / (recipeOf(machine, content)?.ms ?? 1),
    })),
    recipes: Object.entries(content.recipes).map(([id, recipe]) => ({
      id,
      part: recipe.part,
      name: PARTS[recipe.part].name,
      tier: PARTS[recipe.part].tier,
      inputs: inputsOf(recipe).map(([find, count]) => ({ find, name: FINDS[find].name, count })),
      seconds: recipe.ms / 1000,
    })),
    partsMade: PART_IDS.reduce((sum, part) => sum + (game.factory.made[part] ?? 0), 0),
  };
}

export interface HeldPart {
  readonly part: PartId;
  readonly name: string;
  readonly tier: number;
  readonly count: number;
}

/** Every Part the player holds at least one of, from the lowest tier up. */
export function selectParts(game: GameState): HeldPart[] {
  const held: HeldPart[] = [];
  for (const part of PART_IDS) {
    const count = game.parts[part] ?? 0;
    if (count > 0) held.push({ part, name: PARTS[part].name, tier: PARTS[part].tier, count });
  }
  return held;
}
