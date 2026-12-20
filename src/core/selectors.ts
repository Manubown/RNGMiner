import { automationUnlocked, canBuild, costOf, storageCap, upgradeRaise } from "./automation";
import { bonusPercent, bonusText } from "./bonuses";
import { CONTENT, type Content } from "./content";
import type { BonusKind } from "./content/bonuses";
import type { Character } from "./content/characters";
import type { AutomationId } from "./content/automations";
import { FIND_IDS, FINDS, type FindId } from "./content/finds";
import { PART_IDS, PARTS, type PartId } from "./content/parts";
import { RARITY_TIERS, type FindKind, type TierId } from "./content/rarityTiers";
import type { Requirement } from "./content/requirements";
import { TRACK_IDS, TRACKS, type TrackId } from "./content/tracks";
import { contractGoal, contractReward } from "./contracts";
import {
  inputsOf,
  knownUpgrades,
  machineStatus,
  nextSlot,
  nextTier,
  recipeOf,
  workTime,
  type MachineStatus,
} from "./factory";
import { tierOdds, type TierOdds } from "./findRoll";
import type { GameState } from "./game";
import { reportTrack, type TrackReport } from "./hub";
import { resourceKindText, unlockedFlows } from "./lookup";
import { heldCount, resourceName, resourceOf, resourceTrack, type Resource } from "./resources";
import { canGoDeeper, currentLayer, knownLayers } from "./layers";
import { factoryLevel, miningLevel, type TrackLevel } from "./levels";
import { goalProgress, goalText, goalTrack, rewardText } from "./missions";
import { requirementMet, requirementText, requirementTrack } from "./requirements";
import { trackUnlocked } from "./tracks";

/** A rarity tier as the player sees it: its odds, its ceiling and how close it is. */
export interface TierLuck extends TierOdds {
  /** The Digs since the last Find of this tier or better. */
  readonly digsSince: number;
}

/** Every rarity tier the next Dig can yield in the miner's layer, from the most common to the rarest. */
export function selectOdds(game: GameState, content: Content = CONTENT): TierLuck[] {
  return tierOdds(currentLayer(game, content).table).map((odds) => ({
    ...odds,
    digsSince: game.protection.digsSince[odds.tier],
  }));
}

/** What a Find's rarity tier says about it. */
interface TierDescription {
  readonly tier: TierId;
  /** The name of the tier. */
  readonly tierName: string;
  /** Ore or a Relic, which follows from the tier. */
  readonly kind: FindKind;
}

interface FindDescription extends TierDescription {
  readonly find: FindId;
  readonly name: string;
}

function describeFind(find: FindId): FindDescription {
  const { name, tier } = FINDS[find];
  const { name: tierName, kind } = RARITY_TIERS.find(({ id }) => id === tier)!;
  return { find, name, tier, tierName, kind };
}

export interface HeldFind extends FindDescription {
  readonly count: number;
  /** The most of it auto-dig and Mission rewards pile up, or null until a Story Mission unlocks auto-dig. */
  readonly cap: number | null;
}

/** Every Find the player holds at least one of, from the most common tier to the rarest. */
export function selectHeld(game: GameState, content: Content = CONTENT): HeldFind[] {
  const held: HeldFind[] = [];
  for (const find of FIND_IDS) {
    const count = game.held[find] ?? 0;
    if (count === 0) continue;
    const cap = storageCap(game, find, content);
    held.push({ ...describeFind(find), count, cap: cap === Infinity ? null : cap });
  }
  return held;
}

export interface LastDig extends FindDescription {
  /** Which Dig this was, counting from 1. */
  readonly number: number;
  /** Whether this Dig discovered its Find: the player had never got one before. */
  readonly firstDiscovery: boolean;
  /** Whether its Find was kept; an automated Dig leaves it in the rock while its stack is at its storage cap. */
  readonly kept: boolean;
}

/** The latest Dig and its Find, or null before the first Dig. */
export function selectLastDig(game: GameState): LastDig | null {
  const find = game.mining.lastFind;
  if (find === null) return null;
  const number = game.mining.digs;
  return {
    number,
    ...describeFind(find),
    firstDiscovery: game.collectionLog.discovered[find] === number,
    kept: game.mining.lastFindKept,
  };
}

/**
 * One distinct Find in the Collection Log. A Find not yet discovered shows only
 * its tier and where it comes from, never its name or picture.
 */
