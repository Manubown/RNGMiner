import { describe, expect, it } from "vitest";
import {
  advance,
  applyCommand,
  CONTENT,
  newGame,
  selectActiveMission,
  selectContracts,
  selectFactory,
  selectHeld,
  selectLastDig,
  selectMiningLevel,
  selectOdds,
  selectScenes,
  type Command,
  type Content,
  type FindId,
  type GameState,
  type TrackId,
} from ".";

/** Contract pools the tests state, so the shipped ones can be tuned freely. */
const POOLS: Content["contracts"] = {
  mining: {
    dig: { goal: { kind: "dig", count: 3 }, perLevel: 2, maxCount: 9, reward: { finds: { tinOre: 5 } } },
    wire: {
      goal: { kind: "make", part: "copperWire", count: 1 },
      perLevel: 0,
      maxCount: 1,
      reward: { finds: { ironOre: 2 } },
    },
    longDig: { goal: { kind: "dig", count: 10 }, perLevel: 0, maxCount: 10, reward: { finds: { copperOre: 1 } } },
  },
  factory: {
    wire: {
      goal: { kind: "make", part: "copperWire", count: 2 },
      perLevel: 1,
      maxCount: 5,
      reward: { finds: { copperOre: 4 } },
    },
    dig: { goal: { kind: "dig", count: 4 }, perLevel: 0, maxCount: 4, reward: { finds: { ironOre: 1 } } },
  },
};

/**
 * The shipped content with the test's Contract pools and a Story chain whose
 * first Mission is complete from the start, so the first command unlocks
 * `systems`; the Mission after it is never complete.
 */
function unlocking(...systems: string[]): Content {
  return {
    ...CONTENT,
    contracts: POOLS,
    storyChain: [
      { goal: { kind: "dig", count: 0 }, reward: { finds: {} }, unlocks: systems },
      { goal: { kind: "dig", count: 1_000_000 }, reward: { finds: {} } },
    ],
  };
}

/** The Contracts a Track offers now. */
function offeredBy(game: GameState, track: TrackId, content: Content) {
  return selectContracts(game, content).find((each) => each.track === track)?.contracts ?? [];
}

function heldOf(game: GameState, find: FindId): number {
  return selectHeld(game).find((held) => held.find === find)?.count ?? 0;
}

const DIG: Command = { type: "dig" };

/** The game after each command in turn. */
function play(game: GameState, content: Content, ...commands: Command[]): GameState {
  for (const command of commands) game = applyCommand(game, command, content);
  return game;
}

const SHOW_MINING: Command = { type: "showScene", track: "mining" };

/** The longest line of text, in characters, that fits a Mission card on a phone held upright. */
const MAX_LINE = 28;

/** Every Track, in the order they unlock. */
const TRACK_IDS = Object.keys(CONTENT.contracts) as TrackId[];

