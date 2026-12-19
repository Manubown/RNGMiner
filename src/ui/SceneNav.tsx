import { selectHub, type HubStatus, type TrackId } from "../core";
import { useGame } from "./store";

/** The status a Track's button signals: whether anything there is ready, else blocked, else running. */
const SIGNALLED: readonly HubStatus[] = ["ready", "blocked", "running"];

/**
 * Over the top of every Scene: the Hub, then each Track's Scene, each one tap
 * away. A dot on a Track says something there is ready, blocked or running.
 * Absent while only Mining exists.
 */
export function SceneNav({ hubOpen, onHub, onScene }: {
  hubOpen: boolean;
  onHub: () => void;
  onScene: (track: TrackId) => void;
}) {
  const tracks = useGame(selectHub);
  if (tracks.length < 2) return null;

  return (
    <nav className="scene-nav" aria-label="Scenes">
      <button type="button" className="hub-button" aria-pressed={hubOpen} onClick={onHub}>
        Hub
      </button>
      {tracks.map(({ track, name, inView, items }) => {
        const status = SIGNALLED.find((each) => items.some((item) => item.status === each));
        return (
          <button key={track} type="button" aria-current={inView ? "true" : undefined} onClick={() => onScene(track)}>
            {name}
            {status && <span className={`dot ${status}`} role="img" aria-label={status} />}
          </button>
        );
      })}
    </nav>
  );
}
