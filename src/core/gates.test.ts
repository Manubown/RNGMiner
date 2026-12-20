import { describe, expect, it } from "vitest";
import {
  advance,
  applyCommand,
  CONTENT,
  goalTrack,
  newGame,
  requirementTrack,
  selectActiveMission,
  selectFactory,
  selectHeld,
  selectHub,
  selectLayers,
  selectLookups,
  selectParts,
  selectUnlockedSystems,
  type Command,
  type Content,
  type FindId,
  type Factory,
  type GameState,
  type PartId,
  type Requirement,
  type RequirementStatus,
  type TrackId,
} from ".";

/** The game after each command in turn. */
function play(game: GameState, content: Content, ...commands: Command[]): GameState {
  for (const command of commands) game = applyCommand(game, command, content);
  return game;
}

const SHOW_MINING: Command = { type: "showScene", track: "mining" };
const SHOW_FACTORY: Command = { type: "showScene", track: "factory" };
const DIG: Command = { type: "dig" };

/** Shipped content whose first command unlocks the Factory and pays `finds`, with a last Story Mission never complete. */
function factoryUnlocked(finds: Content["storyChain"][number]["reward"]["finds"] = {}): Content {
  return {
    ...CONTENT,
    storyChain: [
      { goal: { kind: "dig", count: 0 }, reward: { finds }, unlocks: ["factory"] },
      { goal: { kind: "dig", count: 1_000_000 }, reward: { finds: {} } },
    ],
  };
}

/** Something the player unlocks, named by where the content states it, and the Tracks its requirements come from. */
interface ContentUnlock {
  readonly name: string;
  readonly tracks: ReadonlySet<TrackId>;
}

/**
 * Every unlock in the content:
 * - each entry, wherever the content keeps it, that states `requirements`
 *   (a layer, a machine slot, a machine tier, a storage upgrade, and whatever
 *   a later Track's Gate holds), except the first of a list when it states
 *   none, which the player starts with;
 * - each system a Story Mission unlocks: the Mission's goal and every
 *   requirement of its Gate;
 * - each Automation: what unlocks its system, and the Parts it costs.
 */
function unlocksIn(content: Content): ContentUnlock[] {
  const unlocks: ContentUnlock[] = [];
  const tracksOf = (requirements: readonly Requirement[]) => requirements.map(requirementTrack);
  const walk = (value: unknown, name: string, first: boolean): void => {
    if (typeof value !== "object" || value === null) return;
    if (Array.isArray(value)) {
      value.forEach((entry, index) => walk(entry, `${name}[${index}]`, index === 0));
      return;
    }
    const { requirements } = value as { requirements?: readonly Requirement[] };
    if (requirements && !(first && requirements.length === 0)) {
      unlocks.push({ name, tracks: new Set(tracksOf(requirements)) });
    }
    for (const [key, entry] of Object.entries(value)) walk(entry, `${name}.${key}`, false);
  };
  const { storyChain, ...rest } = content;
  walk(rest, "content", false);

  const systemTracks = new Map<string, TrackId[]>();
  storyChain.forEach(({ goal, requirements = [], unlocks: systems = [] }, index) => {
    for (const system of systems) {
      const tracks = [goalTrack(goal), ...tracksOf(requirements)];
      systemTracks.set(system, tracks);
      unlocks.push({ name: `system ${system} (Story Mission ${index + 1})`, tracks: new Set(tracks) });
    }
  });
  for (const [id, { system, cost }] of Object.entries(content.automations)) {
    const parts = Object.entries(cost).map(([part, count]) => requirementTrack({ kind: "spend", resource: part as PartId, count }));
    unlocks.push({ name: `Automation ${id}`, tracks: new Set([...(systemTracks.get(system) ?? []), ...parts]) });
  }
  return unlocks;
}

/** The system whose Story Mission makes the Factory exist: unlocked while Mining is the only Track. */
const FACTORY_SYSTEM = "factory";

