import { compressToBase64, decompressFromBase64 } from "lz-string";
import type { GameState } from "./game";
import { SAVE_MIGRATIONS, SAVE_VERSION, type SavedGame } from "./saveMigrations";

/** A save read back: the game it holds, or why it was refused. */
export type LoadedSave =
  | { readonly ok: true; readonly game: GameState }
  | { readonly ok: false; readonly message: string };

/**
 * What save text holds once decompressed, in every version. `check` is the
 * checksum of the game's JSON, so damaged text is refused instead of loaded.
 */
interface SaveData {
  readonly version: unknown;
  readonly check: string;
  readonly game: SavedGame;
}

const DAMAGED: LoadedSave = { ok: false, message: "That save is damaged." };
const UNKNOWN_VERSION: LoadedSave = { ok: false, message: "That save is from an unknown version." };

/** FNV-1a over the text's UTF-16 code units, as eight hex digits. */
function checksum(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return (hash >>> 0).toString(16).padStart(8, "0");
}

/** The game as save text: the whole state, so every field of it is kept. */
export function serialise(game: GameState): string {
  const json = JSON.stringify(game);
  return compressToBase64(`{"version":${SAVE_VERSION},"check":"${checksum(json)}","game":${json}}`);
}

/**
 * The game a save text holds, brought up to the current version. Whitespace
 * is ignored, since pasted text picks it up and save text never has any.
 */
export function deserialise(text: string): LoadedSave {
  let save: Partial<SaveData> | null;
  try {
    save = JSON.parse(decompressFromBase64(text.replace(/\s/g, "")));
  } catch {
    return DAMAGED;
  }
  if (typeof save?.game !== "object" || save.check !== checksum(JSON.stringify(save.game))) return DAMAGED;

  const { version } = save;
  if (typeof version !== "number" || !Number.isInteger(version) || version < 1 || version > SAVE_VERSION) {
    return UNKNOWN_VERSION;
  }
  let game = save.game;
  for (const migrate of SAVE_MIGRATIONS.slice(version - 1)) game = migrate(game);
  return { ok: true, game: game as unknown as GameState };
}
