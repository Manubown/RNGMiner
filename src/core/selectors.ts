import { CONTENT, type Content } from "./content";
import { FIND_TABLE } from "./content/findTable";
import { FIND_IDS, FINDS, type FindId } from "./content/finds";
import type { TierId } from "./content/rarityTiers";
import { tierOdds, type TierOdds } from "./findRoll";
import type { GameState } from "./game";
import { goalProgress, goalText, rewardText } from "./missions";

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
