import { newBadLuckProtectionState, type BadLuckProtectionState } from "./badLuckProtection";
import { newCollectionLogState, type CollectionLogState } from "./collectionLog";
import type { FindId } from "./content/finds";
import { newMiningState, type MiningState } from "./mining";
import { seedRandom, type RandomState } from "./random";
import { newStoryState, type StoryState } from "./story";

/** The whole game: plain data, so a save can hold it as it is. */
export interface GameState {
  readonly random: RandomState;
  readonly mining: MiningState;
  /** How many of each Find the player holds; a Find never held is absent. */
  readonly held: Readonly<Partial<Record<FindId, number>>>;
  readonly story: StoryState;
  readonly protection: BadLuckProtectionState;
  readonly collectionLog: CollectionLogState;
}

export function newGame(seed: number): GameState {
  return {
    random: seedRandom(seed),
    mining: newMiningState(),
    held: {},
    story: newStoryState(),
    protection: newBadLuckProtectionState(),
    collectionLog: newCollectionLogState(),
  };
}