export type CollectionLogEntry = (
  | (TierDescription & { readonly discovered: false })
  | (FindDescription & { readonly discovered: true })
) & {
  /** The names of the layers reached whose Digs can yield it, from the first one down. */
  readonly layers: readonly string[];
};

export interface CollectionLog {
  /** How many distinct Finds the player has discovered. */
  readonly discovered: number;
  /** How many distinct Finds the log lists. */
  readonly total: number;
  /**
   * Every Find a Dig in a layer reached can yield, and every other Find
   * discovered, from the most common tier to the rarest. A Find only deeper
   * layers yield is not listed until the player has one.
   */
  readonly entries: readonly CollectionLogEntry[];
}

/** The Collection Log: what the player has discovered, and what is still missing. */
export function selectCollectionLog(game: GameState, content: Content = CONTENT): CollectionLog {
  const reached = content.layers.slice(0, game.mining.deepest + 1);
  const entries: CollectionLogEntry[] = [];
  for (const find of FIND_IDS) {
    const layers = reached.filter(({ table }) => table.finds.includes(find)).map(({ name }) => name);
    const description = describeFind(find);
    if (find in game.collectionLog.discovered) {
      entries.push({ ...description, discovered: true, layers });
    } else if (layers.length > 0) {
      const { tier, tierName, kind } = description;
      entries.push({ tier, tierName, kind, discovered: false, layers });
    }
  }
  const discovered = entries.filter((entry) => entry.discovered).length;
  return { discovered, total: entries.length, entries };
}

/** The Mining level and the progress towards the next one. */
export function selectMiningLevel(game: GameState): TrackLevel {
  return miningLevel(game.mining.experience);
}

/** A requirement, whether it is met, what it asks for in a few words, and the Track that supplies it. */
export type RequirementStatus = Requirement & { readonly met: boolean; readonly text: string; readonly track: TrackId };

function requirementStatuses(game: GameState, requirements: readonly Requirement[]): RequirementStatus[] {
  return requirements.map((requirement) => ({
    ...requirement,
    met: requirementMet(game, requirement),
    text: requirementText(requirement),
    track: requirementTrack(requirement),
  }));
}

/** Something the player unlocks once its every requirement is met. */
export interface Unlock {
  /** Whether every requirement is met, so it unlocks now. */
  readonly ready: boolean;
  readonly requirements: readonly RequirementStatus[];
}

function unlockOf(game: GameState, requirements: readonly Requirement[]): Unlock {
  const statuses = requirementStatuses(game, requirements);
  return { ready: statuses.every(({ met }) => met), requirements: statuses };
}

/** A depth layer as the player sees it: a layer not yet reached shows its requirements, never its Finds. */
export interface Layer {
  /** 0 for the first layer, growing downwards. */
  readonly depth: number;
  readonly name: string;
  /** Whether the miner has reached this layer, and so can Dig in it. */
  readonly reached: boolean;
  /** Whether the miner is in this layer now. */
  readonly current: boolean;
  /** Whether going deeper reaches this layer now. */
  readonly ready: boolean;
  /** What going deeper into this layer needs, and whether each is met. */
  readonly requirements: readonly RequirementStatus[];
}

/**
 * Every depth layer the player knows of, from the first one down: those
 * reached, then those below as far as every Track they need exists.
 */
export function selectLayers(game: GameState, content: Content = CONTENT): Layer[] {
  const ready = canGoDeeper(game, content);
  return knownLayers(game, content).map(({ name, requirements }, depth) => ({
    depth,
    name,
    reached: depth <= game.mining.deepest,
    current: depth === game.mining.depth,
    ready: ready && depth === game.mining.deepest + 1,
    requirements: requirementStatuses(game, requirements),
  }));
}

export interface ActiveMission {
  /** Which Story Mission of the chain this is, counting from 1. */
  readonly number: number;
  /** What the goal asks for, in one short line. */
  readonly goal: string;
  /** How far the player has come towards `target`. */
  readonly progress: number;
  readonly target: number;
  /** What completing it pays, in one short line; "" if it pays nothing the player can see yet. */
  readonly reward: string;
  /** The Track that supplies what its goal asks for. */
  readonly track: TrackId;
  /** That Track's character, who hands it out. */
  readonly character: Character;
  /** What completing it needs besides its goal, each with whether it is met and the Track that supplies it. */
  readonly requirements: readonly RequirementStatus[];
}

