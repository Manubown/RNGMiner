import { newAutomationState, type AutomationState } from "./automation";
import { newBadLuckProtectionState, type BadLuckProtectionState } from "./badLuckProtection";
import { newCollectionLogState, type CollectionLogState } from "./collectionLog";
import type { FindId } from "./content/finds";
import type { PartId } from "./content/parts";
import { newContractsState, type ContractsState } from "./contracts";
import { newFactoryState, type FactoryState } from "./factory";
import { newMiningState, type MiningState } from "./mining";
import { seedRandom, type RandomState } from "./random";
import { newStoryState, type StoryState } from "./story";
import { newTimeState, type TimeState } from "./time";
import { newSceneState, type SceneState } from "./tracks";

/** The whole game: plain data, so a save can hold it as it is. */
export interface GameState {
  readonly random: RandomState;
  readonly time: TimeState;
  readonly mining: MiningState;
  /** How many of each Find the player holds; a Find never held is absent. */
  readonly held: Readonly<Partial<Record<FindId, number>>>;
  readonly story: StoryState;
  readonly protection: BadLuckProtectionState;
  readonly scene: SceneState;
  readonly factory: FactoryState;
  /** How many of each Part the player holds; a Part never held is absent. */
  readonly parts: Readonly<Partial<Record<PartId, number>>>;
  readonly collectionLog: CollectionLogState;
  readonly contracts: ContractsState;
  readonly automations: AutomationState;
}

export function newGame(seed: number): GameState {
  return {
    random: seedRandom(seed),
    time: newTimeState(),
    mining: newMiningState(),
    held: {},
    story: newStoryState(),
    protection: newBadLuckProtectionState(),
    scene: newSceneState(),
    factory: newFactoryState(),
    parts: {},
    collectionLog: newCollectionLogState(),
    contracts: newContractsState(),
    automations: newAutomationState(),
  };
}
