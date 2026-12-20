import type { Content } from "./content";
import type { LayerDefinition } from "./content/layers";
import type { GameState } from "./game";
import { meetRequirements, requirementsMet, unlockOffered } from "./requirements";

/** The layer the miner is in, where the next Dig is made. */
export function currentLayer(game: GameState, content: Content): LayerDefinition {
  return content.layers[game.mining.depth]!;
}

/**
 * The layer below the deepest one reached, which going deeper reaches next,
 * while it is offered; undefined below the last layer, or while it needs a
 * Track not yet unlocked.
 */
export function nextLayer(game: GameState, content: Content): LayerDefinition | undefined {
  const next = content.layers[game.mining.deepest + 1];
  return next && unlockOffered(game, next.requirements) ? next : undefined;
}

/**
 * The layers the player knows of, from the first one down: every one reached,
 * then each below that is offered, down to the first that needs a Track not
 * yet unlocked.
 */
export function knownLayers(game: GameState, content: Content): readonly LayerDefinition[] {
  const unknown = content.layers.findIndex(
    ({ requirements }, depth) => depth > game.mining.deepest && !unlockOffered(game, requirements),
  );
  return unknown === -1 ? content.layers : content.layers.slice(0, unknown);
}

/** Whether going deeper reaches a new layer now: there is one below the deepest reached, and its every requirement is met. */
export function canGoDeeper(game: GameState, content: Content): boolean {
  const next = content.layers[game.mining.deepest + 1];
  return next !== undefined && requirementsMet(game, next.requirements);
}

/**
 * Reaches the layer below the deepest one reached and moves the miner into it,
 * once its requirements are met, using up what they spend.
 */
export function goDeeper(game: GameState, content: Content): GameState {
  const depth = game.mining.deepest + 1;
  const next = content.layers[depth];
  const paid = next && meetRequirements(game, next.requirements);
  if (!paid) return game;
  return { ...paid, mining: { ...paid.mining, depth, deepest: depth } };
}

/** Moves the miner into a layer already reached. */
export function goToLayer(game: GameState, depth: number): GameState {
  if (depth < 0 || depth > game.mining.deepest) return game;
  return { ...game, mining: { ...game.mining, depth } };
}
