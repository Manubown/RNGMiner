import { selectLayers } from "../core";
import { useGame, useGameStore } from "./store";
import { UnlockButton } from "./UnlockButton";

/** The depth layers: one tap moves the miner to a layer reached, or goes deeper once the next one's requirements are met. */
export function LayersPanel() {
  const layers = useGame(selectLayers);
  const send = useGameStore((store) => store.send);

  return (
    <ol className="choices">
      {layers.map((layer) => (
        <li key={layer.depth}>
          {layer.reached ? (
            <button type="button" aria-pressed={layer.current} onClick={() => send({ type: "goToLayer", depth: layer.depth })}>
              {layer.name}
            </button>
          ) : (
            <UnlockButton unlock={layer} readyText="Go deeper" onClick={() => send({ type: "goDeeper" })}>
              {layer.name}
            </UnlockButton>
          )}
        </li>
      ))}
    </ol>
  );
}
