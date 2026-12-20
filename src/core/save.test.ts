import { compressToBase64, decompressFromBase64 } from "lz-string";
import { describe, expect, it } from "vitest";
import {
  advance,
  applyCommand,
  CONTENT,
  deserialise,
  newGame,
  selectActiveMission,
  selectCollectionLog,
  selectFactory,
  selectHeld,
  selectLastDig,
  selectLayers,
  selectMiningLevel,
  selectOdds,
  serialise,
  type Content,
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
    text: "N4IgbgpgTgzglgewHYgFwHYA0IDGALCHAazRACYAjHAVgAYA2WgExGwHMBDAWwjVCg5ImCLmgCMdACxkAHNXnVsAFzg8+IKBC4c4Q6GloBfbF12626pnDYxxtSdgA2HGEoBiulqhAqkAeU1WEAAzBABXIXUAKw4mCAAhCAglR15UMWVdALTJDNwEAAcC6Gy0AGZFEDgoZFLUMjzXDigASWFHcWwcZwBPABUOClSlcuxuCmg3BBh4DvrjEAgAD2KoOAgkHDSxe2w4gqU8Az2k4tcDBYJHL1AYuMTk1M6fLMDUajycQtW6vOrat4NbBNVrtZ7dDj9QbDUYgcaTaazNBkBauBBQHrqL5cArDCBeLAgNgIDiOADKSmaI1QtGwEUcCGI+LQAG0QhwcEp0ZiusglAJObYALoLAo1JSEFTISzWGBk3RbLEiLjSml0zbK1VkbACN4ORYFOA4NAATjKhlRWyQaVAugAausAO6kUxIcwgBbBDlcjHqbT4XQQWyoFn8QhwYqkL5FaAAdWqvGwYoQbE0MwuQpMsRt+RjUHjgPNoqpwdA0dWBbSZHNvMcqU5iCQABkUzKYF9IJobiA7gkkiltpl/IDeXm6mVsP9h2lCSC2gg5mJPr0BkNkuJCfCoFMZnA5pIZBbeUh+d7SyBXe7UKAEMFgtBmSHbV4QDA8HBgiNeRFqZJaUSSXJSkoGpE0TWMZ9SE0RwjVsb8T2RdhAIpKk0HoQxMxAa0lmpbV8hxPEvCMbAvU5bl1Fve8u1ZSDvEdBMAjiKAgi+H80EJYlSRQkDkRRTBaNzVY3CSFh4OpMQZCQrjgOpMpJAw7BsNw3kCOSR8jAtQwgA=",
    digs: 104,
    held: {
      copperOre: 1,
      tinOre: 51,
      ironOre: 21,
      amberFossil: 2,
      clayTablet: 3,
      jadeBeetle: 1,
      starIdol: 1,
    },
    mission: 8,
  },
  {
    version: 8,
    text: "N4IgbgpgTgzglgewHYgFwA4A0IDGALCHAazRAAYB2AFnQCMcBGCEbGAQ0gBMBBAFzQYUAbAFYqAZgBMDMrNnYA5mwC2zVKChsknBMrRUGIhgE4pxslhC84qtBojK2cbdDTiqAX2zLnzhXZBOOAUYAREybAAbNhheADFnTlI4KGQAeShmbAAzBABXbQDYtigASR1IgWxrJAy1EUsU9My3SWwcBAAHTug6/QpsWmQIOMi83jUhduiATwAVNlpIiH5UNpAAKzZOCAAhCBXlt28EZABZGJJUBi8QCAAPHqg4CCQcNUMIwIhO3jw0L47H4QWIA7BscYIAAiwQACqkFJkYKFUF9orEEtoANI/Va8KB5CC3AiRJLqEDFMoVKpWZx9VBCRqpWotVBUETtLpPelGQbDUbjSbTNjzRbLVbrLY7faHNTiE7nS4CW6xBBQGYBDrKTriiBk4yKBBsSIAZV4JVWXwKkQQxD1aAA2iBsmwcLw1RrOUh8a7eKFwZCYf4ALq3TqpCZuxAoclBEIm5zvTW6ZTIMEgApa1Mxr6aVkybA/OA4ATGDwq95INSgZwANReAHdSC63R6QLcW+71QFHPhnCDHfYcHAeqQOt1oAB1FJZEDhhCIkEohiSWQeYPebbV3BcqcztCSMthi0o0Djp7T1mH24dSLLKPIAAyC4CQRgHUgmTJoEp5QQlWuao6SvbAmhZOVOQnKB6SoPkqwFCYBC+HBZgWJYVlabApT2A5eCODADRAVNFRgK4GHEG4b2QH03VPIjfCQfxyQQbJsmge1UAdGsyVpJAAAkIUqTkCgldYFCNU1zSgVYGi8bjSBgPA4GyfhhO9fRYJAcTjTNC0wjIddsCre5VgYTltV1MlxA7X022Y1j2LJLiQDgHiGxnDIdigFgdxEtABi0iTdOkg9PEweTUB3KC4gOJI1NMyxtMkvTUHEChDJAYyJXMnUVg4gzbghd1HGsZA6NoPI4EiVYHVDcsgA",
    digs: 150,
    held: { copperOre: 51, tinOre: 68, ironOre: 45, boneFlute: 6, clayTablet: 2, jadeBeetle: 3, starIdol: 1, moonMask: 1 },
    mission: 10,
    savedAt: 1_765_432_100_000,
  },
  {
    version: 9,
    text: "N4IgbgpgTgzglgewHYgFwE4A0IDGALCHAazRAGYATCgIwDMBDagRhGxnsgoEEAXNJgOwA2IQAZxEidgDm9ALYQ0oKPSQUEctGQAc6IYMEBWIdh5wFSkFAhz6cNdDSiAvtjn370yxTjSY/AW1sABt6GB4AMXsKUhwEAAd46AB5a1YQWgQAVzVLMyRUxVRDINwEpKhCtH1seWpoCIQYeGC0ABZsOChkKtQ2sjYeeigASXVW1AAmNwRkAFkwkinsamQICOCsniKBkAAregoIACEICB5gouncUIBPABVGS75UMlcQCAAPCrgIJBwioJSkd4jw8E5sEcIElwhCQPQtggACK+AAK3Wk1macNC4SiagA0tCXjwoFkIO8CMEYqhQPlekxsHFEik0qhtIZanJ6lBGs04BMOiAuj02QJruFhmMEBNrnJZkgFjAltdVkh1pttlpsAcjqdzpc0NccHdHtRnlp3uEEFBbpY4nJ4s8IDSmIyQNIEPRggBlIZQF6ibA5YIIYgutAAbQy9BwPBtdqZyFJsZ4/lqiJRXkGEHkAFEkNJ7IoALrveLdbZxxAoWkgHx+H32AH2jTy2tBkA5B3t/jYFRs93QuA4NDaITOK0A9WWewANV+AHdSAw4wmQO9V/HbZZbPhi/5UJHlIQ4ElYuVoAB1LqKbAVhCYiDY1CdsyOKauE84M9FED5VFQi1e8MSxQ831+KB+GcEs3EOIpQGZCobzZIROX/exAPoLUpnQd4vh+P4WwwIVrRUaQIAAVXiTF4MPSMy3vYY01bFkoBQwEIKQLCcKYPCk2CS5q2QAAZR9vDgGA4kgawaTpewGSTNjemuOoGiaFptWFboCkHd1JVGcZ+CFeV5kWdp3TVDUtiKNosH2eD9QuIoBE7E16AeJ5zn4Jg3neOIkBTOND1AdwkE8SwEFoWhoAjI9QDgGkMKQAAJBFWiTHIXkmIVPW9P1mPafiEqSmA8DgWg+EywL2lKPLfX9F4mEMQwYOwdVPiapNHWdGk3mwLd1zrKKYtkqMSovNiIjOGJquy916oKgM0EMfqJtQEBF1vVIjiguafJkL0GsK1AhDaNqQA6rqyh6844ta94EXjWwzGQEKQGoLIBReaMnuRXwQDLScgA=",
    digs: 178,
    held: {
      copperOre: 85,
      tinOre: 1,
      ironOre: 72,
      amberFossil: 4,
      boneFlute: 3,
      clayTablet: 3,
      jadeBeetle: 2,
      starIdol: 2,
      moonMask: 2,
    },
    mission: 12,
    savedAt: 1_766_000_000_000,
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

  it.each(SAVES_FROM_EVERY_VERSION.filter(({ version }) => version >= 7 && version < 9))(
    "loads a version $version save, from before the Factory level, with the level its Parts made earn and every machine at tier 1",
    (save) => {
      const factory = selectFactory(load(save.text))!;
      expect(factory.partsMade).toBeGreaterThan(0);
      // A new game whose Factory makes as many Copper Wire, the only Part those versions had.
      const content: Content = {
        ...CONTENT,
        storyChain: [
          { goal: { kind: "dig", count: 0 }, reward: { finds: { copperOre: 1000 } }, unlocks: ["factory"] },
          { goal: { kind: "dig", count: 1000 }, reward: { finds: {} } },
        ],
        recipes: { wire: { part: "copperWire", inputs: { copperOre: 1 }, ms: 100 } },
      };
      let made = newGame(1);
      for (const command of [
        { type: "showScene", track: "mining" },
        { type: "assignRecipe", machine: 0, recipe: "wire" },
        { type: "showScene", track: "factory" },
      ] as const) {
        made = applyCommand(made, command, content);
      }
      made = advance(made, factory.partsMade * 100, content);

      expect(factory.level).toEqual(selectFactory(made, content)!.level);
      expect(factory.machines.map(({ tier }) => tier)).toEqual(factory.machines.map(() => 1));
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
