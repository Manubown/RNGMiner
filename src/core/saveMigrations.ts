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
  // 2 → 3: Mining experience and depth layers. Each Dig made so far earns the
  // 1 experience a Dig earns in version 3, and the miner is in the first
  // layer, the only one reached.
  (game) => {
    const mining = game.mining as SavedGame;
    return { ...game, mining: { ...mining, experience: mining.digs, depth: 0, deepest: 0 } };
  },
  // 3 → 4: bad-luck protection. An older game counts the Digs towards every
  // tier's ceiling from 0, as in a new game.
  (game) => ({ ...game, protection: { digsSince: { common: 0, uncommon: 0, rare: 0, epic: 0 } } }),
  // 4 → 5: Time and the Factory. An older game carries no time over, has the
  // Mining Scene in view and holds no Parts; its Factory has made nothing and
  // has one machine slot without a recipe.
  (game) => ({
    ...game,
    time: { remainder: 0 },
    scene: { inView: "mining" },
    factory: { machines: [{ recipe: null, progress: 0 }], made: {} },
    parts: {},
  }),
  // 5 → 6: the Collection Log. Every Find an older game holds is discovered;
  // which Dig discovered it is unknown, so none is named.
  (game) => ({
    ...game,
    collectionLog: { discovered: Object.fromEntries(Object.keys(game.held as SavedGame).map((find) => [find, null])) },
  }),
  // 6 → 7: Contracts. No Track of an older game has offered one yet, and its
  // count of each Find Digs have yielded starts from 0: a goal only counts the
  // Finds yielded once it is set.
  (game) => ({ ...game, mining: { ...(game.mining as SavedGame), found: {} }, contracts: {} }),
  // 7 → 8: Automations and storage caps. An older game has built none, so
  // auto-dig has done no work on a Dig, and every Find it dug was kept.
  (game) => ({
    ...game,
    mining: { ...(game.mining as SavedGame), autoDigProgress: 0, lastFindKept: true },
    automations: { built: [] },
  }),
  // 8 → 9: the Factory level, machine tiers and Part storage upgrades. Each
  // Part an older game made was a Copper Wire, which earns 1 Factory experience
  // in version 9; each of its machines is at tier 1, and it has built no
  // storage upgrade.
  (game) => {
    const factory = game.factory as SavedGame;
    const made = factory.made as Readonly<Record<string, number>>;
    return {
      ...game,
      factory: {
        ...factory,
        machines: (factory.machines as readonly SavedGame[]).map((machine) => ({ ...machine, tier: 1 })),
        experience: made.copperWire ?? 0,
        storageUpgrades: [],
      },
    };
  },
];

export const SAVE_VERSION = SAVE_MIGRATIONS.length + 1;
