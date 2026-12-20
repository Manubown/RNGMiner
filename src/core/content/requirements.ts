import type { ResourceId } from "./resources";
import type { TrackId } from "./tracks";

/**
 * One thing that must hold before something unlocks. Each kind names what it
 * needs, and so the Track that supplies it; the rules in `requirements.ts`
 * decide whether it is met.
 */
export type Requirement =
  /** A Track's level needed, which that Track supplies. */
  | { readonly kind: "level"; readonly track: TrackId; readonly level: number }
  /**
   * `count` of a Find or a Part held, which the unlock uses up: part of its
   * cost. The Track that supplies that kind of resource supplies it.
   */
  | { readonly kind: "spend"; readonly resource: ResourceId; readonly count: number };
