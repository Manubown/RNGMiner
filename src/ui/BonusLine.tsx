import { selectBonuses, selectScenes, type TrackId } from "../core";
import { useGame } from "./store";

/**
 * Under a Track's Scene, once there is another Track: the passive bonus it
 * gives every other Track, and each bonus it receives and from which Track.
 */
export function BonusLine({ track }: { track: TrackId }) {
  const bonuses = useGame(selectBonuses);
  const names = new Map(useGame(selectScenes).map((scene) => [scene.track, scene.name]));
  const own = bonuses.find((each) => each.track === track);
  if (bonuses.length < 2 || !own) return null;

  return (
    <p className="bonuses">
      <span>
        Gives <b>{own.gives.text}</b>
      </span>
      {own.receives.map(({ from, text }) => (
        <span key={from}>
          Gets <b>{text}</b> from {names.get(from)}
        </span>
      ))}
    </p>
  );
}
