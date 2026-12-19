import { selectLayers } from "../core";
import { useGame, useGameStore } from "./store";

/** The depth layers: one tap moves the miner to a layer reached, or goes deeper once the next one's requirements are met. */
export function LayersPanel() {
  const layers = useGame(selectLayers);
  const send = useGameStore((store) => store.send);

  return (
    <ol className="layers">
      {layers.map((layer) =>
        layer.reached ? (
          <li key={layer.depth}>
            <button type="button" aria-pressed={layer.current} onClick={() => send({ type: "goToLayer", depth: layer.depth })}>
              {layer.name}
            </button>
          </li>
        ) : (
          <li key={layer.depth}>
            <button type="button" className="deeper" disabled={!layer.ready} onClick={() => send({ type: "goDeeper" })}>
              {layer.name}
              <small>
                {layer.ready
                  ? "Go deeper"
                  : layer.requirements.map((requirement, index) => (
                      <span key={index} className={requirement.met ? "met" : undefined}>
                        {requirement.text}
                      </span>
                    ))}
              </small>
            </button>
          </li>
        ),
      )}
    </ol>
  );
}
