import { compressToBase64, decompressFromBase64 } from "lz-string";
import { describe, expect, it } from "vitest";
import {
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
 * A save written by every save version so far, what it held and which Story
 * Mission was active in it. Raising the save version adds one written by the
 * new version, so each later change has to keep all of them loading.
 */
const SAVES_FROM_EVERY_VERSION = [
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
    text: "N4IgbgpgTgzglgewHYgFwFYA0IDGALCHAazRAgEYBDABgGYBOaykbAc0oFsI1QpKkAJgg5oAHOQBs1UbQAsE2tg5wkK1jxAC4rGGllYQAG0owALgDEVA0jgQAHO9ADyUbtggAPR1DgQkOblR9bAEIO1M8NGoQiDCIMyiAX2wCQ2tUUFMVF0DJbBxjAE8AFUoAI0MIUzQAJmwAK0pQgCFY00ra/PtvHNrokDgoZF7UcjqQTjLocwQYeEM0cmwzSigASSEF0aUEZABZExJR5JAzBChCjVsOO0rTCHTx1gRKQwBlU1Xq1H6AVyRDAhiA80ABtAC6JzsQ3uOCyyA0Wh0bxUASuwg4CJ+2H+10xKG2ID4rjQijIdjgOFJiROtkMlThiCQABkEOoMpo4DBbJBXOlMtkSYSCpQSuU7p0QI0Wm0OkEug5nEKkL96dhBsMhQB2bCTaazea1cYrdabPRLECY/aHPQ1Gk0oA===",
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
    for (const game of [newGame(11), dig(newGame(11), 1), dig(newGame(12), 250)]) {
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

  it.each(SAVES_FROM_EVERY_VERSION.filter(({ version }) => version < 5))(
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
