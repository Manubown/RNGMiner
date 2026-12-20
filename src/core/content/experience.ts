/** How much experience each level of a Track takes. */
export interface LevelCurve {
  /** Experience that level 1 takes to reach level 2. */
  readonly firstLevel: number;
  /** How many times more experience each level takes than the one before it. */
  readonly growth: number;
}

/** How Mining experience is earned and how much of it each Mining level takes. */
export const MINING_EXPERIENCE = {
  /** Experience each Dig earns. */
  perDig: 1,
  firstLevel: 10,
  growth: 1.25,
} as const satisfies LevelCurve & { readonly perDig: number };

/** How much Factory experience each Factory level takes; each Part made earns the experience its definition states. */
export const FACTORY_EXPERIENCE = { firstLevel: 12, growth: 1.3 } as const satisfies LevelCurve;
