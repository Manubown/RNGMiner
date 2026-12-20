import type { Content } from "./content";
import type { GameState } from "./game";
import { goalProgress, goalStart, payReward } from "./missions";
import { meetRequirements } from "./requirements";

export interface StoryState {
  /** How many Story Missions of the chain are complete; the Mission after them is the active one. */
  readonly completed: number;
  /** Where the active Mission's goal started counting from. */
  readonly goalStart: number;
  /**
   * The systems completed Story Missions have unlocked. Every other system is
   * absent from the selectors.
   */
  readonly unlocked: readonly string[];
}

export function newStoryState(): StoryState {
  // Every quantity a goal can count is zero in a new game, so the first goal starts at zero.
  return { completed: 0, goalStart: 0, unlocked: [] };
}

/**
 * Completes the active Story Mission while its goal and every requirement of
 * its Gate are met: uses up what the Gate spends, pays its reward, unlocks its
 * systems and makes the next Mission of the chain active.
 */
export function settleStory(game: GameState, content: Content): GameState {
  const chain = content.storyChain;
  let mission = chain[game.story.completed];
  while (mission && goalProgress(game, mission.goal, game.story.goalStart) >= mission.goal.count) {
    const paid = meetRequirements(game, mission.requirements ?? []);
    if (!paid) break;
    game = payReward(paid, mission.reward, content);
    const unlocked = mission.unlocks ? [...game.story.unlocked, ...mission.unlocks] : game.story.unlocked;
    const completed = game.story.completed + 1;
    mission = chain[completed];
    game = {
      ...game,
      story: { completed, goalStart: mission ? goalStart(game, mission.goal) : 0, unlocked },
    };
  }
  return game;
}
