import type { ResourceId } from "./resources";

/**
 * One thing that must hold before something unlocks. Each kind names what it
 * needs; the rules in `requirements.ts` decide whether it is met.
 */
export type Requirement =
  /** The Mining level needed. */
  | { readonly kind: "miningLevel"; readonly level: number }
  /** The Factory level needed. */
  | { readonly kind: "factoryLevel"; readonly level: number }
  /** `count` of a Find or a Part held, which the unlock uses up: part of its cost. */
  | { readonly kind: "spend"; readonly resource: ResourceId; readonly count: number };
