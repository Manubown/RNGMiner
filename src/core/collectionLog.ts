import type { FindId } from "./content/finds";

/** The Collection Log: every distinct Find the player has discovered. */
export interface CollectionLogState {
  /**
   * For each Find discovered, the Dig that discovered it, counting from 1, or
   * null if the player first got it some other way. A Find not yet discovered
   * is absent.
   */
  readonly discovered: Readonly<Partial<Record<FindId, number | null>>>;
}

export function newCollectionLogState(): CollectionLogState {
  return { discovered: {} };
}

/**
 * The log once the player has got a Find, by the Dig numbered `dig` or else
 * null. Only the first time the player gets a Find discovers it.
 */
export function discover(log: CollectionLogState, find: FindId, dig: number | null): CollectionLogState {
  if (find in log.discovered) return log;
  return { discovered: { ...log.discovered, [find]: dig } };
}
