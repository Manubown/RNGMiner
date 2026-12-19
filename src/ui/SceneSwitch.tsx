import { selectScenes } from "../core";
import { useGame, useGameStore } from "./store";

/** Over the Scene: each Track's Scene, one tap away. Absent while only Mining exists. */
export function SceneSwitch() {
  const scenes = useGame(selectScenes);
  const send = useGameStore((store) => store.send);
  if (scenes.length < 2) return null;

  return (
    <nav className="scene-switch" aria-label="Scenes">
      {scenes.map(({ track, name, inView }) => (
        <button key={track} type="button" aria-pressed={inView} onClick={() => send({ type: "showScene", track })}>
          {name}
        </button>
      ))}
    </nav>
  );
}
