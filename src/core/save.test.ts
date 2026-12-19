import { compressToBase64, decompressFromBase64 } from "lz-string";
import { describe, expect, it } from "vitest";
import {
  advance,
  applyCommand,
  deserialise,
  newGame,
  selectActiveMission,
  selectCollectionLog,
  selectHeld,
  selectLastDig,
  selectLayers,
  selectMiningLevel,
  selectOdds,
  serialise,
  type FindId,
  type GameState,
  type LoadedSave,
} from ".";

/**
 * A save written by every save version so far, what it held, which Story
 * Mission was active in it and when it was saved, if it holds that. Raising
 * the save version adds one written by the new version, so each later change
 * has to keep all of them loading.
 */
const SAVES_FROM_EVERY_VERSION: readonly {
  readonly version: number;
  readonly text: string;
  readonly digs: number;
  readonly held: Partial<Record<FindId, number>>;
  readonly mission: number;
  readonly savedAt?: number;
}[] = [
  {
    version: 1,
    text: "N4IgbgpgTgzglgewHYgFwEYA0IDGALCHAazRABMAWCsnAMwGYBOEbAcwEMBbCNUKdpGQSc0AJgoAOdIwAMAVnQVsnOElWte5OKxhoKM7ABt2MAC4AxVWVKnVAeSg8AvtgKHrqULaQOeGLLgIAA5B0L5o0thwUMjhqADs2FwARtDmCDDwhmj0TnlAA===",
    digs: 40,
    held: { copperOre: 19, tinOre: 11, ironOre: 7, amberFossil: 3 },
    mission: 1,
  },
  {
    version: 2,
    text: "N4IgbgpgTgzglgewHYgFwCYA0IDGALCHAazRABMyAOAVgEMIA2CEbAc1oFtnVQpakyCDmnTUAjAE4A7AwYBmSnOwc4SVazSgycVjDQMADNgA2tGABcAYqrKk4UZAHkozAL7YCx2zxD2nLtDEpbBwEAAcw6GdudAAWbHNVaLQ5LBBOACNoSwQYeGMRdxALBCgAT01cITDjCHMIbyUQVgRaYwBlc1ooczRYymwAVyRjBGIGtABtAF1XOaA",
    digs: 60,
    held: { copperOre: 24, tinOre: 32, ironOre: 17, amberFossil: 2 },
    mission: 4,
  },
  {
    version: 3,
    text: "N4IgbgpgTgzglgewHYgFwGYA0IDGALCHAazRACYBOAEwEYqAOAVgDYRsBzAQwFsI1QonJFQTc0NdPXQUA7BQAszAAzZucJOvb8QVOOxhpGKkABtOMAC4AxdVVIX1AeSh9sEAB4AHaHAhIcfKhG2FQQnhZ44iEQYRCW4gC+2AQmdqigDkjOgTTy2DgInt5Q2WiU2HBQyKWoFNg8AEbQVggw8CZoWCBQAK5IEAAqnA0mEBZl2KOcVDU02JacUACSIh2ocyDtkCUuifMWCFAAntoF3J6jFhBpZBwInCYAyhaL46jGfSYIxNdoANoAXQSwKAA===",
    digs: 50,
    held: {
      copperOre: 29,
      tinOre: 14,
      leadOre: 1,
      ironOre: 9,
      silverOre: 1,
      amberFossil: 3,
      runeTablet: 2,
      starIdol: 1,
    },
    mission: 3,
  },
  {
    version: 4,
    text: "N4IgbgpgTgzglgewHYgFwBYA0IDGALCHAazRAEMyAmARgAYATATgCMRsBzMgWwjVCjJJ6CLmgAc1AGy0xAZlmTq2LnCSr2fEPTjsYadAFZsAGzIwALgDFV9UjgQAHB9ADyUXtggAPZ1DgQkHF4MIy0IB3M8NFpseghwiAtogF9sAmNbVFBzVTdg6lD7J1d3NEpQuChkPLQ6bBxTAE8AFTJmYwhzWuxuZmhLBBh4YzRZbAArMjiAIXjzDtrUkAsEKEbNey4HDvMITMoOBDJjAGVzMigu1BiQAFckYwRiPbQAbQBdJYcq3Zwc5E02l0J1UQQ2Ii4AOu2Hum0hKFQYxAAlKqGoSPCcBw+gMyTxySAA=",
    digs: 45,
    held: { copperOre: 25, tinOre: 15, ironOre: 10, amberFossil: 3, clayTablet: 1, jadeBeetle: 1 },
    mission: 3,
  },
  {
    version: 5,
    text: "N4IgbgpgTgzglgewHYgFwFYA0IDGALCHAazRAA4IAmAMwgBMAGAQxGwHMmBbCNUKJpHQSc0lMgGYAjAE5KAdgAsDStgAucbrxBQInJnEHQ06BgF9snAwbZa6cNjDTTx2ADZMYqgGIG6pHAgADoHQAPI6rCAQAB4hUHAQSDg8qM7YdBCBqnhoDOkQmRCeueYgBK5+qKDqSOEp4li4QXF1xmTYcFDIraiUCtg47gCeACpMAEauEKpoLiBc49BeCDDwrqLY48gQXq4ArqopkqWeCFBDWgGcgVOHlY1sCEyuAMqqTFAzqHkge0iuCGI9DQAG0QNQmDhVGcLgBdUqBLqHKGIFBVEB2BwvAzJS7CTjIXLYP5XAlo9raD4pCmZOA4JziUwnZJIFKgAwANQSAHdSBCoTCQKV+dDzlo9PgDEVQXxCHAQv5mtAAOqdHjYREINg6VaiJRmWEWJgZXhMjUfVSOKpM0xAA===",
    digs: 93,
    held: { copperOre: 58, tinOre: 35, ironOre: 24, amberFossil: 2, boneFlute: 1, clayTablet: 3 },
    mission: 6,
  },
  {
    version: 6,
    text: "N4IgbgpgTgzglgewHYgFwDYA0IDGALCHAazRADMIAGdHAZhwCYRsBzAQwFsI1Qo2kAJgg5oAHAEZ0lUbQAs6WtgAucLjxBQIHNnEHQ0cgL7YOu3S3UC4LGGlkBWbABs2MJQDFdA0jgQAHP2gAeU1mEAgAD0CoOAgkHG5UB2wBCD8lPDRKFIg0iDcs4xACJ29UUBUkEMTJbBwXAE8AFTYAIycIJTQGbAArNlSAIVylDu66/2jq7uyQOChkadRxHpBOVuh3BBh4JzRxbDc2KABJIT3lkwRkAFlXEmWitwQoBvVfDj8OpQgy1ZYEGwnABlJTHLqoWYAVyQTgQxF+aAA2gBdIp+BY/HAqZCWawwYG6BLvYQcXGQ7Awj5klCXDTHRKKcJ+OA4AyGJ4JJCJUC6ABqsQA7qRTEhzCAimQ2NiXm9yiBtPhdPlkbxCHBAmgkFCnE5sBiECxNDtCiiTAMeRz9eDbOUir5dYQcUgADKGvEwXyQTRlCq6JYHXCNFrtTrjED9IYjMZJCYBYKhVDa3XYeaLRMAdmw6022123VWR1O5zsgbJt3udgYHI5QA",
    digs: 45,
    held: {
      copperOre: 20,
      tinOre: 16,
      ironOre: 12,
      amberFossil: 1,
      clayTablet: 2,
      jadeBeetle: 2,
      starIdol: 1,
      moonMask: 1,
    },
    mission: 3,
  },
  {
    version: 7,
    text: "N4IgbgpgTgzglgewHYgFwHYA0IDGALCHAazRHQGYAGcgRhwA56RsYBDSAEwEEAXNG9ADYArABZyAJhqUZM7AHNWAWwhpQUVkg4IlaUQE5B5dOmH0J2HnBVqQUCEtZwt0NOVEBfbEufP5tjjh5GDR6SmwAG1YYHgAxZw5SHAQABxToAHl7ZhAIAA90qDgIJBxVVDDsDggUnjw0cJBqmogYhuxWAFceBAARIIAFKAR5exgQ1EaomPitAGkavlQeKE6ILxACCMTUUBjWKABJbQj+S2cs8slsOGGkS/5BbGS0zOzUM2wAI2QIWIjuldnlEAJ4AFVYXwiECWEg2MQQUBBtmSShS0J4EB2WBA8gQrAiAGUeAclo1OkgIghiFi0ABtEAAM1YOB6SJyXR6/X8AF0NilhpjWYgULsmkEYITnGUUTolMh2iAKaj5aKaNgNO8JBZcik4Dg0Oh9B54WUkOVQM4AGrFADupGZrMRyI2jrZyLFjnwzla9PUhDg6SSqUKAHVbqpsAKRmMJjQJDIPDzvKxqrLXlBw+9BCao6SJqAXmGI2gc88EBFocLkAAZEYBOAwZKQew7PYko4nM4gKz3LU3O4PVDkcsZoeib6/f6A/iNHCgiFQmFuOEbTk6VhWZAFkBfTpwCJLOl8k1AA",
    digs: 80,
    held: { copperOre: 58, tinOre: 32, ironOre: 16, boneFlute: 3, clayTablet: 2, starIdol: 1 },
    mission: 8,
    savedAt: 1_765_432_100_000,
  },
];