describe("Contracts", () => {
  it("are offered by no Track until a Story Mission unlocks them, then by each unlocked Track from its own pool", () => {
    const content: Content = {
      ...CONTENT,
      storyChain: [
        { goal: { kind: "dig", count: 0 }, reward: { finds: {} }, unlocks: ["factory"] },
        { goal: { kind: "dig", count: 3 }, reward: { finds: {} }, unlocks: ["contracts"] },
        { goal: { kind: "dig", count: 1_000_000 }, reward: { finds: {} } },
      ],
    };
    let game = play(newGame(1), content, SHOW_MINING);
    for (let dig = 0; dig < 3; dig++) {
      expect(selectContracts(game, content)).toEqual([]);
      game = applyCommand(game, { type: "dig" }, content);
    }

    const offered = selectContracts(game, content);

    expect(offered.map(({ track }) => track)).toEqual(["mining", "factory"]);
    for (const { track, contracts } of offered) {
      expect(contracts).toHaveLength(2);
      for (const contract of contracts) {
        expect(Object.keys(content.contracts[track])).toContain(contract.id);
        expect(contract.progress).toBe(0);
      }
    }
  });

  it("are offered only by the Tracks that are unlocked", () => {
    const content: Content = {
      ...CONTENT,
      storyChain: [
        { goal: { kind: "dig", count: 0 }, reward: { finds: {} }, unlocks: ["contracts"] },
        { goal: { kind: "dig", count: 2 }, reward: { finds: {} }, unlocks: ["factory"] },
        { goal: { kind: "dig", count: 1_000_000 }, reward: { finds: {} } },
      ],
    };
    const tracksOffering = (game: GameState) => selectContracts(game, content).map(({ track }) => track);

    let game = play(newGame(2), content, SHOW_MINING, { type: "dig" });
    expect(tracksOffering(game)).toEqual(["mining"]);

    game = play(game, content, { type: "dig" });
    expect(tracksOffering(game)).toEqual(["mining", "factory"]);
  });

  it("asks for what another Track supplies only once that Track is unlocked", () => {
    const content: Content = {
      ...unlocking(),
      storyChain: [
        { goal: { kind: "dig", count: 0 }, reward: { finds: {} }, unlocks: ["contracts"] },
        { goal: { kind: "dig", count: 12 }, reward: { finds: {} }, unlocks: ["factory"] },
        { goal: { kind: "dig", count: 1_000_000 }, reward: { finds: {} } },
      ],
    };
    const miningOffers = (game: GameState) => offeredBy(game, "mining", content).map(({ id }) => id);
    let game = play(newGame(7), content, SHOW_MINING);

    for (let dig = 0; dig < 12; dig++) {
      expect(selectScenes(game).map(({ track }) => track)).toEqual(["mining"]);
      expect(miningOffers(game)).toHaveLength(2);
      expect(miningOffers(game)).not.toContain("wire");
      game = play(game, content, DIG);
    }
    expect(selectScenes(game).map(({ track }) => track)).toEqual(["mining", "factory"]);
    for (let dig = 0; dig < 20 && !miningOffers(game).includes("wire"); dig++) game = play(game, content, DIG);

    expect(offeredBy(game, "mining", content).find(({ id }) => id === "wire")).toMatchObject({
      goal: "Make 1 Copper Wire",
      from: "factory",
    });
  });

  it("pays its reward once its goal is met, and a new Contract from the same pool takes its place", () => {
    const content = unlocking("contracts", "factory");
    let game = play(newGame(3), content, SHOW_MINING);
    expect(offeredBy(game, "mining", content)).toMatchObject([
      { id: "dig", goal: "Dig 3 times", progress: 0, target: 3, reward: "5 Tin Ore" },
      { id: "wire" },
    ]);

    game = play(game, content, DIG, DIG);
    expect(offeredBy(game, "mining", content)).toMatchObject([{ id: "dig", progress: 2 }, { id: "wire" }]);

    const tinBefore = heldOf(game, "tinOre");
    game = play(game, content, DIG);
    const tinDug = selectLastDig(game)!.find === "tinOre" ? 1 : 0;

    expect(heldOf(game, "tinOre")).toBe(tinBefore + tinDug + 5);
    expect(offeredBy(game, "mining", content)).toMatchObject([
      { id: "longDig", goal: "Dig 10 times", progress: 0, target: 10 },
      { id: "wire" },
    ]);
  });

  it("asks for more, and pays more, the higher the Mining level, from the least it states to the most", () => {
    /** The Mining Contract given first once `digs` Digs have unlocked Contracts, and the Mining level then. */
    function givenAfter(digs: number) {
      const content: Content = {
        ...unlocking(),
        storyChain: [
          { goal: { kind: "dig", count: digs }, reward: { finds: {} }, unlocks: ["contracts"] },
          { goal: { kind: "dig", count: 1_000_000 }, reward: { finds: {} } },
        ],
      };
      let game = play(newGame(5), content, SHOW_MINING);
      for (let dig = 0; dig < digs; dig++) game = play(game, content, DIG);
      const { target, reward } = offeredBy(game, "mining", content)[0]!;
      return { level: selectMiningLevel(game).level, target, reward };
    }

    // The Contract asks for 3 Digs at level 1, 2 more for each level after it, and never more than 9.
    expect(givenAfter(0)).toEqual({ level: 1, target: 3, reward: "5 Tin Ore" });
    expect(givenAfter(10)).toEqual({ level: 2, target: 5, reward: "8 Tin Ore" });
    expect(givenAfter(23)).toEqual({ level: 3, target: 7, reward: "11 Tin Ore" });
    expect(givenAfter(39)).toEqual({ level: 4, target: 9, reward: "15 Tin Ore" });
    expect(givenAfter(400)).toMatchObject({ target: 9, reward: "15 Tin Ore" });
  });

  it("asks a Factory Contract for more the higher the Factory level, never more than the most it states", () => {
    /** The Factory Contract given first once the Factory has made `parts` Copper Wire, and the Factory level then. */
    function givenAfter(parts: number) {
      const content: Content = {
        ...unlocking(),
        recipes: { wire: { part: "copperWire", inputs: { copperOre: 1 }, ms: 100 } },
        storyChain: [
          { goal: { kind: "dig", count: 0 }, reward: { finds: { copperOre: 500 } }, unlocks: ["factory"] },
          { goal: { kind: "make", part: "copperWire", count: parts }, reward: { finds: {} }, unlocks: ["contracts"] },
          { goal: { kind: "dig", count: 1_000_000 }, reward: { finds: {} } },
        ],
      };
      let game = play(newGame(6), content, SHOW_MINING, { type: "assignRecipe", machine: 0, recipe: "wire" });
      game = advance(play(game, content, { type: "showScene", track: "factory" }), parts * 100, content);
      const factory = selectFactory(game, content)!;
      expect(factory.partsMade).toBe(parts);
      return { level: factory.level.level, target: offeredBy(game, "factory", content)[0]!.target };
    }

    // The Contract asks for 2 Copper Wire at level 1, 1 more for each level after it, and never more than 5.
    expect(givenAfter(0)).toEqual({ level: 1, target: 2 });
    expect(givenAfter(12)).toEqual({ level: 2, target: 3 });
    expect(givenAfter(28)).toEqual({ level: 3, target: 4 });
    expect(givenAfter(48)).toEqual({ level: 4, target: 5 });
    expect(givenAfter(400)).toMatchObject({ target: 5 });
  });

  it("asking for a Find counts only the ones Digs yield once it is given", () => {
    const content: Content = {
      ...unlocking(),
      contracts: {
        mining: {
          copper: { goal: { kind: "find", find: "copperOre", count: 4 }, perLevel: 0, maxCount: 4, reward: { finds: {} } },
        },
        factory: {},
      },
      storyChain: [
        { goal: { kind: "dig", count: 0 }, reward: { finds: { copperOre: 50 } }, unlocks: ["contracts"] },
        { goal: { kind: "dig", count: 1_000_000 }, reward: { finds: {} } },
      ],
    };
    let game = play(newGame(8), content, SHOW_MINING);
    expect(heldOf(game, "copperOre")).toBe(50);
    expect(offeredBy(game, "mining", content)).toMatchObject([{ goal: "Find 4 Copper Ore", progress: 0, target: 4 }]);

    for (let found = 0; found < 4; ) {
      expect(offeredBy(game, "mining", content)[0]!.progress).toBe(found);
      game = play(game, content, DIG);
      if (selectLastDig(game)!.find === "copperOre") found++;
    }

    expect(selectContracts(game, content)[0]).toMatchObject({ completed: 1, contracts: [{ progress: 0 }] });
  });

  it("asking for Relics of a tier counts every Relic of that tier or a rarer one that Digs yield", () => {
    const content: Content = {
      ...unlocking(),
      contracts: {
        mining: {
          relics: { goal: { kind: "relic", tier: "rare", count: 3 }, perLevel: 0, maxCount: 3, reward: { finds: {} } },
        },
        factory: {},
      },
      storyChain: [
        { goal: { kind: "dig", count: 0 }, reward: { finds: {} }, unlocks: ["contracts"] },
        { goal: { kind: "dig", count: 1_000_000 }, reward: { finds: {} } },
      ],
    };
    let game = play(newGame(9), content, SHOW_MINING);
    expect(offeredBy(game, "mining", content)).toMatchObject([{ goal: "Find 3 Rare Relics", progress: 0, target: 3 }]);

    // Every Relic is of the Rare tier or a rarer one, so each one counts.
    for (let found = 0; found < 3; ) {
      expect(offeredBy(game, "mining", content)[0]!.progress).toBe(found);
      game = play(game, content, DIG);
      if (selectLastDig(game)!.kind === "relic") found++;
    }

    expect(selectContracts(game, content)[0]).toMatchObject({ completed: 1, contracts: [{ progress: 0 }] });
  });
});

