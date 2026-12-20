import type { Requirement } from "./content/requirements";
import type { GameState } from "./game";
import { factoryLevel, miningLevel } from "./levels";
import { changeHeld, heldCount, resourceName } from "./resources";

export function requirementMet(game: GameState, requirement: Requirement): boolean {
  switch (requirement.kind) {
    case "miningLevel":
      return miningLevel(game.mining.experience).level >= requirement.level;
    case "factoryLevel":
      return factoryLevel(game.factory.experience).level >= requirement.level;
    case "spend":
      return heldCount(game, requirement.resource) >= requirement.count;
  }
}

/** A requirement in a few words. */
export function requirementText(requirement: Requirement): string {
  switch (requirement.kind) {
    case "miningLevel":
      return `Mining level ${requirement.level}`;
    case "factoryLevel":
      return `Factory level ${requirement.level}`;
    case "spend":
      return `${requirement.count} ${resourceName(requirement.resource)}`;
  }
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
