import type { GameState } from "../core";

/**
 * The picture of one Track at work. A Scene reads the game through core
 * selectors and draws it; it never changes the game. What it keeps between
 * frames is only what an animation needs.
 */
export interface Scene {
  /** Draws one frame on a canvas `width` by `height` CSS pixels; `now` is in milliseconds. */
  draw(ctx: CanvasRenderingContext2D, game: GameState, width: number, height: number, now: number): void;
}
