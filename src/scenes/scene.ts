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

/**
 * A Scene's fixed world of `worldWidth` by `worldHeight` units, scaled to fit a
 * canvas `width` by `height` CSS pixels. Whatever space is left above and below
 * the world is split so the space above takes `topShare` of it; `left`, `top`,
 * `right` and `bottom` are how far the canvas reaches, in world units.
 */
export interface WorldFit {
  readonly scale: number;
  readonly offsetX: number;
  readonly offsetY: number;
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

export function fitWorld(
  width: number,
  height: number,
  worldWidth: number,
  worldHeight: number,
  topShare: number,
): WorldFit {
  const scale = Math.min(width / worldWidth, height / worldHeight);
  const offsetX = (width - worldWidth * scale) / 2;
  const offsetY = (height - worldHeight * scale) * topShare;
  return {
    scale,
    offsetX,
    offsetY,
    left: -offsetX / scale,
    top: -offsetY / scale,
    right: (width - offsetX) / scale,
    bottom: (height - offsetY) / scale,
  };
}