/** The game after `digs` more Digs. */
function dig(game: GameState, digs: number): GameState {
  for (let i = 0; i < digs; i++) game = applyCommand(game, { type: "dig" });
  return game;
}

/** The Find of each of the next `digs` Digs. */
function findsOfDigs(game: GameState, digs: number): FindId[] {
  const finds: FindId[] = [];
  for (let i = 0; i < digs; i++) {
    game = applyCommand(game, { type: "dig" });
    finds.push(selectLastDig(game)!.find);
  }
  return finds;
}

/** The data a save text is written from: the format every exported save is in. */
function unpack(text: string): Record<string, unknown> {
  return JSON.parse(decompressFromBase64(text));
}

/** Save text written from the given data. */
function pack(save: Record<string, unknown>): string {
  return compressToBase64(JSON.stringify(save));
}

/** Checks that a save was refused with a short, one-line message, and holds no game. */
function expectRefused(loaded: LoadedSave): void {
  expect(loaded).toEqual({ ok: false, message: expect.any(String) });
  const { message } = loaded as { message: string };
  expect(message.length).toBeGreaterThan(0);
  expect(message.length).toBeLessThanOrEqual(60);
  expect(message).not.toContain("\n");
}

/** Checks that `value` has every field `template` has, each of the same kind, all the way down. */
function expectShapeOf(template: unknown, value: unknown, path: string): void {
  if (template === null) return;
  if (typeof template !== "object") {
    expect(typeof value, path).toBe(typeof template);
    return;
  }
  expect(value, path).toBeTypeOf("object");
  expect(Array.isArray(value), path).toBe(Array.isArray(template));
  if (Array.isArray(template)) return;
  for (const [key, field] of Object.entries(template)) {
    expect(value, path).toHaveProperty([key]);
    expectShapeOf(field, (value as Record<string, unknown>)[key], `${path}.${key}`);
  }
}

