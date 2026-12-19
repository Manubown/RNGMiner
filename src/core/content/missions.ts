import type { FindId } from "./finds";

/**
 * What a Mission asks for: a quantity the core reads from the game, which must
 * reach `count`. A new kind of goal needs one entry in `missions.ts`; a new
 * Mission using an existing kind needs only content.
 */
export type Goal =
  /** Make `count` Digs while the Mission is active. */
  | { readonly kind: "dig"; readonly count: number }
  /** Hold `count` of one Find at once. */
  | { readonly kind: "hold"; readonly find: FindId; readonly count: number };

/** What completing a Mission pays. */
export interface Reward {
  readonly finds: Readonly<Partial<Record<FindId, number>>>;
}