/** The one active Story Mission, or null once the chain is complete. */
export function selectActiveMission(game: GameState, content: Content = CONTENT): ActiveMission | null {
  const mission = content.storyChain[game.story.completed];
  if (!mission) return null;
  const track = goalTrack(mission.goal);
  return {
    number: game.story.completed + 1,
    goal: goalText(mission.goal),
    progress: goalProgress(game, mission.goal, game.story.goalStart),
    target: mission.goal.count,
    reward: rewardText(mission.reward),
    track,
    character: content.characters[track],
    requirements: requirementStatuses(game, mission.requirements ?? []),
  };
}

export interface UnlockedSystem {
  readonly id: string;
  readonly name: string;
}

/**
 * Every system a completed Story Mission has unlocked. A system not listed here
 * is locked, and every selector leaves it out.
 */
export function selectUnlockedSystems(game: GameState, content: Content = CONTENT): UnlockedSystem[] {
  return Object.entries(content.systems)
    .filter(([id]) => game.story.unlocked.includes(id))
    .map(([id, { name }]) => ({ id, name }));
}

export interface TrackScene {
  readonly track: TrackId;
  readonly name: string;
  /** Whether this is the Scene in view. */
  readonly inView: boolean;
}

/** The Scene of every Track that exists for the player, in the order the Tracks unlock. */
export function selectScenes(game: GameState): TrackScene[] {
  return TRACK_IDS.filter((track) => trackUnlocked(game, track)).map((track) => ({
    track,
    name: TRACKS[track].name,
    inView: game.scene.inView === track,
  }));
}

/** A Track as the Hub shows it: its Scene, its level and what in it is ready, running or blocked. */
export interface HubTrack extends TrackScene, TrackReport {}

/** Every Track that exists for the player, in the order the Tracks unlock, as the Hub shows it. */
export function selectHub(game: GameState, content: Content = CONTENT): HubTrack[] {
  return selectScenes(game).map((scene) => ({ ...scene, ...reportTrack(game, scene.track, content) }));
}

/** A Track's passive bonus to every other Track, as big as the Track's level makes it now. */
export interface PassiveBonus {
  /** The Track that gives it. */
  readonly from: TrackId;
  readonly kind: BonusKind;
  readonly percent: number;
  /** The bonus in a few words, such as "+10% storage caps". */
  readonly text: string;
}

export interface TrackBonuses {
  readonly track: TrackId;
  /** The bonus it gives every other Track. */
  readonly gives: PassiveBonus;
  /** The bonus of every other Track that exists, each of which applies to it. */
  readonly receives: readonly PassiveBonus[];
}

/** The passive bonuses of every Track that exists, in the order the Tracks unlock: the one each gives, and those it receives. */
export function selectBonuses(game: GameState, content: Content = CONTENT): TrackBonuses[] {
  const tracks = TRACK_IDS.filter((track) => trackUnlocked(game, track));
  const bonuses = tracks.map((from): PassiveBonus => {
    const { kind } = content.bonuses[from];
    const percent = bonusPercent(game, from, content);
    return { from, kind, percent, text: bonusText(kind, percent) };
  });
  return bonuses.map((gives) => ({
    track: gives.from,
    gives,
    receives: bonuses.filter(({ from }) => from !== gives.from),
  }));
}

/** A way a resource comes from or goes to, in the Track where it happens. */
export interface ResourceLink {
  readonly track: TrackId;
  /** The way in one short line. */
  readonly text: string;
}

/** Where a Find or a Part comes from and what it is used for. */
export interface Lookup {
  readonly resource: Resource;
  readonly name: string;
  /** What it is, such as "Rare Relic" or "Tier 1 Part". */
  readonly what: string;
  /** Every way the player has unlocked that gives it. */
  readonly from: readonly ResourceLink[];
  /** Every way the player has unlocked that uses it up. */
  readonly usedFor: readonly ResourceLink[];
}

/**
 * Every Find and Part the player holds or has unlocked a way to get or use,
 * Finds first, each with where it comes from and what it is used for. Both
 * are read from the content, limited to what the player has unlocked.
 */
