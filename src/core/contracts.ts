import type { Content } from "./content";
import {
  CONTRACTS_OFFERED,
  CONTRACTS_SYSTEM,
  FACTORY_PARTS_PER_LEVEL,
  type Contract,
  type ContractGoal,
} from "./content/contracts";
import type { FindId } from "./content/finds";
import type { Reward } from "./content/missions";
import { PART_IDS } from "./content/parts";
import { TRACK_IDS, type TrackId } from "./content/tracks";
import type { GameState } from "./game";
import { goalProgress, goalStart, goalTrack, payReward } from "./missions";
import { miningLevel } from "./miningLevel";
import { settleStory } from "./story";
import { trackUnlocked } from "./tracks";

/** A Contract a Track offers now. */
export interface OfferedContract {
  /** Its id in its Track's pool. */
  readonly id: string;
  /** How many its goal asks for, set by its Track's level when it was given. */
  readonly count: number;
  /** Where its goal started counting from. */
  readonly goalStart: number;
}

/** One Track's Contracts. */
export interface TrackContractsState {
  /** The Contracts on offer, each in its place. */
  readonly offered: readonly OfferedContract[];
  /** Where in the Track's pool the next Contract is looked for. */
  readonly next: number;
  /** How many of the Track's Contracts are complete. */
  readonly completed: number;
}

/** Each Track's Contracts; a Track that has never offered one is absent. */
export type ContractsState = Readonly<Partial<Record<TrackId, TrackContractsState>>>;

export function newContractsState(): ContractsState {
  return {};
}

/** Whether Contracts exist for the player: once a Story Mission has unlocked them. */
export function contractsUnlocked(game: GameState): boolean {
  return game.story.unlocked.includes(CONTRACTS_SYSTEM);
}

/** How far the player has come in each Track, from 1: its Contracts ask for more as it grows. */
const TRACK_LEVEL: { readonly [T in TrackId]: (game: GameState) => number } = {
  mining: (game) => miningLevel(game.mining.experience).level,
  // The Factory has no level yet, so the Parts it has made stand in for one.
  factory: (game) => {
    const made = PART_IDS.reduce((sum, part) => sum + (game.factory.made[part] ?? 0), 0);
    return 1 + Math.floor(made / FACTORY_PARTS_PER_LEVEL);
  },
};

/** What a Contract given now asks for in its Track: more as the Track grows, never more than its most. */
function countFor(game: GameState, track: TrackId, contract: Contract): number {
  const grown = contract.goal.count + Math.floor(contract.perLevel * (TRACK_LEVEL[track](game) - 1));
  return Math.min(contract.maxCount, grown);
}

/** A Contract's goal with the count it was given with. */
export function contractGoal(contract: Contract, count: number): ContractGoal {
  return { ...contract.goal, count };
}

/** What a Contract given with `count` pays: its reward, grown in proportion to what it asks for, rounded down. */
export function contractReward(contract: Contract, count: number): Reward {
  const finds: Partial<Record<FindId, number>> = {};
  for (const [find, paid] of Object.entries(contract.reward.finds) as [FindId, number][]) {
    finds[find] = Math.floor((paid * count) / contract.goal.count);
  }
  return { finds };
}

/**
 * The Track's Contracts with the next one given in place `place`: the first
 * in its pool from `state.next` on, round and round, that is not on offer in
 * another place and asks for what an unlocked Track supplies. Nothing about
 * it is rolled. Null if there is none to give.
 */
function giveNext(
  game: GameState,
  track: TrackId,
  state: TrackContractsState,
  place: number,
  content: Content,
): TrackContractsState | null {
  const pool = content.contracts[track];
  const ids = Object.keys(pool);
  for (let step = 0; step < ids.length; step++) {
    const at = (state.next + step) % ids.length;
    const id = ids[at]!;
    const contract = pool[id]!;
    if (!trackUnlocked(game, goalTrack(contract.goal))) continue;
    if (state.offered.some((offer, other) => other !== place && offer.id === id)) continue;
    const offered = [...state.offered];
    offered[place] = { id, count: countFor(game, track, contract), goalStart: goalStart(game, contract.goal) };
    return { ...state, offered, next: (at + 1) % ids.length };
  }
  return null;
}

/**
 * The game with a Track's Contracts settled: each one whose goal is met is
 * paid, and a new one takes its place; every empty place is given one.
 */
function settleTrack(game: GameState, track: TrackId, content: Content): GameState {
  const pool = content.contracts[track];
  const before = game.contracts[track] ?? { offered: [], next: 0, completed: 0 };
  let state = before;
  for (let place = 0; place < before.offered.length; place++) {
    const offer = before.offered[place]!;
    const contract = pool[offer.id]!;
    // How far a goal has come never depends on its count.
    if (goalProgress(game, contract.goal, offer.goalStart) < offer.count) continue;
    game = payReward(game, contractReward(contract, offer.count));
    // A Track never locks again, so a completed Contract can always be given
    // again, and its place never stays empty.
    state = giveNext(game, track, { ...state, completed: state.completed + 1 }, place, content)!;
  }
  while (state.offered.length < CONTRACTS_OFFERED) {
    const given = giveNext(game, track, state, state.offered.length, content);
    if (!given) break;
    state = given;
  }
  if (state === before) return game;
  return { ...game, contracts: { ...game.contracts, [track]: state } };
}

/** The game with every unlocked Track offering Contracts, once Contracts are unlocked. */
function settleContracts(game: GameState, content: Content): GameState {
  if (!contractsUnlocked(game)) return game;
  for (const track of TRACK_IDS) {
    if (trackUnlocked(game, track)) game = settleTrack(game, track, content);
  }
  return game;
}

/**
 * Completes every Mission whose goal is met, Story Missions and Contracts
 * alike, until none is: what one pays or unlocks may complete or give another.
 */
export function settleMissions(game: GameState, content: Content): GameState {
  for (;;) {
    const settled = settleContracts(settleStory(game, content.storyChain), content);
    if (settled === game) return game;
    game = settled;
  }
}
