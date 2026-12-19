/** A game as an older save holds it: plain data in that version's shape. */
export type SavedGame = Readonly<Record<string, unknown>>;

/**
 * The migrations, in order: the first turns a version 1 game into version 2,
 * and so on. The current save version is one more than their number.
 *
 * Changing what the game state holds means appending a migration here and a
 * save from the version before to the older-save test. A migration writes its
 * values out: a `new…State()` call would change under it later.
 */
export const SAVE_MIGRATIONS: readonly ((game: SavedGame) => SavedGame)[] = [
  // Version 2 adds Mining experience and depth layers: each Dig made so far
  // earns the 1 experience a Dig earns in version 2, and the miner is in the
  // first layer, the only one reached.
  (game) => {
    const mining = game.mining as SavedGame;
    return { ...game, mining: { ...mining, experience: mining.digs, depth: 0, deepest: 0 } };
  },
];

export const SAVE_VERSION = SAVE_MIGRATIONS.length + 1;
