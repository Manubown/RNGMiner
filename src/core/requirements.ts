import type { Requirement } from "./content/requirements";
import { TRACKS, type TrackId } from "./content/tracks";
import type { GameState } from "./game";
import { trackLevel } from "./levels";
import { changeHeld, heldCount, resourceName, resourceTrack } from "./resources";
import { trackUnlocked } from "./tracks";

/** The Track that supplies what a requirement asks for: the one to go to while it is not met. */
export function requirementTrack(requirement: Requirement): TrackId {
  switch (requirement.kind) {
    case "level":
      return requirement.track;
    case "spend":
      return resourceTrack(requirement.resource);
  }
}

/** Whether a requirement is met. A Track that does not exist yet supplies nothing, so meets none. */
export function requirementMet(game: GameState, requirement: Requirement): boolean {
  if (!trackUnlocked(game, requirementTrack(requirement))) return false;
  switch (requirement.kind) {
    case "level":
      return trackLevel(game, requirement.track).level >= requirement.level;
    case "spend":
      return heldCount(game, requirement.resource) >= requirement.count;
  }
}

/** A requirement in a few words. */
export function requirementText(requirement: Requirement): string {
  switch (requirement.kind) {
    case "level":
      return `${TRACKS[requirement.track].name} level ${requirement.level}`;
    case "spend":
      return `${requirement.count} ${resourceName(requirement.resource)}`;
  }
}

/**
 * Whether an unlock is offered to the player: every Track that supplies one of
 * its requirements exists. Until then the selectors leave it out, as they do
 * everything of a Track not yet unlocked, and none of its requirements from
 * that Track is met.
 */
export function unlockOffered(game: GameState, requirements: readonly Requirement[]): boolean {
  return requirements.every((requirement) => trackUnlocked(game, requirementTrack(requirement)));
}

/** Whether every one of an unlock's requirements is met, so it unlocks now. */
export function requirementsMet(game: GameState, requirements: readonly Requirement[]): boolean {
  return requirements.every((requirement) => requirementMet(game, requirement));
}

/**
 * The game once something with these requirements unlocks: what they spend is
 * used up. Null while any of them is not met, as nothing unlocks then.
 */
export function meetRequirements(game: GameState, requirements: readonly Requirement[]): GameState | null {
  if (!requirementsMet(game, requirements)) return null;
  for (const requirement of requirements) {
    if (requirement.kind === "spend") game = changeHeld(game, requirement.resource, -requirement.count);
  }
  return game;
}
