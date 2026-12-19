import { deserialise, serialise, type GameState } from "../core";

const SAVE_KEY = "rngminer.save";
/** Where a stored save this game cannot read is set aside, so the new game it starts does not overwrite it. */
const UNREADABLE_SAVE_KEY = "rngminer.unreadableSave";
/** How often a changed game is written to browser storage, in milliseconds. */
const AUTOSAVE_MS = 3000;

/** The game saved in this browser, or null when there is none it can read. */
export function loadStoredGame(): GameState | null {
  const text = localStorage.getItem(SAVE_KEY);
  if (text === null) return null;
  const loaded = deserialise(text);
  if (loaded.ok) return loaded.game;
  localStorage.setItem(UNREADABLE_SAVE_KEY, text);
  return null;
}

/**
 * Saves the running game in this browser whenever it has changed: every few
 * seconds, and at once when the page is hidden or closed.
 */
export function startAutosave(runningGame: () => GameState): void {
  let saved = runningGame();
  const save = () => {
    const game = runningGame();
    if (game === saved) return;
    localStorage.setItem(SAVE_KEY, serialise(game));
    saved = game;
  };
  setInterval(save, AUTOSAVE_MS);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") save();
  });
  window.addEventListener("pagehide", save);
}