/** The game a save text holds, failing the test when it is refused. */
function load(text: string): GameState {
  const loaded = deserialise(text);
  if (!loaded.ok) throw new Error(`The save was refused: ${loaded.message}`);
  return loaded.game;
}

describe("save", () => {
  it("survives serialise and deserialise unchanged", () => {
    const games = [newGame(11), dig(newGame(11), 1), dig(newGame(12), 250), advance(dig(newGame(12), 250), 1234)];
    for (const game of games) {
      const text = serialise(game);

      expect(typeof text).toBe("string");
      expect(deserialise(text)).toEqual({ ok: true, game });
    }
  });

  it("resumes with the same next Finds as a game that was never closed", () => {
    const played = dig(newGame(77), 40);

    const reopened = load(serialise(played));

    expect(findsOfDigs(reopened, 300)).toEqual(findsOfDigs(played, 300));
    expect(selectHeld(dig(reopened, 300))).toEqual(selectHeld(dig(played, 300)));
  });

  it("imports export text that picked up spaces and line breaks on the way", () => {
    const game = dig(newGame(21), 25);
    const text = serialise(game);
    const pasted = `  ${text.slice(0, 40)}\n${text.slice(40, 80)}\r\n ${text.slice(80)}\n\t`;

    expect(deserialise(pasted)).toEqual({ ok: true, game });
  });

  it("carries a version number", () => {
    const { version } = unpack(serialise(dig(newGame(3), 5)));

    expect(Number.isInteger(version)).toBe(true);
    expect(version).toBeGreaterThanOrEqual(1);
  });

  it("refuses a save from an unknown version with a short message", () => {
    const { version, ...rest } = unpack(serialise(dig(newGame(5), 10)));

    for (const unknown of [(version as number) + 1, 9999, 0, -1, 1.5, String(version), null]) {
      expectRefused(deserialise(pack({ ...rest, version: unknown })));
    }
    expectRefused(deserialise(pack(rest)));
  });

  it.each(SAVES_FROM_EVERY_VERSION)("loads a version $version save into a game that plays on", (save) => {
    const game = load(save.text);

    expectShapeOf(newGame(1), game, "game");
    expect(selectLastDig(game)?.number).toBe(save.digs);
    expect(Object.fromEntries(selectHeld(game).map(({ find, count }) => [find, count]))).toEqual(save.held);
    expect(selectActiveMission(game)?.number).toBe(save.mission);
    expect(selectLastDig(dig(game, 1))?.number).toBe(save.digs + 1);
    const loaded = deserialise(save.text);
    expect(loaded.ok && loaded.savedAt).toBe(save.savedAt);
  });

  it.each(SAVES_FROM_EVERY_VERSION.filter(({ version }) => version < 3))(
    "loads a version $version save, from before Mining levels and layers, with its Digs as Mining experience, in the first layer",
    (save) => {
      const game = load(save.text);

      expect(selectMiningLevel(game)).toEqual(selectMiningLevel(dig(newGame(1), save.digs)));
      expect(selectLayers(game).map(({ reached, current }) => ({ reached, current }))).toEqual(
        selectLayers(newGame(1)).map(({ reached, current }) => ({ reached, current })),
      );
    },
  );

  it.each(SAVES_FROM_EVERY_VERSION.filter(({ version }) => version < 4))(
    "loads a version $version save, from before bad-luck protection, with every count towards a ceiling at 0",
    (save) => {
      const game = load(save.text);

      expect(selectOdds(game).map(({ digsSince }) => digsSince)).toEqual(selectOdds(newGame(1)).map(() => 0));
    },
  );

  it.each(SAVES_FROM_EVERY_VERSION.filter(({ version }) => version < 6))(
    "loads a version $version save, from before the Collection Log, with every Find it holds discovered by no Dig",
    (save) => {
      const game = load(save.text);
      const log = selectCollectionLog(game);

      expect(log.entries.flatMap((entry) => (entry.discovered ? [entry.find] : [])).sort()).toEqual(
        Object.keys(save.held).sort(),
      );
      expect(selectLastDig(game)?.firstDiscovery).toBe(false);
    },
  );

  it("refuses text that is not a save with a short message", () => {
    for (const text of ["", "   ", "hello", "{}", JSON.stringify({ version: 1 }), pack({ version: 1 })]) {
      expectRefused(deserialise(text));
    }
  });

  it("refuses a save that was cut short, unless it still reads as the same game", () => {
    const game = dig(newGame(8), 30);
    const text = serialise(game);

    for (let length = 1; length < text.length; length++) {
      const loaded = deserialise(text.slice(0, length));

      if (loaded.ok) expect(loaded.game).toEqual(game);
      else expectRefused(loaded);
    }
  });

  it("refuses a save with any one character changed, unless it still reads as the same game", () => {
    const base64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    const game = dig(newGame(9), 60);
    const text = serialise(game);

    for (let i = 0; i < text.length; i++) {
      for (const shift of [1, 32]) {
        const changed = base64[(base64.indexOf(text[i]!) + shift) % base64.length]!;
        const loaded = deserialise(text.slice(0, i) + changed + text.slice(i + 1));

        if (loaded.ok) expect(loaded.game).toEqual(game);
        else expectRefused(loaded);
      }
    }
  });
});
