export interface TrackDefinition {
  readonly name: string;
  /** The system a Story Mission unlocks to make the Track exist, or null for the Track the game starts with. */
  readonly system: string | null;
}

/** Every Track, in the order they unlock. */
export const TRACKS = {
  mining: { name: "Mining", system: null },
  factory: { name: "Factory", system: "factory" },
} as const satisfies Record<string, TrackDefinition>;

export type TrackId = keyof typeof TRACKS;

/** Every Track id, in the order of `TRACKS`. */
export const TRACK_IDS = Object.keys(TRACKS) as TrackId[];
