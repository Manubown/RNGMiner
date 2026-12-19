import { selectHeld } from "../core";
import { TIER_COLORS } from "../scenes/palette";
import { ResourceChip } from "./lookup";
import { useGame } from "./store";

/** What the player holds: Ore in stacks, each Relic by name. Each one taps to look it up. */
export function HeldFinds() {
  const held = useGame(selectHeld);
  const ore = held.filter(({ kind }) => kind === "ore");
  const relics = held.filter(({ kind }) => kind === "relic");

  return (
    <>
      <h3>Ore</h3>
      <ul className="chips">
        {ore.length === 0 && <li className="empty">Nothing yet</li>}
        {ore.map(({ find, name, tier, count }) => (
          <ResourceChip key={find} resource={{ kind: "find", id: find }}>
            <span className="swatch" style={{ background: TIER_COLORS[tier] }} />
            {name} <b>{count}</b>
          </ResourceChip>
        ))}
      </ul>
      <h3>Relics</h3>
      <ul className="chips">
        {relics.length === 0 && <li className="empty">None yet</li>}
        {relics.map(({ find, name, tier, count }) => (
          <ResourceChip
            key={find}
            resource={{ kind: "find", id: find }}
            className="relic"
            style={{ borderColor: TIER_COLORS[tier] }}
          >
            {name}
            {count > 1 && <b>×{count}</b>}
          </ResourceChip>
        ))}
      </ul>
    </>
  );
}
