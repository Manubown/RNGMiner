import type { ComponentType } from "react";
import type { TrackId } from "../core";
import { FactoryPanel } from "./FactoryPanel";
import { HeldFinds } from "./HeldFinds";
import { HubPanel } from "./HubPanel";
import { LayersPanel } from "./LayersPanel";
import { SavePanel } from "./SavePanel";

export interface PanelProps {
  /** Dismisses the panel. */
  readonly close: () => void;
}

/**
 * A panel: a decision or a closer look, shown over the bottom of the Scene on
 * a phone held upright and beside the Scene on a wide screen.
 */
export interface PanelDefinition {
  readonly id: string;
  /** On the button that opens it and at its top. */
  readonly title: string;
  /**
   * The Track whose Scene offers it, with a button under the Scene; or null
   * for one every Scene offers, with a button over its top corner.
   */
  readonly track: TrackId | null;
  readonly Body: ComponentType<PanelProps>;
}

/**
 * Every panel. A new panel needs only an entry here. On a wide screen, the
 * panels of the Scene in view sit beside it, in this order, until another is
 * opened.
 */
export const PANELS: readonly PanelDefinition[] = [
  { id: "layers", title: "Layers", track: "mining", Body: LayersPanel },
  { id: "finds", title: "Finds", track: "mining", Body: HeldFinds },
  { id: "factoryStock", title: "Ore & Parts", track: "factory", Body: FactoryPanel },
  { id: "save", title: "Save", track: null, Body: SavePanel },
];

/** The Hub, opened from the first button of the Scene navigation. */
export const HUB_PANEL: PanelDefinition = { id: "hub", title: "Hub", track: null, Body: HubPanel };