export function selectLookups(game: GameState, content: Content = CONTENT): Lookup[] {
  const flows = unlockedFlows(game, content);
  const resources: Resource[] = [
    ...FIND_IDS.map((id) => ({ kind: "find", id }) as const),
    ...PART_IDS.map((id) => ({ kind: "part", id }) as const),
  ];
  const links = (side: "takes" | "gives", resource: Resource): ResourceLink[] =>
    flows
      .filter((flow) => flow[side].some(({ kind, id }) => kind === resource.kind && id === resource.id))
      .map(({ track, text }) => ({ track, text }));
  return resources.flatMap((resource) => {
    const from = links("gives", resource);
    const usedFor = links("takes", resource);
    if (from.length === 0 && usedFor.length === 0 && heldCount(game, resource.id) === 0) return [];
    return [{ resource, name: resourceName(resource.id), what: resourceKindText(resource), from, usedFor }];
  });
}

/** What each Part of a recipe uses up: some of one Find, or of one Part. */
export type RecipeInput = (
  | { readonly kind: "find"; readonly find: FindId; readonly tier: TierId }
  | { readonly kind: "part"; readonly part: PartId; readonly tier: number }
) & {
  readonly name: string;
  readonly count: number;
};

export interface FactoryRecipe {
  readonly id: string;
  /** The Part it makes. */
  readonly part: PartId;
  /** The name of the Part it makes. */
  readonly name: string;
  readonly tier: number;
  /** What each Part uses up. */
  readonly inputs: readonly RecipeInput[];
  /** How long each Part takes. */
  readonly seconds: number;
}

export interface FactoryMachine {
  /** The id of the recipe in the machine's slot, or null while it has none. */
  readonly recipe: string | null;
  readonly status: MachineStatus;
  /** How far the machine is through the Part it is making, from 0 to 1. */
  readonly progress: number;
  /** The machine's tier: it can be given the recipes of Parts of this tier and below. */
  readonly tier: number;
  /** The tier the machine can be raised to next and what that needs, or null at the highest tier. */
  readonly nextTier: (Unlock & { readonly tier: number }) | null;
}

export interface Factory {
  /** The Factory level and the progress towards the next one. */
  readonly level: TrackLevel;
  /** One machine per slot. */
  readonly machines: readonly FactoryMachine[];
  /** Every recipe a machine can be given. */
  readonly recipes: readonly FactoryRecipe[];
  /** The machine slot the player can unlock next, or null once every slot is unlocked. */
  readonly nextSlot: Unlock | null;
  /** Every storage upgrade, built or not, once Part storage caps apply; none before. */
  readonly upgrades: readonly StorageUpgrade[];
  /** How many Parts the Factory has made since the game began. */
  readonly partsMade: number;
}

/** The Factory's machines and the recipes they can be given, or null until a Story Mission unlocks the Factory. */
export function selectFactory(game: GameState, content: Content = CONTENT): Factory | null {
  if (!trackUnlocked(game, "factory")) return null;
  const slot = nextSlot(game, content);
  return {
    level: factoryLevel(game.factory.experience),
    machines: game.factory.machines.map((machine) => {
      const tier = nextTier(game, machine, content);
      const recipe = recipeOf(machine, content);
      return {
        recipe: machine.recipe,
        status: machineStatus(game, machine, content),
        // A faster time may have caught up with the work done; the Part is made on the next step.
        progress: recipe ? Math.min(1, machine.progress / workTime(game, recipe, content)) : 0,
        tier: machine.tier,
        nextTier: tier ? { tier: machine.tier + 1, ...unlockOf(game, tier.requirements) } : null,
      };
    }),
    recipes: Object.entries(content.recipes).map(([id, recipe]) => ({
      id,
      part: recipe.part,
      name: PARTS[recipe.part].name,
      tier: PARTS[recipe.part].tier,
      inputs: inputsOf(recipe).map(([resource, count]): RecipeInput => {
        const input = resourceOf(resource);
        return input.kind === "find"
          ? { kind: "find", find: input.id, tier: FINDS[input.id].tier, name: FINDS[input.id].name, count }
          : { kind: "part", part: input.id, tier: PARTS[input.id].tier, name: PARTS[input.id].name, count };
      }),
      seconds: workTime(game, recipe, content) / 1000,
    })),
    nextSlot: slot ? unlockOf(game, slot.requirements) : null,
    upgrades: knownUpgrades(game, content).map(([id, upgrade]) => {
      const built = game.factory.storageUpgrades.includes(id);
      const unlock = unlockOf(game, upgrade.requirements);
      const { name, partTier } = upgrade;
      return { id, name, partTier, raise: upgradeRaise(game, upgrade, content), built, ...unlock, ready: !built && unlock.ready };
    }),
    partsMade: PART_IDS.reduce((sum, part) => sum + (game.factory.made[part] ?? 0), 0),
  };
}