describe("the shipped content", () => {
  const unlocks = unlocksIn(CONTENT);

  it("has every unlock need something from at least two Tracks, but the Factory's own", () => {
    for (const kind of ["layers", "machineSlots", "machineTiers", "storageUpgrades", "system", "Automation"]) {
      expect(unlocks.some(({ name }) => name.includes(kind)), kind).toBe(true);
    }
    const narrow = unlocks.filter(({ tracks }) => tracks.size < 2).map(({ name }) => name);

    expect(narrow).toEqual([`system ${FACTORY_SYSTEM} (Story Mission 5)`]);
  });

  it("has every deeper layer need Parts, and every higher machine tier need Ore that only deeper layers hold", () => {
    const [firstLayer, ...deeperLayers] = CONTENT.layers;
    for (const layer of deeperLayers) {
      const parts = layer.requirements.filter((each) => each.kind === "spend" && requirementTrack(each) === "factory");
      expect(parts.length, layer.name).toBeGreaterThan(0);
    }

    CONTENT.machineTiers.slice(1).forEach(({ requirements }, index) => {
      const deeperOre = requirements.flatMap((each) =>
        each.kind === "spend" && requirementTrack(each) === "mining" && !firstLayer!.table.finds.includes(each.resource as FindId)
          ? [each.resource as FindId]
          : [],
      );
      expect(deeperOre.length, `tier ${index + 2}`).toBeGreaterThan(0);
      for (const find of deeperOre) {
        expect(deeperLayers.some(({ table }) => table.finds.includes(find)), find).toBe(true);
        // A Story Mission that pays one shows what kind of Find it is.
        const paid: Content = {
          ...CONTENT,
          storyChain: [{ goal: { kind: "dig", count: 0 }, reward: { finds: { [find]: 1 } } }],
        };
        const held = selectHeld(applyCommand(newGame(1), SHOW_MINING, paid), paid);
        expect(held.find((each) => each.find === find)?.kind, find).toBe("ore");
      }
    });
  });
});

/** The game after a Dig by hand, in the deepest layer reached that holds `find` when one is named. */
function digFor(game: GameState, find: FindId | null): GameState {
  const holding = selectLayers(game).filter(
    ({ reached, depth }) => reached && (find === null || CONTENT.layers[depth]!.table.finds.includes(find)),
  );
  const { depth } = holding[holding.length - 1]!;
  return play(game, CONTENT, SHOW_MINING, { type: "goToLayer", depth }, DIG);
}

/**
 * The game after one step towards making a Part with the Factory's first
 * machine: Digging for a Find it is short of, making a Part it is short of
 * first, or giving the machine the recipe and watching it work for a second.
 * Null while the machine's tier is too low for the recipe.
 */
function makePart(game: GameState, factory: Factory, part: PartId): GameState | null {
  const recipe = factory.recipes.find((each) => each.part === part)!;
  if (recipe.tier > factory.machines[0]!.tier) return null;
  const held = (id: string) =>
    [...selectHeld(game), ...selectParts(game)].find((each) => ("find" in each ? each.find : each.part) === id)?.count ?? 0;
  for (const input of recipe.inputs) {
    const id = input.kind === "find" ? input.find : input.part;
    if (held(id) >= input.count) continue;
    return input.kind === "find" ? digFor(game, input.find) : makePart(game, factory, input.part);
  }
  if (factory.machines[0]!.recipe !== recipe.id) {
    return applyCommand(game, { type: "assignRecipe", machine: 0, recipe: recipe.id });
  }
  return advance(applyCommand(game, SHOW_FACTORY), 1000);
}

/**
 * One turn of a player set on passing every Gate of the shipped game: go
 * deeper, or raise the first machine, as soon as either can be had; else work
 * on the first requirement of either that is not met and can be worked on.
 */
