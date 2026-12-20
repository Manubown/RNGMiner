import type { PartId } from "./parts";
import type { ResourceId } from "./resources";

/** What a machine given this recipe makes, and what each Part takes. */
export interface Recipe {
  /** The Part it makes; only a machine of that Part's tier or higher can be given the recipe. */
  readonly part: PartId;
  /** What each Part uses up, Finds and Parts alike, taken when the Part is made. */
  readonly inputs: Readonly<Partial<Record<ResourceId, number>>>;
  /** How long a machine works on each Part, in milliseconds. */
  readonly ms: number;
}

/** Every recipe a machine slot can be given, by id, from the lowest tier up. */
export const RECIPES: Readonly<Record<string, Recipe>> = {
  copperWire: { part: "copperWire", inputs: { copperOre: 3 }, ms: 5000 },
  tinPlate: { part: "tinPlate", inputs: { tinOre: 3 }, ms: 5000 },
  bronzeGear: { part: "bronzeGear", inputs: { copperWire: 2, tinPlate: 1 }, ms: 8000 },
  ironFrame: { part: "ironFrame", inputs: { ironOre: 2, tinPlate: 1 }, ms: 8000 },
  clockwork: { part: "clockwork", inputs: { bronzeGear: 2, ironFrame: 1, silverOre: 2 }, ms: 15000 },
};
