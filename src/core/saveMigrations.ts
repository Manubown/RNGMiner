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
  // 1 → 2: Story Missions. An older game has completed none, unlocked nothing,
  // and the first goal counts from zero, as in a new game.
  (game) => ({ ...game, story: { completed: 0, goalStart: 0, unlocked: [] } }),
  // 2 → 3: Time and the Factory. An older game carries no time over, has the
  // Mining Scene in view and holds no Parts; its Factory has made nothing and
  // has one machine slot without a recipe.
  (game) => ({
    ...game,
    time: { remainder: 0 },
    scene: { inView: "mining" },
    factory: { machines: [{ recipe: null, progress: 0 }], made: {} },
    parts: {},
  }),
];

export const SAVE_VERSION = SAVE_MIGRATIONS.length + 1;
