import type { PartId, TierId, TrackId } from "../core";

/** The dark outline around shapes drawn in a Scene. */
export const OUTLINE_COLOR = "#1a120c";

/** The colour of each rarity tier, shared by the Scenes and the panels. */
export const TIER_COLORS: Readonly<Record<TierId, string>> = {
  common: "#c9b79c",
  uncommon: "#6cc46f",
  rare: "#56a6f0",
  epic: "#c27af0",
};

/** The colour of each Part, shared by the Scenes and the panels. */
export const PART_COLORS: Readonly<Record<PartId, string>> = {
  copperWire: "#d9844a",
  tinPlate: "#b9c3cc",
  bronzeGear: "#c8963e",
  ironFrame: "#7d8a99",
  clockwork: "#e3c35a",
};

/** The colour of each Track's character, shared by the Scenes and the panels. */
export const CHARACTER_COLORS: Readonly<Record<TrackId, string>> = {
  mining: "#c98a3e",
  factory: "#4f9fa3",
};
