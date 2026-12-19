import type { Requirement } from "./content/requirements";
import type { GameState } from "./game";
import { miningLevel } from "./miningLevel";

export function requirementMet(game: GameState, requirement: Requirement): boolean {
  switch (requirement.kind) {
    case "miningLevel":
      return miningLevel(game.mining.experience).level >= requirement.level;
  }
}

/** A requirement in a few words. */
export function requirementText(requirement: Requirement): string {
  switch (requirement.kind) {
    case "miningLevel":
      return `Mining level ${requirement.level}`;
  }
}
