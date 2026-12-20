import type { FindId } from "./finds";
import type { PartId } from "./parts";
import type { TrackId } from "./tracks";

/**
 * The id of a Find or a Part. No Part has the id of a Find (`PARTS` is checked
 * for it), so content can name either by its id alone.
 */
export type ResourceId = FindId | PartId;

/** What a resource is: a Find, which Digs yield, or a Part, which machines make. */
export type ResourceKind = "find" | "part";

/**
 * The Track that supplies each kind of resource: the one to go to for more of
 * it. A new kind of resource names its Track here.
 */
export const RESOURCE_TRACKS: { readonly [K in ResourceKind]: TrackId } = { find: "mining", part: "factory" };
