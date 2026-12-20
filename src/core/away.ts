import { CONTENT, type Content } from "./content";
import type { GameState } from "./game";
import { factoryLevel, miningLevel } from "./levels";
import { selectHeld, selectParts, type HeldFind, type HeldPart } from "./selectors";

/** A Find the player holds more of than before. */
export interface GainedFind extends HeldFind {
  /** How many more of it the player holds. */
  readonly gained: number;
}

/** A Part the player holds more of than before. */
export interface GainedPart extends HeldPart {
  /** How many more of it the player holds. */
  readonly gained: number;
}

/** What a game gained between two moments, such as while it was closed. */
export interface AwaySummary {
  /** Digs made in between. */
  readonly digs: number;
  /** Mining levels risen in between. */
  readonly miningLevels: number;
  /** Factory levels risen in between. */
  readonly factoryLevels: number;
  /** Each Find held more of, from the most common tier to the rarest; Relics come last, each by name. */
  readonly finds: readonly GainedFind[];
  /** Each Part held more of, from the lowest tier up. */
  readonly parts: readonly GainedPart[];
}

/** What the game `after` gained over the same game `before`, as the player sees it on return. */
export function summariseAway(before: GameState, after: GameState, content: Content = CONTENT): AwaySummary {
  return {
    digs: after.mining.digs - before.mining.digs,
    miningLevels: miningLevel(after.mining.experience).level - miningLevel(before.mining.experience).level,
    factoryLevels: factoryLevel(after.factory.experience).level - factoryLevel(before.factory.experience).level,
    finds: selectHeld(after, content)
      .map((held) => ({ ...held, gained: held.count - (before.held[held.find] ?? 0) }))
      .filter(({ gained }) => gained > 0),
    parts: selectParts(after, content)
      .map((held) => ({ ...held, gained: held.count - (before.parts[held.part] ?? 0) }))
      .filter(({ gained }) => gained > 0),
  };
}
