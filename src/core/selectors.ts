import { CONTENT, type Content } from "./content";
import { FIND_IDS, FINDS, type FindId } from "./content/finds";
import type { TierId } from "./content/rarityTiers";
import type { Requirement } from "./content/requirements";
import { tierOdds, type TierOdds } from "./findRoll";
import type { GameState } from "./game";
import { canGoDeeper, currentLayer } from "./layers";
import { miningLevel, type MiningLevel } from "./miningLevel";
import { requirementMet } from "./requirements";

/** The odds of every rarity tier the next Dig can yield in the miner's layer: the odds the roll uses. */
export function selectOdds(game: GameState, content: Content = CONTENT): TierOdds[] {
  return tierOdds(currentLayer(game, content).table);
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
