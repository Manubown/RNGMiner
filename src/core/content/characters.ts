import type { TrackId } from "./tracks";

/** The one person in a Track who hands out its Missions, Story Missions and Contracts alike. */
export interface Character {
  readonly name: string;
  /** What they say as they hand out work: at most two short lines. */
  readonly line: string;
}

/** Each Track's character. */
export const CHARACTERS: Readonly<Record<TrackId, Character>> = {
  mining: { name: "Bram", line: "Rock won't move itself. Here's work." },
  factory: { name: "Wren", line: "My machines are hungry. Feed them." },
};