describe("Contracts and time", () => {
  it("have no timer and never expire: however much time passes, the same Contracts stay offered as they were", () => {
    const content = unlocking("contracts", "factory");
    const game = play(newGame(11), content, SHOW_MINING, DIG, DIG);
    const offered = selectContracts(game, content);
    expect(offered[0]!.contracts[0]!.progress).toBe(2);

    for (const track of ["mining", "factory"] as const) {
      const later = advance(play(game, content, { type: "showScene", track }), 12 * 60 * 60 * 1000, content);

      expect(selectContracts(later, content)).toEqual(offered);
    }
  });

  it("have no limit: they can be completed one after another with no time passing", () => {
    const content = unlocking("contracts");
    let game = play(newGame(12), content, SHOW_MINING);

    for (let dig = 0; dig < 300; dig++) game = play(game, content, DIG);

    // Dig Contracts of at most 10 Digs each, two at a time.
    expect(selectContracts(game, content)[0]!.completed).toBeGreaterThanOrEqual(60);
    expect(selectContracts(game, content)[0]!.contracts).toHaveLength(2);
  });

  it("are given and completed without consuming randomness: the Finds of every Dig stay the same", () => {
    const findsOf = (content: Content) => {
      let game = play(newGame(13), content, SHOW_MINING);
      const finds: FindId[] = [];
      for (let dig = 0; dig < 300; dig++) {
        game = play(game, content, DIG);
        finds.push(selectLastDig(game)!.find);
      }
      return { finds, completed: selectContracts(game, content)[0]?.completed ?? 0 };
    };

    const withContracts = findsOf({ ...unlocking("contracts", "factory"), contracts: CONTENT.contracts });
    const without = findsOf(unlocking());

    expect(withContracts.completed).toBeGreaterThan(5);
    expect(without.completed).toBe(0);
    expect(withContracts.finds).toEqual(without.finds);
  });
});

