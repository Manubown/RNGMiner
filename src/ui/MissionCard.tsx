import { selectActiveMission } from "../core";
import { useGame } from "./store";

/** Over the Scene: the active Story Mission's goal, progress and reward, always in view. */
export function MissionCard() {
  const mission = useGame(selectActiveMission);
  if (!mission) return null;

  return (
    // Keyed by Mission, so a newly active Mission plays the card's entrance again.
    <aside key={mission.number} className="mission" aria-live="polite">
      <p className="mission-goal">
        <span>{mission.goal}</span>
        <b>
          {mission.progress}/{mission.target}
        </b>
      </p>
      <div className="mission-bar">
        <div style={{ width: `${(100 * mission.progress) / mission.target}%` }} />
      </div>
      {mission.reward && <p className="mission-reward">Reward: {mission.reward}</p>}
    </aside>
  );
}
