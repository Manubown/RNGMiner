import { compressToBase64, decompressFromBase64 } from "lz-string";
import type { GameState } from "./game";
import { SAVE_MIGRATIONS, SAVE_VERSION, type SavedGame } from "./saveMigrations";

/** A save read back: the game it holds and when it was saved, or why it was refused. */
export type LoadedSave =
  | {
      readonly ok: true;
      readonly game: GameState;
      /** When the save was written, as given to `serialise`; absent when it was given no time. */
      readonly savedAt?: number;
    }
  | { readonly ok: false; readonly message: string };

/**
 * What save text holds once decompressed, in every version. `check` is the
 * checksum of the game's JSON, after the time it was saved if it has one, so
 * damaged text is refused instead of loaded.
 */
interface SaveData {
  readonly version: unknown;
  readonly check: string;
  readonly savedAt?: unknown;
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

/** The text the checksum of a save is taken over. */
function checkedText(json: string, savedAt: number | undefined): string {
  return savedAt === undefined ? json : `${savedAt} ${json}`;
}

/**
 * The game as save text: the whole state, so every field of it is kept.
 * `savedAt` is when the save is written, in milliseconds since 1970 as the
 * interface's clock reads it; the core never reads the clock itself. The time
 * a reopened game was closed is counted from it.
 */
export function serialise(game: GameState, savedAt?: number): string {
  const json = JSON.stringify(game);
  const time = savedAt === undefined ? "" : `,"savedAt":${savedAt}`;
  return compressToBase64(
    `{"version":${SAVE_VERSION},"check":"${checksum(checkedText(json, savedAt))}"${time},"game":${json}}`,
  );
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
  if (typeof save?.game !== "object") return DAMAGED;
  const { savedAt } = save;
  if (savedAt !== undefined && typeof savedAt !== "number") return DAMAGED;
  if (save.check !== checksum(checkedText(JSON.stringify(save.game), savedAt))) return DAMAGED;

  const { version } = save;
  if (typeof version !== "number" || !Number.isInteger(version) || version < 1 || version > SAVE_VERSION) {
    return UNKNOWN_VERSION;
  }
  let game = save.game;
  for (const migrate of SAVE_MIGRATIONS.slice(version - 1)) game = migrate(game);
  const loaded = { ok: true, game: game as unknown as GameState } as const;
  return savedAt === undefined ? loaded : { ...loaded, savedAt };
}
