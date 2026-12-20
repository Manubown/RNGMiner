// The core's public interface. The interface and the tests use only what is exported here.
export { summariseAway, type AwaySummary, type GainedFind, type GainedPart } from "./away";
export { applyCommand, type Command } from "./commands";
export { CONTENT, type Content } from "./content";
export type { Character } from "./content/characters";
export type { AutomationId } from "./content/automations";
export type { FindId } from "./content/finds";
export type { PartId } from "./content/parts";
export type { FindKind, TierId } from "./content/rarityTiers";
export type { Requirement } from "./content/requirements";
export type { TrackId } from "./content/tracks";
export type { MachineStatus } from "./factory";
export type { TierOdds } from "./findRoll";
export { newGame, type GameState } from "./game";
export type { TrackLevel } from "./levels";
export { deserialise, serialise, type LoadedSave } from "./save";
// Which Track supplies what an unlock or a Mission asks for, for checks over the content.
export { goalTrack } from "./missions";
export { requirementTrack } from "./requirements";
export { advance, advanceWhileClosed } from "./time";
export {
  selectHeld,
  selectLastDig,
  selectOdds,
  type HeldFind,
  type LastDig,
  type TierLuck,
} from "./selectors";
export { selectCollectionLog, type CollectionLog, type CollectionLogEntry } from "./selectors";
export { selectLayers, selectMiningLevel, type Layer, type RequirementStatus, type Unlock } from "./selectors";
export {
  selectActiveMission,
  selectUnlockedSystems,
  type ActiveMission,
  type UnlockedSystem,
} from "./selectors";
export {
  selectFactory,
  selectParts,
  selectScenes,
  type Factory,
  type FactoryMachine,
  type FactoryRecipe,
  type HeldPart,
  type RecipeInput,
  type StorageUpgrade,
  type TrackScene,
} from "./selectors";
export type { HubItem, HubStatus } from "./hub";
export type { Resource } from "./resources";
export { selectHub, selectLookups, type HubTrack, type Lookup, type ResourceLink } from "./selectors";
export { selectContracts, type ActiveContract, type TrackContracts } from "./selectors";
export { selectAutomations, type Automation, type AutomationCost } from "./selectors";
export { selectBonuses, type PassiveBonus, type TrackBonuses } from "./selectors";
export type { BonusKind } from "./content/bonuses";
