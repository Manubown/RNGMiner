import { selectActiveMission, type ActiveMission } from "../core";
import { CharacterFace } from "./CharacterFace";
import { MissingRequirements } from "./RequirementLink";
import { useGame } from "./store";

/**
 * A Mission's goal, progress and reward, a Story Mission's or a Contract's,
 * in at most two lines and a bar. Given the `giver`, the second line names
 * the character who hands it out. While a Story Mission's Gate has
 * requirements not met, the second line names those instead, each one tap
 * from the Scene of the Track that supplies it; `onShow` runs then too.
 */
export function MissionProgress({
  mission,
  giver,
  onShow,
}: {
  mission: Pick<ActiveMission, "goal" | "progress" | "target" | "reward"> & Partial<Pick<ActiveMission, "requirements">>;
  giver?: Pick<ActiveMission, "track" | "character">;
  onShow?: () => void;
}) {
  const missing = mission.requirements?.filter(({ met }) => !met) ?? [];
  return (
    <>
      <p className="mission-goal">
        <span>{mission.goal}</span>
        <b>
          {mission.progress}/{mission.target}
        </b>
      </p>
      <div className="mission-bar">
        <div style={{ width: `${(100 * mission.progress) / mission.target}%` }} />
      </div>
      {missing.length > 0 ? (
        <p className="mission-reward mission-needs">
          Also needs <MissingRequirements missing={missing} onShow={onShow} />
        </p>
      ) : giver ? (
        <p className="mission-reward">
          <CharacterFace track={giver.track} character={giver.character} />
          {mission.reward ? `${giver.character.name} pays ${mission.reward}` : `From ${giver.character.name}`}
        </p>
      ) : (
        mission.reward && <p className="mission-reward">Reward: {mission.reward}</p>
      )}
    </>
  );
}

/** Over the Scene: the active Story Mission's goal, progress and reward, always in view. */
export function MissionCard() {
  const mission = useGame(selectActiveMission);
  if (!mission) return null;

  return (
    // Keyed by Mission, so a newly active Mission plays the card's entrance again.
    <aside key={mission.number} className="mission" aria-live="polite">
      <MissionProgress mission={mission} giver={mission} />
    </aside>
  );
}