function workTowardsGates(game: GameState): GameState {
  const next = selectLayers(game).find(({ reached }) => !reached);
  if (next?.ready) return applyCommand(game, { type: "goDeeper" });
  const factory = selectFactory(game);
  if (!factory) return digFor(game, null);
  const tier = factory.machines[0]!.nextTier;
  if (tier?.ready) return applyCommand(game, { type: "raiseTier", machine: 0 });
  const unmet = [...(next?.requirements ?? []), ...(tier?.requirements ?? [])].filter(({ met }) => !met);
  const work = (need: RequirementStatus): GameState | null => {
    if (need.kind === "level") return need.track === "mining" ? digFor(game, null) : makePart(game, factory, "copperWire");
    return need.track === "mining" ? digFor(game, need.resource as FindId) : makePart(game, factory, need.resource as PartId);
  };
  for (const need of unmet) {
    const worked = work(need);
    if (worked) return worked;
  }
  return digFor(game, null);
}

describe("the shipped Gates", () => {
  it("can all be passed by a player who Digs and runs the Factory: every layer is reached, and a machine raised to every tier", () => {
    let game = newGame(5);
    let turns = 0;
    while (
      selectLayers(game).length < CONTENT.layers.length ||
      selectLayers(game).some(({ reached }) => !reached) ||
      selectFactory(game)!.machines[0]!.tier < CONTENT.machineTiers.length
    ) {
      if (++turns > 30_000) {
        const reached = selectLayers(game).filter(({ reached }) => reached).length;
        throw new Error(`After 30000 turns, ${reached} layers reached and the machine at tier ${selectFactory(game)?.machines[0]?.tier}`);
      }
      game = workTowardsGates(game);
    }
  });
});

describe("a blocked unlock", () => {
  it("shows each of its requirements with the Track that supplies it: a level its own Track, a Find Mining, a Part the Factory", () => {
    const content: Content = {
      ...factoryUnlocked({ ironOre: 3 }),
      layers: [
        CONTENT.layers[0]!,
        {
          ...CONTENT.layers[1]!,
          requirements: [
            { kind: "level", track: "mining", level: 2 },
            { kind: "level", track: "factory", level: 3 },
            { kind: "spend", resource: "ironOre", count: 2 },
            { kind: "spend", resource: "tinPlate", count: 4 },
          ],
        },
      ],
    };
    const game = play(newGame(1), content, SHOW_MINING);

    expect(selectLayers(game, content)[1]!.requirements).toEqual([
      { kind: "level", track: "mining", level: 2, met: false, text: "Mining level 2" },
      { kind: "level", track: "factory", level: 3, met: false, text: "Factory level 3" },
      { kind: "spend", resource: "ironOre", count: 2, met: true, text: "2 Iron Ore", track: "mining" },
      { kind: "spend", resource: "tinPlate", count: 4, met: false, text: "4 Tin Plate", track: "factory" },
    ]);
    expect(selectHub(game, content).find(({ track }) => track === "mining")!.items).toEqual([
      {
        status: "blocked",
        text: CONTENT.layers[1]!.name,
        missing: [
          { text: "Mining level 2", track: "mining" },
          { text: "Factory level 3", track: "factory" },
          { text: "4 Tin Plate", track: "factory" },
        ],
      },
    ]);
    const tinPlate = selectLookups(game, content).find(({ resource }) => resource.id === "tinPlate");
    expect(tinPlate?.usedFor).toContainEqual({
      track: "mining",
      text: `Go deeper to ${CONTENT.layers[1]!.name} with 2 Iron Ore, 4 Tin Plate`,
    });
  });
});

