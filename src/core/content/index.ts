import { LAYERS, type LayerDefinition } from "./layers";

/**
 * The content the rules read. Rules that read it take it as their last
 * parameter, defaulting to `CONTENT`, so a test can give them other content.
 */
export interface Content {
  /** The depth layers, from the first one down. */
  readonly layers: readonly LayerDefinition[];
}

export const CONTENT: Content = { layers: LAYERS };
