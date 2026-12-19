import { selectLayers, selectMiningLevel, type RequirementStatus } from "../core";
import { Automations } from "./Automations";
import { HeldFinds } from "./HeldFinds";
import { useGame, useGameStore } from "./store";
import { TierList } from "./TierList";

function requirementText(requirement: RequirementStatus): string {
  switch (requirement.kind) {
    case "miningLevel":
      return `Mining level ${requirement.level}`;
  }
}

/** Beside the Mining Scene: the Mining level, auto-dig, the layers, each rarity tier, the Ore and Relics held, and Dig. */
export function MiningPanel() {
  const { level, experience, nextLevelAt } = useGame(selectMiningLevel);
  const layers = useGame(selectLayers);
  const send = useGameStore((store) => store.send);

  return (
    <section className="panel">
      <div className="level">
        <span>
          Mining level <b>{level}</b>
        </span>
        <div
          className="bar"
          role="progressbar"
          aria-label="Progress to the next Mining level"
          aria-valuemin={0}
          aria-valuemax={nextLevelAt}
          aria-valuenow={experience}
        >
          <div style={{ width: `${(experience / nextLevelAt) * 100}%` }} />
        </div>
        <span className="experience">
          {experience}/{nextLevelAt}
        </span>
      </div>
      <Automations track="mining" />
      <h2>Layers</h2>
      <ol className="layers">
        {layers.map((layer) =>
          layer.reached ? (
            <li key={layer.depth}>
              <button
                type="button"
                aria-pressed={layer.current}
                onClick={() => send({ type: "goToLayer", depth: layer.depth })}
              >
                {layer.name}
              </button>
            </li>
          ) : (
            <li key={layer.depth}>
              <button
                type="button"
                className="deeper"
                disabled={!layer.ready}
                onClick={() => send({ type: "goDeeper" })}
              >
                {layer.name}
                <small>
                  {layer.ready
                    ? "Go deeper"
                    : layer.requirements.map((requirement, index) => (
                        <span key={index} className={requirement.met ? "met" : undefined}>
                          {requirementText(requirement)}
                        </span>
                      ))}
                </small>
              </button>
            </li>
          ),
        )}
      </ol>
      <TierList />
      <HeldFinds />
      <button type="button" className="dig" onClick={() => send({ type: "dig" })}>
        Dig
      </button>
    </section>
  );
}
