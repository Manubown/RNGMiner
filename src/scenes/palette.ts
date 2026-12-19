import type { TierId } from "../core";

/** The dark outline around shapes drawn in a Scene. */
export const OUTLINE_COLOR = "#1a120c";

/** The colour of each rarity tier, shared by the Scenes and the panels. */
export const TIER_COLORS: Readonly<Record<TierId, string>> = {
  common: "#c9b79c",
  uncommon: "#6cc46f",
  rare: "#56a6f0",
  epic: "#c27af0",
};
