import type { ComponentType } from "react";
import type { TrackId } from "../core";
import { createFactoryScene } from "../scenes/factory";
import { createMiningScene } from "../scenes/mining";
import type { Scene } from "../scenes/scene";
import { FactoryInfo, RecipeChoice } from "./FactoryPanel";
import { DigButton, MiningInfo } from "./MiningDock";

/** What the interface shows of one Track besides its panels: its Scene, and the dock under it. */
export interface TrackDisplay {
  /** Called once per Track, so the Scene's animations carry on when it comes back into view. */
  readonly createScene: () => Scene;
  /** In the dock, if anything: what the player sees at all times in this Scene. */
  readonly Info?: ComponentType;
  /** In the dock: the Track's core actions, each one tap. */
  readonly Actions: ComponentType;
}

/** One entry per Track. A new Track needs an entry here, and its panels in `panels.ts`. */
export const TRACK_DISPLAYS: { readonly [T in TrackId]: TrackDisplay } = {
  mining: { createScene: createMiningScene, Info: MiningInfo, Actions: DigButton },
  factory: { createScene: createFactoryScene, Info: FactoryInfo, Actions: RecipeChoice },
};
