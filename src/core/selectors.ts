import { CONTENT, type Content } from "./content";
import type { Character } from "./content/characters";
import { FIND_IDS, FINDS, type FindId } from "./content/finds";
import { PART_IDS, PARTS, type PartId } from "./content/parts";
import { RARITY_TIERS, type FindKind, type TierId } from "./content/rarityTiers";
import type { Requirement } from "./content/requirements";
import { TRACK_IDS, TRACKS, type TrackId } from "./content/tracks";
import { contractGoal, contractReward } from "./contracts";
import { inputsOf, machineStatus, recipeOf, type MachineStatus } from "./factory";
import { tierOdds, type TierOdds } from "./findRoll";
import type { GameState } from "./game";
import { canGoDeeper, currentLayer } from "./layers";
import { miningLevel, type MiningLevel } from "./miningLevel";
import { goalProgress, goalText, goalTrack, rewardText } from "./missions";
import { requirementMet } from "./requirements";
import { trackUnlocked } from "./tracks";

/** A rarity tier as the player sees it: its odds, its ceiling and how close it is. */
export interface TierLuck extends TierOdds {
  /** The Digs since the last Find of this tier or better. */
  readonly digsSince: number;
}

/** Every rarity tier the next Dig can yield in the miner's layer, from the most common to the rarest. */
export function selectOdds(game: GameState, content: Content = CONTENT): TierLuck[] {
  return tierOdds(currentLayer(game, content).table).map((odds) => ({
    ...odds,
    digsSince: game.protection.digsSince[odds.tier],
  }));
}

interface FindDescription {
  readonly find: FindId;
  readonly name: string;
  readonly tier: TierId;
  /** Ore or a Relic, which follows from the tier. */
  readonly kind: FindKind;
}

function describeFind(find: FindId): FindDescription {
  const { name, tier } = FINDS[find];
  const { kind } = RARITY_TIERS.find(({ id }) => id === tier)!;
  return { find, name, tier, kind };
}

export interface HeldFind extends FindDescription {
  readonly count: number;
}

/** Every Find the player holds at least one of, from the most common tier to the rarest. */
export function selectHeld(game: GameState): HeldFind[] {
  const held: HeldFind[] = [];
  for (const find of FIND_IDS) {
    const count = game.held[find] ?? 0;
    if (count > 0) held.push({ ...describeFind(find), count });
  }
  return held;
}

export interface LastDig extends FindDescription {
  /** Which Dig this was, counting from 1. */
  readonly number: number;
}

/** The latest Dig and its Find, or null before the first Dig. */
export function selectLastDig(game: GameState): LastDig | null {
  const find = game.mining.lastFind;
  if (find === null) return null;
  return { number: game.mining.digs, ...describeFind(find) };
}

/** The Mining level and the progress towards the next one. */
export function selectMiningLevel(game: GameState): MiningLevel {
  return miningLevel(game.mining.experience);
}

export type RequirementStatus = Requirement & { readonly met: boolean };

/** A depth layer as the player sees it: a layer not yet reached shows its requirements, never its Finds. */
export interface Layer {
  /** 0 for the first layer, growing downwards. */
  readonly depth: number;
  readonly name: string;
  /** Whether the miner has reached this layer, and so can Dig in it. */
  readonly reached: boolean;
  /** Whether the miner is in this layer now. */
  readonly current: boolean;
  /** Whether going deeper reaches this layer now. */
  readonly ready: boolean;
  /** What going deeper into this layer needs, and whether each is met. */
  readonly requirements: readonly RequirementStatus[];
}

/** Every depth layer, from the first one down. */
export function selectLayers(game: GameState, content: Content = CONTENT): Layer[] {
  const ready = canGoDeeper(game, content);
  return content.layers.map(({ name, requirements }, depth) => ({
    depth,
    name,
    reached: depth <= game.mining.deepest,
    current: depth === game.mining.depth,
    ready: ready && depth === game.mining.deepest + 1,
    requirements: requirements.map((requirement) => ({ ...requirement, met: requirementMet(game, requirement) })),
  }));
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
  /** The Track that supplies what it asks for. */
  readonly track: TrackId;
  /** That Track's character, who hands it out. */
  readonly character: Character;
}

/** The one active Story Mission, or null once the chain is complete. */
export function selectActiveMission(game: GameState, content: Content = CONTENT): ActiveMission | null {
  const mission = content.storyChain[game.story.completed];
  if (!mission) return null;
  const track = goalTrack(mission.goal);
  return {
    number: game.story.completed + 1,
    goal: goalText(mission.goal),
    progress: goalProgress(game, mission.goal, game.story.goalStart),
    target: mission.goal.count,
    reward: rewardText(mission.reward),
    track,
    character: content.characters[track],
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
  readonly tier: TierId;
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
      inputs: inputsOf(recipe).map(([find, count]) => {
        const { name, tier } = FINDS[find];
        return { find, name, tier, count };
      }),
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

export interface ActiveContract {
  /** Its id in its Track's pool. */
  readonly id: string;
  /** What the goal asks for, in one short line. */
  readonly goal: string;
  /** How far the player has come towards `target`. */
  readonly progress: number;
  readonly target: number;
  /** What completing it pays, in one short line. */
  readonly reward: string;
  /** The Track that supplies what it asks for: another Track's sends the player there. */
  readonly from: TrackId;
}

export interface TrackContracts {
  readonly track: TrackId;
  /** The Track's character, who hands out its Contracts. */
  readonly character: Character;
  /** How many of the Track's Contracts are complete. */
  readonly completed: number;
  /** The Contracts the Track offers now, each in its place. */
  readonly contracts: readonly ActiveContract[];
}

/** The Contracts of every Track that offers some, in the order the Tracks unlock; none until Contracts are unlocked. */
export function selectContracts(game: GameState, content: Content = CONTENT): TrackContracts[] {
  return TRACK_IDS.flatMap((track) => {
    const state = game.contracts[track];
    if (!state) return [];
    const pool = content.contracts[track];
    const contracts = state.offered.map(({ id, count, goalStart }) => {
      const goal = contractGoal(pool[id]!, count);
      return {
        id,
        goal: goalText(goal),
        progress: goalProgress(game, goal, goalStart),
        target: count,
        reward: rewardText(contractReward(pool[id]!, count)),
        from: goalTrack(goal),
      };
    });
    return [{ track, character: content.characters[track], completed: state.completed, contracts }];
  });
}
