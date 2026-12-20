import { FIND_TABLE, type FindTable } from "./findTable";
import type { Requirement } from "./requirements";

export interface LayerDefinition {
  readonly name: string;
  /**
   * What going deeper into this layer needs: Mining's Gate. The first layer
   * needs nothing; every other needs Parts from the Factory.
   */
  readonly requirements: readonly Requirement[];
  /** What a Dig in this layer can yield. */
  readonly table: FindTable;
}

/** The depth layers, from the first one down. A layer's depth is its place in this list. */
export const LAYERS: readonly LayerDefinition[] = [
  { name: "Clay Tunnels", requirements: [], table: FIND_TABLE },
  {
    name: "Granite Halls",
    requirements: [
      { kind: "level", track: "mining", level: 3 },
      { kind: "spend", resource: "tinPlate", count: 10 },
    ],
    table: {
      weights: { common: 60, uncommon: 28, rare: 10, epic: 2 },
      finds: ["tinOre", "leadOre", "ironOre", "silverOre", "runeTablet", "starIdol"],
    },
  },
  {
    name: "Crystal Caves",
    requirements: [
      { kind: "level", track: "mining", level: 7 },
      { kind: "spend", resource: "bronzeGear", count: 8 },
    ],
    table: {
      weights: { common: 50, uncommon: 32, rare: 14, epic: 4 },
      finds: ["leadOre", "cobaltOre", "silverOre", "goldOre", "crystalSkull", "sunCrown"],
    },
  },
];