describe("Track characters", () => {
  it("hand out their Track's Story Missions and Contracts alike, one character to each Track", () => {
    const content: Content = {
      ...unlocking(),
      recipes: { wire: { part: "copperWire", inputs: { copperOre: 1 }, ms: 100 } },
      storyChain: [
        { goal: { kind: "dig", count: 1 }, reward: { finds: { copperOre: 5 } }, unlocks: ["factory", "contracts"] },
        { goal: { kind: "make", part: "copperWire", count: 1 }, reward: { finds: {} } },
        { goal: { kind: "dig", count: 1_000_000 }, reward: { finds: {} } },
      ],
    };
    let game = newGame(14);
    const miner = selectActiveMission(game, content)!;
    game = play(game, content, DIG);
    const maker = selectActiveMission(game, content)!;
    const contracts = selectContracts(game, content);

    expect(miner).toMatchObject({ number: 1, track: "mining" });
    expect(maker).toMatchObject({ number: 2, track: "factory" });
    expect(miner.character.name).not.toBe(maker.character.name);
    expect(contracts.map(({ track, character }) => ({ track, character }))).toEqual([
      { track: "mining", character: miner.character },
      { track: "factory", character: maker.character },
    ]);
  });
});

describe("a Story Mission asking for a Track's Contracts", () => {
  it("counts the Contracts of that Track completed while it is active", () => {
    const content: Content = {
      ...unlocking(),
      storyChain: [
        { goal: { kind: "dig", count: 0 }, reward: { finds: {} }, unlocks: ["contracts", "factory"] },
        { goal: { kind: "contract", track: "mining", count: 2 }, reward: { finds: {} } },
        { goal: { kind: "dig", count: 1_000_000 }, reward: { finds: {} } },
      ],
    };
    let game = play(newGame(10), content, SHOW_MINING);
    expect(selectActiveMission(game, content)).toMatchObject({
      number: 2,
      goal: "Complete 2 Mining Contracts",
      progress: 0,
      target: 2,
    });

    while (selectContracts(game, content)[0]!.completed < 2) {
      expect(selectActiveMission(game, content)).toMatchObject({
        number: 2,
        progress: selectContracts(game, content)[0]!.completed,
      });
      game = play(game, content, DIG);
    }

    expect(selectActiveMission(game, content)?.number).toBe(3);
  });
});