/** An upgrade that raises the storage cap of every Part of one tier. */
export interface StorageUpgrade extends Unlock {
  readonly id: string;
  readonly name: string;
  /** The tier of the Parts whose storage cap it raises. */
  readonly partTier: number;
  /** How much it raises that cap by. */
  readonly raise: number;
  readonly built: boolean;
}

export interface HeldPart {
  readonly part: PartId;
  readonly name: string;
  readonly tier: number;
  readonly count: number;
  /** The most of it machines make, or null until a Story Mission unlocks the Factory's Automation. */
  readonly cap: number | null;
}

export interface AutomationCost {
  readonly part: PartId;
  readonly name: string;
  /** How many of the Part building uses up. */
  readonly count: number;
  /** How many of the Part the player holds. */
  readonly held: number;
  /** The Track that supplies the Part. */
  readonly track: TrackId;
}

export interface Automation {
  readonly id: AutomationId;
  readonly name: string;
  /** The chore it takes over from the player, in a few words. */
  readonly chore: string;
  /** The Track whose chore it takes over, which then moves whichever Scene is in view. */
  readonly track: TrackId;
  /** The Parts building it uses up. */
  readonly cost: readonly AutomationCost[];
  readonly built: boolean;
  /** Whether building it now would succeed. */
  readonly buildable: boolean;
}

/** Every Automation a Story Mission has unlocked, built or not. */
export function selectAutomations(game: GameState, content: Content = CONTENT): Automation[] {
  return (Object.keys(content.automations) as AutomationId[])
    .filter((id) => automationUnlocked(game, id, content))
    .map((id) => {
      const automation = content.automations[id];
      return {
        id,
        name: automation.name,
        chore: automation.chore,
        track: automation.track,
        cost: costOf(automation).map(([part, count]) => ({
          part,
          name: PARTS[part].name,
          count,
          held: game.parts[part] ?? 0,
          track: resourceTrack(part),
        })),
        built: game.automations.built.includes(id),
        buildable: canBuild(game, id, content),
      };
    });
}

/** Every Part the player holds at least one of, from the lowest tier up. */
export function selectParts(game: GameState, content: Content = CONTENT): HeldPart[] {
  const held: HeldPart[] = [];
  for (const part of PART_IDS) {
    const count = game.parts[part] ?? 0;
    if (count === 0) continue;
    const cap = storageCap(game, part, content);
    held.push({ part, name: PARTS[part].name, tier: PARTS[part].tier, count, cap: cap === Infinity ? null : cap });
  }
  return held;
}

export interface ActiveContract {
  /** Its id in its Track's pool. */
  readonly id: string;
  /** What the goal asks for, in one short line. */
  readonly goal: string;
  /** How far the player has come towards `target`. */
  readonly progress: number;
  readonly target: number;
  /** What completing it pays, in one short line. */
  readonly reward: string;
  /** The Track that supplies what it asks for: another Track's sends the player there. */
  readonly from: TrackId;
}

export interface TrackContracts {
  readonly track: TrackId;
  /** The Track's character, who hands out its Contracts. */
  readonly character: Character;
  /** How many of the Track's Contracts are complete. */
  readonly completed: number;
  /** The Contracts the Track offers now, each in its place. */
  readonly contracts: readonly ActiveContract[];
}

/** The Contracts of every Track that offers some, in the order the Tracks unlock; none until Contracts are unlocked. */
export function selectContracts(game: GameState, content: Content = CONTENT): TrackContracts[] {
  return TRACK_IDS.flatMap((track) => {
    const state = game.contracts[track];
    if (!state) return [];
    const pool = content.contracts[track];
    const contracts = state.offered.map(({ id, count, goalStart }) => {
      const goal = contractGoal(pool[id]!, count);
      return {
        id,
        goal: goalText(goal),
        progress: goalProgress(game, goal, goalStart),
        target: count,
        reward: rewardText(contractReward(pool[id]!, count)),
        from: goalTrack(goal),
      };
    });
    return [{ track, character: content.characters[track], completed: state.completed, contracts }];
  });
}
