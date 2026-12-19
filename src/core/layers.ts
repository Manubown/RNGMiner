import type { Content } from "./content";
import type { LayerDefinition } from "./content/layers";
import type { GameState } from "./game";
import { requirementMet } from "./requirements";

/** The layer the miner is in, where the next Dig is made. */
export function currentLayer(game: GameState, content: Content): LayerDefinition {
  return content.layers[game.mining.depth]!;
}

/** Whether going deeper reaches a new layer now: there is one below the deepest reached, and its every requirement is met. */
export function canGoDeeper(game: GameState, content: Content): boolean {
  const next = content.layers[game.mining.deepest + 1];
  return next !== undefined && next.requirements.every((requirement) => requirementMet(game, requirement));
}

/** Reaches the layer below the deepest one reached and moves the miner into it, once its requirements are met. */
export function goDeeper(game: GameState, content: Content): GameState {
  if (!canGoDeeper(game, content)) return game;
  const depth = game.mining.deepest + 1;
  return { ...game, mining: { ...game.mining, depth, deepest: depth } };
}

/** Moves the miner into a layer already reached. */
export function goToLayer(game: GameState, depth: number): GameState {
  if (depth < 0 || depth > game.mining.deepest) return game;
  return { ...game, mining: { ...game.mining, depth } };
}
