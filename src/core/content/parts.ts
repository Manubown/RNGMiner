export interface PartDefinition {
  readonly name: string;
  /** The tier of the machine that makes it. */
  readonly tier: number;
}

/** Every Part in the game, from the lowest tier up. */
export const PARTS = {
  copperWire: { name: "Copper Wire", tier: 1 },
} as const satisfies Record<string, PartDefinition>;

export type PartId = keyof typeof PARTS;

/** Every Part id, in the order of `PARTS`. */
export const PART_IDS = Object.keys(PARTS) as PartId[];
