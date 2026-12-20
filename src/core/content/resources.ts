import type { FindId } from "./finds";
import type { PartId } from "./parts";

/**
 * The id of a Find or a Part. No Part has the id of a Find (`PARTS` is checked
 * for it), so content can name either by its id alone.
 */
export type ResourceId = FindId | PartId;
