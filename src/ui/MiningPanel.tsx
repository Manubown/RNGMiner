import { selectHeld, selectLayers, selectMiningLevel, selectOdds, type RequirementStatus } from "../core";
import { TIER_COLORS } from "../scenes/palette";
import { useGame, useGameStore } from "./store";

const percent = new Intl.NumberFormat("en", { style: "percent", maximumSignificantDigits: 3 });

function requirementText(requirement: RequirementStatus): string {
  switch (requirement.kind) {
    case "miningLevel":
      return `Mining level ${requirement.level}`;
  }
}

/** Beside the Mining Scene: the Mining level, the layers, the odds of each rarity tier, the Finds held, and Dig. */
export function MiningPanel() {
  const { level, experience, nextLevelAt } = useGame(selectMiningLevel);
  const layers = useGame(selectLayers);
  const odds = useGame(selectOdds);
  const held = useGame(selectHeld);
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
      <h2>Odds</h2>
      <ul className="chips">
        {odds.map(({ tier, name, odds }) => (
          <li key={tier}>
            <span className="swatch" style={{ background: TIER_COLORS[tier] }} />
            {name} <b>{percent.format(odds)}</b>
          </li>
        ))}
      </ul>
      <h2>Held</h2>
      <ul className="chips held">
        {held.length === 0 && <li className="empty">Nothing yet</li>}
        {held.map(({ find, name, tier, count }) => (
          <li key={find}>
            <span className="swatch" style={{ background: TIER_COLORS[tier] }} />
            {name} <b>{count}</b>
          </li>
        ))}
      </ul>
      <button type="button" className="dig" onClick={() => send({ type: "dig" })}>
        Dig
      </button>
    </section>
  );
}
