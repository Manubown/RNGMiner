import { TRACKS, type TrackId } from "./content/tracks";
import type { GameState } from "./game";

export interface SceneState {
  /** The Track whose Scene is the one in view. */
  readonly inView: TrackId;
}

export function newSceneState(): SceneState {
  return { inView: "mining" };
}

/** Whether a Track exists for the player: from the start, or once a Story Mission has unlocked it. */
export function trackUnlocked(game: GameState, track: TrackId): boolean {
  const { system } = TRACKS[track];
  return system === null || game.story.unlocked.includes(system);
}

/** The game with a Track's Scene in view. A Track that does not exist yet has no Scene to show. */
export function showScene(game: GameState, track: TrackId): GameState {
  if (!trackUnlocked(game, track) || game.scene.inView === track) return game;
  return { ...game, scene: { inView: track } };
}
