import { FINDS, type FindId } from "./content/finds";
import { PARTS, type PartId } from "./content/parts";
import { RESOURCE_TRACKS, type ResourceId } from "./content/resources";
import type { TrackId } from "./content/tracks";
import type { GameState } from "./game";

/** A Find or a Part, by its id, saying which it is. */
export type Resource = { readonly kind: "find"; readonly id: FindId } | { readonly kind: "part"; readonly id: PartId };

export function isFind(id: ResourceId): id is FindId {
  return Object.hasOwn(FINDS, id);
}

export function resourceOf(id: ResourceId): Resource {
  return isFind(id) ? { kind: "find", id } : { kind: "part", id };
}

/** The Track that supplies a Find or a Part. */
export function resourceTrack(id: ResourceId): TrackId {
  return RESOURCE_TRACKS[resourceOf(id).kind];
}

export function resourceName(id: ResourceId): string {
  return isFind(id) ? FINDS[id].name : PARTS[id].name;
}

/** How many of a Find or a Part the player holds. */
export function heldCount(game: GameState, id: ResourceId): number {
  return (isFind(id) ? game.held[id] : game.parts[id]) ?? 0;
}

/** The game with `change` more of a Find or a Part held; a negative change uses some up. */
export function changeHeld(game: GameState, id: ResourceId, change: number): GameState {
  const count = heldCount(game, id) + change;
  return isFind(id) ? { ...game, held: { ...game.held, [id]: count } } : { ...game, parts: { ...game.parts, [id]: count } };
}

/** Counts of Finds and Parts in a few words, as "3 Copper Ore, 1 Tin Plate". */
export function countsText(counts: Readonly<Partial<Record<ResourceId, number>>>): string {
  return (Object.entries(counts) as [ResourceId, number][]).map(([id, count]) => `${count} ${resourceName(id)}`).join(", ");
}
