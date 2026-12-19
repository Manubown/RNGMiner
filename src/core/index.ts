// The core's public interface. The interface and the tests use only what is exported here.
export { applyCommand, type Command } from "./commands";
export { CONTENT, type Content } from "./content";
export type { FindId } from "./content/finds";
export type { FindKind, TierId } from "./content/rarityTiers";
export type { TierOdds } from "./findRoll";
export { newGame, type GameState } from "./game";
export type { MiningLevel } from "./miningLevel";
export { deserialise, serialise, type LoadedSave } from "./save";
export {
  selectHeld,
  selectLastDig,
  selectOdds,
  type HeldFind,
  type LastDig,
  type TierLuck,
} from "./selectors";
export { selectCollectionLog, type CollectionLog, type CollectionLogEntry } from "./selectors";
export { selectLayers, selectMiningLevel, type Layer, type RequirementStatus } from "./selectors";
export {
  selectActiveMission,
  selectUnlockedSystems,
  type ActiveMission,
  type UnlockedSystem,
} from "./selectors";
