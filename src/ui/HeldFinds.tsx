import { selectHeld } from "../core";
import { TIER_COLORS } from "../scenes/palette";
import { ResourceChip } from "./lookup";
import { useGame } from "./store";

/**
 * What the player holds: Ore in stacks, each Relic by name, each with its
 * storage cap once auto-dig is unlocked. Each one taps to look it up.
 */
export function HeldFinds() {
  const held = useGame(selectHeld);
  const ore = held.filter(({ kind }) => kind === "ore");
  const relics = held.filter(({ kind }) => kind === "relic");

  return (
    <>
      <h3>Ore</h3>
      <ul className="chips">
        {ore.length === 0 && <li className="empty">Nothing yet</li>}
        {ore.map(({ find, name, tier, count, cap }) => (
          <ResourceChip
            key={find}
            resource={{ kind: "find", id: find }}
            className={cap !== null && count >= cap ? "full" : undefined}
          >
            <span className="swatch" style={{ background: TIER_COLORS[tier] }} />
            {name} <b>{count}</b>
            {cap !== null && <small>/{cap}</small>}
          </ResourceChip>
        ))}
      </ul>
      <h3>Relics</h3>
      <ul className="chips">
        {relics.length === 0 && <li className="empty">None yet</li>}
        {relics.map(({ find, name, tier, count, cap }) => (
          <ResourceChip
            key={find}
            resource={{ kind: "find", id: find }}
            className={cap !== null && count >= cap ? "relic full" : "relic"}
            style={{ borderColor: TIER_COLORS[tier] }}
          >
            {name}
            {cap !== null ? (
              <small>
                {count}/{cap}
              </small>
            ) : (
              count > 1 && <b>×{count}</b>
            )}
          </ResourceChip>
        ))}
      </ul>
    </>
  );
}