describe("the shipped Contracts", () => {
  const shipped = Object.values(CONTENT.contracts).flatMap((pool) => Object.entries(pool));

  it("are each given in turn to a player who keeps completing them, and each pool has some asking for another Track", () => {
    const content: Content = {
      ...CONTENT,
      storyChain: [
        { goal: { kind: "dig", count: 0 }, reward: { finds: {} }, unlocks: ["factory", "contracts"] },
        { goal: { kind: "dig", count: 1_000_000 }, reward: { finds: {} } },
      ],
    };
    let game = play(newGame(15), content, SHOW_MINING, { type: "assignRecipe", machine: 0, recipe: "copperWire" });
    const given = new Map<TrackId, Map<string, TrackId>>(TRACK_IDS.map((track) => [track, new Map()]));
    const everyOneGiven = () =>
      TRACK_IDS.every((track) => given.get(track)!.size === Object.keys(content.contracts[track]).length);

    for (let turn = 0; !everyOneGiven(); turn++) {
      if (turn === 5000) {
        const ids = [...given].map(([track, from]) => [track, [...from.keys()]]);
        throw new Error(`Not every Contract is given in 5000 turns, only ${JSON.stringify(ids)}`);
      }
      for (const { track, contracts } of selectContracts(game, content)) {
        for (const { id, from } of contracts) given.get(track)!.set(id, from);
      }
      // Dig once, then watch the Factory work for a second.
      game = play(game, content, SHOW_MINING, DIG, { type: "showScene", track: "factory" });
      game = advance(game, 1000, content);
    }

    for (const track of TRACK_IDS) {
      expect([...given.get(track)!.values()].some((from) => from !== track), track).toBe(true);
    }
  });

  it("are handed out in two short lines at the most they ever ask for, like every character's own line", () => {
    for (const [id, contract] of shipped) {
      // Asks for its most from Mining level 2 on, which 10 Digs reach.
      const content: Content = {
        ...CONTENT,
        contracts: { mining: { [id]: { ...contract, perLevel: contract.maxCount } }, factory: {} },
        storyChain: [
          { goal: { kind: "dig", count: 10 }, reward: { finds: {} }, unlocks: ["factory", "contracts"] },
          { goal: { kind: "dig", count: 1_000_000 }, reward: { finds: {} } },
        ],
      };
      let game = newGame(16);
      for (let dig = 0; dig < 10; dig++) game = play(game, content, DIG);
      const { goal, target, reward } = selectContracts(game, content)[0]!.contracts[0]!;

      expect(target, id).toBe(contract.maxCount);
      expect(goal.length, id).toBeLessThanOrEqual(MAX_LINE);
      expect(reward.length, id).toBeGreaterThan(0);
      expect(reward.length, id).toBeLessThanOrEqual(MAX_LINE);
    }
    for (const { name, line } of Object.values(CONTENT.characters)) {
      expect(line.length, name).toBeGreaterThan(0);
      expect(line.length, name).toBeLessThanOrEqual(2 * MAX_LINE);
    }
  });

  it("ask for a rare Find only as Relics of a tier that bad-luck protection guarantees in the first layer", () => {
    // Every player has reached the first layer; these are the tiers it yields, with their ceilings.
    const firstLayer = selectOdds(newGame(1));
    const askingForRelics = shipped.filter(([, { goal }]) => goal.kind === "relic");
    expect(askingForRelics.length).toBeGreaterThan(0);

    for (const [id, { goal }] of askingForRelics) {
      const tier = firstLayer.find((each) => goal.kind === "relic" && each.tier === goal.tier);
      expect(tier, id).toBeDefined();
      expect(tier!.ceiling, id).toBeGreaterThan(0);
    }
    for (const [id, { goal }] of shipped) {
      if (goal.kind === "find") expect(CONTENT.layers[0]!.table.finds, id).toContain(goal.find);
    }
  });

  it("asking for Relics are completed within the Digs bad-luck protection allows, at the most they ever ask for", () => {
    for (const [id, contract] of shipped) {
      if (contract.goal.kind !== "relic") continue;
      const most = { ...contract, goal: { ...contract.goal, count: contract.maxCount } };
      const content: Content = { ...unlocking("contracts"), contracts: { mining: { [id]: most }, factory: {} } };
      for (const seed of [1, 2, 3, 4]) {
        let game = play(newGame(seed), content, SHOW_MINING);
        const { ceiling } = selectOdds(game).find(({ tier }) => tier === most.goal.tier)!;

        for (let dig = 0; dig < most.goal.count * (ceiling + 1); dig++) game = play(game, content, DIG);

        expect(selectContracts(game, content)[0]!.completed, `${id}, seed ${seed}`).toBeGreaterThanOrEqual(1);
      }
    }
  });
});