describe("an unlock that needs a Track not yet unlocked", () => {
  it("is not shown, and cannot be had, until that Track exists", () => {
    // The Factory unlocks after 3 Digs; the second layer needs Factory level 1, which it has from the start.
    const content: Content = {
      ...CONTENT,
      storyChain: [
        { goal: { kind: "dig", count: 3 }, reward: { finds: {} }, unlocks: ["factory"] },
        { goal: { kind: "dig", count: 1_000_000 }, reward: { finds: {} } },
      ],
      layers: [
        CONTENT.layers[0]!,
        { ...CONTENT.layers[1]!, requirements: [{ kind: "level", track: "factory", level: 1 }] },
        CONTENT.layers[2]!,
      ],
    };
    let game = play(newGame(1), content, DIG, DIG);
    expect(selectLayers(game, content).map(({ name }) => name)).toEqual([CONTENT.layers[0]!.name]);
    expect(selectHub(game, content)).toMatchObject([{ track: "mining", items: [] }]);
    expect(applyCommand(game, { type: "goDeeper" }, content)).toEqual(game);

    game = play(game, content, DIG);

    expect(selectLayers(game, content)).toMatchObject([
      { name: CONTENT.layers[0]!.name },
      { name: CONTENT.layers[1]!.name, ready: true },
      { name: CONTENT.layers[2]!.name, ready: false },
    ]);
    game = play(game, content, { type: "goDeeper" });
    expect(selectLayers(game, content)[1]).toMatchObject({ reached: true, current: true });
  });
});

describe("a Story Mission with a Gate", () => {
  /**
   * The first command unlocks the Factory and pays 20 Copper Ore. The second
   * Mission asks for 2 Digs, and unlocks Contracts only once the Factory is at
   * level 2 and 3 Copper Wire are spent; a Copper Wire takes 1 Copper Ore and a second.
   */
  const content: Content = {
    ...CONTENT,
    storyChain: [
      { goal: { kind: "dig", count: 0 }, reward: { finds: { copperOre: 20 } }, unlocks: ["factory"] },
      {
        goal: { kind: "dig", count: 2 },
        requirements: [
          { kind: "level", track: "factory", level: 2 },
          { kind: "spend", resource: "copperWire", count: 3 },
        ],
        reward: { finds: { tinOre: 3 } },
        unlocks: ["contracts"],
      },
      { goal: { kind: "dig", count: 1_000_000 }, reward: { finds: {} } },
    ],
    recipes: { wire: { part: "copperWire", inputs: { copperOre: 1 }, ms: 1000 } },
  };
  const unlocked = (game: GameState) => selectUnlockedSystems(game, content).map(({ id }) => id);
  const wire = (game: GameState) => selectParts(game).find(({ part }) => part === "copperWire")?.count ?? 0;

  it("stays active with its goal met until every requirement is met, showing each with the Track that supplies it", () => {
    let game = play(newGame(1), content, SHOW_MINING, DIG, DIG);
    expect(selectActiveMission(game, content)).toMatchObject({
      number: 2,
      progress: 2,
      target: 2,
      requirements: [
        { kind: "level", track: "factory", level: 2, met: false, text: "Factory level 2" },
        { kind: "spend", resource: "copperWire", count: 3, met: false, text: "3 Copper Wire", track: "factory" },
      ],
    });
    expect(unlocked(game)).toEqual(["factory"]);

    // Each Copper Wire earns 1 Factory experience, and level 2 takes 12.
    game = advance(play(game, content, { type: "assignRecipe", machine: 0, recipe: "wire" }, SHOW_FACTORY), 11_000, content);
    expect(selectActiveMission(game, content)).toMatchObject({
      number: 2,
      requirements: [{ met: false }, { met: true }],
    });

    game = advance(game, 1000, content);

    expect(selectActiveMission(game, content)?.number).toBe(3);
    expect(unlocked(game)).toEqual(["factory", "contracts"]);
    expect(wire(game)).toBe(9);
  });

  it("completes as soon as its goal is met when its requirements already are", () => {
    let game = play(newGame(1), content, SHOW_MINING, { type: "assignRecipe", machine: 0, recipe: "wire" }, SHOW_FACTORY);
    game = advance(game, 12_000, content);
    expect(selectActiveMission(game, content)).toMatchObject({ number: 2, requirements: [{ met: true }, { met: true }] });

    game = play(game, content, SHOW_MINING, DIG, DIG);

    expect(selectActiveMission(game, content)?.number).toBe(3);
    expect(wire(game)).toBe(9);
  });
});
