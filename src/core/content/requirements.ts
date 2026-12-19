/**
 * One thing that must hold before something unlocks. Each kind names what it
 * needs; the rules in `requirements.ts` decide whether it is met.
 */
export type Requirement = {
  readonly kind: "miningLevel";
  /** The Mining level needed. */
  readonly level: number;
};
