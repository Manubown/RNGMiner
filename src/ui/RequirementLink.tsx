import { selectScenes, type TrackId } from "../core";
import { useGame, useGameStore } from "./store";

/** A requirement not yet met, in a few words, and the Track that supplies it. */
interface Missing {
  readonly text: string;
  readonly track: TrackId;
}

/**
 * A requirement not yet met, named with the Track that supplies it. One tap
 * shows that Track's Scene, where it is had; `onShow` runs then too, for a
 * panel over every Scene to close. In that Track's own Scene it is only shown.
 */
export function RequirementLink({ text, track, onShow }: Missing & { onShow?: () => void }) {
  const scene = useGame(selectScenes).find((each) => each.track === track);
  const send = useGameStore((store) => store.send);
  if (scene?.inView && !onShow) {
    return (
      <span className="need">
        {text} <small>{scene.name}</small>
      </span>
    );
  }
  return (
    <button
      type="button"
      className="need"
      onClick={() => {
        send({ type: "showScene", track });
        onShow?.();
      }}
    >
      {text} <small>{scene?.name} ›</small>
    </button>
  );
}

/** Each requirement not yet met, each with the Track that supplies it, one tap from its Scene. */
export function MissingRequirements({ missing, onShow }: { missing: readonly Missing[]; onShow?: () => void }) {
  return (
    <span className="needs">
      {missing.map(({ text, track }) => (
        <RequirementLink key={text} text={text} track={track} onShow={onShow} />
      ))}
    </span>
  );
}
