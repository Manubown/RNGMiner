import { selectAutomations, type TrackId } from "../core";
import { PART_COLORS } from "../scenes/palette";
import { RequirementLink } from "./RequirementLink";
import { useGame, useGameStore } from "./store";

/**
 * In a Track's panel: each unlocked Automation that takes over its chore. One
 * tap builds it once the Parts it costs are held, and until then each Part
 * short is one tap from the Scene of the Track that supplies it; once built it
 * says what it does.
 */
export function Automations({ track }: { track: TrackId }) {
  const automations = useGame(selectAutomations).filter((automation) => automation.track === track);
  const send = useGameStore((store) => store.send);
  if (automations.length === 0) return null;

  return (
    <ul className="automations">
      {automations.map(({ id, name, chore, cost, built, buildable }) => (
        <li key={id}>
          {built ? (
            <p className="automation-built">
              <span className="automation-lamp" aria-hidden="true" />
              <b>{name}</b> {chore}
            </p>
          ) : buildable ? (
            <button type="button" onClick={() => send({ type: "buildAutomation", automation: id })}>
              <b>Build {name}</b>
              <small>
                {cost.map(({ part, name: partName, count }) => (
                  <span key={part}>
                    <span className="swatch" style={{ background: PART_COLORS[part] }} />
                    {count}/{count} {partName}
                  </span>
                ))}
              </small>
            </button>
          ) : (
            <div className="automation-blocked">
              <b>Build {name}</b>
              <span className="needs">
                {cost.map(({ part, name: partName, count, held, track: from }) =>
                  held >= count ? (
                    <span key={part} className="need met">
                      {count}/{count} {partName}
                    </span>
                  ) : (
                    <RequirementLink key={part} text={`${held}/${count} ${partName}`} track={from} />
                  ),
                )}
              </span>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
