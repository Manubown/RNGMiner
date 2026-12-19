import type { AutomationId } from "./automations";
import type { FindId } from "./finds";
import type { PartId } from "./parts";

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
  /** Have an Automation built; `count` is 1. */
  | { readonly kind: "build"; readonly automation: AutomationId; readonly count: 1 };

/** What completing a Mission pays. */
export interface Reward {
  readonly finds: Readonly<Partial<Record<FindId, number>>>;
}
