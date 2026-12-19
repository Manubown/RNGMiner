import { discover } from "./collectionLog";
import { AUTOMATIONS } from "./content/automations";
import { FIND_IDS, FINDS } from "./content/finds";
import type { Goal, Reward } from "./content/missions";
import { PARTS } from "./content/parts";
import type { GameState } from "./game";

/** How the core reads one kind of goal from the game. */
interface GoalKind<G extends Goal> {
  /** The quantity in the game that must reach the goal's count. */
  measure(game: GameState, goal: G): number;
  /** Whether only what happens after the goal is set counts, rather than the quantity itself. */
  readonly countsFromStart: boolean;
  /** The goal in one short line. */
  text(goal: G): string;
}

const GOAL_KINDS: { readonly [K in Goal["kind"]]: GoalKind<Extract<Goal, { kind: K }>> } = {
  dig: {
    measure: (game) => game.mining.digs,
    countsFromStart: true,
    text: (goal) => (goal.count === 1 ? "Dig once" : `Dig ${goal.count} times`),
  },
  hold: {
    measure: (game, goal) => game.held[goal.find] ?? 0,
    countsFromStart: false,
    text: (goal) => `Hold ${goal.count} ${FINDS[goal.find].name}`,
  },
  make: {
    measure: (game, goal) => game.factory.made[goal.part] ?? 0,
    countsFromStart: true,
    text: (goal) => `Make ${goal.count} ${PARTS[goal.part].name}`,
  },
  build: {
    measure: (game, goal) => (game.automations.built.includes(goal.automation) ? 1 : 0),
    countsFromStart: false,
    text: (goal) => `Build ${AUTOMATIONS[goal.automation].name}`,
  },
};

function kindOf<G extends Goal>(goal: G): GoalKind<G> {
  return GOAL_KINDS[goal.kind] as unknown as GoalKind<G>;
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

/** The game with a reward paid. A Find the player had never got is discovered by it. */
export function payReward(game: GameState, reward: Reward): GameState {
  const held = { ...game.held };
  let collectionLog = game.collectionLog;
  for (const find of FIND_IDS) {
    const count = reward.finds[find];
    if (!count) continue;
    held[find] = (held[find] ?? 0) + count;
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
