import type { Content } from "./content";
import type { LayerDefinition } from "./content/layers";
import type { GameState } from "./game";
import { meetRequirements, requirementsMet } from "./requirements";

/** The layer the miner is in, where the next Dig is made. */
export function currentLayer(game: GameState, content: Content): LayerDefinition {
  return content.layers[game.mining.depth]!;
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
