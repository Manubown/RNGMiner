import type { Goal, Reward } from "./missions";
import type { Requirement } from "./requirements";

export interface StoryMission {
  readonly goal: Goal;
  /**
   * What completing it needs besides its goal: its Gate. It stays active, its
   * goal met, until every one is met; what they spend is used up as it
   * completes. A Mission that unlocks a system asks, between its goal and
   * these, for something from at least two Tracks.
   */
  readonly requirements?: readonly Requirement[];
  readonly reward: Reward;
  /** The systems that exist for the player once this Mission is complete. */
  readonly unlocks?: readonly string[];
}

/** The Story Missions, in the one order the player is given them. */
export const STORY_CHAIN: readonly StoryMission[] = [
  { goal: { kind: "dig", count: 5 }, reward: { finds: { copperOre: 5 } } },
  { goal: { kind: "hold", find: "ironOre", count: 4 }, reward: { finds: { copperOre: 5 } } },
  { goal: { kind: "hold", find: "tinOre", count: 20 }, reward: { finds: { tinOre: 5 } } },
  { goal: { kind: "dig", count: 25 }, reward: { finds: { copperOre: 10 } } },
  { goal: { kind: "hold", find: "copperOre", count: 30 }, reward: { finds: { copperOre: 5 } }, unlocks: ["factory"] },
  { goal: { kind: "make", part: "copperWire", count: 1 }, reward: { finds: { copperOre: 10 } } },
  {
    goal: { kind: "dig", count: 30 },
    requirements: [{ kind: "level", track: "factory", level: 2 }],
    reward: { finds: { tinOre: 5 } },
    unlocks: ["contracts"],
  },
  { goal: { kind: "contract", track: "mining", count: 1 }, reward: { finds: { ironOre: 5 } } },
  {
    goal: { kind: "make", part: "copperWire", count: 5 },
    requirements: [{ kind: "level", track: "mining", level: 4 }],
    reward: { finds: { copperOre: 10 } },
    unlocks: ["autoDig"],
  },
  { goal: { kind: "build", automation: "autoDig", count: 1 }, reward: { finds: { tinOre: 20 } } },
  {
    goal: { kind: "make", part: "copperWire", count: 10 },
    requirements: [{ kind: "level", track: "mining", level: 6 }],
    reward: { finds: { copperOre: 30 } },
    unlocks: ["steamEngine"],
  },
  { goal: { kind: "build", automation: "steamEngine", count: 1 }, reward: { finds: { ironOre: 10 } } },
];
