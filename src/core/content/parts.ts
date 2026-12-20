import type { FindId } from "./finds";

export interface PartDefinition {
  readonly name: string;
  /** The tier of the machine that makes it. */
  readonly tier: number;
  /** The Factory experience making one earns. */
  readonly experience: number;
}

/** Every Part in the game, from the lowest tier up. No Part has the id of a Find. */
export const PARTS = {
  copperWire: { name: "Copper Wire", tier: 1, experience: 1 },
  tinPlate: { name: "Tin Plate", tier: 1, experience: 1 },
  bronzeGear: { name: "Bronze Gear", tier: 2, experience: 4 },
  ironFrame: { name: "Iron Frame", tier: 2, experience: 4 },
  clockwork: { name: "Clockwork", tier: 3, experience: 12 },
} as const satisfies Record<string, PartDefinition> & { readonly [F in FindId]?: never };

export type PartId = keyof typeof PARTS;

/** Every Part id, in the order of `PARTS`. */
export const PART_IDS = Object.keys(PARTS) as PartId[];
