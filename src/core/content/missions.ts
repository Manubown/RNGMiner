import type { AutomationId } from "./automations";
import type { FindId, OreId } from "./finds";
import type { PartId } from "./parts";
import type { RelicTierId } from "./rarityTiers";
import type { TrackId } from "./tracks";

/**
 * What a Mission asks for: a quantity the core reads from the game, which must
 * reach `count`. A new kind of goal needs one entry in `missions.ts`; a new
 * Mission using an existing kind needs only content.
 */
export type Goal =
  /** Make `count` Digs while the Mission is active. */
  | { readonly kind: "dig"; readonly count: number }
  /** Hold `count` of one Find at once. */
  | { readonly kind: "hold"; readonly find: FindId; readonly count: number }
  /** Make `count` of one Part in the Factory while the Mission is active. */
  | { readonly kind: "make"; readonly part: PartId; readonly count: number }
  /** Find `count` of one Ore by Digging while the Mission is active. */
  | { readonly kind: "find"; readonly find: OreId; readonly count: number }
  /**
   * Find `count` Relics of one tier or a rarer one by Digging while the Mission
   * is active. Relics are asked for by tier, never by name, since bad-luck
   * protection guarantees a tier but not any one Relic in it.
   */
  | { readonly kind: "relic"; readonly tier: RelicTierId; readonly count: number }
  /** Complete `count` of one Track's Contracts while the Mission is active. */
  | { readonly kind: "contract"; readonly track: TrackId; readonly count: number }
  /** Have an Automation built; `count` is 1. */
  | { readonly kind: "build"; readonly automation: AutomationId; readonly count: 1 };

/** What completing a Mission pays. */
export interface Reward {
  readonly finds: Readonly<Partial<Record<FindId, number>>>;
}
