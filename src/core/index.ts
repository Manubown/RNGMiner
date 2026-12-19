// The core's public interface. The interface and the tests use only what is exported here.
export { applyCommand, type Command } from "./commands";
export type { FindId } from "./content/finds";
export type { FindKind, TierId } from "./content/rarityTiers";
export type { TierOdds } from "./findRoll";
export { newGame, type GameState } from "./game";
export {
  selectHeld,
  selectLastDig,
  selectOdds,
  type HeldFind,
  type LastDig,
  type TierLuck,
} from "./selectors";
