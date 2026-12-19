import type { FindId } from "./finds";
import type { PartId } from "./parts";

/** What a machine given this recipe makes, and what each Part takes. */
export interface Recipe {
  readonly part: PartId;
  /** What each Part uses up, taken when the Part is made. */
  readonly inputs: Readonly<Partial<Record<FindId, number>>>;
  /** How long a machine works on each Part, in milliseconds. */
  readonly ms: number;
}

/** Every recipe a machine slot can be given, by id. */
export const RECIPES: Readonly<Record<string, Recipe>> = {
  copperWire: { part: "copperWire", inputs: { copperOre: 3 }, ms: 5000 },
};
