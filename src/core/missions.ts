import { storageCap } from "./automation";
import { discover } from "./collectionLog";
import type { Content } from "./content";
import { AUTOMATIONS } from "./content/automations";
import { FIND_IDS, FINDS, type FindId } from "./content/finds";
import type { Goal, Reward } from "./content/missions";
import { PARTS } from "./content/parts";
import { RARITY_TIERS, type TierId } from "./content/rarityTiers";
import { TRACKS, type TrackId } from "./content/tracks";
import type { GameState } from "./game";

/** For each tier, the Finds of that tier or a rarer one. */
const FINDS_FROM_TIER = {} as Record<TierId, readonly FindId[]>;
for (const [rank, { id }] of RARITY_TIERS.entries()) {
  const rarer = new Set(RARITY_TIERS.slice(rank).map((tier) => tier.id));
  FINDS_FROM_TIER[id] = FIND_IDS.filter((find) => rarer.has(FINDS[find].tier));
}

/** How the core reads one kind of goal from the game. */
interface GoalKind<G extends Goal> {
  /** The Track that supplies what the goal asks for. */
  track(goal: G): TrackId;
  /** The quantity in the game that must reach the goal's count. */
  measure(game: GameState, goal: G): number;
  /** Whether only what happens after the goal is set counts, rather than the quantity itself. */
  readonly countsFromStart: boolean;
  /** The goal in one short line. */
  text(goal: G): string;
}

const GOAL_KINDS: { readonly [K in Goal["kind"]]: GoalKind<Extract<Goal, { kind: K }>> } = {
  dig: {
    track: () => "mining",
    measure: (game) => game.mining.digs,
    countsFromStart: true,
    text: (goal) => (goal.count === 1 ? "Dig once" : `Dig ${goal.count} times`),
  },
  hold: {
    track: () => "mining",
    measure: (game, goal) => game.held[goal.find] ?? 0,
    countsFromStart: false,
    text: (goal) => `Hold ${goal.count} ${FINDS[goal.find].name}`,
  },
  make: {
    track: () => "factory",
    measure: (game, goal) => game.factory.made[goal.part] ?? 0,
    countsFromStart: true,
    text: (goal) => `Make ${goal.count} ${PARTS[goal.part].name}`,
  },
  find: {
    track: () => "mining",
    measure: (game, goal) => game.mining.found[goal.find] ?? 0,
    countsFromStart: true,
    text: (goal) => `Find ${goal.count} ${FINDS[goal.find].name}`,
  },
  relic: {
    track: () => "mining",
    measure: (game, goal) => {
      let found = 0;
      for (const find of FINDS_FROM_TIER[goal.tier]) found += game.mining.found[find] ?? 0;
      return found;
    },
    countsFromStart: true,
    text: (goal) => {
      const { name } = RARITY_TIERS.find(({ id }) => id === goal.tier)!;
      return `Find ${goal.count} ${name} ${goal.count === 1 ? "Relic" : "Relics"}`;
    },
  },
  contract: {
    track: (goal) => goal.track,
    measure: (game, goal) => game.contracts[goal.track]?.completed ?? 0,
    countsFromStart: true,
    text: (goal) => `Complete ${goal.count} ${TRACKS[goal.track].name} ${goal.count === 1 ? "Contract" : "Contracts"}`,
  },
  build: {
    track: (goal) => AUTOMATIONS[goal.automation].track,
    measure: (game, goal) => (game.automations.built.includes(goal.automation) ? 1 : 0),
    countsFromStart: false,
    text: (goal) => `Build ${AUTOMATIONS[goal.automation].name}`,
  },
};

function kindOf<G extends Goal>(goal: G): GoalKind<G> {
  return GOAL_KINDS[goal.kind] as unknown as GoalKind<G>;
}

/**
 * Whether anything a goal counts, or a Story Mission's Gate reads, may differ
 * between two games: every part of the game a measure in `GOAL_KINDS` or a
 * requirement in `requirements.ts` reads. The Factory's experience changes
 * only with what it has made. A settled game whose counts have not changed
 * has no Mission to complete.
 */
export function countsChanged(before: GameState, after: GameState): boolean {
  return (
    before.mining !== after.mining ||
    before.held !== after.held ||
    before.parts !== after.parts ||
    before.factory.made !== after.factory.made ||
    before.contracts !== after.contracts ||
    before.automations !== after.automations
  );
}

/** Where a goal set now starts counting from; pass it to `goalProgress` later. */
export function goalStart(game: GameState, goal: Goal): number {
  const kind = kindOf(goal);
  return kind.countsFromStart ? kind.measure(game, goal) : 0;
}

/** How far the game has come towards a goal that started counting at `start`. */
export function goalProgress(game: GameState, goal: Goal, start: number): number {
  return kindOf(goal).measure(game, goal) - start;
}

export function goalText(goal: Goal): string {
  return kindOf(goal).text(goal);
}

/** The Track that supplies what a goal asks for. */
export function goalTrack(goal: Goal): TrackId {
  return kindOf(goal).track(goal);
}

/**
 * The game with a reward paid, up to each Find's storage cap: a Find already
 * held past it is not added to. A Find the player had never got is discovered by it.
 */
export function payReward(game: GameState, reward: Reward, content: Content): GameState {
  const held = { ...game.held };
  let collectionLog = game.collectionLog;
  for (const find of FIND_IDS) {
    const count = reward.finds[find];
    if (!count) continue;
    const before = held[find] ?? 0;
    held[find] = Math.max(before, Math.min(before + count, storageCap(game, find, content)));
    collectionLog = discover(collectionLog, find, null);
  }
  return { ...game, held, collectionLog };
}

/** A reward in one short line, or "" for a reward of nothing. */
export function rewardText(reward: Reward): string {
  return FIND_IDS.filter((find) => reward.finds[find])
    .map((find) => `${reward.finds[find]} ${FINDS[find].name}`)
    .join(", ");
}
