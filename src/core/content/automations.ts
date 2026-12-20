import type { PartId } from "./parts";
import type { TrackId } from "./tracks";

/** An Automation as content: the chore it takes over, the milestone that unlocks it and what building it costs. */
export interface AutomationDefinition {
  readonly name: string;
  /** The chore it takes over from the player, in a few words. */
  readonly chore: string;
  /** The system a Story Mission unlocks to let the player build it: its milestone. */
  readonly system: string;
  /**
   * The Track whose chore it takes over. Once built, that Track moves with
   * time whichever Scene is in view, and while the game is closed.
   */
  readonly track: TrackId;
  /** The Parts that building it uses up. */
  readonly cost: Readonly<Partial<Record<PartId, number>>>;
}

/** Every Automation in the game, by id. */
export const AUTOMATIONS = {
  autoDig: { name: "Auto-dig", chore: "Digs for you", system: "autoDig", track: "mining", cost: { copperWire: 30 } },
  steamEngine: {
    name: "Steam Engine",
    chore: "Runs machines for you",
    system: "steamEngine",
    track: "factory",
    cost: { copperWire: 40 },
  },
} as const satisfies Record<string, AutomationDefinition>;

export type AutomationId = keyof typeof AUTOMATIONS;
