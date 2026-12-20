import { runningAutomationBuilt, storageCap } from "./automation";
import { countDig } from "./badLuckProtection";
import { withBonuses } from "./bonuses";
import { discover } from "./collectionLog";
import type { Content } from "./content";
import { FINDS, type FindId } from "./content/finds";
import { MINING_EXPERIENCE } from "./content/experience";
import { rollFind } from "./findRoll";
import type { GameState } from "./game";
import { currentLayer } from "./layers";
import { randomValue, stepRandom } from "./random";

export interface MiningState {
  /** Digs made since the game began. */
  readonly digs: number;
  /** The Find of the latest Dig, or null before the first Dig. */
  readonly lastFind: FindId | null;
  /** How many of each Find Digs have yielded; a Find never yielded is absent. */
  readonly found: Readonly<Partial<Record<FindId, number>>>;
  /** Mining experience gained since the game began. */
  readonly experience: number;
  /** The depth of the layer the miner is in: 0 for the first layer. */
  readonly depth: number;
  /** The depth of the deepest layer reached; every layer above it is reached too. */
  readonly deepest: number;
  /** Milliseconds auto-dig has worked on its next Dig. */
  readonly autoDigProgress: number;
  /** Whether the Find of the latest Dig was kept, rather than left in the rock at its storage cap. */
  readonly lastFindKept: boolean;
}

export function newMiningState(): MiningState {
  return {
    digs: 0,
    lastFind: null,
    found: {},
    experience: 0,
    depth: 0,
    deepest: 0,
    autoDigProgress: 0,
    lastFindKept: true,
  };
}

/**
 * One Dig by hand: rolls once for a Find from the table of the miner's layer,
 * adds it to what the player holds and, the first time, to the Collection Log.
 */
export function dig(game: GameState, content: Content): GameState {
  return makeDig(game, content, false);
}

/**
 * One Dig, by hand or automated. Both roll, count towards bad-luck protection,
 * give experience and discover their Find alike; an automated Dig leaves its
 * Find in the rock when the player holds that Find's storage cap already.
 */
function makeDig(game: GameState, content: Content, automated: boolean): GameState {
  const random = stepRandom(game.random);
  const find = rollFind(currentLayer(game, content).table, randomValue(random), game.protection.digsSince);
  const count = game.held[find] ?? 0;
  const kept = !automated || count < storageCap(game, find, content);
  const digs = game.mining.digs + 1;
  return {
    ...game,
    random,
    mining: {
      ...game.mining,
      digs,
      lastFind: find,
      found: { ...game.mining.found, [find]: (game.mining.found[find] ?? 0) + 1 },
      lastFindKept: kept,
      experience: game.mining.experience + MINING_EXPERIENCE.perDig,
    },
    held: kept ? { ...game.held, [find]: count + 1 } : game.held,
    protection: countDig(game.protection, FINDS[find].tier),
    collectionLog: discover(game.collectionLog, find, digs),
  };
}

/**
 * How many milliseconds auto-dig takes over each Dig: the content's time, with
 * the bonuses that speed up Mining's timed work. Mining's own Digs never change
 * it, so it holds through a step.
 */
function autoDigInterval(game: GameState, content: Content): number {
  return withBonuses(game, "speed", "mining", content.autoDigMs, content);
}

/**
 * How many milliseconds auto-dig works before its next Dig; Infinity until it
 * is built. Not above zero when a faster interval has caught up with the work
 * already done, so the next step makes the Dig.
 */
export function nextAutoDigIn(game: GameState, content: Content): number {
  if (!runningAutomationBuilt(game, "mining", content)) return Infinity;
  return autoDigInterval(game, content) - game.mining.autoDigProgress;
}

/** One step of `ms` milliseconds: once auto-dig is built, it makes a Dig every time its interval is up. */
export function stepMining(game: GameState, ms: number, content: Content): GameState {
  if (!runningAutomationBuilt(game, "mining", content)) return game;
  const interval = autoDigInterval(game, content);
  let progress = game.mining.autoDigProgress + ms;
  for (; progress >= interval; progress -= interval) game = makeDig(game, content, true);
  return { ...game, mining: { ...game.mining, autoDigProgress: progress } };
}
