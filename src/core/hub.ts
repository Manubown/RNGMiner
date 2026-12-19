import type { Content } from "./content";
import { PARTS } from "./content/parts";
import type { TrackId } from "./content/tracks";
import { inputsText, machineStatus, recipeOf } from "./factory";
import type { GameState } from "./game";
import { miningLevel } from "./miningLevel";
import { requirementMet, requirementText } from "./requirements";
import { trackAdvances } from "./time";

/**
 * Ready: waiting for the player, who can act on it now. Running: moving with
 * time now, without the player. Blocked: stopped until something it needs is
 * supplied.
 */
export type HubStatus = "ready" | "running" | "blocked";

/** One thing in a Track that is ready, running or blocked, in one short line. */
export interface HubItem {
  readonly status: HubStatus;
  readonly text: string;
}

/** What one Track tells the Hub. */
export interface TrackReport {
  /** The Track's level, or null while the Track has none. */
  readonly level: number | null;
  readonly items: readonly HubItem[];
}

type TrackReporter = (game: GameState, content: Content) => TrackReport;

/** Mining: whether the layer below the deepest one reached can be reached now, and if not, what it needs. */
function reportMining(game: GameState, content: Content): TrackReport {
  const items: HubItem[] = [];
  const next = content.layers[game.mining.deepest + 1];
  if (next) {
    const missing = next.requirements.filter((requirement) => !requirementMet(game, requirement));
    items.push(
      missing.length === 0
        ? { status: "ready", text: `Go deeper to ${next.name}` }
        : { status: "blocked", text: `${next.name} needs ${missing.map(requirementText).join(", ")}` },
    );
  }
  return { level: miningLevel(game.mining.experience).level, items };
}

/**
 * The Factory: each machine without a recipe is ready for one; a machine that
 * holds what its next Part uses up is running while the Factory moves with
 * time, and ready to run otherwise; a machine short of it is blocked.
 */
function reportFactory(game: GameState, content: Content): TrackReport {
  const items = game.factory.machines.map((machine): HubItem => {
    const recipe = recipeOf(machine, content);
    if (!recipe) return { status: "ready", text: "Machine ready for a recipe" };
    const part = PARTS[recipe.part].name;
    if (machineStatus(game, machine, content) === "starved") {
      return { status: "blocked", text: `${part} needs ${inputsText(recipe)}` };
    }
    return trackAdvances(game, "factory")
      ? { status: "running", text: `Making ${part}` }
      : { status: "ready", text: `Ready to make ${part}` };
  });
  return { level: null, items };
}

/**
 * The one rule per Track that says what the Hub shows of it. A new Track
 * joins the Hub by adding its rule here.
 */
const TRACK_REPORTERS: { readonly [T in TrackId]: TrackReporter } = {
  mining: reportMining,
  factory: reportFactory,
};

export function reportTrack(game: GameState, track: TrackId, content: Content): TrackReport {
  return TRACK_REPORTERS[track](game, content);
}
