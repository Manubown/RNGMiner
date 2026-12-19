/** How Mining experience is earned and how much of it each Mining level takes. */
export const MINING_EXPERIENCE = {
  /** Experience each Dig earns. */
  perDig: 1,
  /** Experience that level 1 takes to reach level 2. */
  firstLevel: 10,
  /** How many times more experience each level takes than the one before it. */
  growth: 1.25,
} as const;
